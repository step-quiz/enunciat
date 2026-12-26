/**
 * ============================================================================
 * PROJECTE: enunciat (Step Quiz, vanilla JS)
 * FITXER: js/motor/lectura.js
 * ROL: Els passos de cada enunciat i el veredicte de cada un. Mai no calcula ni
 *      demana cap resultat: només mira si l'alumne ha entès el text.
 *   passos(E)          ['pregunta', 'dades', 'dibuix', 'raonable'] (sense l'últim si no n'hi ha)
 *   pregunta(E, i)     la frase i és la que diu què es demana?
 *   dades(E, tria, falta)  tria: les dades tocades; falta: null o la posició del que ha
 *                      triat que hi falta
 *   dibuix(E, i) · raonable(E, i)
 *   operacions(P, i)   per a l'enunciat a, quina de les dues operacions
 *   Progrés: { versio: 1, fets: { 'motxilles-a': k (passos fets) }, parelles: { motxilles: true } }
 * ARQUITECTURA: Pur, sense DOM.
 * DEPENDÈNCIES: js/motor/enunciats.js
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    if (typeof module === 'object' && module.exports) module.exports = fabrica(require('./enunciats.js'));
    else arrel.Lectura = fabrica(arrel.Enunciats);
})(typeof self !== 'undefined' ? self : this, function (Enunciats) {
    'use strict';
    const passos = E => ['pregunta', 'dades', 'dibuix'].concat(E.raonable ? ['raonable'] : []);

    const pregunta = (E, i) => ({ ok: i === E.pregunta });

    function dades(E, tria, falta) {
        const totes = Enunciats.dades(E),
            sobra = tria.find(d => E.sobren[d]);
        if (!tria.length && falta === null) return { ok: false, tipus: 'buida' };
        if (sobra) return { ok: false, tipus: 'sobra', dada: sobra, perque: E.sobren[sobra] };
        const calen = totes.filter(d => !E.sobren[d]);
        const queden = calen.filter(d => !tria.includes(d));
        if (falta !== null && !E.falta) return { ok: false, tipus: 'hiestot' };
        if (queden.length) return { ok: false, tipus: 'queden' };
        if (E.falta && falta === null) return { ok: false, tipus: 'nohiestot' };
        if (E.falta && falta !== E.falta.bona) return { ok: false, tipus: 'noesaixo' };
        return { ok: true };
    }
    const dibuix = (E, i) => (i === E.bo ? { ok: true } : { ok: false, perque: E.dibuixos[i].error });
    const raonable = (E, i) => (i === E.raonable.bona ? { ok: true } : { ok: false, perque: E.raonable.pista });
    const operacions = (P, i) => ({ ok: i === 0 });

    function valida(o) {
        const R = { versio: 1, fets: {}, parelles: {} };
        if (!o || o.versio !== 1) return R;
        Enunciats.LLISTA.forEach(P => {
            [P.a, P.b].forEach(E => {
                const k = o.fets && o.fets[E.id];
                if (Number.isInteger(k) && k > 0) R.fets[E.id] = Math.min(k, passos(E).length);
            });
            if (o.parelles && o.parelles[P.id] === true && fet(R, P.a) && fet(R, P.b)) R.parelles[P.id] = true;
        });
        return R;
    }
    const fet = (R, E) => (R.fets[E.id] || 0) >= passos(E).length;
    /** On s'ha de continuar una parella: { E, pas }, 'compara' o null si ja està tota feta. */
    function seguent(R, P) {
        for (const E of [P.a, P.b]) if (!fet(R, E)) return { E, pas: R.fets[E.id] || 0 };
        return R.parelles[P.id] ? null : 'compara';
    }
    return { passos, pregunta, dades, dibuix, raonable, operacions, valida, fet, seguent };
});
