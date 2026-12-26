# STATE — enunciat

Memory between sessions. English. Update it in the same delivery as any change. Where it disagrees with `docs/SPEC.md`, this file wins.

## Now (2026-12-25)

Prototype complete from start to end, with six pairs (12 statements) for 2n. **The user has not seen it yet; not published.**

| Part | State |
|---|---|
| Steps, verdicts, progress, comparison, hash routes | done |
| Four kinds of drawing | done |
| 12 statements for 2n (`motxilles`, `sabatilles`, `pintors`, `apeu`, `termometre`, `tren`) | **draft**, `revisat: false` |
| Texts of the interface | draft, not reviewed |

Verified: 152 checks on the statements; the six pairs in Chrome at 360 px, choosing every wrong answer first, with the CSP of `_headers`, no console
errors, no horizontal scroll. Not verified: a real phone, a screen reader, Safari, any student.

## Decisions of the user (binding, 2026-12-25)

The idea as it is in `docs/SPEC.md` §1, starting with 12 statements for 2n that he reviews **sentence by sentence**: he wants to see if the tone and
the difficulty are right. Its own repository. Every project gets started now and other sessions finish them.

## Decisions of the agent (he can change any of them)

- One tap is an answer in steps 1, 3 and 4; only the data need «Comprova».
- The last screen shows the two operations. It is the only place with numbers combined, and no result.
- If nothing is missing, «Hi falta una dada» gets «ja hi és tot» without asking which.
- `revisat: false` does not hide anything yet: point 4 below.
- Hours are written 9.15 h.

## What to do next, in order

1. **Show him the prototype and review the 12 statements** in a review page (skill `artifact-revisio`, type `frases`; `on` = `motxilles.a.frases.0`,
   `motxilles.a.dibuixos.0.error`…). Put in `context` the whole statement and its twin. Apply his words as they are, run the tests, and set
   `revisat: true`. Done when the twelve are true.
2. **Ask him, in one dialog:** is the difficulty right for 2n?; does he want the operations of the last screen?; which course comes next?
3. **The texts of the interface**, the same way (`js/ui/textos.js`).
4. **Publish.** Repository `step-quiz/enunciat`, Cloudflare Pages without build command, `enunciat.step-quiz.net`. Before that, make the home show only
   pairs with `revisat: true`. With his permission: a card in `ins/index.html` and a row in the profile README of the organisation.
5. **More pairs**, six at a time, with SPEC §4: first 2n (perimeter and area, «de més» and «vegades més», an average with a missing datum), then the course
   he says. The home already groups by `curs`: add the course to the list in `portada()`.
6. **Aula d'acollida:** the same statements with fewer words and the pictures of `a/js/lexicon/`. Design it with him first.

Ideas for later, not approved: writing a twin for a given statement (the student changes one sentence so that the operation changes); real
statements of the competències bàsiques from the bank `cb` (they are images: they would have to be typed and their source quoted).

## History

- **2026-12-25** — Prototype and 12 statements in draft.
