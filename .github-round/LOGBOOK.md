# Logbook — task 22 skills, fix attempt 3

| # | File | Action | What changed | Why |
|---|---|---|---|---|
| 1 | projects/sanad/product/src/modules/skills/components/RecordDocument.tsx | changed | In `renderAchievement`, the `withdrawnOn` date line now uses `entry.revokedAt ?? entry.createdAt`; all other date lines still use `entry.data.earnedAt` with the `createdAt` fallback. | F1 / T1: withdrawn practical tasks showed the original approval date instead of the date approval was withdrawn. |
