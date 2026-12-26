/**
 * ============================================================================
 * PROJECTE: enunciat (Step Quiz, vanilla JS)
 * FITXER: js/ui/dibuix.js
 * ROL: Els dibuixos que expliquen un enunciat, fets a partir de les seves dades.
 *   files  { files: [{ nom, v, t, dif: [d, text] }] }   barres a escala; dif és el
 *          tros final, d'un altre color
 *   barra  { total, trossos: [{ v, t, celles, c }] }     una barra feta de trossos
 *   recta  { de, a, tde, ta, t }                         una fletxa a la recta numèrica
 *   temps  { de, a, t }                                  una sortida i una arribada
 * ARQUITECTURA: SVG de 320 d'ample. Els colors són classes de css/web.css.
 * DEPENDÈNCIES: js/ui/comu.js, js/ui/textos.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { svg } = window.Comu;
    const T = window.Textos.alt;
    const W = 320;
    const text = (t, x, y, attrs) => svg('text', Object.assign({ 'x': x, 'y': y, 'text-anchor': 'middle' }, attrs), t);
    const marc = (h, alt, ...fills) => svg('svg', { 'class': 'esquema', 'viewBox': `0 0 ${W} ${h}`, 'role': 'img', 'aria-label': alt }, fills);

    function files(d) {
        const max = Math.max(...d.files.map(f => f.v)),
            X = 82,
            k = (W - X - 62) / max,
            out = [];
        d.files.forEach((f, i) => {
            const y = 6 + 42 * i,
                w = f.v * k,
                e = f.dif ? f.dif[0] * k : 0;
            out.push(
                text(f.nom, X - 8, y + 20, { 'text-anchor': 'end' }),
                svg('rect', { class: 'tros c-blau', x: X, y, width: w - e, height: 30 }),
                f.dif ? svg('rect', { class: 'tros c-taronja', x: X + w - e, y, width: e, height: 30 }) : null,
                f.dif ? text(f.dif[1], X + w - e / 2, y + 20, { class: 'dins' }) : null,
                text(f.t, X + w + 6, y + 20, { 'text-anchor': 'start', 'class': 'fort' })
            );
        });
        return marc(6 + 42 * d.files.length, d.files.map(f => T.fila(f.nom, f.t)).join('; '), out);
    }
    function barra(d) {
        const tot = d.trossos.reduce((s, t) => s + t.v, 0),
            k = (W - 8) / tot,
            out = [svg('path', { class: 'clau', d: `M4 34v-8h${W - 8}v8` }), text(d.total, W / 2, 18, { class: 'fort' })];
        let x = 4;
        d.trossos.forEach(t => {
            const w = t.v * k,
                c = w / t.celles;
            for (let i = 0; i < t.celles; i++) out.push(svg('rect', { class: 'tros c-' + t.c, x: x + i * c, y: 40, width: c, height: 32 }));
            out.push(text(t.t, x + w / 2, 92, { class: t.t === '?' ? 'fort' : '' }));
            x += w;
        });
        return marc(98, T.barra(d.total, d.trossos.map(t => t.t).join(', ')), out);
    }
    function recta(d) {
        const a = Math.min(d.de, d.a, 0) - 1,
            b = Math.max(d.de, d.a, 0) + 1,
            X = v => 14 + ((v - a) * (W - 28)) / (b - a),
            y = 66,
            out = [svg('line', { class: 'eix', x1: 4, y1: y, x2: W - 4, y2: y })];
        for (let v = a; v <= b; v++) out.push(svg('line', { class: 'eix', x1: X(v), y1: y - 5, x2: X(v), y2: y + 5 }));
        const x1 = X(d.de),
            x2 = X(d.a),
            m = (x1 + x2) / 2;
        out.push(
            svg('path', { class: 'salt', d: `M${x1} ${y - 8}Q${m} 12 ${x2 - 3} ${y - 12}` }),
            svg('path', { class: 'punta', d: `M${x2} ${y - 6}l-11 -5l7 -7z` }),
            text(d.t, m, 24, { class: 'fort' }),
            svg('circle', { class: 'punt', cx: x1, cy: y, r: 5 }),
            svg('circle', { class: 'punt', cx: x2, cy: y, r: 5 }),
            d.de === 0 || d.a === 0 ? null : text('0', X(0), y + 24, {}),
            text(d.tde, x1, y + 24, { class: 'fort' }),
            text(d.ta, x2, y + 24, { class: 'fort' })
        );
        return marc(98, T.recta(d.tde, d.ta, d.t), out);
    }
    function temps(d) {
        return marc(
            78,
            T.temps(d.de, d.a, d.t),
            svg('line', { class: 'via', x1: 44, y1: 40, x2: W - 44, y2: 40 }),
            svg('circle', { class: 'punt', cx: 44, cy: 40, r: 7 }),
            svg('circle', { class: 'punt' + (d.a === '?' ? ' buit' : ''), cx: W - 44, cy: 40, r: 7 }),
            text(d.t, W / 2, 28, { class: 'fort' }),
            text(d.de, 44, 68, {}),
            text(d.a, W - 44, 68, { class: d.a === '?' ? 'fort' : '' })
        );
    }
    window.Dibuix = { fes: d => ({ files, barra, recta, temps })[d.tipus](d) };
})();
