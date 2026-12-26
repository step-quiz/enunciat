/**
 * ============================================================================
 * PROJECTE: enunciat (Step Quiz, vanilla JS)
 * FITXER: js/ui/app.js
 * ROL: El controlador: la portada, els passos de cada enunciat, la comparació de
 *      la parella i l'enllaç de cada parella (#motxilles). Desa enunciat:v1:estat.
 * ARQUITECTURA: L'enunciat sempre és a la vista. Una cosa per pantalla. Cap pas no
 *      demana ni ensenya un resultat.
 * DEPENDÈNCIES: tots els altres scripts (vegeu l'ordre a index.html).
 * ============================================================================
 */
(function () {
    'use strict';
    const { $, el, frase, avis, anuncia, llegeix, desa } = window.Comu;
    const { Enunciats, Lectura: L, Textos: T, Dibuix } = window;
    const CLAU = 'enunciat:v1:estat';
    const S = { R: L.valida(llegeix(CLAU)), P: null };
    const guarda = () => desa(CLAU, S.R);

    // ── Marc comú ───────────────────────────────────────────────────────────
    let vist = false;
    function mostra(...nodes) {
        const cos = $('cos');
        cos.replaceChildren(...nodes.flat(Infinity).filter(Boolean));
        $('torna').hidden = !S.P;
        $('nom').textContent = S.P ? S.P.nom : T.titol;
        document.title = (S.P ? S.P.nom + ' · ' : '') + T.titol + ' · Step Quiz';
        window.scrollTo(0, 0);
        const t = cos.querySelector('h1');
        if (t && vist) t.focus({ preventScroll: true });
        vist = true;
    }
    const titol = text => el('h1', { tabindex: -1 }, text);
    const boto = (text, quan, classe) => el('button', { type: 'button', class: 'boto ' + (classe || ''), onclick: quan }, text);
    function missatges() {
        const caixa = el('div', { class: 'avis' });
        return {
            caixa,
            di(tipus, text) {
                avis(caixa, tipus, text ? frase(text) : null);
                anuncia(caixa.textContent);
                caixa.scrollIntoView({ block: 'nearest' });
            },
        };
    }
    /** Un tros de text que es pot tocar, i que es parteix al final de la línia com el text normal. */
    function tocable(attrs, quan, ...fills) {
        const e = el('span', Object.assign({ role: 'button', tabindex: 0 }, attrs), fills);
        e.addEventListener('click', () => quan(e));
        e.addEventListener('keydown', ev => {
            if (ev.key !== 'Enter' && ev.key !== ' ') return;
            ev.preventDefault();
            quan(e);
        });
        return e;
    }
    /** El text d'una frase amb les seves dades: com(dada, i) torna el node de cada una. */
    function trossos(f, com) {
        return f.split(/(\{[^}]+\})/).map(t => (t[0] === '{' ? com(t.slice(1, -1)) : t));
    }
    const pla = E => el('p', { class: 'panell enunciat' }, E.frases.map(f => [trossos(f, d => el('span', { class: 'mat' }, d)), ' ']));

    // ── Portada ─────────────────────────────────────────────────────────────
    function portada() {
        S.P = null;
        mostra(
            titol(T.inici.titol),
            el('p', {}, T.inici.lema),
            [2].map(c => [
                el('h3', {}, T.inici.curs(c)),
                el(
                    'div',
                    { class: 'targes' },
                    Enunciats.LLISTA.filter(P => P.curs === c).map(P => {
                        const k = [P.a, P.b].filter(E => L.fet(S.R, E)).length;
                        return el(
                            'button',
                            { type: 'button', class: 'targa', onclick: () => navega(P.id) },
                            el('b', {}, P.nom),
                            el('small', {}, S.R.parelles[P.id] ? T.inici.fet : T.inici.dos(k))
                        );
                    })
                ),
            ])
        );
    }

    // ── Una parella ─────────────────────────────────────────────────────────
    function obre(P) {
        S.P = P;
        const x = L.seguent(S.R, P);
        if (x === 'compara') return compara();
        if (x) return pas(x.E, x.pas);
        pas(P.a, 0); // ja estava feta: es torna a començar, sense perdre el progrés
    }
    function pas(E, k) {
        const noms = L.passos(E),
            nom = noms[k];
        const barra = el(
            'ol',
            { 'class': 'passos', 'aria-label': 'Passos' },
            noms.map((n, i) => el('li', {}, el('button', { 'type': 'button', 'class': i === k ? 'ara' : i < k ? 'fet' : '', 'disabled': i > k, 'aria-current': i === k ? 'step' : null, 'aria-label': `${i + 1}. ${T.passos[n]}`, 'onclick': () => pas(E, i) }, i < k ? '✓' : String(i + 1))))
        );
        const M = missatges(),
            accions = el('div', {});
        function be(text) {
            M.di('be', text);
            S.R.fets[E.id] = Math.max(S.R.fets[E.id] || 0, k + 1);
            guarda();
            const b = boto(T.continua, () => {
                if (k + 1 < noms.length) return pas(E, k + 1);
                if (E === S.P.a) return pas(S.P.b, 0);
                compara();
            });
            accions.replaceChildren(b);
            b.focus({ preventScroll: true });
        }
        const pantalla = { pregunta: pasPregunta, dades: pasDades, dibuix: pasDibuix, raonable: pasRaonable }[nom](E, M, be, accions);
        mostra(el('p', { class: 'quin' }, T.quin(S.P.nom, E === S.P.a ? 0 : 1)), barra, titol(T[nom].titol), el('p', {}, T[nom].enunciat), pantalla, M.caixa, accions);
    }
    function pasPregunta(E, M, be) {
        let fet = false;
        return el(
            'p',
            { class: 'panell enunciat' },
            E.frases.map((f, i) => [
                tocable(
                    { class: 'frase' },
                    e => {
                        if (fet) return;
                        const r = L.pregunta(E, i);
                        e.classList.add(r.ok ? 'be' : 'mal');
                        if (!r.ok) return M.di('mal', T.pregunta.mal);
                        fet = true;
                        be(T.pregunta.be);
                    },
                    trossos(f, d => el('span', { class: 'mat' }, d))
                ),
                ' ',
            ])
        );
    }
    function pasDades(E, M, be, accions) {
        const tria = new Set();
        let falta = null,
            volFalta = false,
            fet = false;
        const text = el(
            'p',
            { class: 'panell enunciat' },
            E.frases.map((f, i) => [
                el(
                    'span',
                    { class: i === E.pregunta ? 'demana' : null },
                    trossos(f, d =>
                        tocable(
                            { 'class': 'dada mat', 'aria-pressed': 'false' },
                            e => {
                                if (fet) return;
                                if (tria.has(d)) tria.delete(d);
                                else tria.add(d);
                                e.setAttribute('aria-pressed', String(tria.has(d)));
                                M.di();
                            },
                            d
                        )
                    )
                ),
                ' ',
            ])
        );
        // si no hi falta res, les opcions són inventades: triar-les no pot ser mai la resposta
        const O = E.falta ? E.falta.opcions : ['una hora', 'un preu', 'una mida'];
        const quina = el(
            'div',
            { hidden: true },
            el('p', { class: 'pregunta' }, T.dades.quina),
            O.map((o, i) =>
                boto(
                    o,
                    ev => {
                        falta = i;
                        [...quina.querySelectorAll('button')].forEach(b => b.setAttribute('aria-pressed', String(b === ev.currentTarget)));
                        M.di();
                    },
                    'segon opcio'
                )
            )
        );
        const hiFalta = boto(
            T.dades.falta,
            () => {
                volFalta = !volFalta;
                hiFalta.setAttribute('aria-pressed', String(volFalta));
                quina.hidden = !volFalta || !E.falta;
                if (!volFalta) falta = null;
                M.di();
            },
            'segon'
        );
        hiFalta.setAttribute('aria-pressed', 'false');
        accions.replaceChildren(
            el(
                'div',
                { class: 'dos' },
                hiFalta,
                boto(T.comprova, () => {
                    // ha dit que hi falta una cosa però no quina: si no hi falta res, ja es pot dir
                    if (volFalta && E.falta && falta === null) return M.di('info', T.dades.quina);
                    const r = L.dades(E, [...tria], volFalta ? (E.falta ? falta : 0) : null);
                    if (r.ok) {
                        fet = true;
                        quina.hidden = true;
                        return be(E.falta ? T.dades.beFalta : T.dades.be);
                    }
                    M.di('mal', r.tipus === 'sobra' ? `**${r.dada}**: ${r.perque}` : T.dades[r.tipus]);
                })
            )
        );
        return [text, quina];
    }
    /** Tres opcions per tocar: la bona acaba el pas; les altres diuen què els passa. */
    function opcions(nodes, mira, M, be, text, classe) {
        let fet = false;
        return el(
            'div',
            { class: 'opcions ' + classe },
            nodes.map((n, i) =>
                el(
                    'button',
                    {
                        type: 'button',
                        class: 'opcio',
                        onclick(ev) {
                            if (fet) return;
                            const r = mira(i);
                            ev.currentTarget.classList.add(r.ok ? 'be' : 'mal');
                            if (!r.ok) return M.di('mal', r.perque);
                            fet = true;
                            be(text);
                        },
                    },
                    n
                )
            )
        );
    }
    const pasDibuix = (E, M, be) => [pla(E), opcions(E.dibuixos.map(Dibuix.fes), i => L.dibuix(E, i), M, be, T.dibuix.be, 'dibuixos')];
    const pasRaonable = (E, M, be) => [
        pla(E),
        el('div', { class: 'triat' }, Dibuix.fes(E.dibuixos[E.bo])),
        el('p', { class: 'pregunta' }, E.raonable.inici),
        opcions(E.raonable.opcions, i => L.raonable(E, i), M, be, T.raonable.be, ''),
    ];

    // ── La parella, cara a cara ─────────────────────────────────────────────
    function compara() {
        const P = S.P,
            M = missatges(),
            accions = el('div', {});
        const cara = (E, nom) => [el('h3', {}, nom), pla(E), el('div', { class: 'triat' }, Dibuix.fes(E.dibuixos[E.bo]))];
        const llocs = [el('p', { class: 'operacio' }), el('p', { class: 'operacio' })];
        // l'ordre dels botons no pot dir la resposta: depèn de la parella
        const ordre = Enunciats.LLISTA.indexOf(P) % 2 ? [1, 0] : [0, 1];
        const tria = el(
            'div',
            { class: 'dos' },
            ordre.map(i =>
                boto(
                    P.operacions[i],
                    () => {
                        if (!L.operacions(P, i).ok) return M.di('mal', T.compara.mal);
                        llocs.forEach((x, j) => (x.textContent = P.operacions[j]));
                        tria.hidden = true;
                        S.R.parelles[P.id] = true;
                        guarda();
                        M.di('be', T.compara.be);
                        const b = boto(T.compara.acaba, () => navega(''));
                        accions.replaceChildren(b);
                        b.focus({ preventScroll: true });
                    },
                    'segon'
                )
            )
        );
        mostra(titol(T.compara.titol), el('p', {}, T.compara.enunciat), cara(P.a, T.compara.primer), llocs[0], cara(P.b, T.compara.segon), llocs[1], M.caixa, tria, accions);
    }

    // ── Engegada: l'adreça mana ─────────────────────────────────────────────
    let on = null;
    function ruta(id) {
        const P = Enunciats.per(id),
            nou = P ? id : '';
        if (nou === on) return;
        on = nou;
        if (P) obre(P);
        else portada();
    }
    function navega(id) {
        try {
            location.hash = id;
        } catch (e) {
            // sense adreça també funciona
        }
        ruta(id);
    }
    const deAdreca = () => {
        try {
            return decodeURIComponent(location.hash.slice(1));
        } catch (e) {
            return '';
        }
    };
    $('torna').textContent = T.torna;
    $('torna').addEventListener('click', () => navega(''));
    window.addEventListener('hashchange', () => ruta(deAdreca()));
    ruta(deAdreca());
})();
