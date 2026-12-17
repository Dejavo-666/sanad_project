# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `45999b5`

## Files changed by this task so far

```
 projects/sanad/product/content/regions/countries.json                       | 251 ++++++++++++++
 projects/sanad/product/content/regions/currencies.json                      | 157 +++++++++
 projects/sanad/product/db/migrations/0007_accounts.sql                      |   4 +
 projects/sanad/product/messages/ar/accounts.json                            | 143 ++++++++
 projects/sanad/product/messages/en/accounts.json                            | 143 ++++++++
 projects/sanad/product/scripts/reset-password.ts                            | 185 ++++++++++
 projects/sanad/product/src/app/[locale]/(app)/home/page.tsx                 | 143 ++++++++
 projects/sanad/product/src/app/[locale]/(app)/layout.tsx                    |  21 +-
 projects/sanad/product/src/app/[locale]/(app)/onboarding/page.tsx           |  40 +++
 projects/sanad/product/src/app/[locale]/(app)/profile/page.tsx              |  33 ++
 projects/sanad/product/src/app/[locale]/(public)/sign-in/page.tsx           |  31 ++
 projects/sanad/product/src/app/[locale]/(public)/sign-up/page.tsx           |  31 ++
 projects/sanad/product/src/app/[locale]/page.tsx                            |  40 +--
 projects/sanad/product/src/app/api/account/export/route.ts                  |  16 +
 projects/sanad/product/src/app/api/account/route.ts                         |  24 ++
 projects/sanad/product/src/app/api/auth/[...all]/route.ts                   | 273 +++++++++++++++
 projects/sanad/product/src/app/api/profile/route.ts                         |  16 +
 projects/sanad/product/src/config/nav.ts                                    |   2 +-
 projects/sanad/product/src/db/schema/accounts.ts                            |   2 +
 projects/sanad/product/src/lib/auth-client.ts                               |   5 +
 projects/sanad/product/src/modules/academy/user-data.ts                     |   4 +
 projects/sanad/product/src/modules/accounts/components/CountryPicker.tsx    | 141 ++++++++
 projects/sanad/product/src/modules/accounts/components/OnboardingWizard.tsx | 412 ++++++++++++++++++++++
 projects/sanad/product/src/modules/accounts/components/ProfileView.tsx      | 675 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/accounts/components/SignInForm.tsx       | 196 +++++++++++
 projects/sanad/product/src/modules/accounts/components/SignUpForm.tsx       | 225 ++++++++++++
 projects/sanad/product/src/modules/accounts/export-registry.ts              | 100 ++++++
 projects/sanad/product/src/modules/accounts/service.ts                      | 315 +++++++++++++++++
 projects/sanad/product/src/modules/accounts/types.ts                        | 173 +++++++++
 projects/sanad/product/src/modules/accounts/user-data.ts                    |   8 +
 projects/sanad/product/src/modules/community/user-data.ts                   |   4 +
 projects/sanad/product/src/modules/documents/user-data.ts                   |   4 +
 projects/sanad/product/src/modules/expert/user-data.ts                      |   4 +
 projects/sanad/product/src/modules/farm/user-data.ts                        |   4 +
 projects/sanad/product/src/modules/guides/user-data.ts                      |   4 +
 projects/sanad/product/src/modules/projects/user-data.ts                    |   4 +
 projects/sanad/product/src/modules/records/user-data.ts                     |   4 +
 projects/sanad/product/src/modules/regions/user-data.ts                     |   4 +
 projects/sanad/product/src/modules/skills/user-data.ts                      |   4 +
 projects/sanad/product/src/modules/uploads/user-data.ts                     |   4 +
 projects/sanad/product/src/server/audit.ts                                  |  29 ++
 projects/sanad/product/src/server/auth-instance.ts                          | 129 +++++++
 projects/sanad/product/src/server/auth.ts                                   | 173 +++++++++
 projects/sanad/product/src/server/http.ts                                   | 315 +++++++++++++++++
 projects/sanad/product/src/server/rate-limit.ts                             |  94 +++++
 projects/sanad/product/tests/e2e/accounts.spec.ts                           | 288 +++++++++++++++
 projects/sanad/product/tests/e2e/helpers.ts                                 |  77 ++++
 projects/sanad/product/tests/e2e/smoke.spec.ts                              |  56 +--
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        | 378 ++++++++++++++++++++
 projects/sanad/product/tests/unit/accounts/http.test.ts                     | 297 ++++++++++++++++
 projects/sanad/product/tests/unit/accounts/rate-limit.test.ts               |  53 +++
 projects/sanad/product/tests/unit/accounts/regions.test.ts                  |  61 ++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 53 files changed, 5753 insertions(+), 47 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/regions/countries.json b/projects/sanad/product/content/regions/countries.json
new file mode 100644
index 0000000..8b1559b
--- /dev/null
+++ b/projects/sanad/product/content/regions/countries.json
@@ -0,0 +1,251 @@
+[
+  { "code": "JO", "name": { "en": "Jordan", "ar": "الأردن" }, "defaultCurrency": "JOD", "defaultUnits": "metric" },
+  { "code": "AF", "name": { "en": "Afghanistan", "ar": "أفغانستان" }, "defaultCurrency": "AFN", "defaultUnits": "metric" },
+  { "code": "AX", "name": { "en": "Åland Islands", "ar": "جزر آلاند" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "AL", "name": { "en": "Albania", "ar": "ألبانيا" }, "defaultCurrency": "ALL", "defaultUnits": "metric" },
+  { "code": "DZ", "name": { "en": "Algeria", "ar": "الجزائر" }, "defaultCurrency": "DZD", "defaultUnits": "metric" },
+  { "code": "AS", "name": { "en": "American Samoa", "ar": "ساموا الأمريكية" }, "defaultCurrency": "USD", "defaultUnits": "metric" },
+  { "code": "AD", "name": { "en": "Andorra", "ar": "أندورا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "AO", "name": { "en": "Angola", "ar": "أنغولا" }, "defaultCurrency": "AOA", "defaultUnits": "metric" },
+  { "code": "AI", "name": { "en": "Anguilla", "ar": "أنغويلا" }, "defaultCurrency": "XCD", "defaultUnits": "metric" },
+  { "code": "AQ", "name": { "en": "Antarctica", "ar": "أنتاركتيكا" }, "defaultCurrency": "USD", "defaultUnits": "metric" },
+  { "code": "AG", "name": { "en": "Antigua and Barbuda", "ar": "أنتيغوا وبربودا" }, "defaultCurrency": "XCD", "defaultUnits": "metric" },
+  { "code": "AR", "name": { "en": "Argentina", "ar": "الأرجنتين" }, "defaultCurrency": "ARS", "defaultUnits": "metric" },
+  { "code": "AM", "name": { "en": "Armenia", "ar": "أرمينيا" }, "defaultCurrency": "AMD", "defaultUnits": "metric" },
+  { "code": "AW", "name": { "en": "Aruba", "ar": "أروبا" }, "defaultCurrency": "AWG", "defaultUnits": "metric" },
+  { "code": "AU", "name": { "en": "Australia", "ar": "أستراليا" }, "defaultCurrency": "AUD", "defaultUnits": "metric" },
+  { "code": "AT", "name": { "en": "Austria", "ar": "النمسا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "AZ", "name": { "en": "Azerbaijan", "ar": "أذربيجان" }, "defaultCurrency": "AZN", "defaultUnits": "metric" },
+  { "code": "BS", "name": { "en": "Bahamas", "ar": "جزر البهاما" }, "defaultCurrency": "BSD", "defaultUnits": "metric" },
+  { "code": "BH", "name": { "en": "Bahrain", "ar": "البحرين" }, "defaultCurrency": "BHD", "defaultUnits": "metric" },
+  { "code": "BD", "name": { "en": "Bangladesh", "ar": "بنغلاديش" }, "defaultCurrency": "BDT", "defaultUnits": "metric" },
+  { "code": "BB", "name": { "en": "Barbados", "ar": "بربادوس" }, "defaultCurrency": "BBD", "defaultUnits": "metric" },
+  { "code": "BY", "name": { "en": "Belarus", "ar": "بيلاروس" }, "defaultCurrency": "BYN", "defaultUnits": "metric" },
+  { "code": "BE", "name": { "en": "Belgium", "ar": "بلجيكا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "BZ", "name": { "en": "Belize", "ar": "بليز" }, "defaultCurrency": "BZD", "defaultUnits": "metric" },
+  { "code": "BJ", "name": { "en": "Benin", "ar": "بنين" }, "defaultCurrency": "XOF", "defaultUnits": "metric" },
+  { "code": "BM", "name": { "en": "Bermuda", "ar": "برمودا" }, "defaultCurrency": "BMD", "defaultUnits": "metric" },
+  { "code": "BT", "name": { "en": "Bhutan", "ar": "بوتان" }, "defaultCurrency": "BTN", "defaultUnits": "metric" },
+  { "code": "BO", "name": { "en": "Bolivia", "ar": "بوليفيا" }, "defaultCurrency": "BOB", "defaultUnits": "metric" },
+  { "code": "BQ", "name": { "en": "Bonaire, Sint Eustatius and Saba", "ar": "الجزر الكاريبية الهولندية" }, "defaultCurrency": "USD", "defaultUnits": "metric" },
+  { "code": "BA", "name": { "en": "Bosnia and Herzegovina", "ar": "البوسنة والهرسك" }, "defaultCurrency": "BAM", "defaultUnits": "metric" },
+  { "code": "BW", "name": { "en": "Botswana", "ar": "بوتسوانا" }, "defaultCurrency": "BWP", "defaultUnits": "metric" },
+  { "code": "BV", "name": { "en": "Bouvet Island", "ar": "جزيرة بوفيه" }, "defaultCurrency": "NOK", "defaultUnits": "metric" },
+  { "code": "BR", "name": { "en": "Brazil", "ar": "البرازيل" }, "defaultCurrency": "BRL", "defaultUnits": "metric" },
+  { "code": "IO", "name": { "en": "British Indian Ocean Territory", "ar": "إقليم المحيط الهندي البريطاني" }, "defaultCurrency": "USD", "defaultUnits": "metric" },
+  { "code": "BN", "name": { "en": "Brunei", "ar": "بروناي" }, "defaultCurrency": "BND", "defaultUnits": "metric" },
+  { "code": "BG", "name": { "en": "Bulgaria", "ar": "بلغاريا" }, "defaultCurrency": "BGN", "defaultUnits": "metric" },
+  { "code": "BF", "name": { "en": "Burkina Faso", "ar": "بوركينا فاسو" }, "defaultCurrency": "XOF", "defaultUnits": "metric" },
+  { "code": "BI", "name": { "en": "Burundi", "ar": "بوروندي" }, "defaultCurrency": "BIF", "defaultUnits": "metric" },
+  { "code": "CV", "name": { "en": "Cabo Verde", "ar": "الرأس الأخضر" }, "defaultCurrency": "CVE", "defaultUnits": "metric" },
+  { "code": "KH", "name": { "en": "Cambodia", "ar": "كمبوديا" }, "defaultCurrency": "KHR", "defaultUnits": "metric" },
+  { "code": "CM", "name": { "en": "Cameroon", "ar": "الكاميرون" }, "defaultCurrency": "XAF", "defaultUnits": "metric" },
+  { "code": "CA", "name": { "en": "Canada", "ar": "كندا" }, "defaultCurrency": "CAD", "defaultUnits": "metric" },
+  { "code": "KY", "name": { "en": "Cayman Islands", "ar": "جزر كايمان" }, "defaultCurrency": "KYD", "defaultUnits": "metric" },
+  { "code": "CF", "name": { "en": "Central African Republic", "ar": "جمهورية أفريقيا الوسطى" }, "defaultCurrency": "XAF", "defaultUnits": "metric" },
+  { "code": "TD", "name": { "en": "Chad", "ar": "تشاد" }, "defaultCurrency": "XAF", "defaultUnits": "metric" },
+  { "code": "CL", "name": { "en": "Chile", "ar": "تشيلي" }, "defaultCurrency": "CLP", "defaultUnits": "metric" },
+  { "code": "CN", "name": { "en": "China", "ar": "الصين" }, "defaultCurrency": "CNY", "defaultUnits": "metric" },
+  { "code": "CX", "name": { "en": "Christmas Island", "ar": "جزيرة كريسماس" }, "defaultCurrency": "AUD", "defaultUnits": "metric" },
+  { "code": "CC", "name": { "en": "Cocos (Keeling) Islands", "ar": "جزر كوكوس" }, "defaultCurrency": "AUD", "defaultUnits": "metric" },
+  { "code": "CO", "name": { "en": "Colombia", "ar": "كولومبيا" }, "defaultCurrency": "COP", "defaultUnits": "metric" },
+  { "code": "KM", "name": { "en": "Comoros", "ar": "جزر القمر" }, "defaultCurrency": "KMF", "defaultUnits": "metric" },
+  { "code": "CG", "name": { "en": "Congo", "ar": "الكونغو" }, "defaultCurrency": "XAF", "defaultUnits": "metric" },
+  { "code": "CD", "name": { "en": "Congo (Democratic Republic)", "ar": "جمهورية الكونغو الديمقراطية" }, "defaultCurrency": "CDF", "defaultUnits": "metric" },
+  { "code": "CK", "name": { "en": "Cook Islands", "ar": "جزر كوك" }, "defaultCurrency": "NZD", "defaultUnits": "metric" },
+  { "code": "CR", "name": { "en": "Costa Rica", "ar": "كوستاريكا" }, "defaultCurrency": "CRC", "defaultUnits": "metric" },
+  { "code": "CI", "name": { "en": "Côte d'Ivoire", "ar": "ساحل العاج" }, "defaultCurrency": "XOF", "defaultUnits": "metric" },
+  { "code": "HR", "name": { "en": "Croatia", "ar": "كرواتيا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "CU", "name": { "en": "Cuba", "ar": "كوبا" }, "defaultCurrency": "CUP", "defaultUnits": "metric" },
+  { "code": "CW", "name": { "en": "Curaçao", "ar": "كوراساو" }, "defaultCurrency": "XCG", "defaultUnits": "metric" },
+  { "code": "CY", "name": { "en": "Cyprus", "ar": "قبرص" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "CZ", "name": { "en": "Czechia", "ar": "التشيك" }, "defaultCurrency": "CZK", "defaultUnits": "metric" },
+  { "code": "DK", "name": { "en": "Denmark", "ar": "الدنمارك" }, "defaultCurrency": "DKK", "defaultUnits": "metric" },
+  { "code": "DJ", "name": { "en": "Djibouti", "ar": "جيبوتي" }, "defaultCurrency": "DJF", "defaultUnits": "metric" },
+  { "code": "DM", "name": { "en": "Dominica", "ar": "دومينيكا" }, "defaultCurrency": "XCD", "defaultUnits": "metric" },
+  { "code": "DO", "name": { "en": "Dominican Republic", "ar": "جمهورية الدومينيكان" }, "defaultCurrency": "DOP", "defaultUnits": "metric" },
+  { "code": "EC", "name": { "en": "Ecuador", "ar": "الإكوادور" }, "defaultCurrency": "USD", "defaultUnits": "metric" },
+  { "code": "EG", "name": { "en": "Egypt", "ar": "مصر" }, "defaultCurrency": "EGP", "defaultUnits": "metric" },
+  { "code": "SV", "name": { "en": "El Salvador", "ar": "السلفادور" }, "defaultCurrency": "USD", "defaultUnits": "metric" },
+  { "code": "GQ", "name": { "en": "Equatorial Guinea", "ar": "غينيا الاستوائية" }, "defaultCurrency": "XAF", "defaultUnits": "metric" },
+  { "code": "ER", "name": { "en": "Eritrea", "ar": "إريتريا" }, "defaultCurrency": "ERN", "defaultUnits": "metric" },
+  { "code": "EE", "name": { "en": "Estonia", "ar": "إستونيا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "SZ", "name": { "en": "Eswatini", "ar": "إسواتيني" }, "defaultCurrency": "SZL", "defaultUnits": "metric" },
+  { "code": "ET", "name": { "en": "Ethiopia", "ar": "إثيوبيا" }, "defaultCurrency": "ETB", "defaultUnits": "metric" },
+  { "code": "FK", "name": { "en": "Falkland Islands", "ar": "جزر فوكلاند" }, "defaultCurrency": "FKP", "defaultUnits": "metric" },
+  { "code": "FO", "name": { "en": "Faroe Islands", "ar": "جزر فارو" }, "defaultCurrency": "DKK", "defaultUnits": "metric" },
+  { "code": "FJ", "name": { "en": "Fiji", "ar": "فيجي" }, "defaultCurrency": "FJD", "defaultUnits": "metric" },
+  { "code": "FI", "name": { "en": "Finland", "ar": "فنلندا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "FR", "name": { "en": "France", "ar": "فرنسا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "GF", "name": { "en": "French Guiana", "ar": "غويانا الفرنسية" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "PF", "name": { "en": "French Polynesia", "ar": "بولينيزيا الفرنسية" }, "defaultCurrency": "XPF", "defaultUnits": "metric" },
+  { "code": "TF", "name": { "en": "French Southern Territories", "ar": "الأقاليم الجنوبية الفرنسية" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "GA", "name": { "en": "Gabon", "ar": "الغابون" }, "defaultCurrency": "XAF", "defaultUnits": "metric" },
+  { "code": "GM", "name": { "en": "Gambia", "ar": "غامبيا" }, "defaultCurrency": "GMD", "defaultUnits": "metric" },
+  { "code": "GE", "name": { "en": "Georgia", "ar": "جورجيا" }, "defaultCurrency": "GEL", "defaultUnits": "metric" },
+  { "code": "DE", "name": { "en": "Germany", "ar": "ألمانيا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "GH", "name": { "en": "Ghana", "ar": "غانا" }, "defaultCurrency": "GHS", "defaultUnits": "metric" },
+  { "code": "GI", "name": { "en": "Gibraltar", "ar": "جبل طارق" }, "defaultCurrency": "GIP", "defaultUnits": "metric" },
+  { "code": "GR", "name": { "en": "Greece", "ar": "اليونان" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "GL", "name": { "en": "Greenland", "ar": "غرينلاند" }, "defaultCurrency": "DKK", "defaultUnits": "metric" },
+  { "code": "GD", "name": { "en": "Grenada", "ar": "غرينادا" }, "defaultCurrency": "XCD", "defaultUnits": "metric" },
+  { "code": "GP", "name": { "en": "Guadeloupe", "ar": "غوادلوب" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "GU", "name": { "en": "Guam", "ar": "غوام" }, "defaultCurrency": "USD", "defaultUnits": "metric" },
+  { "code": "GT", "name": { "en": "Guatemala", "ar": "غواتيمالا" }, "defaultCurrency": "GTQ", "defaultUnits": "metric" },
+  { "code": "GG", "name": { "en": "Guernsey", "ar": "غيرنزي" }, "defaultCurrency": "GBP", "defaultUnits": "metric" },
+  { "code": "GN", "name": { "en": "Guinea", "ar": "غينيا" }, "defaultCurrency": "GNF", "defaultUnits": "metric" },
+  { "code": "GW", "name": { "en": "Guinea-Bissau", "ar": "غينيا بيساو" }, "defaultCurrency": "XOF", "defaultUnits": "metric" },
+  { "code": "GY", "name": { "en": "Guyana", "ar": "غيانا" }, "defaultCurrency": "GYD", "defaultUnits": "metric" },
+  { "code": "HT", "name": { "en": "Haiti", "ar": "هايتي" }, "defaultCurrency": "HTG", "defaultUnits": "metric" },
+  { "code": "HM", "name": { "en": "Heard Island and McDonald Islands", "ar": "جزيرة هيرد وجزر ماكدونالد" }, "defaultCurrency": "AUD", "defaultUnits": "metric" },
+  { "code": "VA", "name": { "en": "Holy See", "ar": "الفاتيكان" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "HN", "name": { "en": "Honduras", "ar": "هندوراس" }, "defaultCurrency": "HNL", "defaultUnits": "metric" },
+  { "code": "HK", "name": { "en": "Hong Kong", "ar": "هونغ كونغ" }, "defaultCurrency": "HKD", "defaultUnits": "metric" },
+  { "code": "HU", "name": { "en": "Hungary", "ar": "المجر" }, "defaultCurrency": "HUF", "defaultUnits": "metric" },
+  { "code": "IS", "name": { "en": "Iceland", "ar": "آيسلندا" }, "defaultCurrency": "ISK", "defaultUnits": "metric" },
+  { "code": "IN", "name": { "en": "India", "ar": "الهند" }, "defaultCurrency": "INR", "defaultUnits": "metric" },
+  { "code": "ID", "name": { "en": "Indonesia", "ar": "إندونيسيا" }, "defaultCurrency": "IDR", "defaultUnits": "metric" },
+  { "code": "IR", "name": { "en": "Iran", "ar": "إيران" }, "defaultCurrency": "IRR", "defaultUnits": "metric" },
+  { "code": "IQ", "name": { "en": "Iraq", "ar": "العراق" }, "defaultCurrency": "IQD", "defaultUnits": "metric" },
+  { "code": "IE", "name": { "en": "Ireland", "ar": "أيرلندا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "IM", "name": { "en": "Isle of Man", "ar": "جزيرة مان" }, "defaultCurrency": "GBP", "defaultUnits": "metric" },
+  { "code": "IL", "name": { "en": "Israel", "ar": "إسرائيل" }, "defaultCurrency": "ILS", "defaultUnits": "metric" },
+  { "code": "IT", "name": { "en": "Italy", "ar": "إيطاليا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "JM", "name": { "en": "Jamaica", "ar": "جامايكا" }, "defaultCurrency": "JMD", "defaultUnits": "metric" },
+  { "code": "JP", "name": { "en": "Japan", "ar": "اليابان" }, "defaultCurrency": "JPY", "defaultUnits": "metric" },
+  { "code": "JE", "name": { "en": "Jersey", "ar": "جيرزي" }, "defaultCurrency": "GBP", "defaultUnits": "metric" },
+  { "code": "KZ", "name": { "en": "Kazakhstan", "ar": "كازاخستان" }, "defaultCurrency": "KZT", "defaultUnits": "metric" },
+  { "code": "KE", "name": { "en": "Kenya", "ar": "كينيا" }, "defaultCurrency": "KES", "defaultUnits": "metric" },
+  { "code": "KI", "name": { "en": "Kiribati", "ar": "كيريباتي" }, "defaultCurrency": "AUD", "defaultUnits": "metric" },
+  { "code": "KP", "name": { "en": "Korea (North)", "ar": "كوريا الشمالية" }, "defaultCurrency": "KPW", "defaultUnits": "metric" },
+  { "code": "KR", "name": { "en": "Korea (South)", "ar": "كوريا الجنوبية" }, "defaultCurrency": "KRW", "defaultUnits": "metric" },
+  { "code": "KW", "name": { "en": "Kuwait", "ar": "الكويت" }, "defaultCurrency": "KWD", "defaultUnits": "metric" },
+  { "code": "KG", "name": { "en": "Kyrgyzstan", "ar": "قيرغيزستان" }, "defaultCurrency": "KGS", "defaultUnits": "metric" },
+  { "code": "LA", "name": { "en": "Laos", "ar": "لاوس" }, "defaultCurrency": "LAK", "defaultUnits": "metric" },
+  { "code": "LV", "name": { "en": "Latvia", "ar": "لاتفيا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "LB", "name": { "en": "Lebanon", "ar": "لبنان" }, "defaultCurrency": "LBP", "defaultUnits": "metric" },
+  { "code": "LS", "name": { "en": "Lesotho", "ar": "ليسوتو" }, "defaultCurrency": "LSL", "defaultUnits": "metric" },
+  { "code": "LR", "name": { "en": "Liberia", "ar": "ليبيريا" }, "defaultCurrency": "LRD", "defaultUnits": "imperial" },
+  { "code": "LY", "name": { "en": "Libya", "ar": "ليبيا" }, "defaultCurrency": "LYD", "defaultUnits": "metric" },
+  { "code": "LI", "name": { "en": "Liechtenstein", "ar": "ليختنشتاين" }, "defaultCurrency": "CHF", "defaultUnits": "metric" },
+  { "code": "LT", "name": { "en": "Lithuania", "ar": "ليتوانيا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "LU", "name": { "en": "Luxembourg", "ar": "لوكسمبورغ" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "MO", "name": { "en": "Macao", "ar": "ماكاو" }, "defaultCurrency": "MOP", "defaultUnits": "metric" },
+  { "code": "MG", "name": { "en": "Madagascar", "ar": "مدغشقر" }, "defaultCurrency": "MGA", "defaultUnits": "metric" },
+  { "code": "MW", "name": { "en": "Malawi", "ar": "مالاوي" }, "defaultCurrency": "MWK", "defaultUnits": "metric" },
+  { "code": "MY", "name": { "en": "Malaysia", "ar": "ماليزيا" }, "defaultCurrency": "MYR", "defaultUnits": "metric" },
+  { "code": "MV", "name": { "en": "Maldives", "ar": "المالديف" }, "defaultCurrency": "MVR", "defaultUnits": "metric" },
+  { "code": "ML", "name": { "en": "Mali", "ar": "مالي" }, "defaultCurrency": "XOF", "defaultUnits": "metric" },
+  { "code": "MT", "name": { "en": "Malta", "ar": "مالطا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "MH", "name": { "en": "Marshall Islands", "ar": "جزر مارشال" }, "defaultCurrency": "USD", "defaultUnits": "metric" },
+  { "code": "MQ", "name": { "en": "Martinique", "ar": "مارتينيك" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "MR", "name": { "en": "Mauritania", "ar": "موريتانيا" }, "defaultCurrency": "MRU", "defaultUnits": "metric" },
+  { "code": "MU", "name": { "en": "Mauritius", "ar": "موريشيوس" }, "defaultCurrency": "MUR", "defaultUnits": "metric" },
+  { "code": "YT", "name": { "en": "Mayotte", "ar": "مايوت" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "MX", "name": { "en": "Mexico", "ar": "المكسيك" }, "defaultCurrency": "MXN", "defaultUnits": "metric" },
+  { "code": "FM", "name": { "en": "Micronesia", "ar": "ميكرونيزيا" }, "defaultCurrency": "USD", "defaultUnits": "metric" },
+  { "code": "MD", "name": { "en": "Moldova", "ar": "مولدوفا" }, "defaultCurrency": "MDL", "defaultUnits": "metric" },
+  { "code": "MC", "name": { "en": "Monaco", "ar": "موناكو" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "MN", "name": { "en": "Mongolia", "ar": "منغوليا" }, "defaultCurrency": "MNT", "defaultUnits": "metric" },
+  { "code": "ME", "name": { "en": "Montenegro", "ar": "الجبل الأسود" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "MS", "name": { "en": "Montserrat", "ar": "مونتسرات" }, "defaultCurrency": "XCD", "defaultUnits": "metric" },
+  { "code": "MA", "name": { "en": "Morocco", "ar": "المغرب" }, "defaultCurrency": "MAD", "defaultUnits": "metric" },
+  { "code": "MZ", "name": { "en": "Mozambique", "ar": "موزمبيق" }, "defaultCurrency": "MZN", "defaultUnits": "metric" },
+  { "code": "MM", "name": { "en": "Myanmar", "ar": "ميانمار" }, "defaultCurrency": "MMK", "defaultUnits": "imperial" },
+  { "code": "NA", "name": { "en": "Namibia", "ar": "ناميبيا" }, "defaultCurrency": "NAD", "defaultUnits": "metric" },
+  { "code": "NR", "name": { "en": "Nauru", "ar": "ناورو" }, "defaultCurrency": "AUD", "defaultUnits": "metric" },
+  { "code": "NP", "name": { "en": "Nepal", "ar": "نيبال" }, "defaultCurrency": "NPR", "defaultUnits": "metric" },
+  { "code": "NL", "name": { "en": "Netherlands", "ar": "هولندا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "NC", "name": { "en": "New Caledonia", "ar": "كاليدونيا الجديدة" }, "defaultCurrency": "XPF", "defaultUnits": "metric" },
+  { "code": "NZ", "name": { "en": "New Zealand", "ar": "نيوزيلندا" }, "defaultCurrency": "NZD", "defaultUnits": "metric" },
+  { "code": "NI", "name": { "en": "Nicaragua", "ar": "نيكاراغوا" }, "defaultCurrency": "NIO", "defaultUnits": "metric" },
+  { "code": "NE", "name": { "en": "Niger", "ar": "النيجر" }, "defaultCurrency": "XOF", "defaultUnits": "metric" },
+  { "code": "NG", "name": { "en": "Nigeria", "ar": "نيجيريا" }, "defaultCurrency": "NGN", "defaultUnits": "metric" },
+  { "code": "NU", "name": { "en": "Niue", "ar": "نيوي" }, "defaultCurrency": "NZD", "defaultUnits": "metric" },
+  { "code": "NF", "name": { "en": "Norfolk Island", "ar": "جزيرة نورفولك" }, "defaultCurrency": "AUD", "defaultUnits": "metric" },
+  { "code": "MK", "name": { "en": "North Macedonia", "ar": "مقدونيا الشمالية" }, "defaultCurrency": "MKD", "defaultUnits": "metric" },
+  { "code": "MP", "name": { "en": "Northern Mariana Islands", "ar": "جزر ماريانا الشمالية" }, "defaultCurrency": "USD", "defaultUnits": "metric" },
+  { "code": "NO", "name": { "en": "Norway", "ar": "النرويج" }, "defaultCurrency": "NOK", "defaultUnits": "metric" },
+  { "code": "OM", "name": { "en": "Oman", "ar": "عُمان" }, "defaultCurrency": "OMR", "defaultUnits": "metric" },
+  { "code": "PK", "name": { "en": "Pakistan", "ar": "باكستان" }, "defaultCurrency": "PKR", "defaultUnits": "metric" },
+  { "code": "PW", "name": { "en": "Palau", "ar": "بالاو" }, "defaultCurrency": "USD", "defaultUnits": "metric" },
+  { "code": "PS", "name": { "en": "Palestine", "ar": "فلسطين" }, "defaultCurrency": "JOD", "defaultUnits": "metric" },
+  { "code": "PA", "name": { "en": "Panama", "ar": "بنما" }, "defaultCurrency": "PAB", "defaultUnits": "metric" },
+  { "code": "PG", "name": { "en": "Papua New Guinea", "ar": "بابوا غينيا الجديدة" }, "defaultCurrency": "PGK", "defaultUnits": "metric" },
+  { "code": "PY", "name": { "en": "Paraguay", "ar": "باراغواي" }, "defaultCurrency": "PYG", "defaultUnits": "metric" },
+  { "code": "PE", "name": { "en": "Peru", "ar": "بيرو" }, "defaultCurrency": "PEN", "defaultUnits": "metric" },
+  { "code": "PH", "name": { "en": "Philippines", "ar": "الفلبين" }, "defaultCurrency": "PHP", "defaultUnits": "metric" },
+  { "code": "PN", "name": { "en": "Pitcairn", "ar": "جزر بيتكيرن" }, "defaultCurrency": "NZD", "defaultUnits": "metric" },
+  { "code": "PL", "name": { "en": "Poland", "ar": "بولندا" }, "defaultCurrency": "PLN", "defaultUnits": "metric" },
+  { "code": "PT", "name": { "en": "Portugal", "ar": "البرتغال" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "PR", "name": { "en": "Puerto Rico", "ar": "بورتوريكو" }, "defaultCurrency": "USD", "defaultUnits": "metric" },
+  { "code": "QA", "name": { "en": "Qatar", "ar": "قطر" }, "defaultCurrency": "QAR", "defaultUnits": "metric" },
+  { "code": "RE", "name": { "en": "Réunion", "ar": "لا ريونيون" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "RO", "name": { "en": "Romania", "ar": "رومانيا" }, "defaultCurrency": "RON", "defaultUnits": "metric" },
+  { "code": "RU", "name": { "en": "Russia", "ar": "روسيا" }, "defaultCurrency": "RUB", "defaultUnits": "metric" },
+  { "code": "RW", "name": { "en": "Rwanda", "ar": "رواندا" }, "defaultCurrency": "RWF", "defaultUnits": "metric" },
+  { "code": "BL", "name": { "en": "Saint Barthélemy", "ar": "سان بارتيلمي" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "SH", "name": { "en": "Saint Helena, Ascension and Tristan da Cunha", "ar": "سانت هيلينا" }, "defaultCurrency": "SHP", "defaultUnits": "metric" },
+  { "code": "KN", "name": { "en": "Saint Kitts and Nevis", "ar": "سانت كيتس ونيفيس" }, "defaultCurrency": "XCD", "defaultUnits": "metric" },
+  { "code": "LC", "name": { "en": "Saint Lucia", "ar": "سانت لوسيا" }, "defaultCurrency": "XCD", "defaultUnits": "metric" },
+  { "code": "MF", "name": { "en": "Saint Martin", "ar": "سان مارتن" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "PM", "name": { "en": "Saint Pierre and Miquelon", "ar": "سان بيير وميكلون" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "VC", "name": { "en": "Saint Vincent and the Grenadines", "ar": "سانت فينسنت والغرينادين" }, "defaultCurrency": "XCD", "defaultUnits": "metric" },
+  { "code": "WS", "name": { "en": "Samoa", "ar": "ساموا" }, "defaultCurrency": "WST", "defaultUnits": "metric" },
+  { "code": "SM", "name": { "en": "San Marino", "ar": "سان مارينو" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "ST", "name": { "en": "São Tomé and Príncipe", "ar": "ساو تومي وبرينسيبي" }, "defaultCurrency": "STN", "defaultUnits": "metric" },
+  { "code": "SA", "name": { "en": "Saudi Arabia", "ar": "المملكة العربية السعودية" }, "defaultCurrency": "SAR", "defaultUnits": "metric" },
+  { "code": "SN", "name": { "en": "Senegal", "ar": "السنغال" }, "defaultCurrency": "XOF", "defaultUnits": "metric" },
+  { "code": "RS", "name": { "en": "Serbia", "ar": "صربيا" }, "defaultCurrency": "RSD", "defaultUnits": "metric" },
+  { "code": "SC", "name": { "en": "Seychelles", "ar": "سيشل" }, "defaultCurrency": "SCR", "defaultUnits": "metric" },
+  { "code": "SL", "name": { "en": "Sierra Leone", "ar": "سيراليون" }, "defaultCurrency": "SLE", "defaultUnits": "metric" },
+  { "code": "SG", "name": { "en": "Singapore", "ar": "سنغافورة" }, "defaultCurrency": "SGD", "defaultUnits": "metric" },
+  { "code": "SX", "name": { "en": "Sint Maarten", "ar": "سينت مارتن" }, "defaultCurrency": "XCG", "defaultUnits": "metric" },
+  { "code": "SK", "name": { "en": "Slovakia", "ar": "سلوفاكيا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "SI", "name": { "en": "Slovenia", "ar": "سلوفينيا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "SB", "name": { "en": "Solomon Islands", "ar": "جزر سليمان" }, "defaultCurrency": "SBD", "defaultUnits": "metric" },
+  { "code": "SO", "name": { "en": "Somalia", "ar": "الصومال" }, "defaultCurrency": "SOS", "defaultUnits": "metric" },
+  { "code": "ZA", "name": { "en": "South Africa", "ar": "جنوب أفريقيا" }, "defaultCurrency": "ZAR", "defaultUnits": "metric" },
+  { "code": "GS", "name": { "en": "South Georgia and the South Sandwich Islands", "ar": "جورجيا الجنوبية وجزر ساندويتش الجنوبية" }, "defaultCurrency": "GBP", "defaultUnits": "metric" },
+  { "code": "SS", "name": { "en": "South Sudan", "ar": "جنوب السودان" }, "defaultCurrency": "SSP", "defaultUnits": "metric" },
+  { "code": "ES", "name": { "en": "Spain", "ar": "إسبانيا" }, "defaultCurrency": "EUR", "defaultUnits": "metric" },
+  { "code": "LK", "name": { "en": "Sri Lanka", "ar": "سريلانكا" }, "defaultCurrency": "LKR", "defaultUnits": "metric" },
+  { "code": "SD", "name": { "en": "Sudan", "ar": "السودان" }, "defaultCurrency": "SDG", "defaultUnits": "metric" },
+  { "code": "SR", "name": { "en": "Suriname", "ar": "سورينام" }, "defaultCurrency": "SRD", "defaultUnits": "metric" },
+  { "code": "SJ", "name": { "en": "Svalbard and Jan Mayen", "ar": "سفالبارد ويان ماين" }, "defaultCurrency": "NOK", "defaultUnits": "metric" },
+  { "code": "SE", "name": { "en": "Sweden", "ar": "السويد" }, "defaultCurrency": "SEK", "defaultUnits": "metric" },
+  { "code": "CH", "name": { "en": "Switzerland", "ar": "سويسرا" }, "defaultCurrency": "CHF", "defaultUnits": "metric" },
+  { "code": "SY", "name": { "en": "Syria", "ar": "سوريا" }, "defaultCurrency": "SYP", "defaultUnits": "metric" },
+  { "code": "TW", "name": { "en": "Taiwan", "ar": "تايوان" }, "defaultCurrency": "TWD", "defaultUnits": "metric" },
+  { "code": "TJ", "name": { "en": "Tajikistan", "ar": "طاجيكستان" }, "defaultCurrency": "TJS", "defaultUnits": "metric" },
+  { "code": "TZ", "name": { "en": "Tanzania", "ar": "تنزانيا" }, "defaultCurrency": "TZS", "defaultUnits": "metric" },
+  { "code": "TH", "name": { "en": "Thailand", "ar": "تايلند" }, "defaultCurrency": "THB", "defaultUnits": "metric" },
+  { "code": "TL", "name": { "en": "Timor-Leste", "ar": "تيمور الشرقية" }, "defaultCurrency": "USD", "defaultUnits": "metric" },
+  { "code": "TG", "name": { "en": "Togo", "ar": "توغو" }, "defaultCurrency": "XOF", "defaultUnits": "metric" },
+  { "code": "TK", "name": { "en": "Tokelau", "ar": "توكيلاو" }, "defaultCurrency": "NZD", "defaultUnits": "metric" },
+  { "code": "TO", "name": { "en": "Tonga", "ar": "تونغا" }, "defaultCurrency": "TOP", "defaultUnits": "metric" },
+  { "code": "TT", "name": { "en": "Trinidad and Tobago", "ar": "ترينيداد وتوباغو" }, "defaultCurrency": "TTD", "defaultUnits": "metric" },
+  { "code": "TN", "name": { "en": "Tunisia", "ar": "تونس" }, "defaultCurrency": "TND", "defaultUnits": "metric" },
+  { "code": "TR", "name": { "en": "Türkiye", "ar": "تركيا" }, "defaultCurrency": "TRY", "defaultUnits": "metric" },
+  { "code": "TM", "name": { "en": "Turkmenistan", "ar": "تركمانستان" }, "defaultCurrency": "TMT", "defaultUnits": "metric" },
+  { "code": "TC", "name": { "en": "Turks and Caicos Islands", "ar": "جزر توركس وكايكوس" }, "defaultCurrency": "USD", "defaultUnits": "metric" },
+  { "code": "TV", "name": { "en": "Tuvalu", "ar": "توفالو" }, "defaultCurrency": "AUD", "defaultUnits": "metric" },
+  { "code": "UG", "name": { "en": "Uganda", "ar": "أوغندا" }, "defaultCurrency": "UGX", "defaultUnits": "metric" },
+  { "code": "UA", "name": { "en": "Ukraine", "ar": "أوكرانيا" }, "defaultCurrency": "UAH", "defaultUnits": "metric" },
+  { "code": "AE", "name": { "en": "United Arab Emirates", "ar": "الإمارات العربية المتحدة" }, "defaultCurrency": "AED", "defaultUnits": "metric" },
+  { "code": "GB", "name": { "en": "United Kingdom", "ar": "المملكة المتحدة" }, "defaultCurrency": "GBP", "defaultUnits": "metric" },
+  { "code": "US", "name": { "en": "United States", "ar": "الولايات المتحدة" }, "defaultCurrency": "USD", "defaultUnits": "imperial" },
+  { "code": "UM", "name": { "en": "United States Minor Outlying Islands", "ar": "جزر الولايات المتحدة النائية" }, "defaultCurrency": "USD", "defaultUnits": "imperial" },
+  { "code": "UY", "name": { "en": "Uruguay", "ar": "أوروغواي" }, "defaultCurrency": "UYU", "defaultUnits": "metric" },
+  { "code": "UZ", "name": { "en": "Uzbekistan", "ar": "أوزبكستان" }, "defaultCurrency": "UZS", "defaultUnits": "metric" },
+  { "code": "VU", "name": { "en": "Vanuatu", "ar": "فانواتو" }, "defaultCurrency": "VUV", "defaultUnits": "metric" },
+  { "code": "VE", "name": { "en": "Venezuela", "ar": "فنزويلا" }, "defaultCurrency": "VES", "defaultUnits": "metric" },
+  { "code": "VN", "name": { "en": "Vietnam", "ar": "فيتنام" }, "defaultCurrency": "VND", "defaultUnits": "metric" },
+  { "code": "VG", "name": { "en": "Virgin Islands (British)", "ar": "جزر العذراء البريطانية" }, "defaultCurrency": "USD", "defaultUnits": "metric" },
+  { "code": "VI", "name": { "en": "Virgin Islands (U.S.)", "ar": "جزر العذراء الأمريكية" }, "defaultCurrency": "USD", "defaultUnits": "imperial" },
+  { "code": "WF", "name": { "en": "Wallis and Futuna", "ar": "واليس وفوتونا" }, "defaultCurrency": "XPF", "defaultUnits": "metric" },
+  { "code": "EH", "name": { "en": "Western Sahara", "ar": "الصحراء الغربية" }, "defaultCurrency": "MAD", "defaultUnits": "metric" },
+  { "code": "YE", "name": { "en": "Yemen", "ar": "اليمن" }, "defaultCurrency": "YER", "defaultUnits": "metric" },
+  { "code": "ZM", "name": { "en": "Zambia", "ar": "زامبيا" }, "defaultCurrency": "ZMW", "defaultUnits": "metric" },
+  { "code": "ZW", "name": { "en": "Zimbabwe", "ar": "زيمبابوي" }, "defaultCurrency": "ZWG", "defaultUnits": "metric" }
+]
diff --git a/projects/sanad/product/content/regions/currencies.json b/projects/sanad/product/content/regions/currencies.json
new file mode 100644
index 0000000..76aaaf0
--- /dev/null
+++ b/projects/sanad/product/content/regions/currencies.json
@@ -0,0 +1,157 @@
+[
+  { "code": "JOD", "symbol": "JD", "minorUnits": 3, "name": { "en": "Jordanian Dinar", "ar": "الدينار الأردني" } },
+  { "code": "USD", "symbol": "$", "minorUnits": 2, "name": { "en": "US Dollar", "ar": "الدولار الأمريكي" } },
+  { "code": "EUR", "symbol": "€", "minorUnits": 2, "name": { "en": "Euro", "ar": "اليورو" } },
+  { "code": "GBP", "symbol": "£", "minorUnits": 2, "name": { "en": "British Pound", "ar": "الجنيه الإسترليني" } },
+  { "code": "SAR", "symbol": "SAR", "minorUnits": 2, "name": { "en": "Saudi Riyal", "ar": "الريال السعودي" } },
+  { "code": "AED", "symbol": "AED", "minorUnits": 2, "name": { "en": "UAE Dirham", "ar": "الدرهم الإماراتي" } },
+  { "code": "KWD", "symbol": "KD", "minorUnits": 3, "name": { "en": "Kuwaiti Dinar", "ar": "الدينار الكويتي" } },
+  { "code": "BHD", "symbol": "BD", "minorUnits": 3, "name": { "en": "Bahraini Dinar", "ar": "الدينار البحريني" } },
+  { "code": "OMR", "symbol": "OMR", "minorUnits": 3, "name": { "en": "Omani Rial", "ar": "الريال العماني" } },
+  { "code": "QAR", "symbol": "QAR", "minorUnits": 2, "name": { "en": "Qatari Riyal", "ar": "الريال القطري" } },
+  { "code": "EGP", "symbol": "EGP", "minorUnits": 2, "name": { "en": "Egyptian Pound", "ar": "الجنيه المصري" } },
+  { "code": "TND", "symbol": "TND", "minorUnits": 3, "name": { "en": "Tunisian Dinar", "ar": "الدينار التونسي" } },
+  { "code": "LYD", "symbol": "LYD", "minorUnits": 3, "name": { "en": "Libyan Dinar", "ar": "الدينار الليبي" } },
+  { "code": "IQD", "symbol": "IQD", "minorUnits": 3, "name": { "en": "Iraqi Dinar", "ar": "الدينار العراقي" } },
+  { "code": "LBP", "symbol": "LBP", "minorUnits": 2, "name": { "en": "Lebanese Pound", "ar": "الليرة اللبنانية" } },
+  { "code": "SYP", "symbol": "SYP", "minorUnits": 2, "name": { "en": "Syrian Pound", "ar": "الليرة السورية" } },
+  { "code": "YER", "symbol": "YER", "minorUnits": 2, "name": { "en": "Yemeni Rial", "ar": "الريال اليمني" } },
+  { "code": "MAD", "symbol": "MAD", "minorUnits": 2, "name": { "en": "Moroccan Dirham", "ar": "الدرهم المغربي" } },
+  { "code": "DZD", "symbol": "DZD", "minorUnits": 2, "name": { "en": "Algerian Dinar", "ar": "الدينار الجزائري" } },
+  { "code": "SDG", "symbol": "SDG", "minorUnits": 2, "name": { "en": "Sudanese Pound", "ar": "الجنيه السوداني" } },
+  { "code": "MRU", "symbol": "MRU", "minorUnits": 2, "name": { "en": "Mauritanian Ouguiya", "ar": "الأوقية الموريتانية" } },
+  { "code": "SOS", "symbol": "SOS", "minorUnits": 2, "name": { "en": "Somali Shilling", "ar": "الشلن الصومالي" } },
+  { "code": "DJF", "symbol": "DJF", "minorUnits": 0, "name": { "en": "Djiboutian Franc", "ar": "الفرنك الجيبوتي" } },
+  { "code": "KMF", "symbol": "KMF", "minorUnits": 0, "name": { "en": "Comorian Franc", "ar": "الفرنك القمري" } },
+  { "code": "ILS", "symbol": "₪", "minorUnits": 2, "name": { "en": "Israeli New Shekel", "ar": "الشيكل الجديد" } },
+  { "code": "TRY", "symbol": "₺", "minorUnits": 2, "name": { "en": "Turkish Lira", "ar": "الليرة التركية" } },
+  { "code": "AFN", "symbol": "AFN", "minorUnits": 2, "name": { "en": "Afghan Afghani", "ar": "الأفغاني" } },
+  { "code": "ALL", "symbol": "ALL", "minorUnits": 2, "name": { "en": "Albanian Lek", "ar": "الليك الألباني" } },
+  { "code": "AMD", "symbol": "AMD", "minorUnits": 2, "name": { "en": "Armenian Dram", "ar": "الدرام الأرميني" } },
+  { "code": "ANG", "symbol": "ANG", "minorUnits": 2, "name": { "en": "Netherlands Antillean Guilder", "ar": "غيلدر جزر الأنتيل" } },
+  { "code": "AOA", "symbol": "AOA", "minorUnits": 2, "name": { "en": "Angolan Kwanza", "ar": "الكوانزا الأنغولية" } },
+  { "code": "ARS", "symbol": "ARS", "minorUnits": 2, "name": { "en": "Argentine Peso", "ar": "البيزو الأرجنتيني" } },
+  { "code": "AUD", "symbol": "A$", "minorUnits": 2, "name": { "en": "Australian Dollar", "ar": "الدولار الأسترالي" } },
+  { "code": "AWG", "symbol": "AWG", "minorUnits": 2, "name": { "en": "Aruban Florin", "ar": "الفلورين الأروبي" } },
+  { "code": "AZN", "symbol": "AZN", "minorUnits": 2, "name": { "en": "Azerbaijani Manat", "ar": "المانات الأذربيجاني" } },
+  { "code": "BAM", "symbol": "BAM", "minorUnits": 2, "name": { "en": "Bosnia-Herzegovina Convertible Mark", "ar": "المارك البوسني القابل للتحويل" } },
+  { "code": "BBD", "symbol": "BBD", "minorUnits": 2, "name": { "en": "Barbadian Dollar", "ar": "دولار بربادوس" } },
+  { "code": "BDT", "symbol": "৳", "minorUnits": 2, "name": { "en": "Bangladeshi Taka", "ar": "التاكا البنغلاديشية" } },
+  { "code": "BGN", "symbol": "BGN", "minorUnits": 2, "name": { "en": "Bulgarian Lev", "ar": "الليف البلغاري" } },
+  { "code": "BIF", "symbol": "BIF", "minorUnits": 0, "name": { "en": "Burundian Franc", "ar": "الفرنك البوروندي" } },
+  { "code": "BMD", "symbol": "BMD", "minorUnits": 2, "name": { "en": "Bermudian Dollar", "ar": "دولار برمودا" } },
+  { "code": "BND", "symbol": "BND", "minorUnits": 2, "name": { "en": "Brunei Dollar", "ar": "دولار بروناي" } },
+  { "code": "BOB", "symbol": "BOB", "minorUnits": 2, "name": { "en": "Bolivian Boliviano", "ar": "البوليفيانو البوليفي" } },
+  { "code": "BRL", "symbol": "R$", "minorUnits": 2, "name": { "en": "Brazilian Real", "ar": "الريال البرازيلي" } },
+  { "code": "BSD", "symbol": "BSD", "minorUnits": 2, "name": { "en": "Bahamian Dollar", "ar": "دولار الباهاماس" } },
+  { "code": "BTN", "symbol": "BTN", "minorUnits": 2, "name": { "en": "Bhutanese Ngultrum", "ar": "النولتروم البوتاني" } },
+  { "code": "BWP", "symbol": "BWP", "minorUnits": 2, "name": { "en": "Botswanan Pula", "ar": "البولا البوتسوانية" } },
+  { "code": "BYN", "symbol": "BYN", "minorUnits": 2, "name": { "en": "Belarusian Ruble", "ar": "الروبل البيلاروسي" } },
+  { "code": "BZD", "symbol": "BZD", "minorUnits": 2, "name": { "en": "Belize Dollar", "ar": "دولار بليز" } },
+  { "code": "CAD", "symbol": "C$", "minorUnits": 2, "name": { "en": "Canadian Dollar", "ar": "الدولار الكندي" } },
+  { "code": "CDF", "symbol": "CDF", "minorUnits": 2, "name": { "en": "Congolese Franc", "ar": "الفرنك الكونغولي" } },
+  { "code": "CHF", "symbol": "CHF", "minorUnits": 2, "name": { "en": "Swiss Franc", "ar": "الفرنك السويسري" } },
+  { "code": "CLP", "symbol": "CLP", "minorUnits": 0, "name": { "en": "Chilean Peso", "ar": "البيزو التشيلي" } },
+  { "code": "CNY", "symbol": "¥", "minorUnits": 2, "name": { "en": "Chinese Yuan", "ar": "اليوان الصيني" } },
+  { "code": "COP", "symbol": "COP", "minorUnits": 2, "name": { "en": "Colombian Peso", "ar": "البيزو الكولومبي" } },
+  { "code": "CRC", "symbol": "₡", "minorUnits": 2, "name": { "en": "Costa Rican Colón", "ar": "الكولون الكوستاريكي" } },
+  { "code": "CUP", "symbol": "CUP", "minorUnits": 2, "name": { "en": "Cuban Peso", "ar": "البيزو الكوبي" } },
+  { "code": "CVE", "symbol": "CVE", "minorUnits": 2, "name": { "en": "Cape Verdean Escudo", "ar": "إسكودو الرأس الأخضر" } },
+  { "code": "CZK", "symbol": "Kč", "minorUnits": 2, "name": { "en": "Czech Koruna", "ar": "الكورونا التشيكية" } },
+  { "code": "DKK", "symbol": "kr", "minorUnits": 2, "name": { "en": "Danish Krone", "ar": "الكرونة الدنماركية" } },
+  { "code": "DOP", "symbol": "DOP", "minorUnits": 2, "name": { "en": "Dominican Peso", "ar": "بيزو الدومينيكان" } },
+  { "code": "ERN", "symbol": "ERN", "minorUnits": 2, "name": { "en": "Eritrean Nakfa", "ar": "الناكفا الإريترية" } },
+  { "code": "ETB", "symbol": "ETB", "minorUnits": 2, "name": { "en": "Ethiopian Birr", "ar": "البير الإثيوبي" } },
+  { "code": "FJD", "symbol": "FJD", "minorUnits": 2, "name": { "en": "Fijian Dollar", "ar": "الدولار الفيجي" } },
+  { "code": "FKP", "symbol": "FKP", "minorUnits": 2, "name": { "en": "Falkland Islands Pound", "ar": "جنيه جزر فوكلاند" } },
+  { "code": "GEL", "symbol": "₾", "minorUnits": 2, "name": { "en": "Georgian Lari", "ar": "اللاري الجورجي" } },
+  { "code": "GHS", "symbol": "₵", "minorUnits": 2, "name": { "en": "Ghanaian Cedi", "ar": "السيدي الغاني" } },
+  { "code": "GIP", "symbol": "GIP", "minorUnits": 2, "name": { "en": "Gibraltar Pound", "ar": "جنيه جبل طارق" } },
+  { "code": "GMD", "symbol": "GMD", "minorUnits": 2, "name": { "en": "Gambian Dalasi", "ar": "الدالاسي الغامبي" } },
+  { "code": "GNF", "symbol": "GNF", "minorUnits": 0, "name": { "en": "Guinean Franc", "ar": "الفرنك الغيني" } },
+  { "code": "GTQ", "symbol": "GTQ", "minorUnits": 2, "name": { "en": "Guatemalan Quetzal", "ar": "الكيتزال الغواتيمالي" } },
+  { "code": "GYD", "symbol": "GYD", "minorUnits": 2, "name": { "en": "Guyanese Dollar", "ar": "دولار غيانا" } },
+  { "code": "HKD", "symbol": "HK$", "minorUnits": 2, "name": { "en": "Hong Kong Dollar", "ar": "دولار هونغ كونغ" } },
+  { "code": "HNL", "symbol": "HNL", "minorUnits": 2, "name": { "en": "Honduran Lempira", "ar": "الليمبيرا الهندوراسية" } },
+  { "code": "HTG", "symbol": "HTG", "minorUnits": 2, "name": { "en": "Haitian Gourde", "ar": "الغورد الهايتي" } },
+  { "code": "HUF", "symbol": "Ft", "minorUnits": 2, "name": { "en": "Hungarian Forint", "ar": "الفورنت المجري" } },
+  { "code": "IDR", "symbol": "Rp", "minorUnits": 2, "name": { "en": "Indonesian Rupiah", "ar": "الروبية الإندونيسية" } },
+  { "code": "INR", "symbol": "₹", "minorUnits": 2, "name": { "en": "Indian Rupee", "ar": "الروبية الهندية" } },
+  { "code": "IRR", "symbol": "IRR", "minorUnits": 2, "name": { "en": "Iranian Rial", "ar": "الريال الإيراني" } },
+  { "code": "ISK", "symbol": "ISK", "minorUnits": 0, "name": { "en": "Icelandic Króna", "ar": "الكرونة الآيسلندية" } },
+  { "code": "JMD", "symbol": "JMD", "minorUnits": 2, "name": { "en": "Jamaican Dollar", "ar": "الدولار الجامايكي" } },
+  { "code": "JPY", "symbol": "¥", "minorUnits": 0, "name": { "en": "Japanese Yen", "ar": "الين الياباني" } },
+  { "code": "KES", "symbol": "KES", "minorUnits": 2, "name": { "en": "Kenyan Shilling", "ar": "الشلن الكيني" } },
+  { "code": "KGS", "symbol": "KGS", "minorUnits": 2, "name": { "en": "Kyrgystani Som", "ar": "السوم القيرغيزي" } },
+  { "code": "KHR", "symbol": "KHR", "minorUnits": 2, "name": { "en": "Cambodian Riel", "ar": "الريال الكمبودي" } },
+  { "code": "KPW", "symbol": "KPW", "minorUnits": 2, "name": { "en": "North Korean Won", "ar": "الوون الكوري الشمالي" } },
+  { "code": "KRW", "symbol": "₩", "minorUnits": 0, "name": { "en": "South Korean Won", "ar": "الوون الكوري الجنوبي" } },
+  { "code": "KYD", "symbol": "KYD", "minorUnits": 2, "name": { "en": "Cayman Islands Dollar", "ar": "دولار جزر كايمان" } },
+  { "code": "KZT", "symbol": "₸", "minorUnits": 2, "name": { "en": "Kazakhstani Tenge", "ar": "التنغي الكازاخستاني" } },
+  { "code": "LAK", "symbol": "LAK", "minorUnits": 2, "name": { "en": "Laotian Kip", "ar": "الكيب اللاوسي" } },
+  { "code": "LKR", "symbol": "LKR", "minorUnits": 2, "name": { "en": "Sri Lankan Rupee", "ar": "الروبية السريلانكية" } },
+  { "code": "LRD", "symbol": "LRD", "minorUnits": 2, "name": { "en": "Liberian Dollar", "ar": "الدولار الليبيري" } },
+  { "code": "LSL", "symbol": "LSL", "minorUnits": 2, "name": { "en": "Lesotho Loti", "ar": "اللوتي الليسوتي" } },
+  { "code": "MDL", "symbol": "MDL", "minorUnits": 2, "name": { "en": "Moldovan Leu", "ar": "الليو المولدوفي" } },
+  { "code": "MGA", "symbol": "MGA", "minorUnits": 2, "name": { "en": "Malagasy Ariary", "ar": "الأرياري الملغاشي" } },
+  { "code": "MKD", "symbol": "MKD", "minorUnits": 2, "name": { "en": "Macedonian Denar", "ar": "الدينار المقدوني" } },
+  { "code": "MMK", "symbol": "MMK", "minorUnits": 2, "name": { "en": "Myanmar Kyat", "ar": "الكيات الميانماري" } },
+  { "code": "MNT", "symbol": "₮", "minorUnits": 2, "name": { "en": "Mongolian Tugrik", "ar": "التوغريك المنغولي" } },
+  { "code": "MOP", "symbol": "MOP", "minorUnits": 2, "name": { "en": "Macanese Pataca", "ar": "باتاكا ماكاو" } },
+  { "code": "MUR", "symbol": "MUR", "minorUnits": 2, "name": { "en": "Mauritian Rupee", "ar": "الروبية الموريشيوسية" } },
+  { "code": "MVR", "symbol": "MVR", "minorUnits": 2, "name": { "en": "Maldivian Rufiyaa", "ar": "الروفيا المالديفية" } },
+  { "code": "MWK", "symbol": "MWK", "minorUnits": 2, "name": { "en": "Malawian Kwacha", "ar": "الكواشا المالاوية" } },
+  { "code": "MXN", "symbol": "MX$", "minorUnits": 2, "name": { "en": "Mexican Peso", "ar": "البيزو المكسيكي" } },
+  { "code": "MYR", "symbol": "RM", "minorUnits": 2, "name": { "en": "Malaysian Ringgit", "ar": "الرينغيت الماليزي" } },
+  { "code": "MZN", "symbol": "MZN", "minorUnits": 2, "name": { "en": "Mozambican Metical", "ar": "المتيكال الموزمبيقي" } },
+  { "code": "NAD", "symbol": "NAD", "minorUnits": 2, "name": { "en": "Namibian Dollar", "ar": "الدولار الناميبي" } },
+  { "code": "NGN", "symbol": "₦", "minorUnits": 2, "name": { "en": "Nigerian Naira", "ar": "النايرا النيجيرية" } },
+  { "code": "NIO", "symbol": "NIO", "minorUnits": 2, "name": { "en": "Nicaraguan Córdoba", "ar": "الكوردوبا النيكاراغوية" } },
+  { "code": "NOK", "symbol": "kr", "minorUnits": 2, "name": { "en": "Norwegian Krone", "ar": "الكرونة النرويجية" } },
+  { "code": "NPR", "symbol": "NPR", "minorUnits": 2, "name": { "en": "Nepalese Rupee", "ar": "الروبية النيبالية" } },
+  { "code": "NZD", "symbol": "NZ$", "minorUnits": 2, "name": { "en": "New Zealand Dollar", "ar": "الدولار النيوزيلندي" } },
+  { "code": "PAB", "symbol": "PAB", "minorUnits": 2, "name": { "en": "Panamanian Balboa", "ar": "البالبوا البنمي" } },
+  { "code": "PEN", "symbol": "S/", "minorUnits": 2, "name": { "en": "Peruvian Sol", "ar": "السول البيروفي" } },
+  { "code": "PGK", "symbol": "PGK", "minorUnits": 2, "name": { "en": "Papua New Guinean Kina", "ar": "الكينا البابوية" } },
+  { "code": "PHP", "symbol": "₱", "minorUnits": 2, "name": { "en": "Philippine Peso", "ar": "البيزو الفلبيني" } },
+  { "code": "PKR", "symbol": "Rs", "minorUnits": 2, "name": { "en": "Pakistani Rupee", "ar": "الروبية الباكستانية" } },
+  { "code": "PLN", "symbol": "zł", "minorUnits": 2, "name": { "en": "Polish Zloty", "ar": "الزلوتي البولندي" } },
+  { "code": "PYG", "symbol": "₲", "minorUnits": 0, "name": { "en": "Paraguayan Guarani", "ar": "الغواراني الباراغواياني" } },
+  { "code": "RON", "symbol": "RON", "minorUnits": 2, "name": { "en": "Romanian Leu", "ar": "الليو الروماني" } },
+  { "code": "RSD", "symbol": "RSD", "minorUnits": 2, "name": { "en": "Serbian Dinar", "ar": "الدينار الصربي" } },
+  { "code": "RUB", "symbol": "₽", "minorUnits": 2, "name": { "en": "Russian Ruble", "ar": "الروبل الروسي" } },
+  { "code": "RWF", "symbol": "RWF", "minorUnits": 0, "name": { "en": "Rwandan Franc", "ar": "الفرنك الرواندي" } },
+  { "code": "SBD", "symbol": "SBD", "minorUnits": 2, "name": { "en": "Solomon Islands Dollar", "ar": "دولار جزر سليمان" } },
+  { "code": "SCR", "symbol": "SCR", "minorUnits": 2, "name": { "en": "Seychellois Rupee", "ar": "الروبية السيشيلية" } },
+  { "code": "SEK", "symbol": "kr", "minorUnits": 2, "name": { "en": "Swedish Krona", "ar": "الكرونة السويدية" } },
+  { "code": "SGD", "symbol": "S$", "minorUnits": 2, "name": { "en": "Singapore Dollar", "ar": "الدولار السنغافوري" } },
+  { "code": "SHP", "symbol": "SHP", "minorUnits": 2, "name": { "en": "Saint Helena Pound", "ar": "جنيه سانت هيلينا" } },
+  { "code": "SLE", "symbol": "SLE", "minorUnits": 2, "name": { "en": "Sierra Leonean Leone", "ar": "الليون السيراليوني" } },
+  { "code": "SRD", "symbol": "SRD", "minorUnits": 2, "name": { "en": "Surinamese Dollar", "ar": "دولار سورينام" } },
+  { "code": "SSP", "symbol": "SSP", "minorUnits": 2, "name": { "en": "South Sudanese Pound", "ar": "جنيه جنوب السودان" } },
+  { "code": "STN", "symbol": "STN", "minorUnits": 2, "name": { "en": "São Tomé and Príncipe Dobra", "ar": "الدوبرا الساوتومية" } },
+  { "code": "SZL", "symbol": "SZL", "minorUnits": 2, "name": { "en": "Swazi Lilangeni", "ar": "الليلانغيني السوازيلندي" } },
+  { "code": "THB", "symbol": "฿", "minorUnits": 2, "name": { "en": "Thai Baht", "ar": "البات التايلندي" } },
+  { "code": "TJS", "symbol": "TJS", "minorUnits": 2, "name": { "en": "Tajikistani Somoni", "ar": "السوموني الطاجيكي" } },
+  { "code": "TMT", "symbol": "TMT", "minorUnits": 2, "name": { "en": "Turkmenistani Manat", "ar": "المانات التركمانستاني" } },
+  { "code": "TOP", "symbol": "TOP", "minorUnits": 2, "name": { "en": "Tongan Paʻanga", "ar": "البانغا التونغي" } },
+  { "code": "TTD", "symbol": "TTD", "minorUnits": 2, "name": { "en": "Trinidad and Tobago Dollar", "ar": "دولار ترينيداد وتوباغو" } },
+  { "code": "TWD", "symbol": "NT$", "minorUnits": 2, "name": { "en": "New Taiwan Dollar", "ar": "الدولار التايواني الجديد" } },
+  { "code": "TZS", "symbol": "TZS", "minorUnits": 2, "name": { "en": "Tanzanian Shilling", "ar": "الشلن التنزاني" } },
+  { "code": "UAH", "symbol": "₴", "minorUnits": 2, "name": { "en": "Ukrainian Hryvnia", "ar": "الهريفنيا الأوكرانية" } },
+  { "code": "UGX", "symbol": "UGX", "minorUnits": 0, "name": { "en": "Ugandan Shilling", "ar": "الشلن الأوغندي" } },
+  { "code": "UYU", "symbol": "UYU", "minorUnits": 2, "name": { "en": "Uruguayan Peso", "ar": "البيزو الأوروغواياني" } },
+  { "code": "UZS", "symbol": "UZS", "minorUnits": 2, "name": { "en": "Uzbekistani Som", "ar": "السوم الأوزبكستاني" } },
+  { "code": "VES", "symbol": "VES", "minorUnits": 2, "name": { "en": "Venezuelan Bolívar", "ar": "البوليفار الفنزويلي" } },
+  { "code": "VND", "symbol": "₫", "minorUnits": 0, "name": { "en": "Vietnamese Dong", "ar": "الدونغ الفيتنامي" } },
+  { "code": "VUV", "symbol": "VUV", "minorUnits": 0, "name": { "en": "Vanuatu Vatu", "ar": "الفاتو الفانواتي" } },
+  { "code": "WST", "symbol": "WST", "minorUnits": 2, "name": { "en": "Samoan Tala", "ar": "التالا الساموي" } },
+  { "code": "XAF", "symbol": "FCFA", "minorUnits": 0, "name": { "en": "Central African CFA Franc", "ar": "فرنك وسط أفريقيا" } },
+  { "code": "XCD", "symbol": "EC$", "minorUnits": 2, "name": { "en": "East Caribbean Dollar", "ar": "دولار شرق الكاريبي" } },
+  { "code": "XCG", "symbol": "Cg", "minorUnits": 2, "name": { "en": "Caribbean Guilder", "ar": "الغيلدر الكاريبي" } },
+  { "code": "XOF", "symbol": "CFA", "minorUnits": 0, "name": { "en": "West African CFA Franc", "ar": "فرنك غرب أفريقيا" } },
+  { "code": "XPF", "symbol": "CFP", "minorUnits": 0, "name": { "en": "CFP Franc", "ar": "فرنك باسيفيك" } },
+  { "code": "ZAR", "symbol": "R", "minorUnits": 2, "name": { "en": "South African Rand", "ar": "الراند الجنوب أفريقي" } },
+  { "code": "ZMW", "symbol": "ZMW", "minorUnits": 2, "name": { "en": "Zambian Kwacha", "ar": "الكواشا الزامبية" } },
+  { "code": "ZWG", "symbol": "ZWG", "minorUnits": 2, "name": { "en": "Zimbabwe Gold", "ar": "الذهب الزيمبابوي" } }
+]
diff --git a/projects/sanad/product/db/migrations/0007_accounts.sql b/projects/sanad/product/db/migrations/0007_accounts.sql
new file mode 100644
index 0000000..da31a04
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0007_accounts.sql
@@ -0,0 +1,4 @@
+-- Task 04: Add optional category interests to user profiles.
+
+ALTER TABLE user_profiles
+  ADD COLUMN interests jsonb NOT NULL DEFAULT '[]'::jsonb;
diff --git a/projects/sanad/product/messages/ar/accounts.json b/projects/sanad/product/messages/ar/accounts.json
new file mode 100644
index 0000000..ba534a6
--- /dev/null
+++ b/projects/sanad/product/messages/ar/accounts.json
@@ -0,0 +1,143 @@
+{
+  "auth": {
+    "invalidCredentials": "البريد الإلكتروني أو كلمة المرور غير صحيحة. يرجى التحقق من البيانات والمحاولة مرة أخرى.",
+    "adultConfirmationRequired": "يجب تأكيد أن عمرك 18 عامًا أو أكثر لإنشاء حساب.",
+    "emailAlreadyExists": "يوجد حساب مسجّل بهذا البريد الإلكتروني بالفعل. جرّب تسجيل الدخول بدلًا من ذلك.",
+    "passwordTooShort": "يجب أن تتكون كلمة المرور من 10 أحرف على الأقل.",
+    "passwordTooLong": "يجب ألا تتجاوز كلمة المرور 128 حرفًا.",
+    "unexpectedError": "تعذّر إتمام طلبك حاليًا. يرجى المحاولة مرة أخرى."
+  },
+  "signIn": {
+    "title": "تسجيل الدخول",
+    "subtitle": "تابع أعمال الصيانة والمشاريع والدروس في {brand}.",
+    "emailLabel": "البريد الإلكتروني",
+    "emailPlaceholder": "you@example.com",
+    "passwordLabel": "كلمة المرور",
+    "submit": "تسجيل الدخول",
+    "noAccount": "مستخدم جديد في {brand}؟",
+    "createAccount": "إنشاء حساب جديد",
+    "resetNoteTitle": "نسيت كلمة المرور؟",
+    "resetNoteBody": "لا يرسل هذا الإصدار المحلي رسائل بريد إلكتروني. اطلب من المسؤول إعادة تعيين كلمة مرورك باستخدام الأداة <codepath>scripts/reset-password.ts</codepath>."
+  },
+  "signUp": {
+    "title": "إنشاء حساب جديد",
+    "subtitle": "أنشئ حسابك في {brand} لحفظ مشاريعك ووثائقك وتقدّمك.",
+    "nameLabel": "الاسم",
+    "namePlaceholder": "مثال: ليلى منصور",
+    "emailLabel": "البريد الإلكتروني",
+    "emailPlaceholder": "you@example.com",
+    "passwordLabel": "كلمة المرور",
+    "passwordHint": "استخدم ما بين 10 و128 حرفًا.",
+    "adultLabel": "أؤكد أن عمري 18 عامًا أو أكثر",
+    "adultDescription": "صُمم سند للبالغين الذين ينفذون أعمالًا عملية ومهنية.",
+    "submit": "إنشاء الحساب",
+    "hasAccount": "لديك حساب بالفعل؟",
+    "signInLink": "تسجيل الدخول"
+  },
+  "onboarding": {
+    "eyebrow": "إعداد الحساب",
+    "title": "جهّز ملف ورشتك",
+    "subtitle": "أخبرنا بمكان عملك ووحدات القياس المفضلة لديك لتتوافق الإرشادات والأدوات مع احتياجاتك.",
+    "stepCounter": "الخطوة {step} من {total}",
+    "progressLabel": "تقدّم الإعداد",
+    "step1Title": "أين تتواجد؟",
+    "step1Description": "يقترح اختيار بلدك العملة ووحدات القياس الافتراضية تلقائيًا، ويمكنك تعديلهما في الخطوة التالية.",
+    "step2Title": "اللغة والوحدات والعملة",
+    "step2Description": "اختر كيف تفضل عرض التعليمات والقياسات والأسعار.",
+    "step3Title": "الخبرة والاهتمامات",
+    "step3Description": "ساعدنا على ضبط مستوى الشرح بما يناسب خبرتك. اختيار الاهتمامات اختياري.",
+    "countryLabel": "البلد",
+    "countrySearchLabel": "ابحث عن بلد",
+    "countrySearchPlaceholder": "اكتب اسم البلد أو رمزه...",
+    "countryNoResults": "لم يتم العثور على بلدان مطابقة.",
+    "countryRequired": "يرجى اختيار البلد للمتابعة.",
+    "cityLabel": "المدينة (اختياري)",
+    "cityPlaceholder": "مثال: عمّان",
+    "localeLabel": "لغة الواجهة",
+    "localeEn": "English",
+    "localeEnDesc": "واجهة باللغة الإنجليزية واتجاه من اليسار إلى اليمين.",
+    "localeAr": "العربية",
+    "localeArDesc": "واجهة باللغة العربية واتجاه من اليمين إلى اليسار.",
+    "unitsLabel": "وحدات القياس",
+    "unitsMetric": "متري",
+    "unitsMetricDesc": "مليمتر، متر، كيلوغرام، لتر، ودرجة مئوية °C.",
+    "unitsImperial": "إمبراطوري",
+    "unitsImperialDesc": "بوصة، قدم، رطل، غالون، ودرجة فهرنهايت °F.",
+    "currencyLabel": "العملة",
+    "currencyHint": "مقترحة بناءً على البلد الذي اخترته، ويمكنك تغييرها في أي وقت.",
+    "experienceLabel": "الخبرة العملية",
+    "experienceBeginner": "مبتدئ تمامًا",
+    "experienceBeginnerDesc": "في بداية الطريق؛ اشرح الأدوات والمصطلحات وفحوصات السلامة بوضوح.",
+    "experienceIntermediate": "خبرة متوسطة",
+    "experienceIntermediateDesc": "معتاد على الأدوات الشائعة وأعمال الصيانة اليومية.",
+    "experienceAdvanced": "ذو خبرة",
+    "experienceAdvancedDesc": "متمكن من العمل الفني وأبحث عن المواصفات الدقيقة والخطوات المنظمة.",
+    "interestsLabel": "المجالات التي تهمك (اختياري)",
+    "interestsHint": "اختر أي مجالات تعمل بها أو ترغب في تعلمها.",
+    "back": "السابق",
+    "next": "متابعة",
+    "finish": "إنهاء الإعداد"
+  },
+  "home": {
+    "eyebrow": "مساحة العمل",
+    "greeting": "مرحبًا، {name}",
+    "subtitle": "حسابك جاهز الآن. ستتوسع الصفحة الرئيسية لورشتك هنا مع إضافة الأدوات الجديدة.",
+    "summaryTitle": "إعداداتك الحالية",
+    "country": "البلد",
+    "city": "المدينة",
+    "notSet": "غير محدد",
+    "language": "اللغة",
+    "units": "الوحدات",
+    "currency": "العملة",
+    "experience": "الخبرة",
+    "manageProfile": "إدارة الملف الشخصي والإعدادات"
+  },
+  "profile": {
+    "eyebrow": "الحساب",
+    "title": "الملف الشخصي والإعدادات",
+    "description": "حدّث بياناتك الشخصية وإعدادات منطقتك وكلمة مرورك أو بيانات حسابك.",
+    "detailsTitle": "البيانات الشخصية والإعدادات الإقليمية",
+    "detailsDescription": "تُطبّق التغييرات على إرشاداتك وقياساتك ولغة الواجهة.",
+    "nameLabel": "الاسم",
+    "emailLabel": "البريد الإلكتروني",
+    "roleLabel": "دور الحساب",
+    "roles": {
+      "user": "عضو",
+      "reviewer": "مراجع",
+      "admin": "مسؤول"
+    },
+    "saveButton": "حفظ التغييرات",
+    "savedToastTitle": "تم تحديث الملف الشخصي",
+    "savedToastDescription": "تم حفظ إعدادات حسابك بنجاح.",
+    "passwordTitle": "تغيير كلمة المرور",
+    "passwordDescription": "اختر كلمة مرور قوية بين 10 و128 حرفًا. سيتم تسجيل الخروج من الجلسات الأخرى.",
+    "currentPasswordLabel": "كلمة المرور الحالية",
+    "newPasswordLabel": "كلمة المرور الجديدة",
+    "confirmPasswordLabel": "تأكيد كلمة المرور الجديدة",
+    "passwordMismatch": "كلمة المرور الجديدة وتأكيدها غير متطابقين.",
+    "passwordWrongCurrent": "كلمة المرور الحالية غير صحيحة.",
+    "passwordSubmit": "تحديث كلمة المرور",
+    "passwordUpdatedTitle": "تم تحديث كلمة المرور",
+    "passwordUpdatedDescription": "كلمة مرورك الجديدة فعّالة الآن وتم إنهاء الجلسات الأخرى.",
+    "sessionsTitle": "الجلسات",
+    "sessionsDescription": "سجّل الخروج من هذا المتصفح أو أنهِ جميع الجلسات النشطة على كل الأجهزة.",
+    "signOut": "تسجيل الخروج",
+    "signOutEverywhere": "تسجيل الخروج من جميع الأجهزة",
+    "dataTitle": "بياناتك",
+    "dataDescription": "نزّل نسخة JSON من ملفك الشخصي وسجلات حسابك في أي وقت.",
+    "downloadData": "تنزيل بياناتي",
+    "dangerTitle": "حذف الحساب",
+    "dangerDescription": "احذف حسابك وملفك الشخصي والسجلات المرتبطة به نهائيًا.",
+    "dangerNoticeTitle": "لا يمكن التراجع عن هذا الإجراء",
+    "dangerNoticeBody": "سيتم حذف جميع بياناتك الشخصية ومشاريعك نهائيًا. تبقى سجلات تكلفة الذكاء الاصطناعي مجهولة الهوية دون أي ارتباط بك.",
+    "deleteButton": "حذف حسابي",
+    "deleteDialogTitle": "تأكيد حذف الحساب",
+    "deleteDialogDescription": "أدخل كلمة مرورك واكتب {word} لحذف حسابك نهائيًا.",
+    "deletePasswordLabel": "كلمة المرور الحالية",
+    "deleteConfirmLabel": "اكتب {word} للتأكيد",
+    "deleteConfirmHint": "يمكنك كتابة حذف أو DELETE.",
+    "deleteConfirmButton": "حذف الحساب نهائيًا",
+    "deleteWrongPassword": "كلمة المرور التي أدخلتها غير صحيحة.",
+    "deleteInvalidWord": "اكتب {word} لتأكيد الحذف."
+  }
+}
diff --git a/projects/sanad/product/messages/en/accounts.json b/projects/sanad/product/messages/en/accounts.json
new file mode 100644
index 0000000..f3d6add
--- /dev/null
+++ b/projects/sanad/product/messages/en/accounts.json
@@ -0,0 +1,143 @@
+{
+  "auth": {
+    "invalidCredentials": "Invalid email or password. Please check your details and try again.",
+    "adultConfirmationRequired": "You must confirm that you are 18 or older to create an account.",
+    "emailAlreadyExists": "An account with this email already exists. Try signing in instead.",
+    "passwordTooShort": "Password must be at least 10 characters long.",
+    "passwordTooLong": "Password must be 128 characters or fewer.",
+    "unexpectedError": "We could not complete your request. Please try again."
+  },
+  "signIn": {
+    "title": "Sign in",
+    "subtitle": "Continue your repairs, projects, and lessons on {brand}.",
+    "emailLabel": "Email address",
+    "emailPlaceholder": "you@example.com",
+    "passwordLabel": "Password",
+    "submit": "Sign in",
+    "noAccount": "New to {brand}?",
+    "createAccount": "Create an account",
+    "resetNoteTitle": "Forgot your password?",
+    "resetNoteBody": "This local release does not send emails. Ask your administrator to reset your password using <codepath>scripts/reset-password.ts</codepath>."
+  },
+  "signUp": {
+    "title": "Create an account",
+    "subtitle": "Set up your {brand} account to save projects, documents, and progress.",
+    "nameLabel": "Your name",
+    "namePlaceholder": "e.g. Layla Mansour",
+    "emailLabel": "Email address",
+    "emailPlaceholder": "you@example.com",
+    "passwordLabel": "Password",
+    "passwordHint": "Use between 10 and 128 characters.",
+    "adultLabel": "I am 18 or older",
+    "adultDescription": "Sanad is designed for adults carrying out practical work.",
+    "submit": "Create account",
+    "hasAccount": "Already have an account?",
+    "signInLink": "Sign in"
+  },
+  "onboarding": {
+    "eyebrow": "Account setup",
+    "title": "Set up your workshop profile",
+    "subtitle": "Tell us where you work and how you measure so guides and tools match your setup.",
+    "stepCounter": "Step {step} of {total}",
+    "progressLabel": "Setup progress",
+    "step1Title": "Where are you located?",
+    "step1Description": "Choosing your country suggests your default currency and measurement units. You can adjust both in the next step.",
+    "step2Title": "Language, units, and currency",
+    "step2Description": "Pick how you want instructions, measurements, and prices displayed.",
+    "step3Title": "Experience and interests",
+    "step3Description": "Help us tailor explanations to your comfort level. Interests are optional.",
+    "countryLabel": "Country",
+    "countrySearchLabel": "Search countries",
+    "countrySearchPlaceholder": "Type a country name or code...",
+    "countryNoResults": "No matching countries found.",
+    "countryRequired": "Please choose your country to continue.",
+    "cityLabel": "City (optional)",
+    "cityPlaceholder": "e.g. Amman",
+    "localeLabel": "Interface language",
+    "localeEn": "English",
+    "localeEnDesc": "English interface and left-to-right layout.",
+    "localeAr": "العربية",
+    "localeArDesc": "Arabic interface and right-to-left layout.",
+    "unitsLabel": "Measurement units",
+    "unitsMetric": "Metric",
+    "unitsMetricDesc": "Millimetres, metres, kilograms, litres, and °C.",
+    "unitsImperial": "Imperial",
+    "unitsImperialDesc": "Inches, feet, pounds, gallons, and °F.",
+    "currencyLabel": "Currency",
+    "currencyHint": "Suggested from your selected country; you can change it at any time.",
+    "experienceLabel": "Practical experience",
+    "experienceBeginner": "New",
+    "experienceBeginnerDesc": "Just starting out. Explain tools, terms, and safety checks clearly.",
+    "experienceIntermediate": "Some experience",
+    "experienceIntermediateDesc": "Comfortable with common tools and everyday maintenance.",
+    "experienceAdvanced": "Experienced",
+    "experienceAdvancedDesc": "Confident with technical work and looking for exact specs and structured steps.",
+    "interestsLabel": "Areas you are interested in (optional)",
+    "interestsHint": "Select any fields you work on or want to learn.",
+    "back": "Back",
+    "next": "Continue",
+    "finish": "Finish setup"
+  },
+  "home": {
+    "eyebrow": "Workspace",
+    "greeting": "Welcome, {name}",
+    "subtitle": "Your account is ready. Your workshop home will expand here as new tools come online.",
+    "summaryTitle": "Your current settings",
+    "country": "Country",
+    "city": "City",
+    "notSet": "Not set",
+    "language": "Language",
+    "units": "Units",
+    "currency": "Currency",
+    "experience": "Experience",
+    "manageProfile": "Manage profile and settings"
+  },
+  "profile": {
+    "eyebrow": "Account",
+    "title": "Profile and settings",
+    "description": "Update your personal details, regional preferences, password, or account data.",
+    "detailsTitle": "Personal and regional settings",
+    "detailsDescription": "Changes apply across your guides, measurements, and interface.",
+    "nameLabel": "Name",
+    "emailLabel": "Email address",
+    "roleLabel": "Account role",
+    "roles": {
+      "user": "Member",
+      "reviewer": "Reviewer",
+      "admin": "Administrator"
+    },
+    "saveButton": "Save changes",
+    "savedToastTitle": "Profile updated",
+    "savedToastDescription": "Your account settings have been saved.",
+    "passwordTitle": "Change password",
+    "passwordDescription": "Choose a strong password between 10 and 128 characters. Other sessions will be signed out.",
+    "currentPasswordLabel": "Current password",
+    "newPasswordLabel": "New password",
+    "confirmPasswordLabel": "Confirm new password",
+    "passwordMismatch": "New password and confirmation do not match.",
+    "passwordWrongCurrent": "Your current password is incorrect.",
+    "passwordSubmit": "Update password",
+    "passwordUpdatedTitle": "Password updated",
+    "passwordUpdatedDescription": "Your new password is active and other sessions were signed out.",
+    "sessionsTitle": "Sessions",
+    "sessionsDescription": "Sign out on this browser or end every active session across all devices.",
+    "signOut": "Sign out",
+    "signOutEverywhere": "Sign out everywhere",
+    "dataTitle": "Your data",
+    "dataDescription": "Download a JSON copy of your profile and account records at any time.",
+    "downloadData": "Download my data",
+    "dangerTitle": "Delete account",
+    "dangerDescription": "Permanently remove your account, profile, and associated records.",
+    "dangerNoticeTitle": "This action cannot be undone",
+    "dangerNoticeBody": "All of your personal data and projects will be permanently deleted. Anonymous AI cost logs remain without any link to you.",
+    "deleteButton": "Delete my account",
+    "deleteDialogTitle": "Confirm account deletion",
+    "deleteDialogDescription": "Enter your password and type {word} to permanently delete your account.",
+    "deletePasswordLabel": "Current password",
+    "deleteConfirmLabel": "Type {word} to confirm",
+    "deleteConfirmHint": "You can type DELETE or حذف.",
+    "deleteConfirmButton": "Permanently delete account",
+    "deleteWrongPassword": "The password you entered is incorrect.",
+    "deleteInvalidWord": "Type {word} to confirm deletion."
+  }
+}
diff --git a/projects/sanad/product/scripts/reset-password.ts b/projects/sanad/product/scripts/reset-password.ts
new file mode 100644
index 0000000..bff0e63
--- /dev/null
+++ b/projects/sanad/product/scripts/reset-password.ts
@@ -0,0 +1,185 @@
+import crypto from 'node:crypto';
+import fs from 'node:fs';
+import path from 'node:path';
+import { fileURLToPath } from 'node:url';
+import { betterAuth } from 'better-auth';
+import { drizzleAdapter } from 'better-auth/adapters/drizzle';
+import { and, eq, sql } from 'drizzle-orm';
+import { closeDb, getDb, type Db } from '../src/db/client';
+import {
+  account,
+  auditLog,
+  session,
+  user,
+  verification,
+} from '../src/db/schema';
+import { getAuthSecret, getEnv } from '../src/lib/env';
+
+export type ResetPasswordResult =
+  | {
+      ok: true;
+      userId: string;
+      email: string;
+      newPassword: string;
+      sessionsRevoked: number;
+    }
+  | {
+      ok: false;
+      reason: 'user_not_found';
+      email: string;
+    };
+
+function generateRandomPassword(): string {
+  // 18 random bytes -> 24 base64url characters (within Better Auth's 10-128 requirement).
+  return crypto.randomBytes(18).toString('base64url');
+}
+
+export async function resetPasswordByEmail(
+  db: Db,
+  rawEmail: string,
+): Promise<ResetPasswordResult> {
+  const normalizedEmail = rawEmail.trim().toLowerCase();
+
+  const [foundUser] = await db
+    .select({ id: user.id, email: user.email })
+    .from(user)
+    .where(sql`lower(${user.email}) = ${normalizedEmail}`)
+    .limit(1);
+
+  if (!foundUser) {
+    return { ok: false, reason: 'user_not_found', email: rawEmail.trim() };
+  }
+
+  const env = getEnv();
+  const auth = betterAuth({
+    baseURL: env.APP_URL,
+    secret: getAuthSecret(),
+    trustedOrigins: [env.APP_URL],
+    database: drizzleAdapter(db, {
+      provider: 'pg',
+      schema: { user, session, account, verification },
+    }),
+    emailAndPassword: {
+      enabled: true,
+      minPasswordLength: 10,
+      maxPasswordLength: 128,
+    },
+  });
+
+  const newPassword = generateRandomPassword();
+  const ctx = await auth.$context;
+  const hashedPassword = await ctx.password.hash(newPassword);
+  const now = new Date();
+  let sessionsRevoked = 0;
+
+  await db.transaction(async (tx) => {
+    const [existingCredential] = await tx
+      .select({ id: account.id })
+      .from(account)
+      .where(
+        and(
+          eq(account.userId, foundUser.id),
+          eq(account.providerId, 'credential'),
+        ),
+      )
+      .limit(1);
+
+    if (existingCredential) {
+      await tx
+        .update(account)
+        .set({ password: hashedPassword, updatedAt: now })
+        .where(eq(account.id, existingCredential.id));
+    } else {
+      await tx.insert(account).values({
+        id: crypto.randomUUID(),
+        accountId: foundUser.id,
+        providerId: 'credential',
+        userId: foundUser.id,
+        password: hashedPassword,
+        createdAt: now,
+        updatedAt: now,
+      });
+    }
+
+    const deletedSessions = await tx
+      .delete(session)
+      .where(eq(session.userId, foundUser.id))
+      .returning({ id: session.id });
+    sessionsRevoked = deletedSessions.length;
+
+    await tx.insert(auditLog).values({
+      id: crypto.randomUUID(),
+      actorId: null,
+      action: 'user.password_reset',
+      target: foundUser.id,
+      data: {
+        source: 'cli:reset-password',
+        sessionsRevoked,
+      },
+    });
+  });
+
+  return {
+    ok: true,
+    userId: foundUser.id,
+    email: foundUser.email,
+    newPassword,
+    sessionsRevoked,
+  };
+}
+
+function loadLocalEnv(): void {
+  const envPath = path.join(process.cwd(), '.env');
+  if (fs.existsSync(envPath)) {
+    process.loadEnvFile(envPath);
+  }
+}
+
+async function main(): Promise<void> {
+  loadLocalEnv();
+
+  const [, , emailArg] = process.argv;
+  if (!emailArg || emailArg.trim().length === 0) {
+    console.error('Usage: npx tsx scripts/reset-password.ts <email>');
+    process.exitCode = 1;
+    return;
+  }
+
+  try {
+    const db = await getDb();
+    const result = await resetPasswordByEmail(db, emailArg);
+    if (!result.ok) {
+      console.error(`No user found with email "${result.email}".`);
+      process.exitCode = 1;
+      return;
+    }
+
+    console.log(
+      `Password reset for ${result.email} (${result.userId}). ` +
+        `Revoked ${result.sessionsRevoked} active session(s).`,
+    );
+    console.log(`New temporary password: ${result.newPassword}`);
+  } finally {
+    await closeDb();
+  }
+}
+
+function isDirectExecution(): boolean {
+  if (process.argv[1] === undefined) {
+    return false;
+  }
+  const entryPath = path.resolve(process.argv[1]);
+  const selfPath = path.resolve(fileURLToPath(import.meta.url));
+  if (process.platform === 'win32') {
+    return entryPath.toLowerCase() === selfPath.toLowerCase();
+  }
+  return entryPath === selfPath;
+}
+
+if (isDirectExecution()) {
+  main().catch((error: unknown) => {
+    const message = error instanceof Error ? error.message : String(error);
+    console.error(`Failed to reset password: ${message}`);
+    process.exitCode = 1;
+  });
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/home/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/home/page.tsx
new file mode 100644
index 0000000..09678a9
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/home/page.tsx
@@ -0,0 +1,143 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import {
+  Card,
+  CardContent,
+  CardFooter,
+  CardHeader,
+  LinkButton,
+  PageHeader,
+  Tech,
+} from '@/components/ui';
+import { routing } from '@/i18n/routing';
+import {
+  getCountryByCode,
+  getCurrencyByCode,
+} from '@/modules/accounts/types';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type HomePageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+export default async function HomePage({ params }: HomePageProps) {
+  const { locale } = await params;
+
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+
+  setRequestLocale(locale);
+
+  const user = await requirePageUser({ locale });
+  const t = await getTranslations('accounts');
+
+  const countryOption = getCountryByCode(user.profile.country);
+  const currencyOption = getCurrencyByCode(user.profile.currency);
+
+  const experienceLabel =
+    user.profile.experience === 'advanced'
+      ? t('onboarding.experienceAdvanced')
+      : user.profile.experience === 'intermediate'
+        ? t('onboarding.experienceIntermediate')
+        : t('onboarding.experienceBeginner');
+
+  const unitsLabel =
+    user.profile.units === 'imperial'
+      ? t('onboarding.unitsImperial')
+      : t('onboarding.unitsMetric');
+
+  const languageLabel =
+    user.profile.locale === 'ar'
+      ? t('onboarding.localeAr')
+      : t('onboarding.localeEn');
+
+  return (
+    <div className="flex flex-col gap-6">
+      <PageHeader
+        eyebrow={t('home.eyebrow')}
+        title={t('home.greeting', { name: user.name })}
+        description={t('home.subtitle')}
+      />
+
+      <Card padding="lg" className="max-w-2xl">
+        <CardHeader>
+          <h2 className="text-lg font-semibold text-ink">
+            {t('home.summaryTitle')}
+          </h2>
+        </CardHeader>
+
+        <CardContent>
+          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
+            <div>
+              <dt className="text-xs font-medium text-muted">
+                {t('home.country')}
+              </dt>
+              <dd className="mt-0.5 text-base font-medium text-ink">
+                {countryOption ? countryOption.name[locale] : t('home.notSet')}
+              </dd>
+            </div>
+
+            <div>
+              <dt className="text-xs font-medium text-muted">
+                {t('home.city')}
+              </dt>
+              <dd className="mt-0.5 text-base font-medium text-ink">
+                {user.profile.city ?? t('home.notSet')}
+              </dd>
+            </div>
+
+            <div>
+              <dt className="text-xs font-medium text-muted">
+                {t('home.language')}
+              </dt>
+              <dd className="mt-0.5 text-base font-medium text-ink">
+                {languageLabel}
+              </dd>
+            </div>
+
+            <div>
+              <dt className="text-xs font-medium text-muted">
+                {t('home.units')}
+              </dt>
+              <dd className="mt-0.5 text-base font-medium text-ink">
+                {unitsLabel}
+              </dd>
+            </div>
+
+            <div>
+              <dt className="text-xs font-medium text-muted">
+                {t('home.currency')}
+              </dt>
+              <dd className="mt-0.5 text-base font-medium text-ink">
+                <Tech mono>
+                  {currencyOption
+                    ? `${currencyOption.code} (${currencyOption.symbol})`
+                    : user.profile.currency}
+                </Tech>
+              </dd>
+            </div>
+
+            <div>
+              <dt className="text-xs font-medium text-muted">
+                {t('home.experience')}
+              </dt>
+              <dd className="mt-0.5 text-base font-medium text-ink">
+                {experienceLabel}
+              </dd>
+            </div>
+          </dl>
+        </CardContent>
+
+        <CardFooter>
+          <LinkButton href="/profile" variant="primary">
+            {t('home.manageProfile')}
+          </LinkButton>
+        </CardFooter>
+      </Card>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/layout.tsx b/projects/sanad/product/src/app/[locale]/(app)/layout.tsx
index ac3b060..8b81439 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/layout.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/layout.tsx
@@ -1,10 +1,27 @@
 import type { ReactNode } from 'react';
 import { AppShell } from '@/components/shell/AppShell';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
 
 type AppLayoutProps = {
   children: ReactNode;
 };
 
-export default function AppLayout({ children }: AppLayoutProps) {
-  return <AppShell>{children}</AppShell>;
+export default async function AppLayout({ children }: AppLayoutProps) {
+  const user = await requirePageUser({ allowUnonboarded: true });
+
+  return (
+    <AppShell
+      user={{
+        id: user.id,
+        name: user.name,
+        email: user.email,
+        role: user.role,
+      }}
+      items={user.profile.onboardedAt ? undefined : []}
+    >
+      {children}
+    </AppShell>
+  );
 }
diff --git a/projects/sanad/product/src/app/[locale]/(app)/onboarding/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/onboarding/page.tsx
new file mode 100644
index 0000000..22eb332
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/onboarding/page.tsx
@@ -0,0 +1,40 @@
+import { hasLocale } from 'next-intl';
+import { setRequestLocale } from 'next-intl/server';
+import { notFound, redirect } from 'next/navigation';
+import { routing } from '@/i18n/routing';
+import { OnboardingWizard } from '@/modules/accounts/components/OnboardingWizard';
+import { getProfileView, getTopCategories } from '@/modules/accounts/service';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type OnboardingPageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+export default async function OnboardingPage({ params }: OnboardingPageProps) {
+  const { locale } = await params;
+
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+
+  setRequestLocale(locale);
+
+  const user = await requirePageUser({ allowUnonboarded: true, locale });
+  if (user.profile.onboardedAt !== null) {
+    redirect(`/${locale}/home`);
+  }
+
+  const [initialProfile, categories] = await Promise.all([
+    getProfileView(user.id),
+    getTopCategories(),
+  ]);
+
+  return (
+    <OnboardingWizard
+      initialProfile={initialProfile}
+      categories={categories}
+    />
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/profile/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/profile/page.tsx
new file mode 100644
index 0000000..5505a18
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/profile/page.tsx
@@ -0,0 +1,33 @@
+import { hasLocale } from 'next-intl';
+import { setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { routing } from '@/i18n/routing';
+import { ProfileView } from '@/modules/accounts/components/ProfileView';
+import { getProfileView, getTopCategories } from '@/modules/accounts/service';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type ProfilePageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+export default async function ProfilePage({ params }: ProfilePageProps) {
+  const { locale } = await params;
+
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+
+  setRequestLocale(locale);
+
+  const user = await requirePageUser({ locale });
+  const [initialProfile, categories] = await Promise.all([
+    getProfileView(user.id),
+    getTopCategories(),
+  ]);
+
+  return (
+    <ProfileView initialProfile={initialProfile} categories={categories} />
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(public)/sign-in/page.tsx b/projects/sanad/product/src/app/[locale]/(public)/sign-in/page.tsx
new file mode 100644
index 0000000..67cf1e8
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(public)/sign-in/page.tsx
@@ -0,0 +1,31 @@
+import { hasLocale } from 'next-intl';
+import { setRequestLocale } from 'next-intl/server';
+import { notFound, redirect } from 'next/navigation';
+import { routing } from '@/i18n/routing';
+import { SignInForm } from '@/modules/accounts/components/SignInForm';
+import { getSessionUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type SignInPageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+export default async function SignInPage({ params }: SignInPageProps) {
+  const { locale } = await params;
+
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+
+  setRequestLocale(locale);
+
+  const user = await getSessionUser();
+  if (user) {
+    redirect(
+      `/${user.locale}/${user.profile.onboardedAt ? 'home' : 'onboarding'}`,
+    );
+  }
+
+  return <SignInForm />;
+}
diff --git a/projects/sanad/product/src/app/[locale]/(public)/sign-up/page.tsx b/projects/sanad/product/src/app/[locale]/(public)/sign-up/page.tsx
new file mode 100644
index 0000000..e5ffac6
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(public)/sign-up/page.tsx
@@ -0,0 +1,31 @@
+import { hasLocale } from 'next-intl';
+import { setRequestLocale } from 'next-intl/server';
+import { notFound, redirect } from 'next/navigation';
+import { routing } from '@/i18n/routing';
+import { SignUpForm } from '@/modules/accounts/components/SignUpForm';
+import { getSessionUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type SignUpPageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+export default async function SignUpPage({ params }: SignUpPageProps) {
+  const { locale } = await params;
+
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+
+  setRequestLocale(locale);
+
+  const user = await getSessionUser();
+  if (user) {
+    redirect(
+      `/${user.locale}/${user.profile.onboardedAt ? 'home' : 'onboarding'}`,
+    );
+  }
+
+  return <SignUpForm />;
+}
diff --git a/projects/sanad/product/src/app/[locale]/page.tsx b/projects/sanad/product/src/app/[locale]/page.tsx
index 0d55791..4484234 100644
--- a/projects/sanad/product/src/app/[locale]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/page.tsx
@@ -1,15 +1,16 @@
 import { hasLocale } from 'next-intl';
-import { getTranslations, setRequestLocale } from 'next-intl/server';
-import { notFound } from 'next/navigation';
-import { getBrandName } from '@/config/brand';
+import { setRequestLocale } from 'next-intl/server';
+import { notFound, redirect } from 'next/navigation';
 import { routing } from '@/i18n/routing';
-import { LanguageSwitch } from '@/components/shell/LanguageSwitch';
+import { getSessionUser } from '@/server/auth';
 
-type HomePageProps = {
+export const dynamic = 'force-dynamic';
+
+type RootLocalePageProps = {
   params: Promise<{ locale: string }>;
 };
 
-export default async function HomePage({ params }: HomePageProps) {
+export default async function RootLocalePage({ params }: RootLocalePageProps) {
   const { locale } = await params;
 
   if (!hasLocale(routing.locales, locale)) {
@@ -17,20 +18,15 @@ export default async function HomePage({ params }: HomePageProps) {
   }
 
   setRequestLocale(locale);
-  const t = await getTranslations('common');
-  const brand = getBrandName(locale);
-
-  return (
-    <main className="mx-auto flex min-h-dvh w-full max-w-[1120px] items-center justify-center p-6">
-      <section className="w-full max-w-[68ch] rounded-card border border-line bg-card p-6 sm:p-8">
-        <div className="flex flex-wrap items-center justify-between gap-4">
-          <h1 className="text-3xl font-semibold text-ink">{brand}</h1>
-          <LanguageSwitch />
-        </div>
-        <p className="mt-4 text-start text-base text-muted">
-          {t('app.description')}
-        </p>
-      </section>
-    </main>
-  );
+
+  const user = await getSessionUser();
+  if (!user) {
+    redirect(`/${locale}/sign-in`);
+  }
+
+  if (user.profile.onboardedAt === null) {
+    redirect(`/${user.locale}/onboarding`);
+  }
+
+  redirect(`/${user.locale}/home`);
 }
diff --git a/projects/sanad/product/src/app/api/account/export/route.ts b/projects/sanad/product/src/app/api/account/export/route.ts
new file mode 100644
index 0000000..35b945e
--- /dev/null
+++ b/projects/sanad/product/src/app/api/account/export/route.ts
@@ -0,0 +1,16 @@
+import { exportUserData } from '@/modules/accounts/export-registry';
+import { apiRoute } from '@/server/http';
+
+export const GET = apiRoute({ auth: 'user' }, async ({ user }) => {
+  const bundle = await exportUserData(user.id);
+  const body = JSON.stringify(bundle, null, 2);
+
+  return new Response(body, {
+    status: 200,
+    headers: {
+      'Content-Type': 'application/json; charset=utf-8',
+      'Content-Disposition': 'attachment; filename="sanad-account-export.json"',
+      'Cache-Control': 'no-store',
+    },
+  });
+});
diff --git a/projects/sanad/product/src/app/api/account/route.ts b/projects/sanad/product/src/app/api/account/route.ts
new file mode 100644
index 0000000..19e9664
--- /dev/null
+++ b/projects/sanad/product/src/app/api/account/route.ts
@@ -0,0 +1,24 @@
+import { NextResponse } from 'next/server';
+import { deleteAccount } from '@/modules/accounts/service';
+import { deleteAccountSchema } from '@/modules/accounts/types';
+import { apiRoute } from '@/server/http';
+
+const SESSION_COOKIE_NAMES = [
+  'better-auth.session_token',
+  '__Secure-better-auth.session_token',
+  'better-auth.session_data',
+  '__Secure-better-auth.session_data',
+] as const;
+
+export const DELETE = apiRoute(
+  { auth: 'user', body: deleteAccountSchema },
+  async ({ user, body }) => {
+    await deleteAccount(user.id, body);
+
+    const response = NextResponse.json({ ok: true });
+    for (const cookieName of SESSION_COOKIE_NAMES) {
+      response.cookies.delete(cookieName);
+    }
+    return response;
+  },
+);
diff --git a/projects/sanad/product/src/app/api/auth/[...all]/route.ts b/projects/sanad/product/src/app/api/auth/[...all]/route.ts
new file mode 100644
index 0000000..10ecf8d
--- /dev/null
+++ b/projects/sanad/product/src/app/api/auth/[...all]/route.ts
@@ -0,0 +1,273 @@
+import { toNextJsHandler } from 'better-auth/next-js';
+import { eq, sql } from 'drizzle-orm';
+import { NextResponse } from 'next/server';
+import arAccounts from '../../../../../messages/ar/accounts.json';
+import enAccounts from '../../../../../messages/en/accounts.json';
+import { getDb } from '@/db/client';
+import { user, userProfiles, type LocaleCode } from '@/db/schema';
+import { getEnv } from '@/lib/env';
+import { isAppError, type ErrorCode } from '@/lib/errors';
+import {
+  ADULT_CONFIRMED_INTERNAL_HEADER,
+  getAuth,
+} from '@/server/auth-instance';
+import {
+  getLocalizedErrorMessage,
+  MAX_JSON_BODY_BYTES,
+  readBoundedText,
+  resolveRequestLocale,
+} from '@/server/http';
+import { getClientAddressKey, rateLimit } from '@/server/rate-limit';
+
+const SIGN_IN_EMAIL_LIMIT = 10;
+const SIGN_IN_ADDRESS_LIMIT = 50;
+const SIGN_IN_WINDOW_SECONDS = 10 * 60;
+
+const SIGN_UP_ADDRESS_LIMIT = 10;
+const SIGN_UP_WINDOW_SECONDS = 60 * 60;
+
+const AUTH_MESSAGES: Record<
+  LocaleCode,
+  { invalidCredentials: string; adultConfirmationRequired: string }
+> = {
+  en: {
+    invalidCredentials: enAccounts.auth.invalidCredentials,
+    adultConfirmationRequired: enAccounts.auth.adultConfirmationRequired,
+  },
+  ar: {
+    invalidCredentials: arAccounts.auth.invalidCredentials,
+    adultConfirmationRequired: arAccounts.auth.adultConfirmationRequired,
+  },
+};
+
+function authErrorJson(
+  status: number,
+  code: ErrorCode,
+  message: string,
+  extraHeaders?: Record<string, string>,
+): Response {
+  return NextResponse.json(
+    {
+      code,
+      message,
+      error: {
+        code,
+        message,
+      },
+    },
+    {
+      status,
+      headers: extraHeaders,
+    },
+  );
+}
+
+function checkForeignOrigin(req: Request, locale: LocaleCode): Response | null {
+  const origin = req.headers.get('origin');
+  if (origin !== null && origin.trim().length > 0) {
+    const expectedOrigin = new URL(getEnv().APP_URL).origin;
+    if (origin !== expectedOrigin) {
+      return authErrorJson(
+        403,
+        'forbidden',
+        getLocalizedErrorMessage(locale, 'forbidden'),
+      );
+    }
+  }
+  return null;
+}
+
+function parseJsonObject(rawText: string): Record<string, unknown> | null {
+  if (rawText.trim().length === 0) {
+    return null;
+  }
+  try {
+    const parsed: unknown = JSON.parse(rawText);
+    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
+      return null;
+    }
+    return parsed as Record<string, unknown>;
+  } catch {
+    return null;
+  }
+}
+
+export async function GET(req: Request): Promise<Response> {
+  const auth = await getAuth();
+  const handler = toNextJsHandler(auth);
+  return handler.GET(req);
+}
+
+export async function POST(req: Request): Promise<Response> {
+  const locale = resolveRequestLocale(req, null);
+  const originRejection = checkForeignOrigin(req, locale);
+  if (originRejection) {
+    return originRejection;
+  }
+
+  const pathname = new URL(req.url).pathname;
+
+  try {
+    const auth = await getAuth();
+    const handler = toNextJsHandler(auth);
+
+    if (pathname.endsWith('/sign-up/email')) {
+      const addressLimit = await rateLimit(
+        `auth:signup:addr:${getClientAddressKey()}`,
+        SIGN_UP_ADDRESS_LIMIT,
+        SIGN_UP_WINDOW_SECONDS,
+      );
+      if (!addressLimit.allowed) {
+        return authErrorJson(
+          429,
+          'rate_limited',
+          getLocalizedErrorMessage(locale, 'rate_limited'),
+          { 'Retry-After': String(addressLimit.retryAfterSeconds) },
+        );
+      }
+
+      const rawText = await readBoundedText(req, MAX_JSON_BODY_BYTES);
+      const parsed = parseJsonObject(rawText);
+      if (!parsed) {
+        return authErrorJson(
+          400,
+          'bad_request',
+          getLocalizedErrorMessage(locale, 'bad_request'),
+        );
+      }
+
+      if (parsed.adultConfirmed !== true) {
+        return authErrorJson(
+          400,
+          'bad_request',
+          AUTH_MESSAGES[locale].adultConfirmationRequired,
+        );
+      }
+
+      const forwardedHeaders = new Headers(req.headers);
+      forwardedHeaders.delete('content-length');
+      forwardedHeaders.delete(ADULT_CONFIRMED_INTERNAL_HEADER);
+      forwardedHeaders.set(ADULT_CONFIRMED_INTERNAL_HEADER, '1');
+
+      const forwardedReq = new Request(req.url, {
+        method: 'POST',
+        headers: forwardedHeaders,
+        body: rawText,
+      });
+
+      const response = await handler.POST(forwardedReq);
+
+      if (response.ok && locale === 'ar' && typeof parsed.email === 'string') {
+        const normalizedEmail = parsed.email.trim().toLowerCase();
+        if (normalizedEmail.length > 0) {
+          const db = await getDb();
+          const [createdUser] = await db
+            .select({ id: user.id })
+            .from(user)
+            .where(sql`lower(${user.email}) = ${normalizedEmail}`)
+            .limit(1);
+          if (createdUser) {
+            await db
+              .update(userProfiles)
+              .set({ locale: 'ar', updatedAt: new Date() })
+              .where(eq(userProfiles.userId, createdUser.id));
+          }
+        }
+      }
+
+      return response;
+    }
+
+    if (pathname.endsWith('/sign-in/email')) {
+      const rawText = await readBoundedText(req, MAX_JSON_BODY_BYTES);
+      const parsed = parseJsonObject(rawText);
+      if (!parsed) {
+        return authErrorJson(
+          400,
+          'bad_request',
+          getLocalizedErrorMessage(locale, 'bad_request'),
+        );
+      }
+
+      const normalizedEmail =
+        typeof parsed.email === 'string'
+          ? parsed.email.trim().toLowerCase()
+          : '';
+
+      const addressLimit = await rateLimit(
+        `auth:signin:addr:${getClientAddressKey()}`,
+        SIGN_IN_ADDRESS_LIMIT,
+        SIGN_IN_WINDOW_SECONDS,
+      );
+      if (!addressLimit.allowed) {
+        return authErrorJson(
+          429,
+          'rate_limited',
+          getLocalizedErrorMessage(locale, 'rate_limited'),
+          { 'Retry-After': String(addressLimit.retryAfterSeconds) },
+        );
+      }
+
+      if (normalizedEmail.length > 0) {
+        const emailLimit = await rateLimit(
+          `auth:signin:email:${normalizedEmail}`,
+          SIGN_IN_EMAIL_LIMIT,
+          SIGN_IN_WINDOW_SECONDS,
+        );
+        if (!emailLimit.allowed) {
+          return authErrorJson(
+            429,
+            'rate_limited',
+            getLocalizedErrorMessage(locale, 'rate_limited'),
+            { 'Retry-After': String(emailLimit.retryAfterSeconds) },
+          );
+        }
+      }
+
+      const forwardedHeaders = new Headers(req.headers);
+      forwardedHeaders.delete('content-length');
+      forwardedHeaders.delete(ADULT_CONFIRMED_INTERNAL_HEADER);
+
+      const forwardedReq = new Request(req.url, {
+        method: 'POST',
+        headers: forwardedHeaders,
+        body: rawText,
+      });
+
+      const response = await handler.POST(forwardedReq);
+      if (response.status === 401) {
+        return authErrorJson(
+          401,
+          'unauthorized',
+          AUTH_MESSAGES[locale].invalidCredentials,
+        );
+      }
+
+      return response;
+    }
+
+    if (req.headers.has(ADULT_CONFIRMED_INTERNAL_HEADER)) {
+      const rawText = await readBoundedText(req, MAX_JSON_BODY_BYTES);
+      const sanitizedHeaders = new Headers(req.headers);
+      sanitizedHeaders.delete('content-length');
+      sanitizedHeaders.delete(ADULT_CONFIRMED_INTERNAL_HEADER);
+      const sanitizedReq = new Request(req.url, {
+        method: 'POST',
+        headers: sanitizedHeaders,
+        body: rawText,
+      });
+      return handler.POST(sanitizedReq);
+    }
+
+    return handler.POST(req);
+  } catch (error) {
+    if (isAppError(error)) {
+      return authErrorJson(
+        error.status,
+        error.code,
+        getLocalizedErrorMessage(locale, error.code),
+      );
+    }
+    throw error;
+  }
+}
diff --git a/projects/sanad/product/src/app/api/profile/route.ts b/projects/sanad/product/src/app/api/profile/route.ts
new file mode 100644
index 0000000..e6c540a
--- /dev/null
+++ b/projects/sanad/product/src/app/api/profile/route.ts
@@ -0,0 +1,16 @@
+import { getProfileView, updateProfile } from '@/modules/accounts/service';
+import { profileUpdateSchema } from '@/modules/accounts/types';
+import { apiRoute } from '@/server/http';
+
+export const GET = apiRoute({ auth: 'user' }, async ({ user }) => {
+  const profile = await getProfileView(user.id);
+  return { profile };
+});
+
+export const PATCH = apiRoute(
+  { auth: 'user', body: profileUpdateSchema },
+  async ({ user, body }) => {
+    const profile = await updateProfile(user.id, body);
+    return { profile };
+  },
+);
diff --git a/projects/sanad/product/src/config/nav.ts b/projects/sanad/product/src/config/nav.ts
index 7f55b73..929308e 100644
--- a/projects/sanad/product/src/config/nav.ts
+++ b/projects/sanad/product/src/config/nav.ts
@@ -97,7 +97,7 @@ export const NAV_ITEMS: readonly NavItem[] = [
     key: 'profile',
     href: '/profile',
     icon: 'user',
-    enabled: false,
+    enabled: true,
     phonePrimary: false,
   },
 ];
diff --git a/projects/sanad/product/src/db/schema/accounts.ts b/projects/sanad/product/src/db/schema/accounts.ts
index e234b09..e32f0b3 100644
--- a/projects/sanad/product/src/db/schema/accounts.ts
+++ b/projects/sanad/product/src/db/schema/accounts.ts
@@ -2,6 +2,7 @@
 import {
   boolean,
   index,
+  jsonb,
   pgTable,
   text,
   timestamp,
@@ -113,6 +114,7 @@ export const userProfiles = pgTable(
       .$type<ExperienceLevel>()
       .notNull()
       .default('beginner'),
+    interests: jsonb('interests').$type<string[]>().notNull().default([]),
     adultConfirmedAt: timestamp('adult_confirmed_at', { withTimezone: true }),
     onboardedAt: timestamp('onboarded_at', { withTimezone: true }),
     planId: text('plan_id')
diff --git a/projects/sanad/product/src/lib/auth-client.ts b/projects/sanad/product/src/lib/auth-client.ts
new file mode 100644
index 0000000..9268ef7
--- /dev/null
+++ b/projects/sanad/product/src/lib/auth-client.ts
@@ -0,0 +1,5 @@
+'use client';
+
+import { createAuthClient } from 'better-auth/react';
+
+export const authClient = createAuthClient();
diff --git a/projects/sanad/product/src/modules/academy/user-data.ts b/projects/sanad/product/src/modules/academy/user-data.ts
new file mode 100644
index 0000000..ad08773
--- /dev/null
+++ b/projects/sanad/product/src/modules/academy/user-data.ts
@@ -0,0 +1,4 @@
+import 'server-only';
+
+// Stub for task 09-academy-basics to register academy progress data via registerUserData().
+export {};
diff --git a/projects/sanad/product/src/modules/accounts/components/CountryPicker.tsx b/projects/sanad/product/src/modules/accounts/components/CountryPicker.tsx
new file mode 100644
index 0000000..35ae372
--- /dev/null
+++ b/projects/sanad/product/src/modules/accounts/components/CountryPicker.tsx
@@ -0,0 +1,141 @@
+'use client';
+
+import { useId, useMemo, useState } from 'react';
+import { Check, Search } from 'lucide-react';
+import { useLocale, useTranslations } from 'next-intl';
+import { Input, Tech } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { cn } from '@/lib/cn';
+import { COUNTRIES, type CountryOption } from '../types';
+
+export type CountryPickerProps = {
+  value: string;
+  onChange: (country: CountryOption) => void;
+  error?: string;
+  className?: string;
+};
+
+export function CountryPicker({
+  value,
+  onChange,
+  error,
+  className,
+}: CountryPickerProps) {
+  const locale = (useLocale() === 'ar' ? 'ar' : 'en') as LocaleCode;
+  const t = useTranslations('accounts.onboarding');
+  const [query, setQuery] = useState('');
+  const searchId = useId();
+  const listId = useId();
+
+  const filteredCountries = useMemo(() => {
+    const trimmed = query.trim().toLowerCase();
+    if (trimmed.length === 0) {
+      return COUNTRIES;
+    }
+
+    return COUNTRIES.filter((country) => {
+      const en = country.name.en.toLowerCase();
+      const ar = country.name.ar.toLowerCase();
+      const code = country.code.toLowerCase();
+      return (
+        en.includes(trimmed) ||
+        ar.includes(trimmed) ||
+        code === trimmed ||
+        code.includes(trimmed)
+      );
+    });
+  }, [query]);
+
+  return (
+    <div className={cn('flex flex-col gap-2 text-start', className)}>
+      <label
+        htmlFor={searchId}
+        className="text-sm font-medium text-ink"
+      >
+        {t('countryLabel')}
+      </label>
+
+      <div className="relative">
+        <Search
+          aria-hidden="true"
+          className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-muted"
+        />
+        <Input
+          id={searchId}
+          type="search"
+          value={query}
+          onChange={(event) => setQuery(event.target.value)}
+          placeholder={t('countrySearchPlaceholder')}
+          aria-controls={listId}
+          invalid={Boolean(error)}
+          className="ps-10"
+        />
+      </div>
+
+      <div
+        id={listId}
+        className={cn(
+          'max-h-64 overflow-y-auto rounded-control border bg-card',
+          error ? 'border-danger' : 'border-line',
+        )}
+      >
+        {filteredCountries.length === 0 ? (
+          <p className="px-4 py-6 text-center text-sm text-muted">
+            {t('countryNoResults')}
+          </p>
+        ) : (
+          <ul
+            aria-label={t('countryLabel')}
+            className="divide-y divide-line"
+          >
+            {filteredCountries.map((country) => {
+              const isSelected = country.code === value;
+              const primaryName = country.name[locale];
+              const secondaryName =
+                locale === 'ar' ? country.name.en : country.name.ar;
+
+              return (
+                <li key={country.code}>
+                  <button
+                    type="button"
+                    aria-pressed={isSelected}
+                    data-country-code={country.code}
+                    onClick={() => onChange(country)}
+                    className={cn(
+                      'flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2 text-start transition-colors duration-150',
+                      isSelected
+                        ? 'bg-primary-soft text-primary'
+                        : 'bg-card text-ink hover:bg-page',
+                    )}
+                  >
+                    <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
+                      <span className="text-sm font-medium">{primaryName}</span>
+                      <span className="text-xs text-muted">{secondaryName}</span>
+                    </span>
+                    <span className="flex shrink-0 items-center gap-2">
+                      <Tech mono className="text-xs text-muted">
+                        {country.code}
+                      </Tech>
+                      {isSelected ? (
+                        <Check
+                          aria-hidden="true"
+                          className="h-4 w-4 text-primary"
+                        />
+                      ) : null}
+                    </span>
+                  </button>
+                </li>
+              );
+            })}
+          </ul>
+        )}
+      </div>
+
+      {error ? (
+        <p role="alert" className="text-sm text-danger">
+          {error}
+        </p>
+      ) : null}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/accounts/components/OnboardingWizard.tsx b/projects/sanad/product/src/modules/accounts/components/OnboardingWizard.tsx
new file mode 100644
index 0000000..3a78b47
--- /dev/null
+++ b/projects/sanad/product/src/modules/accounts/components/OnboardingWizard.tsx
@@ -0,0 +1,412 @@
+'use client';
+
+import { useMemo, useState } from 'react';
+import { ArrowLeft, ArrowRight } from 'lucide-react';
+import { useLocale, useTranslations } from 'next-intl';
+import {
+  Button,
+  Card,
+  CardContent,
+  CardFooter,
+  CardHeader,
+  Checkbox,
+  Field,
+  Input,
+  Notice,
+  PageHeader,
+  Progress,
+  RadioCards,
+  Select,
+} from '@/components/ui';
+import type {
+  ExperienceLevel,
+  LocaleCode,
+  UnitsSystem,
+} from '@/db/schema';
+import {
+  CURRENCIES,
+  getCountryByCode,
+  type AccountProfileView,
+  type CategoryInterestOption,
+  type CountryOption,
+} from '../types';
+import { CountryPicker } from './CountryPicker';
+
+export type OnboardingWizardProps = {
+  initialProfile: AccountProfileView;
+  categories: readonly CategoryInterestOption[];
+};
+
+const TOTAL_STEPS = 3;
+
+export function OnboardingWizard({
+  initialProfile,
+  categories,
+}: OnboardingWizardProps) {
+  const uiLocale = (useLocale() === 'ar' ? 'ar' : 'en') as LocaleCode;
+  const t = useTranslations('accounts.onboarding');
+  const tAuth = useTranslations('accounts.auth');
+
+  const initialCountry = getCountryByCode(initialProfile.country ?? 'JO');
+
+  const [step, setStep] = useState<1 | 2 | 3>(1);
+  const [country, setCountry] = useState<string>(initialCountry?.code ?? 'JO');
+  const [city, setCity] = useState<string>(initialProfile.city ?? '');
+  const [selectedLocale, setSelectedLocale] = useState<LocaleCode>(
+    initialProfile.locale ?? uiLocale,
+  );
+  const [units, setUnits] = useState<UnitsSystem>(
+    initialProfile.country
+      ? initialProfile.units
+      : (initialCountry?.defaultUnits ?? 'metric'),
+  );
+  const [currency, setCurrency] = useState<string>(
+    initialProfile.country
+      ? initialProfile.currency
+      : (initialCountry?.defaultCurrency ?? 'JOD'),
+  );
+  const [experience, setExperience] = useState<ExperienceLevel>(
+    initialProfile.experience ?? 'beginner',
+  );
+  const [interests, setInterests] = useState<string[]>(
+    initialProfile.interests ?? [],
+  );
+
+  const [countryError, setCountryError] = useState<string | null>(null);
+  const [submitError, setSubmitError] = useState<string | null>(null);
+  const [submitting, setSubmitting] = useState(false);
+
+  const currencyOptions = useMemo(
+    () =>
+      CURRENCIES.map((item) => ({
+        value: item.code,
+        label: `${item.code} (${item.symbol}) — ${item.name[uiLocale]}`,
+      })),
+    [uiLocale],
+  );
+
+  const handleCountrySelect = (picked: CountryOption) => {
+    setCountry(picked.code);
+    setCurrency(picked.defaultCurrency);
+    setUnits(picked.defaultUnits);
+    if (countryError) {
+      setCountryError(null);
+    }
+  };
+
+  const toggleInterest = (slug: string) => {
+    setInterests((current) =>
+      current.includes(slug)
+        ? current.filter((item) => item !== slug)
+        : [...current, slug],
+    );
+  };
+
+  const handleNext = () => {
+    setSubmitError(null);
+    if (step === 1) {
+      if (!country) {
+        setCountryError(t('countryRequired'));
+        return;
+      }
+      setStep(2);
+      return;
+    }
+    if (step === 2) {
+      setStep(3);
+    }
+  };
+
+  const handleBack = () => {
+    setSubmitError(null);
+    if (step === 2) {
+      setStep(1);
+    } else if (step === 3) {
+      setStep(2);
+    }
+  };
+
+  const handleFinish = async () => {
+    setSubmitError(null);
+    setSubmitting(true);
+
+    try {
+      const response = await fetch('/api/profile', {
+        method: 'PATCH',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': uiLocale,
+        },
+        body: JSON.stringify({
+          country,
+          city: city.trim() || null,
+          locale: selectedLocale,
+          units,
+          currency,
+          experience,
+          interests,
+          completeOnboarding: true,
+        }),
+      });
+
+      if (!response.ok) {
+        let message = tAuth('unexpectedError');
+        try {
+          const payload = (await response.json()) as {
+            error?: { message?: string };
+          };
+          if (payload.error?.message) {
+            message = payload.error.message;
+          }
+        } catch {
+          // Use fallback message.
+        }
+        setSubmitError(message);
+        setSubmitting(false);
+        return;
+      }
+
+      window.location.assign(`/${selectedLocale}/home`);
+    } catch {
+      setSubmitError(tAuth('unexpectedError'));
+      setSubmitting(false);
+    }
+  };
+
+  const progressValue = Math.round((step / TOTAL_STEPS) * 100);
+
+  return (
+    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
+      <PageHeader
+        eyebrow={t('eyebrow')}
+        title={t('title')}
+        description={t('subtitle')}
+      />
+
+      <div className="flex flex-col gap-2">
+        <p className="text-sm font-medium text-primary">
+          {t('stepCounter', { step, total: TOTAL_STEPS })}
+        </p>
+        <Progress
+          value={progressValue}
+          label={t('progressLabel')}
+          size="sm"
+        />
+      </div>
+
+      {submitError ? (
+        <Notice tone="danger" live>
+          {submitError}
+        </Notice>
+      ) : null}
+
+      <Card padding="lg">
+        {step === 1 ? (
+          <>
+            <CardHeader>
+              <h2 className="text-xl font-semibold text-ink">
+                {t('step1Title')}
+              </h2>
+              <p className="text-sm text-muted">{t('step1Description')}</p>
+            </CardHeader>
+
+            <CardContent className="mt-5 flex flex-col gap-5">
+              <CountryPicker
+                value={country}
+                onChange={handleCountrySelect}
+                error={countryError ?? undefined}
+              />
+
+              <Field label={t('cityLabel')}>
+                <Input
+                  type="text"
+                  name="city"
+                  value={city}
+                  onChange={(event) => setCity(event.target.value)}
+                  placeholder={t('cityPlaceholder')}
+                  maxLength={100}
+                />
+              </Field>
+            </CardContent>
+          </>
+        ) : null}
+
+        {step === 2 ? (
+          <>
+            <CardHeader>
+              <h2 className="text-xl font-semibold text-ink">
+                {t('step2Title')}
+              </h2>
+              <p className="text-sm text-muted">{t('step2Description')}</p>
+            </CardHeader>
+
+            <CardContent className="mt-5 flex flex-col gap-6">
+              <RadioCards
+                name="onboarding-locale"
+                legend={t('localeLabel')}
+                columns={2}
+                value={selectedLocale}
+                onValueChange={(value) =>
+                  setSelectedLocale(value === 'ar' ? 'ar' : 'en')
+                }
+                options={[
+                  {
+                    value: 'en',
+                    label: t('localeEn'),
+                    description: t('localeEnDesc'),
+                  },
+                  {
+                    value: 'ar',
+                    label: t('localeAr'),
+                    description: t('localeArDesc'),
+                  },
+                ]}
+              />
+
+              <RadioCards
+                name="onboarding-units"
+                legend={t('unitsLabel')}
+                columns={2}
+                value={units}
+                onValueChange={(value) =>
+                  setUnits(value === 'imperial' ? 'imperial' : 'metric')
+                }
+                options={[
+                  {
+                    value: 'metric',
+                    label: t('unitsMetric'),
+                    description: t('unitsMetricDesc'),
+                  },
+                  {
+                    value: 'imperial',
+                    label: t('unitsImperial'),
+                    description: t('unitsImperialDesc'),
+                  },
+                ]}
+              />
+
+              <Field
+                label={t('currencyLabel')}
+                hint={t('currencyHint')}
+              >
+                <Select
+                  name="currency"
+                  value={currency}
+                  onChange={(event) => setCurrency(event.target.value)}
+                  options={currencyOptions}
+                />
+              </Field>
+            </CardContent>
+          </>
+        ) : null}
+
+        {step === 3 ? (
+          <>
+            <CardHeader>
+              <h2 className="text-xl font-semibold text-ink">
+                {t('step3Title')}
+              </h2>
+              <p className="text-sm text-muted">{t('step3Description')}</p>
+            </CardHeader>
+
+            <CardContent className="mt-5 flex flex-col gap-6">
+              <RadioCards
+                name="onboarding-experience"
+                legend={t('experienceLabel')}
+                columns={1}
+                value={experience}
+                onValueChange={(value) => {
+                  if (
+                    value === 'beginner' ||
+                    value === 'intermediate' ||
+                    value === 'advanced'
+                  ) {
+                    setExperience(value);
+                  }
+                }}
+                options={[
+                  {
+                    value: 'beginner',
+                    label: t('experienceBeginner'),
+                    description: t('experienceBeginnerDesc'),
+                  },
+                  {
+                    value: 'intermediate',
+                    label: t('experienceIntermediate'),
+                    description: t('experienceIntermediateDesc'),
+                  },
+                  {
+                    value: 'advanced',
+                    label: t('experienceAdvanced'),
+                    description: t('experienceAdvancedDesc'),
+                  },
+                ]}
+              />
+
+              <fieldset className="flex flex-col gap-2 border-0 p-0 text-start">
+                <legend className="text-sm font-medium text-ink">
+                  {t('interestsLabel')}
+                </legend>
+                <p className="text-sm text-muted">{t('interestsHint')}</p>
+                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
+                  {categories.map((category) => (
+                    <div
+                      key={category.slug}
+                      className="rounded-control border border-line bg-page px-3 py-1"
+                    >
+                      <Checkbox
+                        label={category.name[uiLocale]}
+                        checked={interests.includes(category.slug)}
+                        onChange={() => toggleInterest(category.slug)}
+                      />
+                    </div>
+                  ))}
+                </div>
+              </fieldset>
+            </CardContent>
+          </>
+        ) : null}
+
+        <CardFooter className="justify-between">
+          <div>
+            {step > 1 ? (
+              <Button
+                type="button"
+                variant="secondary"
+                onClick={handleBack}
+                disabled={submitting}
+              >
+                <ArrowLeft
+                  aria-hidden="true"
+                  className="h-4 w-4 rtl:-scale-x-100"
+                />
+                <span>{t('back')}</span>
+              </Button>
+            ) : null}
+          </div>
+
+          <div>
+            {step < TOTAL_STEPS ? (
+              <Button type="button" variant="action" onClick={handleNext}>
+                <span>{t('next')}</span>
+                <ArrowRight
+                  aria-hidden="true"
+                  className="h-4 w-4 rtl:-scale-x-100"
+                />
+              </Button>
+            ) : (
+              <Button
+                type="button"
+                variant="action"
+                loading={submitting}
+                onClick={() => void handleFinish()}
+              >
+                {t('finish')}
+              </Button>
+            )}
+          </div>
+        </CardFooter>
+      </Card>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx b/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
new file mode 100644
index 0000000..36bf263
--- /dev/null
+++ b/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
@@ -0,0 +1,675 @@
+'use client';
+
+import { useMemo, useState, type FormEvent } from 'react';
+import { Download, LogOut, Trash2 } from 'lucide-react';
+import { useLocale, useTranslations } from 'next-intl';
+import {
+  Badge,
+  Button,
+  Card,
+  CardContent,
+  CardFooter,
+  Checkbox,
+  Dialog,
+  Field,
+  getButtonClasses,
+  Input,
+  Notice,
+  PageHeader,
+  RadioCards,
+  Section,
+  Select,
+  Tech,
+  useToast,
+} from '@/components/ui';
+import type {
+  ExperienceLevel,
+  LocaleCode,
+  UnitsSystem,
+} from '@/db/schema';
+import { authClient } from '@/lib/auth-client';
+import {
+  CURRENCIES,
+  DELETE_CONFIRMATION_WORDS,
+  isValidDeleteConfirmation,
+  type AccountProfileView,
+  type CategoryInterestOption,
+  type CountryOption,
+} from '../types';
+import { CountryPicker } from './CountryPicker';
+
+export type ProfileViewProps = {
+  initialProfile: AccountProfileView;
+  categories: readonly CategoryInterestOption[];
+};
+
+export function ProfileView({ initialProfile, categories }: ProfileViewProps) {
+  const uiLocale = (useLocale() === 'ar' ? 'ar' : 'en') as LocaleCode;
+  const t = useTranslations('accounts.profile');
+  const tOnb = useTranslations('accounts.onboarding');
+  const tAuth = useTranslations('accounts.auth');
+  const tUi = useTranslations('ui');
+  const { toast } = useToast();
+
+  // Profile form state
+  const [name, setName] = useState(initialProfile.name);
+  const [country, setCountry] = useState(initialProfile.country ?? 'JO');
+  const [city, setCity] = useState(initialProfile.city ?? '');
+  const [selectedLocale, setSelectedLocale] = useState<LocaleCode>(
+    initialProfile.locale,
+  );
+  const [units, setUnits] = useState<UnitsSystem>(initialProfile.units);
+  const [currency, setCurrency] = useState(initialProfile.currency);
+  const [experience, setExperience] = useState<ExperienceLevel>(
+    initialProfile.experience,
+  );
+  const [interests, setInterests] = useState<string[]>(initialProfile.interests);
+  const [savingProfile, setSavingProfile] = useState(false);
+  const [profileError, setProfileError] = useState<string | null>(null);
+
+  // Change password state
+  const [currentPassword, setCurrentPassword] = useState('');
+  const [newPassword, setNewPassword] = useState('');
+  const [confirmPassword, setConfirmPassword] = useState('');
+  const [passwordError, setPasswordError] = useState<string | null>(null);
+  const [savingPassword, setSavingPassword] = useState(false);
+
+  // Sign-out state
+  const [signingOut, setSigningOut] = useState(false);
+  const [signingOutAll, setSigningOutAll] = useState(false);
+
+  // Delete account dialog state
+  const [deleteOpen, setDeleteOpen] = useState(false);
+  const [deletePassword, setDeletePassword] = useState('');
+  const [deleteWord, setDeleteWord] = useState('');
+  const [deleteError, setDeleteError] = useState<string | null>(null);
+  const [deleting, setDeleting] = useState(false);
+
+  const expectedDeleteWord = DELETE_CONFIRMATION_WORDS[uiLocale];
+
+  const currencyOptions = useMemo(
+    () =>
+      CURRENCIES.map((item) => ({
+        value: item.code,
+        label: `${item.code} (${item.symbol}) — ${item.name[uiLocale]}`,
+      })),
+    [uiLocale],
+  );
+
+  const handleCountrySelect = (picked: CountryOption) => {
+    setCountry(picked.code);
+    setCurrency(picked.defaultCurrency);
+    setUnits(picked.defaultUnits);
+  };
+
+  const toggleInterest = (slug: string) => {
+    setInterests((current) =>
+      current.includes(slug)
+        ? current.filter((item) => item !== slug)
+        : [...current, slug],
+    );
+  };
+
+  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    setProfileError(null);
+    setSavingProfile(true);
+
+    try {
+      const response = await fetch('/api/profile', {
+        method: 'PATCH',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': uiLocale,
+        },
+        body: JSON.stringify({
+          name: name.trim(),
+          country,
+          city: city.trim() || null,
+          locale: selectedLocale,
+          units,
+          currency,
+          experience,
+          interests,
+        }),
+      });
+
+      if (!response.ok) {
+        let message = tAuth('unexpectedError');
+        try {
+          const payload = (await response.json()) as {
+            error?: { message?: string };
+          };
+          if (payload.error?.message) {
+            message = payload.error.message;
+          }
+        } catch {
+          // Use fallback message.
+        }
+        setProfileError(message);
+        setSavingProfile(false);
+        return;
+      }
+
+      if (selectedLocale !== uiLocale) {
+        window.location.assign(`/${selectedLocale}/profile`);
+        return;
+      }
+
+      toast({
+        tone: 'success',
+        title: t('savedToastTitle'),
+        description: t('savedToastDescription'),
+      });
+      setSavingProfile(false);
+    } catch {
+      setProfileError(tAuth('unexpectedError'));
+      setSavingProfile(false);
+    }
+  };
+
+  const handleChangePassword = async (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    setPasswordError(null);
+
+    if (newPassword.length < 10) {
+      setPasswordError(tAuth('passwordTooShort'));
+      return;
+    }
+    if (newPassword.length > 128) {
+      setPasswordError(tAuth('passwordTooLong'));
+      return;
+    }
+    if (newPassword !== confirmPassword) {
+      setPasswordError(t('passwordMismatch'));
+      return;
+    }
+
+    setSavingPassword(true);
+    try {
+      const result = await authClient.changePassword({
+        currentPassword,
+        newPassword,
+        revokeOtherSessions: true,
+      });
+
+      if (result.error) {
+        if (result.error.code === 'INVALID_PASSWORD') {
+          setPasswordError(t('passwordWrongCurrent'));
+        } else {
+          setPasswordError(result.error.message ?? tAuth('unexpectedError'));
+        }
+        setSavingPassword(false);
+        return;
+      }
+
+      setCurrentPassword('');
+      setNewPassword('');
+      setConfirmPassword('');
+      toast({
+        tone: 'success',
+        title: t('passwordUpdatedTitle'),
+        description: t('passwordUpdatedDescription'),
+      });
+      setSavingPassword(false);
+    } catch {
+      setPasswordError(tAuth('unexpectedError'));
+      setSavingPassword(false);
+    }
+  };
+
+  const handleSignOut = async () => {
+    setSigningOut(true);
+    try {
+      await authClient.signOut();
+    } finally {
+      window.location.assign(`/${uiLocale}/sign-in`);
+    }
+  };
+
+  const handleSignOutEverywhere = async () => {
+    setSigningOutAll(true);
+    try {
+      await authClient.revokeSessions();
+      await authClient.signOut().catch(() => {});
+    } finally {
+      window.location.assign(`/${uiLocale}/sign-in`);
+    }
+  };
+
+  const handleDeleteAccount = async (event: FormEvent<HTMLFormElement>) => {
+    event.preventDefault();
+    setDeleteError(null);
+
+    if (!isValidDeleteConfirmation(deleteWord)) {
+      setDeleteError(t('deleteInvalidWord', { word: expectedDeleteWord }));
+      return;
+    }
+
+    setDeleting(true);
+    try {
+      const response = await fetch('/api/account', {
+        method: 'DELETE',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': uiLocale,
+        },
+        body: JSON.stringify({
+          password: deletePassword,
+          confirmation: deleteWord.trim(),
+        }),
+      });
+
+      if (!response.ok) {
+        let message = tAuth('unexpectedError');
+        try {
+          const payload = (await response.json()) as {
+            error?: {
+              message?: string;
+              details?: { reason?: string };
+            };
+          };
+          if (payload.error?.details?.reason === 'invalid_password') {
+            message = t('deleteWrongPassword');
+          } else if (payload.error?.message) {
+            message = payload.error.message;
+          }
+        } catch {
+          // Use fallback message.
+        }
+        setDeleteError(message);
+        setDeleting(false);
+        return;
+      }
+
+      window.location.assign(`/${uiLocale}/sign-in`);
+    } catch {
+      setDeleteError(tAuth('unexpectedError'));
+      setDeleting(false);
+    }
+  };
+
+  return (
+    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
+      <PageHeader
+        eyebrow={t('eyebrow')}
+        title={t('title')}
+        description={t('description')}
+      />
+
+      <Section
+        id="profile-details"
+        title={t('detailsTitle')}
+        description={t('detailsDescription')}
+      >
+        <Card padding="lg">
+          <form onSubmit={handleSaveProfile} className="flex flex-col gap-6">
+            {profileError ? (
+              <Notice tone="danger" live>
+                {profileError}
+              </Notice>
+            ) : null}
+
+            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
+              <Field label={t('nameLabel')} required>
+                <Input
+                  type="text"
+                  name="name"
+                  value={name}
+                  onChange={(event) => setName(event.target.value)}
+                  maxLength={100}
+                />
+              </Field>
+
+              <div className="flex flex-col gap-1.5 text-start">
+                <span className="text-sm font-medium text-ink">
+                  {t('emailLabel')}
+                </span>
+                <div className="flex min-h-11 items-center justify-between gap-2 rounded-control border border-line bg-page px-3.5 text-sm text-muted">
+                  <Tech className="truncate">{initialProfile.email}</Tech>
+                  <Badge tone="primary">
+                    {t(`roles.${initialProfile.role}`)}
+                  </Badge>
+                </div>
+              </div>
+            </div>
+
+            <CountryPicker value={country} onChange={handleCountrySelect} />
+
+            <Field label={tOnb('cityLabel')}>
+              <Input
+                type="text"
+                name="city"
+                value={city}
+                onChange={(event) => setCity(event.target.value)}
+                placeholder={tOnb('cityPlaceholder')}
+                maxLength={100}
+              />
+            </Field>
+
+            <RadioCards
+              name="profile-locale"
+              legend={tOnb('localeLabel')}
+              columns={2}
+              value={selectedLocale}
+              onValueChange={(value) =>
+                setSelectedLocale(value === 'ar' ? 'ar' : 'en')
+              }
+              options={[
+                {
+                  value: 'en',
+                  label: tOnb('localeEn'),
+                  description: tOnb('localeEnDesc'),
+                },
+                {
+                  value: 'ar',
+                  label: tOnb('localeAr'),
+                  description: tOnb('localeArDesc'),
+                },
+              ]}
+            />
+
+            <RadioCards
+              name="profile-units"
+              legend={tOnb('unitsLabel')}
+              columns={2}
+              value={units}
+              onValueChange={(value) =>
+                setUnits(value === 'imperial' ? 'imperial' : 'metric')
+              }
+              options={[
+                {
+                  value: 'metric',
+                  label: tOnb('unitsMetric'),
+                  description: tOnb('unitsMetricDesc'),
+                },
+                {
+                  value: 'imperial',
+                  label: tOnb('unitsImperial'),
+                  description: tOnb('unitsImperialDesc'),
+                },
+              ]}
+            />
+
+            <Field label={tOnb('currencyLabel')} hint={tOnb('currencyHint')}>
+              <Select
+                name="currency"
+                value={currency}
+                onChange={(event) => setCurrency(event.target.value)}
+                options={currencyOptions}
+              />
+            </Field>
+
+            <RadioCards
+              name="profile-experience"
+              legend={tOnb('experienceLabel')}
+              columns={1}
+              value={experience}
+              onValueChange={(value) => {
+                if (
+                  value === 'beginner' ||
+                  value === 'intermediate' ||
+                  value === 'advanced'
+                ) {
+                  setExperience(value);
+                }
+              }}
+              options={[
+                {
+                  value: 'beginner',
+                  label: tOnb('experienceBeginner'),
+                  description: tOnb('experienceBeginnerDesc'),
+                },
+                {
+                  value: 'intermediate',
+                  label: tOnb('experienceIntermediate'),
+                  description: tOnb('experienceIntermediateDesc'),
+                },
+                {
+                  value: 'advanced',
+                  label: tOnb('experienceAdvanced'),
+                  description: tOnb('experienceAdvancedDesc'),
+                },
+              ]}
+            />
+
+            <fieldset className="flex flex-col gap-2 border-0 p-0 text-start">
+              <legend className="text-sm font-medium text-ink">
+                {tOnb('interestsLabel')}
+              </legend>
+              <p className="text-sm text-muted">{tOnb('interestsHint')}</p>
+              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
+                {categories.map((category) => (
+                  <div
+                    key={category.slug}
+                    className="rounded-control border border-line bg-page px-3 py-1"
+                  >
+                    <Checkbox
+                      label={category.name[uiLocale]}
+                      checked={interests.includes(category.slug)}
+                      onChange={() => toggleInterest(category.slug)}
+                    />
+                  </div>
+                ))}
+              </div>
+            </fieldset>
+
+            <CardFooter className="mt-0 justify-end">
+              <Button type="submit" variant="action" loading={savingProfile}>
+                {t('saveButton')}
+              </Button>
+            </CardFooter>
+          </form>
+        </Card>
+      </Section>
+
+      <Section
+        id="profile-password"
+        title={t('passwordTitle')}
+        description={t('passwordDescription')}
+      >
+        <Card padding="lg">
+          <form
+            onSubmit={handleChangePassword}
+            className="flex flex-col gap-4"
+            noValidate
+          >
+            {passwordError ? (
+              <Notice tone="danger" live>
+                {passwordError}
+              </Notice>
+            ) : null}
+
+            <Field label={t('currentPasswordLabel')} required>
+              <Input
+                type="password"
+                name="currentPassword"
+                autoComplete="current-password"
+                value={currentPassword}
+                onChange={(event) => setCurrentPassword(event.target.value)}
+              />
+            </Field>
+
+            <Field label={t('newPasswordLabel')} required>
+              <Input
+                type="password"
+                name="newPassword"
+                autoComplete="new-password"
+                minLength={10}
+                maxLength={128}
+                value={newPassword}
+                onChange={(event) => setNewPassword(event.target.value)}
+              />
+            </Field>
+
+            <Field label={t('confirmPasswordLabel')} required>
+              <Input
+                type="password"
+                name="confirmPassword"
+                autoComplete="new-password"
+                minLength={10}
+                maxLength={128}
+                value={confirmPassword}
+                onChange={(event) => setConfirmPassword(event.target.value)}
+              />
+            </Field>
+
+            <CardFooter className="mt-0 justify-end">
+              <Button type="submit" variant="primary" loading={savingPassword}>
+                {t('passwordSubmit')}
+              </Button>
+            </CardFooter>
+          </form>
+        </Card>
+      </Section>
+
+      <Section
+        id="profile-sessions"
+        title={t('sessionsTitle')}
+        description={t('sessionsDescription')}
+      >
+        <Card padding="lg">
+          <div className="flex flex-wrap items-center gap-3">
+            <Button
+              type="button"
+              variant="secondary"
+              loading={signingOut}
+              disabled={signingOutAll}
+              onClick={() => void handleSignOut()}
+            >
+              <LogOut aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
+              <span>{t('signOut')}</span>
+            </Button>
+
+            <Button
+              type="button"
+              variant="secondary"
+              loading={signingOutAll}
+              disabled={signingOut}
+              onClick={() => void handleSignOutEverywhere()}
+            >
+              <LogOut aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
+              <span>{t('signOutEverywhere')}</span>
+            </Button>
+          </div>
+        </Card>
+      </Section>
+
+      <Section
+        id="profile-data"
+        title={t('dataTitle')}
+        description={t('dataDescription')}
+      >
+        <Card padding="lg">
+          <a
+            href="/api/account/export"
+            download="sanad-account-export.json"
+            className={getButtonClasses({ variant: 'secondary' })}
+          >
+            <Download aria-hidden="true" className="h-4 w-4" />
+            <span>{t('downloadData')}</span>
+          </a>
+        </Card>
+      </Section>
+
+      <Section
+        id="profile-danger"
+        title={t('dangerTitle')}
+        description={t('dangerDescription')}
+      >
+        <Card padding="lg">
+          <CardContent className="mt-0 flex flex-col gap-4">
+            <Notice tone="danger" title={t('dangerNoticeTitle')}>
+              {t('dangerNoticeBody')}
+            </Notice>
+            <div>
+              <Button
+                type="button"
+                variant="danger"
+                onClick={() => {
+                  setDeleteError(null);
+                  setDeletePassword('');
+                  setDeleteWord('');
+                  setDeleteOpen(true);
+                }}
+              >
+                <Trash2 aria-hidden="true" className="h-4 w-4" />
+                <span>{t('deleteButton')}</span>
+              </Button>
+            </div>
+          </CardContent>
+        </Card>
+      </Section>
+
+      <Dialog
+        open={deleteOpen}
+        onClose={() => {
+          if (!deleting) {
+            setDeleteOpen(false);
+          }
+        }}
+        title={t('deleteDialogTitle')}
+        description={t('deleteDialogDescription', { word: expectedDeleteWord })}
+        closeOnBackdropClick={!deleting}
+      >
+        <form
+          onSubmit={handleDeleteAccount}
+          className="flex flex-col gap-4"
+          noValidate
+        >
+          {deleteError ? (
+            <Notice tone="danger" live>
+              {deleteError}
+            </Notice>
+          ) : null}
+
+          <Field label={t('deletePasswordLabel')} required>
+            <Input
+              type="password"
+              name="deletePassword"
+              autoComplete="current-password"
+              value={deletePassword}
+              onChange={(event) => setDeletePassword(event.target.value)}
+            />
+          </Field>
+
+          <Field
+            label={t('deleteConfirmLabel', { word: expectedDeleteWord })}
+            hint={t('deleteConfirmHint')}
+            required
+          >
+            <Input
+              type="text"
+              name="deleteConfirmation"
+              value={deleteWord}
+              onChange={(event) => setDeleteWord(event.target.value)}
+              placeholder={expectedDeleteWord}
+            />
+          </Field>
+
+          <div className="mt-2 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
+            <Button
+              type="button"
+              variant="secondary"
+              disabled={deleting}
+              onClick={() => setDeleteOpen(false)}
+            >
+              {tUi('actions.cancel')}
+            </Button>
+            <Button
+              type="submit"
+              variant="danger"
+              loading={deleting}
+              disabled={
+                deletePassword.length === 0 ||
+                !isValidDeleteConfirmation(deleteWord)
+              }
+            >
+              {t('deleteConfirmButton')}
+            </Button>
+          </div>
+        </form>
+      </Dialog>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/accounts/components/SignInForm.tsx b/projects/sanad/product/src/modules/accounts/components/SignInForm.tsx
new file mode 100644
index 0000000..467c7e2
--- /dev/null
+++ b/projects/sanad/product/src/modules/accounts/components/SignInForm.tsx
@@ -0,0 +1,196 @@
+'use client';
+
+import { useState, type FormEvent } from 'react';
+import { useLocale, useTranslations } from 'next-intl';
+import {
+  Button,
+  Card,
+  CardContent,
+  CardFooter,
+  CardHeader,
+  Field,
+  Input,
+  Notice,
+  Tech,
+} from '@/components/ui';
+import { getBrandName } from '@/config/brand';
+import { Link } from '@/i18n/navigation';
+import type { AppLocale } from '@/i18n/routing';
+
+type ProfileApiResponse = {
+  profile?: {
````
