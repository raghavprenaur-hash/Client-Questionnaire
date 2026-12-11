# Brand Questionnaire

**Edit questionnaires visually:** open `/builder.html` on the live site (e.g. `https://raghavprenaur-hash.github.io/Client-Questionnaire/builder.html`).
Add, rename, reorder and delete sections and questions, pick field types from a dropdown, toggle required, drop in section templates, make one questionnaire per client and copy their link.
Saving writes straight into the Google Sheet, so the form updates right away.

The builder talks to the Sheet through a small Google Apps Script (`apps-script/Code.gs`), attached to the Sheet and deployed as a web app.
Its URL goes in `builder.html` as `SCRIPT_URL`. Forgot the builder password? In the Apps Script editor, run `resetPassword`, then pick a new one in the builder.

Live site: GitHub Pages. Questions: a Google Sheet. Edit the Sheet, refresh the site, done. No pushing.

## Editing questions

Sheet: https://docs.google.com/spreadsheets/d/1nF_TmCeHYmVpoIjQx9jcbstUJNwkKVl5_O0bGKTnVF4/edit

Columns: `type | text | help | required | options | placeholder`. One row = one item.

| type (write any of these) | what the client sees | options column | placeholder column |
|---|---|---|---|
| `intro` | The italic line on the cover. `{name}` and `{brand}` get swapped in from the link. | | |
| `section` | Starts a new card. `text` = title, `help` = italic line under it. | | |
| `short answer` (or `short`, `text`) | One line box | | text inside the box |
| `paragraph` (or `long`, `textarea`) | Big box for long answers | | text inside the box |
| `multiple choice` (or `radio`) | Pick one | `Option A \| Option B \| Other` | |
| `checkboxes` | Pick as many as they like | `Logo \| Packaging \| Other` | |
| `dropdown` | Pick one from a menu | `Food \| Fashion \| Other` | menu’s empty label |
| `linear scale` (or `scale`, `rating`) | Row of numbers | `1-5` or `1-10` | `Low label \| High label` |
| `email` / `phone` / `number` / `link` | Box that checks the format | | |
| `date` / `time` | Date or time picker | | |

- `required` = `yes` or `no`. The form won’t send until every required answer is filled, and it points the client to each missing one.
- Any option called `Other` gets its own “type your answer” box, like Google Forms.
- Email and link answers are checked even when optional (links need `https://`).
- Rows with an empty `type` are skipped. Unknown types fall back to `short answer`.

## A version per client

1. In the Sheet, right click the first tab > Duplicate, rename it (e.g. `velyx`).
2. Edit that tab’s questions.
3. Send: `https://YOUR-SITE/?client=velyx&name=Teo&brand=VELYX`

No `?client=` in the link = the first tab. A tab name that doesn’t exist also falls back to the first tab.
The Sheet must stay shared as “Anyone with the link can view”, or the site can’t read it.

## Getting answers

Connected to Web3Forms (form “Client Questionnaire” on raghavgoyal572@gmail.com). The key is in `index.html` as `WEB3FORMS_ACCESS_KEY`.
Answers arrive by email with the brand name in the subject.

## Neue Haas Grotesk

Drop `NeueHaasGrotesk-Roman.woff2` and `NeueHaasGrotesk-Medium.woff2` into `/fonts`. Until then it uses Inter Tight.
