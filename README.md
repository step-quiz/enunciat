# enunciat

Static site (`enunciat.step-quiz.net`), «Entén l'enunciat»: reading a word problem before calculating anything. The student taps the sentence
that says what is asked, the data that are needed, the drawing that tells the story and a reasonable answer. Statements come in pairs: same
numbers, almost the same words, different operation. For ESO, starting with 2n. Catalan UI.

**Status: prototype, complete, with 12 statements for 2n in draft.** The user has approved the idea, not yet the statements or this design.
What is left: `docs/STATE.md`.

| Read | For |
|---|---|
| `CLAUDE.md` | rules of every Step Quiz repository, commands, constraints |
| `docs/SPEC.md` | what the site does and why, the data of a statement, **how to write a good pair** |
| `docs/STATE.md` | what works, decisions, work left with its «done when» |

## Files

| File | Role |
|---|---|
| `js/motor/enunciats.js` | the statements (data) |
| `js/motor/lectura.js` | steps, verdicts, progress |
| `js/ui/textos.js` | the strings of the interface |
| `js/ui/dibuix.js` | the four kinds of drawing, made from numbers |
| `js/ui/comu.js` | DOM helpers, shared by the sites started in December 2026 |
| `js/ui/app.js` | controller: home, steps, comparison, hash routes |
| `css/tokens.css`, `css/base.css`, `css/web.css` | colours, common layout, what is only of this site |
| `tools/versio.py`, `tools/un_fitxer.py` | `?v=` of CSS and JS; everything in one HTML, to show it as an artifact |

`/#motxilles` (any pair id) opens that pair, at the first step not done.

## Run and test

Open `index.html` with a double click. No server, no build, no dependencies, no network requests.

```
node tests/run-all.js                  # the statements, repository rules, ?v=
python3 tests/navegador/prova.py       # the six pairs in Chrome, wrong answers first (needs Playwright)
```

Storage: `enunciat:v1:estat` in `localStorage`, validated on load. Nothing leaves the computer.

<!-- atribucio-centre:inici -->

---

Material desenvolupat per **David Arso Civil** per al Departament de Matemàtiques de l'INS Miquel Tarradell.
Contingut sota CC BY-NC-SA 4.0, codi sota llicència MIT. Vegeu [`LLICENCIA.md`](LLICENCIA.md).

<!-- atribucio-centre:final -->
