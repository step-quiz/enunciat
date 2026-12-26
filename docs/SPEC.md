# SPEC — enunciat

Audience: a Claude (or a developer) with no context. The user approved the idea on 2026-12-25; the choices below are the agent's, except
where it says so. Where this file and `docs/STATE.md` disagree, STATE wins.

## 1. Why

Reading comprehension is 49 hours of ESO in the school's syllabus, and no site worked on it. The bank of `recu` has 6 questions on it in each
course from 1r to 3r, all of the easiest level. In `m/pipeline-data.js`, the thread «Llegir i interpretar un enunciat» has no material, and its note
says that the official statements are worth working on as texts before working on them as calculations.

Looking for keywords fails as soon as the text says «més» and one has to subtract. What was promised to the user, and he accepted: the
student does not calculate anything; he taps the sentence that says what is asked, taps the data he needs (sometimes there is too much,
sometimes something is missing), chooses the drawing that explains the story and says which answer would be reasonable; one thing per
screen; and **pairs of statements with the same numbers and almost the same words, but a different operation.**

It complements the boards of word problems planned in `operacions/docs/pissarra/STATE.md` (item A2): there the student watches, here he
does it.

## 2. The steps

The statement is always in view. Steps go in order inside a pair; every pair is open from the start.

| Step | Student | Wrong answer |
|---|---|---|
| Què et demanen? | taps a sentence (it is not always the last one, nor always a question) | «Aquesta frase et dona informació…» |
| Quines dades necessites? | taps the data; can say «Hi falta una dada» and choose which | what is extra says why it does not help; what is left is not named |
| Quin dibuix explica la història? | one of three; the drawing of the other half of the pair is always there | what that drawing says that the text does not |
| Quina resposta seria raonable? | a range, never a number to calculate | a question that sends him back to the story |
| (after both) S'assemblen molt | the two texts and their drawings, face to face: which operation goes with the first? | «Aquesta va amb l'altre…» |

## 3. Data (`js/motor/enunciats.js`)

```
{ id, nom, curs, revisat, que, operacions: [of a, of b],
  a | b: { frases: ['… {24 €}.'], pregunta, sobren: { dada: why }, falta: null | { opcions, bona },
           dibuixos: [3, the wrong ones with error], bo, raonable: { inici, opcions, bona, pista } | null, resposta } }
```

Data go between braces inside the text. `resposta` is only for the tests; no screen reads it. Drawings (`js/ui/dibuix.js`): `files` (bars to
scale, `dif` = the last part in another colour), `barra` (one bar made of parts, with its total), `recta` (a jump on the number line), `temps`
(departure and arrival).

## 4. How to write a good pair

1. Start from **one confusion** that the students really have: price before or after the discount, direct or inverse, fraction of the whole or
   of a part, a value or a difference, perimeter or area, «de més» or «vegades més».
2. Write both texts with the same numbers. Change as little as possible: a verb, who is the subject, the order.
3. Contexts of their life, believable numbers. Two or three sentences plus the question, 40 words at most.
4. Put in one datum that is not needed and that looks useful (an hour with the same digit as a real datum is perfect). In one pair out of six,
   let something be missing in one half.
5. In some statements, hide the question in the first sentence, without a question mark, as the official tests do.
6. Wrong drawings: the right one of the other half, and a mistake that a student would really make.
7. The reasonable answer must be known **without calculating**, only by comparing with a number of the text.
8. Run `node tests/enunciats.test.js`.

## 5. Acceptance criteria

- `node tests/run-all.js` green; `tests/navegador/prova.py` without errors.
- Nobody needs to calculate at any point, and no result is ever shown.
- Every statement with `revisat: true` has been read by the user sentence by sentence.
