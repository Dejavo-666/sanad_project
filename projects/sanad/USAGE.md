# Usage per worker round

Made by `scripts/usage.py` from every round's RUN.log, after each round. Times are this computer's time.
Gemini columns show % **left** before → after, read from `agy usage`. Rounds that ran at the same time share
one Gemini allowance, so their readings include each other's use (see "Running at the same time").
OpenCode rounds use the owner's OpenCode Go plan, which this computer cannot read; reviewer fixes use Claude.

| Task | Round | Worker and model | Done by | Start | End | Minutes | Gemini weekly left | Gemini 5-hour left | Weekly used | 5-hour used | Running at the same time | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 01-foundation | 1 | agy gemini-4-neon-high | worker | 14 Dec 15:48 | 15:56 | 8 | 99 → 97 | 96 → 91 | 2% | 5% | none | ok |
| 01-foundation | 2 | agy gemini-4-neon-high | worker | 14 Dec 16:02 | 16:06 | 4 | 97 → 97 | 91 → 88 | 0% | 3% | none | ok |
| 01-foundation | 3 | agy gemini-4-neon-high | worker | 14 Dec 16:25 | 16:27 | 2 | 97 → 96 | 88 → 87 | 1% | 1% | none | ok |
| 02-database | 1 | agy gemini-4-neon-high | worker | 14 Dec 17:38 |  |  |  |  |  |  | none | failed: the session running this round was stopped before the worker finished (noted 2026-12-14 17:48). Partial files kept in .wt/backup-sanad-02-database-round-1-20261214-1747 |
| 02-database | 2 | agy gemini-4-neon-high | worker | 14 Dec 17:48 | 18:03 | 15 | 95 → 93 | 96 → 87 | 2% | 9% | none | failed: The worker did not write its report. |
| 02-database | 3 | agy gemini-4-neon-high | worker | 14 Dec 18:15 | 18:31 | 16 | 93 → 90 | 87 → 77 | 3% | 10% | none | failed: The worker did not write its report. |
| 02-database | 4 | agy gemini-4-neon-high | worker | 14 Dec 18:37 | 18:43 | 6 | 91 → 90 | 77 → 72 | 1% | 5% | none | ok |
| 03-design-shell | 1 | agy gemini-4-neon-high | worker | 14 Dec 19:09 | 19:22 | 13 | 89 → 87 | 72 → 62 | 2% | 10% | none | ok |
| 06-ai-core | 1 | agy gemini-4-neon-high | worker | 14 Dec 19:35 | 19:49 | 14 | 87 → 82 | 63 → 44 | 5% | 19% | 03 r2 | ok |
| 03-design-shell | 2 | agy gemini-4-neon-high | worker | 14 Dec 19:36 | 19:44 | 8 | 87 → 83 | 62 → 48 | 4% | 14% | 06 r1 | ok |
| 04-accounts | 1 | agy gemini-4-neon-high | worker | 14 Dec 19:53 | 20:10 | 17 | 82 → 78 | 45 → 26 | 4% | 19% | 06 r2 | ok |
| 06-ai-core | 2 | agy gemini-4-neon-high | worker | 14 Dec 19:58 | 20:02 | 4 | 81 → 80 | 40 → 34 | 1% | 6% | 04 r1 | ok |
| 04-accounts | 2 | agy gemini-4-neon-high | worker | 14 Dec 20:25 | 20:33 | 8 | 78 → 76 | 26 → 17 | 2% | 9% | none | ok |
| 05-uploads | 1 | agy gemini-4-neon-high | worker | 14 Dec 21:09 | 21:25 | 16 | 76 → 72 | 17 → 3 | 4% | 14% | none | ok |
| 59-lesson-kit | 1 | opencode opencode-go/kimi-k3.1-pro (GitHub) | worker | 14 Dec 22:19 | 22:38 | 19 | no Gemini | no Gemini | no Gemini | no Gemini | 07 r1 | ok |
| 07-projects-home | 1 | opencode opencode-go/glm-5.3 (GitHub) | worker | 14 Dec 22:29 | 22:50 | 21 | no Gemini | no Gemini | no Gemini | no Gemini | 59 r1, 05 r2, 09 r1, 59 r2 | ok |
| 05-uploads | 2 | agy gemini-4-neon-high | worker | 14 Dec 22:42 | 22:49 | 7 | 72 → 69 | 100 → 88 | 3% | 12% | 07 r1, 09 r1, 59 r2 | ok |
| 09-academy-basics | 1 | agy gemini-4-neon-high | worker | 14 Dec 22:43 | 23:08 | 25 | 72 → 66 | 99 → 74 | 6% | 25% | 07 r1, 05 r2, 59 r2, 07 r2, 59 r3, 05 r3 | ok |
| 59-lesson-kit | 2 | opencode opencode-go/kimi-k3.1-pro (GitHub) | worker | 14 Dec 22:44 | 22:45 | 1 | no Gemini | no Gemini | no Gemini | no Gemini | 07 r1, 05 r2, 09 r1 | ok |
| 07-projects-home | 2 | opencode opencode-go/glm-5.3 (GitHub) | worker | 14 Dec 22:56 | 23:00 | 4 | no Gemini | no Gemini | no Gemini | no Gemini | 09 r1 | ok |
| 59-lesson-kit | 3 | opencode opencode-go/kimi-k3.1-pro (GitHub) | worker | 14 Dec 23:01 | 23:10 | 9 | no Gemini | no Gemini | no Gemini | no Gemini | 09 r1, 05 r3 | ok |
| 05-uploads | 3 | agy gemini-4-neon-high | worker | 14 Dec 23:04 | 23:06 | 2 | 66 → 66 | 78 → 76 | 0% | 2% | 09 r1, 59 r3 | ok |
| 59-lesson-kit | 4 | opencode opencode-go/kimi-k3.1-pro (GitHub) | worker | 14 Dec 23:25 | 23:37 | 12 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 09-academy-basics | 2 | agy gemini-4-neon-high | worker | 14 Dec 23:39 | 23:46 | 7 | 66 → 64 | 74 → 67 | 2% | 7% | none | ok |
| 07-projects-home | 3 | cloud reviewer (Claude) | reviewer fix | 15 Dec 01:51 | 01:51 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 59-lesson-kit | 5 | cloud reviewer (Claude) | reviewer fix | 15 Dec 02:08 | 02:08 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 08-ai-expert | 1 | agy gemini-4-neon-high | worker | 15 Dec 02:38 | 02:57 | 19 | 64 → 56 | 68 → 35 | 8% | 33% | 11 r1 | ok |
| 11-documents | 1 | agy gemini-4-neon-high | worker | 15 Dec 02:39 | 02:57 | 18 | 63 → 56 | 67 → 35 | 7% | 32% | 08 r1 | ok |
| 30-lessons-automotive-1-2 | 1 | agy gemini-4-neon-high | worker | 15 Dec 08:49 | 09:25 | 36 | 56 → 40 | 100 → 36 | 16% | 64% | 32 r1, 11 r2, 08 r2, 11 r3, 10 r1, 13 r1 | ok |
| 32-lessons-plumbing-1-2 | 1 | agy gemini-4-neon-high | worker | 15 Dec 08:50 | 09:21 | 31 | 55 → 42 | 99 → 44 | 13% | 55% | 30 r1, 11 r2, 08 r2, 11 r3, 10 r1, 13 r1 | ok |
| 11-documents | 2 | agy gemini-4-neon-high | worker | 15 Dec 08:58 | 08:59 | 1 | 53 → 53 | 89 → 87 | 0% | 2% | 30 r1, 32 r1 | failed: The worker did not write its report. |
| 08-ai-expert | 2 | agy gemini-4-neon-high | worker | 15 Dec 09:01 | 09:08 | 7 | 52 → 46 | 84 → 60 | 6% | 24% | 30 r1, 32 r1, 11 r3, 10 r1, 13 r1 | ok |
| 11-documents | 3 | agy gemini-4-neon-high | worker | 15 Dec 09:01 | 09:07 | 6 | 52 → 47 | 85 → 63 | 5% | 22% | 30 r1, 32 r1, 08 r2, 10 r1, 13 r1 | ok |
| 10-identification | 1 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 15 Dec 09:03 | 09:43 | 40 | no Gemini | no Gemini | no Gemini | no Gemini | 30 r1, 32 r1, 08 r2, 11 r3, 13 r1, 11 r4, 32 r2 | ok |
| 13-safety-claims | 1 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 15 Dec 09:05 | 09:54 | 49 | no Gemini | no Gemini | no Gemini | no Gemini | 30 r1, 32 r1, 08 r2, 11 r3, 10 r1, 11 r4, 32 r2 | ok |
| 11-documents | 4 | agy gemini-4-neon-high | worker | 15 Dec 09:25 | 09:32 | 7 | 40 → 38 | 37 → 27 | 2% | 10% | 10 r1, 13 r1 | ok |
| 32-lessons-plumbing-1-2 | 2 | agy gemini-4-neon-high | worker | 15 Dec 09:32 | 09:34 | 2 | 38 → 37 | 27 → 26 | 1% | 1% | 10 r1, 13 r1 | ok |
| 08-ai-expert | 3 | cloud reviewer (Claude) | reviewer fix | 15 Dec 09:44 | 09:44 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | 13 r1 | ok |
| 08-ai-expert | 4 | cloud reviewer (Claude) | reviewer fix | 15 Dec 10:00 | 10:00 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 08-ai-expert | 5 | agy gemini-4-neon-high | worker | 15 Dec 10:27 | 10:29 | 2 | 38 → 36 | 26 → 23 | 2% | 3% | 32 r3, 30 r2 | ok |
| 32-lessons-plumbing-1-2 | 3 | agy gemini-4-neon-high | worker | 15 Dec 10:27 | 10:43 | 16 | 37 → 30 | 26 → 0 | 7% | 26% | 08 r5, 30 r2, 60 r1 | failed: The worker stopped with exit code 3.; Gemini limit hit |
| 30-lessons-automotive-1-2 | 2 | agy gemini-4-neon-high | worker | 15 Dec 10:28 | 10:43 | 15 | 37 → 31 | 25 → 0 | 6% | 25% | 08 r5, 32 r3, 60 r1 | failed: The worker stopped with exit code 3.; Gemini limit hit |
| 60-arabic-font | 1 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 15 Dec 10:36 | 10:37 | 1 | no Gemini | no Gemini | no Gemini | no Gemini | 32 r3, 30 r2 | ok |
| 10-identification | 2 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 15 Dec 11:36 | 12:12 | 36 | no Gemini | no Gemini | no Gemini | no Gemini | 13 r2 | ok |
| 13-safety-claims | 2 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 15 Dec 11:36 | 12:07 | 31 | no Gemini | no Gemini | no Gemini | no Gemini | 10 r2 | ok |
| 10-identification | 3 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 15 Dec 12:27 | 13:09 | 42 | no Gemini | no Gemini | no Gemini | no Gemini | 13 r3, 61 r1 | ok |
| 13-safety-claims | 3 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 15 Dec 12:27 | 13:10 | 43 | no Gemini | no Gemini | no Gemini | no Gemini | 10 r3, 61 r1 | ok |
| 61-font-choice | 1 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 15 Dec 12:28 | 13:04 | 36 | no Gemini | no Gemini | no Gemini | no Gemini | 10 r3, 13 r3 | ok |
| 30-lessons-automotive-1-2 | 3 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 15 Dec 13:29 | 13:50 | 21 | 31 → 22 | 100 → 64 | 9% | 36% | 32 r4, 62 r1 | ok |
| 32-lessons-plumbing-1-2 | 4 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 15 Dec 13:29 | 13:59 | 30 | 31 → 22 | 100 → 64 | 9% | 36% | 30 r3, 62 r1 | ok |
| 62-lesson-media | 1 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 15 Dec 13:30 | 14:44 | 74 | no Gemini | no Gemini | no Gemini | no Gemini | 30 r3, 32 r4 | ok |
| 61-font-choice | 2 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 15 Dec 18:09 | 18:22 | 13 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 13-safety-claims | 5 | cloud reviewer (Claude) | reviewer fix | 15 Dec 18:30 | 18:30 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 10-identification | 4 | cloud reviewer (Claude) | reviewer fix | 15 Dec 19:35 | 19:35 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 13-safety-claims | 4 | cloud reviewer (Claude) | reviewer fix | 15 Dec 19:35 | 19:35 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 32-lessons-plumbing-1-2 | 5 | cloud reviewer (Claude) | reviewer fix | 15 Dec 19:35 | 19:35 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 62-lesson-media | 2 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 15 Dec 20:04 | 20:31 | 27 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 12-manual-search | 1 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 15 Dec 21:18 | 21:47 | 29 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 61-font-choice | 3 | cloud reviewer (Claude) | reviewer fix | 15 Dec 22:09 | 22:09 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 13-safety-claims | 6 | cloud reviewer (Claude) | reviewer fix | 15 Dec 22:35 | 22:35 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 12-manual-search | 2 | cloud reviewer (Claude) | reviewer fix | 15 Dec 22:51 | 22:51 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 13-safety-claims | 7 | cloud reviewer (Claude) | reviewer fix | 15 Dec 23:13 | 23:13 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 12-manual-search | 3 | cloud reviewer (Claude) | reviewer fix | 15 Dec 23:28 | 23:28 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 12-manual-search | 4 | cloud reviewer (Claude) | reviewer fix | 15 Dec 23:53 | 23:53 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 12-manual-search | 5 | cloud reviewer (Claude) | reviewer fix | 16 Dec 00:17 | 00:17 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 12-manual-search | 6 | cloud reviewer (Claude) | reviewer fix | 16 Dec 00:59 | 00:59 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 14-guide-engine | 1 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 16 Dec 02:38 | 03:56 | 78 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 63-lesson-editor | 1 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 16 Dec 04:42 | 05:23 | 41 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 14-guide-engine | 2 | cloud reviewer (Claude) | reviewer fix | 16 Dec 04:47 | 04:47 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | 63 r1 | ok |
| 14-guide-engine | 3 | cloud reviewer (Claude) | reviewer fix | 16 Dec 05:13 | 05:13 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | 63 r1 | ok |
| 14-guide-engine | 4 | cloud reviewer (Claude) | reviewer fix | 16 Dec 05:32 | 05:32 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 63-lesson-editor | 2 | cloud reviewer (Claude) | reviewer fix | 16 Dec 06:02 | 06:02 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 30-lessons-automotive-1-2 | 4 | cloud reviewer (Claude) | reviewer fix | 16 Dec 14:13 | 14:13 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 15-workspace | 1 | opencode opencode-go/grok-4.7 (GitHub) | worker | 17 Dec 08:18 | 08:18 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | failed: The worker stopped with exit code 1. |
| 15-workspace | 2 | cloud reviewer (Claude) | reviewer fix | 17 Dec 09:13 | 09:13 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 15-workspace | 3 | cloud reviewer (Claude) | reviewer fix | 17 Dec 09:43 | 09:43 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 18-records-memory | 1 | opencode deepseek/deepseek-v4-pro (GitHub) | worker | 17 Dec 15:42 | 15:50 | 8 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 65-lesson-picture-slots | 1 | opencode deepseek/deepseek-flash (GitHub) | worker | 17 Dec 15:56 | 16:54 | 58 | no Gemini | no Gemini | no Gemini | no Gemini | 16 r1 | ok |
| 16-visuals | 1 | opencode deepseek/deepseek-flash (GitHub) | worker | 17 Dec 16:37 | 16:44 | 7 | no Gemini | no Gemini | no Gemini | no Gemini | 65 r1 | ok |
| 18-records-memory | 2 | cloud reviewer (Claude) | reviewer fix | 17 Dec 16:41 | 16:41 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | 65 r1, 16 r1 | ok |
| 16-visuals | 2 | cloud reviewer (Claude) | reviewer fix | 17 Dec 17:46 | 17:46 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 16-visuals | 3 | cloud reviewer (Claude) | reviewer fix | 17 Dec 18:30 | 18:30 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 17-live-assistant | 1 | opencode deepseek/deepseek-v4-pro (GitHub) | worker | 17 Dec 23:21 | 23:50 | 29 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 19-irrigation | 1 | opencode deepseek/deepseek-v4-pro (GitHub) | worker | 17 Dec 23:55 | 01:04 | 69 | no Gemini | no Gemini | no Gemini | no Gemini | 29 r1 | exit code 1 |
| 29-fix-library | 1 | opencode deepseek/deepseek-flash (GitHub) | worker | 18 Dec 00:25 | 00:58 | 33 | no Gemini | no Gemini | no Gemini | no Gemini | 19 r1 | ok |
| 29-fix-library | 2 | cloud reviewer (Claude) | reviewer fix | 18 Dec 05:13 | 05:13 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 19-irrigation | 2 | cloud reviewer (Claude) | reviewer fix | 18 Dec 05:17 | 05:17 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 17-live-assistant | 2 | cloud reviewer (Claude) | reviewer fix | 18 Dec 05:21 | 05:21 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 19-irrigation | 3 | cloud reviewer (Claude) | reviewer fix | 18 Dec 06:05 | 06:05 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 20-five-industries | 1 | opencode deepseek/deepseek-flash (GitHub) | worker | 18 Dec 08:06 | 08:41 | 35 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 20-five-industries | 2 | cloud reviewer (Claude) | reviewer fix | 18 Dec 09:52 | 09:52 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 20-five-industries | 3 | cloud reviewer (Claude) | reviewer fix | 18 Dec 10:30 | 10:30 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 23-regional | 1 | opencode deepseek/deepseek-flash (GitHub) | worker | 18 Dec 15:00 | 15:33 | 33 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 21-academy-full | 1 | opencode deepseek/deepseek-flash (GitHub) | worker | 18 Dec 15:50 | 16:32 | 42 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 21-academy-full | 2 | cloud reviewer (Claude) | reviewer fix | 20 Dec 04:16 | 04:16 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 21-academy-full | 3 | cloud reviewer (Claude) | reviewer fix | 20 Dec 04:21 | 04:21 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 21-academy-full | 4 | cloud reviewer (Claude) | reviewer fix | 20 Dec 04:41 | 04:41 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 23-regional | 2 | cloud reviewer (Claude) | reviewer fix | 20 Dec 04:48 | 04:48 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 23-regional | 3 | cloud reviewer (Claude) | reviewer fix | 20 Dec 05:21 | 05:21 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 22-skills | 1 | opencode deepseek/deepseek-flash (GitHub) | worker | 20 Dec 15:13 | 15:49 | 36 | no Gemini | no Gemini | no Gemini | no Gemini | 64 r1 | ok |
| 64-lesson-pictures | 1 | opencode deepseek/deepseek-flash (GitHub) | worker | 20 Dec 15:40 | 16:09 | 29 | no Gemini | no Gemini | no Gemini | no Gemini | 22 r1 | ok |
| 22-skills | 2 | cloud reviewer (Claude) | reviewer fix | 20 Dec 16:44 | 16:44 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 64-lesson-pictures | 2 | cloud reviewer (Claude) | reviewer fix | 20 Dec 17:44 | 17:44 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 64-lesson-pictures | 3 | cloud reviewer (Claude) | reviewer fix | 20 Dec 18:54 | 18:54 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 24-global-search | 1 | opencode deepseek/deepseek-flash (GitHub) | worker | 20 Dec 21:53 | 22:23 | 30 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 24-global-search | 2 | cloud reviewer (Claude) | reviewer fix | 20 Dec 23:38 | 23:38 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 24-global-search | 3 | cloud reviewer (Claude) | reviewer fix | 20 Dec 23:45 | 23:45 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 25-community | 1 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 21 Dec 15:22 | 18:37 | 195 | no Gemini | no Gemini | no Gemini | no Gemini | none | exit code 124 |
| 25-community | 2 | cloud reviewer (Claude) | reviewer fix | 21 Dec 21:01 | 21:01 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 26-moderation | 1 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 22 Dec 01:35 | 04:58 | 203 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 26-moderation | 2 | cloud reviewer (Claude) | reviewer fix | 22 Dec 09:50 | 09:50 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 26-moderation | 3 | cloud reviewer (Claude) | reviewer fix | 22 Dec 11:18 | 11:18 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 27-studio-plans | 1 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 22 Dec 16:04 | 21:20 | 316 | no Gemini | no Gemini | no Gemini | no Gemini | none | exit code 124 |
| 27-studio-plans | 2 | cloud reviewer (Claude) | reviewer fix | 23 Dec 07:02 | 07:02 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 27-studio-plans | 3 | cloud reviewer (Claude) | reviewer fix | 23 Dec 08:14 | 08:14 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 28-hardening | 1 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 24 Dec 00:44 | 03:15 | 151 | no Gemini | no Gemini | no Gemini | no Gemini | none | failed: The worker stopped with exit code 124. |
| 28-hardening | 2 | opencode opencode-go/deepseek-v4.1-flash (GitHub) | worker | 24 Dec 10:44 | 17:10 | 386 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 28-hardening | 3 | cloud reviewer (Claude) | reviewer fix | 24 Dec 21:57 | 21:57 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 28-hardening | 4 | cloud reviewer (Claude) | reviewer fix | 25 Dec 00:19 | 00:19 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 28-hardening | 5 | cloud reviewer (Claude) | reviewer fix | 25 Dec 02:09 | 02:09 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 28-hardening | 6 | cloud reviewer (Claude) | reviewer fix | 25 Dec 03:23 | 03:23 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |
| 28-hardening | 7 | cloud reviewer (Claude) | reviewer fix | 25 Dec 05:23 | 05:23 | 0 | no Gemini | no Gemini | no Gemini | no Gemini | none | ok |

