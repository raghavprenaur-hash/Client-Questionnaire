# Brand Questionnaire

Live site: GitHub Pages. Questions: a Google Sheet. Edit the Sheet, refresh the site, done. No pushing.

## Editing questions

Sheet: https://docs.google.com/spreadsheets/d/1nF_TmCeHYmVpoIjQx9jcbstUJNwkKVl5_O0bGKTnVF4/edit

| type | what it does |
|---|---|
| `intro` | The italic line on the cover. Use `{name}` and `{brand}` to drop in the client’s details. |
| `section` | Starts a new card. `text` = title, `help` = the italic line under it. |
| `text` / `email` / `textarea` | A question. `help` = grey hint under it, `placeholder` = text inside the box. |
| `radio` | Pick one. Put the choices in `options`, split with `\|`, e.g. `Yes \| No`. |

`required` = `yes` or `no`. Rows with an empty `type` are skipped, so you can leave blank rows for breathing room.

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
