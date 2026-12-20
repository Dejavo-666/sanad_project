# Lesson pictures

Each lesson with pictures has one folder under its field folder, for example:

```
content/academy/pictures/automotive/auto-main-car-parts/
  pictures.json
  steps-2-1.webp
```

`pictures.json` names the lesson and lists its pictures:

```json
{
  "lesson": "auto-main-car-parts",
  "pictures": [
    {
      "slot": "steps:2:1",
      "file": "steps-2-1.webp",
      "brief": "3f9a0c1d2e4b5a67",
      "credit": "ai_illustration",
      "made": "2026-12-21",
      "maker": "gemini-antigravity"
    }
  ]
}
```

- `slot` is the picture slot id from the lesson (`image:<blockIndex>` or `steps:<blockIndex>:<step>`).
- `file` is the slot id with `:` replaced by `-`, plus `.webp`.
- `brief` is the first 16 hex characters of the SHA-256 of the slot's English brief after trimming and collapsing runs of whitespace to one space.
- `credit` is always `ai_illustration` here. `maker` is free text up to 40 characters. `made` is a date in `YYYY-MM-DD` form.
- `REDO.json` in this folder lists pictures the reviewer rejected. Its entries have `lesson`, `slot`, `brief`, `reason`, `rejected` and `tries` (1 or 2).

## File rules

- WebP format.
- Exactly 1024 x 768 pixels (4:3). Aim at about 120 KB with WebP quality about 75.
- At most 220 KB.
- No EXIF, XMP or ICC metadata, and no alpha channel.
- Only `pictures.json`, `README.md`, `REDO.json` and the `.webp` files listed in `pictures.json` may sit in a lesson folder.

For how the pictures are made, see `.agents/REMOTE-AGENT.md`.
