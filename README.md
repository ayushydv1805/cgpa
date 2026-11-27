# GradePilot — Academic Calculator

A responsive, browser-based workspace that combines internal marks, SGPA and CGPA calculations.

## Features

- **Internal marks:** first-year and second-year schemes, hybrid/theory/practical or soft-skills selection, weighted score breakdown and an external theory target simulator.
- **SGPA:** add or remove subjects; enter credits and grade points; see credit points and the weighted semester result update as you type.
- **CGPA:** add or remove semesters; calculate the cumulative credit-weighted result.
- **Saved results:** save internal, SGPA and CGPA results to this browser and remove individual records.
- **Responsive UI:** desktop, tablet and mobile layouts.
- **No backend required:** no account, API key or database is used. Calculations run in the browser and saved history uses localStorage.

## Assessment rules represented

The current Hybrid assessment model is transcribed from the assessment table supplied by the user. All component weights are applied exactly as shown:

| Component | Max marks | Weighted marks |
| --- | ---: | ---: |
| Attendance Marks | 2 | 2 |
| MST-1 Hybrid | 20 | 5 |
| MST-2 Hybrid | 20 | 5 |
| Practical assessment-1 | 30 | 7.5 |
| Practical assessment-2 | 30 | 7.5 |
| Practical assessment-3 / Project Evaluation | 30 | 7.5 |
| Case Study or Course Project | 20 | 5 |
| Practical Mid Term | 30 | 7.5 |
| Surprise Test or Quiz | 12 | 3 |
| Assignment Mark | 12 | 5 |
| End Term Theory Exam | 60 | 25 |
| Practical End Term | 40 | 20 |
| **Total** | **306** | **100** |

The first ten rows form the 55-mark internal/continuous-assessment subtotal. The end-term theory and practical contributions complete the 100-mark result. Each raw score is scaled independently as (marks earned / max marks) × weighted marks. The unusual Assignment Mark mapping (12 raw marks to 5 weighted marks) is intentionally preserved as shown in the supplied table.

A second scheme, **Theory — Model 1**, is transcribed from the user's second assessment table:

| Component | Max marks | Weighted marks |
| --- | ---: | ---: |
| Attendance Marks | 2 | 2 |
| Mid-Semester Test-1 | 20 | 10 |
| Mid-Semester Test-2 | 20 | 10 |
| External Theory | 60 | 50 |
| Assignment | 12 | 12 |
| Surprise Test/Quiz | 12 | 6 |
| Case Study/Course Project | 20 | 10 |
| **Total** | **146** | **100** |

The six non-external components total 50 weighted marks; External Theory adds the remaining 50. The external-exam target simulator uses the exact 60-raw-to-50-weighted conversion from this table.

A third scheme, **Soft Skills — Model 1**, is transcribed from the user's third assessment table:

| Component | Max marks | Weighted marks |
| --- | ---: | ---: |
| External Viva / Voce | 40 | 40 |
| Write X (Soft Skills) | 10 | 10 |
| Presentation (Soft Skills) | 10 | 10 |
| Attendance and Engagement Score (LMS) | 4 | 4 |
| Quiz-1 (Unit-1) | 6 | 2 |
| Quiz-2 (Unit-2) | 6 | 2 |
| Quiz-3 (Unit-3) | 6 | 2 |
| Live Assignment-1 (Unit-1) | 30 | 10 |
| Live Assignment-2 (Unit-2) | 30 | 10 |
| Live Assignment-3 (Unit-3) | 30 | 10 |
| **Total** | **172** | **100** |

The continuous-assessment rows (Write X through Live Assignment-3) add to 60 weighted marks; External Viva / Voce supplies the remaining 40. The table's wording "Write X" is retained as provided. The viva target simulator uses the 40-raw-to-40-weighted conversion.

Any further assessment pattern can be added as another separate model without changing these three.
## Downloadable apps

The GitHub Actions workflow **Build GradePilot downloads** builds:
- Android debug APK (`GradePilot-Android-APK` artifact).
- Windows x64 installer and portable executable (`GradePilot-Windows` artifact).

The Android build uses Capacitor 8 and an Android SDK installed by the CI runner. The Windows build packages the same local HTML/CSS/JavaScript app with Electron. Both run fully offline after installation; saved calculations remain in the device's browser/app storage.

To download the newest builds, open the repository's Actions tab, select the latest successful **Build GradePilot downloads** run, then download the Android and Windows artifacts from the Artifacts section. The APK is a debug-signed test build, not a Play Store release-signed APK.

On Windows, use the NSIS installer for a normal installation or the portable executable to run without installing. On Android, allow installation from the browser or file manager when prompted, then open GradePilot.


The SGPA and CGPA tools use credit-weighted grade-point formulas:

- `SGPA = sum(subject credits × subject grade points) / sum(subject credits)`
- `CGPA = sum(semester credits × semester SGPA) / sum(semester credits)`

Enter the grade points and semester credits from the applicable university scheme or grade card. The app does not assume a universal letter-grade conversion.

## Run locally

This is a static website. Open `index.html` directly, or serve the repository with any static file server.

Example: `npx serve .`

## Deploy

Connect this GitHub repository to Vercel. It requires no build command and no output directory; the repository root can be served as a static site. No Render service is needed because there is no API or server-side processing.

## References used for the assessment overview

- [Nova Sphere — Internal Marks Calculator](https://www.novasphereco.com/internal-calculator)
- [Nova Sphere — First Year](https://www.novasphereco.com/internal-calculator/first-year)
- [Nova Sphere — Second Year](https://www.novasphereco.com/internal-calculator/second-year)
- [Supplied Semester 3 SGPA calculator](https://sem3-sgpa-calculator.vercel.app/)

The supplied SGPA page was not available to the page inspector during implementation, so the SGPA input is deliberately general: users enter the grade points and credits shown in their own semester scheme.
