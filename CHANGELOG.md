# Changelog

## [1.4.0] - 2026-12-03

### Added

- Choose the question, exclaim, plus, or hash blob avatar shape.

### Changed

- Forward composer requests to `threads.spawn` unchanged, as the plugin SDK
  specifies. Bot chats now honor the composer's agent options and "Send later"
  instead of dropping them and starting immediately.

### Fixed

- Attachments stored on another machine keep their project and host, so BB can
  resolve the files.
- The model and reasoning pickers no longer come up empty when a provider
  declares its own reasoning level. Any non-empty level is accepted in chat,
  when saving a bot, and when reading saved bots.

### Thanks

- @ymichael for the composer and reasoning-level fixes (#7).

## [1.3.0] - 2026-11-03

### Added

- Choose an animated blob avatar with a shape and color, or use an emoji.
- Expand a bot in the rail to open recent threads and see their states.
- Edit, start a thread, or delete a bot from the rail.

### Changed

- Show relative times for thread activity.
- Require BB 0.48.1 or later.

### Fixed

- Preserve existing emoji avatars during the database upgrade.
