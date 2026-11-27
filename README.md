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

The public overview of the supplied internal-marks calculator describes these weighted patterns:

| Scheme | Internal subtotal | External contribution |
| --- | ---: | --- |
| Hybrid (first and second year) | 55 | Theory: raw /60 scaled to 25; practical: raw /40 scaled to 20 |
| Theory (first and second year) | 50 | Theory: raw /60 scaled to 50 |
| First-year practical | 100 total | Continuous practical evaluation and external viva |
| Second-year soft skills | 100 total | Continuous evaluation |

For hybrid and theory schemes, enter the combined **weighted internal subtotal** shown by your course plan. The public scheme overview does not publish the mark/weight split for each individual internal component, so this app intentionally does not invent those component weights.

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
