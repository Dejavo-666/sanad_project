# Sanad: edge cases for the senior tester

Apply every item that fits the task. Add your own. Each line is a kind of input the code must handle as the brief and PLAN.md say.

## Numbers, units and quantities
- Units written in many ways: "230 volts", "230V", "230 V", "230v", "230 فولت", "٢٣٠ فولت", "0.23 kV".
- Decimal comma and point: "2,5 mm²" and "2.5 mm2" are the same; "1,000" may be a thousand or one.
- Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩) and Persian digits (۰۱۲۳۴۵۶۷۸۹) mixed with Latin digits; the Arabic decimal separator "٫".
- A number inside a longer one: "25" must not match "125", "2.5", "250" or "25.4".
- Ranges and tolerances: "10-12 Nm", "10–12 Nm", "10 to 12", "12 ±0.5", "max. 16 A", "≤ 16A".
- Signs and symbols: minus vs dash vs en dash, "×" vs "x" in sizes, "°C" vs "º C", "Ω", "µF" vs "uF", "m³/h".
- Zero, negative, very large values, missing unit, a unit with no number.

## Text and language
- Arabic and English in the same sentence; right-to-left marks, tatweel ("ـ"), diacritics (harakat), alef forms (أ إ آ ا), taa marbuta and haa (ة ه), yaa and alef maqsura (ي ى).
- Unicode look-alikes: NFKC forms, full-width digits, non-breaking and zero-width spaces, curly vs straight quotes.
- Words that contain a trigger word but mean something else ("gasket", "gas station", "cable tie" for a cable rule). Indirect wording that means a dangerous job ("smells like rotten eggs near the cooker").
- Empty strings, only spaces, very long text (100,000 characters), emoji, HTML or script tags in user text, SQL-like text.
- Hyphenation at line ends in documents ("tight-\nening"), text split across pages.

## People and data
- A second user must never see, change or delete another user's projects, documents, facts or answers (check every new route and service function with a different user id).
- Missing or deleted things: a project, product or document that was deleted; a fact whose document is gone; an id that does not exist; an id of the wrong type.
- Repeated actions: the same request twice, double-clicks, two requests at once on the same project.

## AI answers (the AI is a fake in tests)
- The AI returns malformed JSON, extra fields, missing fields, the wrong types, an empty answer, a refusal, a time-out, or a far too long answer.
- The AI tries to lower a safety level, invents a number not in any document, cites a page that does not exist, or answers in the wrong language.
- The AI is unavailable or the daily budget is used up: the feature must fall back as the brief says.

## Safety (the rule that matters most)
- No dangerous job may get a lower level than its rule, whatever the AI says and whatever language or wording is used.
- Professional-only jobs must never show step-by-step instructions for the dangerous part.
- Emergency information must be correct for the country or say "Call your local emergency number".

## Pages and screens (only where the task has them)
- Arabic layout is right-to-left; numbers and units stay readable; phone width 375 px.
- Every new button and field has a label in both languages; nothing is shown only in English.