## Totals per task

Weekly Gemini % used, added up over the task's rounds. Shared readings are counted for each task that ran,
so the column adds up to more than the real total.

| Task | Gemini rounds | Gemini minutes | Weekly used | Other rounds |
|---|---|---|---|---|
| 01-foundation | 3 | 14 | 3% | 0 |
| 02-database | 4 | 37 | 6% | 0 |
| 03-design-shell | 2 | 21 | 6% | 0 |
| 04-accounts | 2 | 25 | 6% | 0 |
| 05-uploads | 3 | 25 | 7% | 0 |
| 06-ai-core | 2 | 18 | 6% | 0 |
| 07-projects-home | 0 | 0 | 0% | 3 |
| 08-ai-expert | 3 | 28 | 16% | 2 |
| 09-academy-basics | 2 | 32 | 8% | 0 |
| 10-identification | 0 | 0 | 0% | 4 |
| 11-documents | 4 | 32 | 14% | 0 |
| 12-manual-search | 0 | 0 | 0% | 6 |
| 13-safety-claims | 0 | 0 | 0% | 7 |
| 14-guide-engine | 0 | 0 | 0% | 4 |
| 15-workspace | 0 | 0 | 0% | 3 |
| 16-visuals | 0 | 0 | 0% | 3 |
| 17-live-assistant | 0 | 0 | 0% | 2 |
| 18-records-memory | 0 | 0 | 0% | 2 |
| 19-irrigation | 0 | 0 | 0% | 3 |
| 20-five-industries | 0 | 0 | 0% | 3 |
| 21-academy-full | 0 | 0 | 0% | 4 |
| 22-skills | 0 | 0 | 0% | 2 |
| 23-regional | 0 | 0 | 0% | 3 |
| 24-global-search | 0 | 0 | 0% | 3 |
| 25-community | 0 | 0 | 0% | 2 |
| 26-moderation | 0 | 0 | 0% | 3 |
| 27-studio-plans | 0 | 0 | 0% | 3 |
| 28-hardening | 0 | 0 | 0% | 7 |
| 29-fix-library | 0 | 0 | 0% | 2 |
| 30-lessons-automotive-1-2 | 3 | 72 | 31% | 1 |
| 32-lessons-plumbing-1-2 | 4 | 79 | 30% | 1 |
| 59-lesson-kit | 0 | 0 | 0% | 5 |
| 60-arabic-font | 0 | 0 | 0% | 1 |
| 61-font-choice | 0 | 0 | 0% | 3 |
| 62-lesson-media | 0 | 0 | 0% | 2 |
| 63-lesson-editor | 0 | 0 | 0% | 2 |
| 64-lesson-pictures | 0 | 0 | 0% | 3 |
| 65-lesson-picture-slots | 0 | 0 | 0% | 1 |

