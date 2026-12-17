| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | `projects/sanad/product/src/app/global-error.tsx` | Modified | Replaced `reset` prop and button handlers with `retry` (`onClick={() => retry()}` on both English and Arabic buttons), and added `<head><title>` using both localized error titles | Required fix from round 2 review so retrying refreshes from the server; also addresses the `document-title` accessibility suggestion |
| 2 | `projects/sanad/product/src/app/[locale]/error.tsx` | Modified | Replaced `reset` prop and button handler with `retry` (`onClick={() => retry()}`) | Required fix from round 2 review so retrying after a server fault refreshes from the server instead of only clearing client state |
