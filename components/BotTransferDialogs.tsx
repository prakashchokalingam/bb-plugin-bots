import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BotAvatar } from "@/components/BotAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useBotsRpc } from "@/components/use-query";
import { displayName, type Bot } from "@/bots";

function downloadJson(filename: string, data: unknown): void {
  if (typeof URL.createObjectURL !== "function") return;
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function BotExportDialog({
  open,
  onOpenChange,
  bots,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bots: Bot[];
}) {
  const rpc = useBotsRpc();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setSelectedIds(bots.map((bot) => bot.id));
    setError(null);
  }, [open, bots]);

  const selected = new Set(selectedIds);
  const allSelected =
    bots.length > 0 && bots.every((bot) => selected.has(bot.id));

  function toggleBot(botId: string) {
    setSelectedIds((current) =>
      current.includes(botId)
        ? current.filter((id) => id !== botId)
        : [...current, botId],
    );
  }

  async function exportSelected() {
    if (selectedIds.length === 0) return;
    setIsBusy(true);
    setError(null);
    try {
      const result = await rpc.call("exportBots", { botIds: selectedIds });
      downloadJson(result.filename, result.data);
      const count = result.data.bots.length;
      toast.success(`Exported ${count} bot${count === 1 ? "" : "s"}`);
      onOpenChange(false);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause);
      setError(message);
      toast.error(message);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Export bots</DialogTitle>
          <DialogDescription>
            Choose which bots to include. Chats are not exported.
          </DialogDescription>
        </DialogHeader>

        {bots.length === 0 ? (
          <p className="text-sm text-muted-foreground">No bots to export.</p>
        ) : (
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={() =>
                  setSelectedIds(allSelected ? [] : bots.map((bot) => bot.id))
                }
              />
              Select all
            </label>
            <ul className="max-h-72 divide-y overflow-y-auto rounded-lg border border-border">
              {bots.map((bot) => (
                <li key={bot.id}>
                  <label className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm hover:bg-accent">
                    <input
                      type="checkbox"
                      checked={selected.has(bot.id)}
                      onChange={() => toggleBot(bot.id)}
                    />
                    <BotAvatar
                      botId={bot.id}
                      emoji={bot.emoji}
                      avatar={bot.avatar}
                      size="sm"
                    />
                    <span className="min-w-0 flex-1 truncate">
                      {displayName(bot)}
                    </span>
                    {bot.status === "draft" ? (
                      <Badge
                        variant="outline"
                        className="shrink-0 px-1 py-0 text-[10px]"
                      >
                        DRAFT
                      </Badge>
                    ) : null}
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}

        {error === null ? null : (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isBusy || selectedIds.length === 0}
            onClick={() => void exportSelected()}
          >
            {isBusy ? "Exporting…" : "Export"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function BotImportDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const rpc = useBotsRpc();
  const [file, setFile] = useState<File | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFile(null);
    setError(null);
  }, [open]);

  async function importFile() {
    if (file === null) return;
    setIsBusy(true);
    setError(null);
    try {
      const json = await file.text();
      const result = await rpc.call("importBots", { json });
      const count = result.imported;
      toast.success(
        `Imported ${count} bot${count === 1 ? "" : "s"} (${result.published} published, ${result.drafts} draft)`,
      );
      onOpenChange(false);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause);
      setError(message);
      toast.error(message);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Import bots</DialogTitle>
          <DialogDescription>
            Import bots from a JSON export. Duplicate names get a suffix, and a
            missing project is cleared.
          </DialogDescription>
        </DialogHeader>

        <input
          type="file"
          accept=".json,application/json"
          aria-label="Bot export file"
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setError(null);
          }}
          className="block w-full text-sm"
        />

        {error === null ? null : (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isBusy || file === null}
            onClick={() => void importFile()}
          >
            {isBusy ? "Importing…" : "Import"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
