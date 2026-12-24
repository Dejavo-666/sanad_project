# Your role: the one review of task 28

One review of the whole task, as for any other app task; the review request has the general rules. What is different here:
1. **Take in Gemini's guides.** Bring `docs/GUIDE.en.md` and `docs/GUIDE.ar.md` from the content pull request over the placeholders. Check them against `CONTENT-BRIEF.md` and follow the English guide word for word on the running app; check that the Arabic one says the same and uses the app's own Arabic names. If the pull request is not there or its checks have not passed, use `VERDICT: NOT TESTED` and say that the guides are missing.
2. **Look at the seams** between the parts: files that more than one builder changed, the "For the joining builder" lists in REPORT.md (was each point done?), and files with clash markers left.
3. **Look for things that fell between two chairs:** go once through "Done when" and builder notes 2 to 13 of `BRIEF.md` and check that each point was built by somebody.
4. **Run `npm audit --omit=dev`** (the builders could not) and complete `docs/SECURITY.md` as builder note 12 says.
5. **Count mistakes by role.** End the review, before the Run usage line, with one line: `Built in parts: findings app=<n>, around=<n>, joining=<n>, clashes=<n>`. The owner decides from it whether two builders are worth it again.