## OpenCode tokens per task

Added up from the "OpenCode usage:" line each OpenCode run (worker attempt or tester) writes, from 16 December 2026
on; older rounds have none. "All tokens" includes the cached context the model re-reads at every step;
"New tokens" is input + output + reasoning only. Cost is OpenCode's own figure; on the Go plan it may be 0,
because use is counted against the plan's allowance instead.

| Task | OpenCode runs | All tokens | New tokens | Cost reported (USD) |
|---|---|---|---|---|
| 15-workspace | 10 | 132,449,766 | 4,058,214 | 0.0000 |
| 16-visuals | 9 | 126,710,386 | 2,501,490 | 1.0958 |
| 17-live-assistant | 8 | 119,355,385 | 2,389,369 | 1.3987 |
| 18-records-memory | 8 | 96,145,539 | 1,745,283 | 0.8589 |
| 19-irrigation | 9 | 106,110,570 | 2,377,194 | 1.1962 |
| 20-five-industries | 4 | 107,154,574 | 1,798,158 | 0.7954 |
| 21-academy-full | 5 | 191,761,337 | 2,653,497 | 1.3536 |
| 22-skills | 10 | 221,549,894 | 2,899,910 | 1.5427 |
| 23-regional | 4 | 155,516,161 | 1,859,457 | 1.0199 |
| 24-global-search | 7 | 191,881,432 | 2,329,304 | 1.3076 |
| 25-community | 5 | 182,688,989 | 3,024,733 | 0.0000 |
| 26-moderation | 6 | 327,093,111 | 4,936,055 | 0.0000 |
| 27-studio-plans | 6 | 752,368,479 | 6,425,695 | 0.0000 |
| 28-hardening | 14 | 1,001,992,221 | 8,865,565 | 0.0000 |
| 29-fix-library | 8 | 168,835,703 | 2,546,423 | 1.2612 |
| 64-lesson-pictures | 4 | 106,364,865 | 1,531,969 | 0.7880 |
| 65-lesson-picture-slots | 5 | 37,055,029 | 1,428,277 | 0.4578 |
