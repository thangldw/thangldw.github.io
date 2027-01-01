# Japan Kodo & PR Guide design and product contract

The header, footer, theme and Support dialog come from the portfolio (`/css/site-shell.css`, `/js/site-shell.js`). This document covers only what is specific to the tool. The URL stays `/japan-pr-guide/`.

## Purpose

The tool serves three purposes, and the first question asks which: Kodo 1 (高度専門職1号), Kodo 2 (高度専門職2号), or permanent residence through the HSP points route. J-Skip appears only as a short remark. Spouse, child and ten-year routes are out of scope.

## Flow

1. **Count points.** One question open at a time. Choosing an answer stamps its points and opens the next unanswered question.
2. **Look back** (permanent residence only). Points are counted again on a date computed from the filing date: one year earlier for the 80-point route, three years earlier for the 70-point route. Age, experience and salary are asked again; the other answers are copied from today and stay editable. Then the user is asked whether pay fell, the job changed, or they turned 30, 35 or 40 in between.
3. **Prepare.** Conditions beyond points, documents grouped by where to get them, reminders, rule changes with sources, and a printable A4 checklist.

- 80+ points today but fewer than 80 a year ago leads to the three-year route, never to a dead end.
- An unanswered salary is not reported as a salary below the minimum.
- Permanent residence shows "Your conditions" (`src/domain/requirements.js`) instead of a tick list. Unanswered is never shown as missing, and household income and expected pension are always "judge yourself" because their levels are not published. Never invent a threshold for either. Source: the published answers to the public comments (e-Gov, seqNo=0000321729).
- The April 2027 rules go by filing date (part 6 of the guideline revised 1 October 2026): applications filed from 1 April 2027. Income and public burden also apply to applications filed in the six months before and still pending. Japanese ability is not considered on the HSP route. Show both sides of the date and let the reader decide; do not advise when to file.
- Documents follow the official tables: people who hold HSP status do not submit the past points table.
- All stages are always reachable. The stage lives in the URL hash, so the browser's Back button works.
- State is session-only React state: no `localStorage`, upload or remote persistence. Only the language is written to the URL: each has its own page (`/`, `/vi/`, `/zh/`). `?lang=` still works.

## Scoring rules

- `src/domain/scoring.js` owns the point math; the UI never sums option values. Row points always add up to the total (tested with random answers).
- The total is uncapped. Each activity has its own degree, experience, salary, age or position, research, qualification and bonus rules from the current MOJ table.
- Innovative Asia partner universities are chosen by searching the official list (English, Vietnamese or Chinese name, abbreviation or country), not by a yes/no claim. Keep the note about the BUET difference between the two official lists. University additions are capped at 10 points.
- JICA training adds 5 points alongside Japanese-university graduation only when it used no Japanese university classes.
- Age is chosen per date. Do not add date-of-birth input.
- Say "you may apply" or "enough points", never that an application will be approved. Results are guidance only.

## Rule changes

Each notice in `NOTICES` has a source and the date it was checked. Reports that are not law are marked `decided: false`, shown open, and never change the calculation.

## Languages

Vietnamese, English and Simplified Chinese, one at a time. The first visit follows the device language; the switch is the language button in the site header, with this tool's three languages. Japanese document names appear in every language because offices use them. Adding text means adding it to all three files.

## Look

- Moku is a low, wide wooden stamp block with a sprout, a cherry blossom and an ink base. Do not make it tall or round-headed. Do not rename it "Pon".
- The page follows the portfolio's ink theme (`/css/city.css`), loaded in the same order as on Apps. Never declare a palette here: use its variables. Hairlines, 4px corners, no cards, gradients or shadows. The only strong colour is the inked-in part: the climbed path, points stamps, chosen answers and "met".
- Moku says the lead line in a speech box under the title; the title keeps the full width and stays on one line on desktop. In the dark theme Moku is a pale block with a dark face, never a dark block.
- Statuses differ by mark and weight, not by hue.
- The mountain's height is the score: station 7 is 70 points, station 8 is 80. Station 8 shows only for permanent residence.
- Type comes from the site (Inter). Controls are at least 44px high. No horizontal scrolling from 320px up.
- On phones the questions come first so the first one is on the opening screen, a bottom bar keeps the total and next step, and the mountain sums up below the list.
- Reduced motion removes all animation.
- Keep the shared Support dialog.
