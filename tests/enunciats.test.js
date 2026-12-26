/**
 * ============================================================================
 * PROJECTE: enunciat (Step Quiz, vanilla JS)
 * FITXER: tests/enunciats.test.js
 * ROL: Que cap enunciat no estigui mal fet: les dades són on toca, les parelles
 *      tenen els mateixos nombres, el dibuix bo és a escala i els dolents no, la
 *      resposta raonable és la de debò i les operacions donen la solució.
 * ÚS: node tests/enunciats.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const En = require('../js/motor/enunciats.js');
const L = require('../js/motor/lectura.js');
const nombres = t => (t.replace(/−/g, '-').match(/-?\d+(?:[.,/]\d+)?/g) || []).map(x => x.replace(',', '.'));
const calcula = t => {
    // només les operacions d'aquest fitxer: nombres, + − · : i parèntesis
    const s = t.replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/').replace(/,/g, '.');
    if (!/^[\d\s.+\-*/()]+$/.test(s)) return null;
    return Math.round(new Function('return ' + s)() * 1e6) / 1e6;
};
/** El valor que el dibuix amaga darrere l'interrogant, si es pot mesurar. */
function amagat(d, E) {
    if (d.tipus === 'files') return (d.files.find(f => f.t === '?') || { v: NaN }).v; // NaN: el dibuix no té interrogant
    if (d.tipus === 'recta') return d.t === '?' ? d.a - d.de : d.a;
    if (d.tipus !== 'barra') return null;
    const u = d.trossos.find(t => nombres(t.t).length && !/%/.test(t.t)),
        tot = d.trossos.reduce((s, t) => s + t.v, 0);
    const unitat = u ? Number(nombres(u.t)[0]) / u.v : Number(nombres(d.total)[0]) / tot;
    return (d.total === '?' ? tot : d.trossos.find(t => t.t === '?').v) * unitat;
}

eq('hi ha sis parelles, dotze enunciats', En.LLISTA.length, 6);
for (const P of En.LLISTA) {
    suite(P.nom);
    for (const E of [P.a, P.b]) {
        const D = En.dades(E);
        ok(`${E.id}: cada dada, un sol cop`, new Set(D).size === D.length);
        ok(`${E.id}: les que sobren hi són, i alguna sí que cal`, Object.keys(E.sobren).every(d => D.includes(d)) && D.length > Object.keys(E.sobren).length);
        ok(`${E.id}: en sobra alguna`, Object.keys(E.sobren).length > 0);
        ok(`${E.id}: tres dibuixos, i cada dolent diu què li passa`, E.dibuixos.length === 3 && E.dibuixos.every((d, i) => (i === E.bo) === !d.error));
        ok(`${E.id}: el text no passa de 40 paraules`, E.frases.join(' ').split(/\s+/).length <= 40);
        ok(`${E.id}: ni cap missatge`, [...E.dibuixos.map(d => d.error || ''), ...Object.values(E.sobren), E.raonable ? E.raonable.pista : ''].every(t => t.split(/\s+/).length <= 40));
        if (E.resposta !== null) {
            const a = amagat(E.dibuixos[E.bo], E);
            if (a !== null) {
                eq(`${E.id}: el dibuix bo és a escala`, Math.round(a * 1e6) / 1e6, E.resposta);
                ok(`${E.id}: cap dibuix dolent no dona la solució`, E.dibuixos.every((d, i) => i === E.bo || !(Math.abs(amagat(d, E) - E.resposta) < 1e-9)));
            }
            ok(`${E.id}: ni el text ni cap missatge no diuen la solució`, ![...E.frases, ...E.dibuixos.map(d => d.error || ''), E.raonable.pista, ...Object.values(E.sobren)].some(t => nombres(t).includes(String(E.resposta))));
            // «menys de 24 €» · «24 €» · «entre 15 i 30» · «més de 30»
            const dins = E.raonable.opcions.map(o => {
                const n = nombres(o.replace('una hora', '60')).map(Number);
                return /menys/.test(o) ? E.resposta < n[0] : /entre/.test(o) ? E.resposta > n[0] && E.resposta < n[1] : /més/.test(o) ? E.resposta > n[0] : E.resposta === n[0];
            });
            eq(`${E.id}: la resposta raonable és certa, i és l’única`, dins.map((x, i) => (x ? i : '')).join(''), String(E.raonable.bona));
        }
    }
    eq('els mateixos nombres a tots dos', [...new Set(nombres(En.dades(P.a).join(' ')))].sort().filter(x => P.id !== 'tren' || x !== '9.53').join(), [...new Set(nombres(En.dades(P.b).join(' ')))].sort().join());
    // la mateixa forma i els mateixos nombres, encara que canviïn les paraules (6 dies, 6 pots)
    const comuna = d =>
        JSON.stringify(Object.assign({}, d, { error: undefined, total: undefined }), (k, v) => (typeof v === 'string' && !['tipus', 'c'].includes(k) ? v.replace(/[^\d?%.+−]/g, '') : v));
    ok('la trampa hi és: el dibuix bo d’un surt a l’altre', [[P.a, P.b], [P.b, P.a]].every(([x, y]) => x.dibuixos.some((d, i) => i !== x.bo && comuna(d) === comuna(y.dibuixos[y.bo]))));
    const r = P.operacions.map(calcula);
    if (r[0] !== null) eq('les operacions donen la solució', r.join(), [P.a.resposta, P.b.resposta].join());
    ok('i no són la mateixa', P.operacions[0] !== P.operacions[1]);
}

suite('Veredictes');
{
    const { a } = En.per('motxilles'),
        t = En.per('tren');
    const T = (E, d, f) => L.dades(E, d, f === undefined ? null : f).tipus || 'be';
    eq('bones', T(a, ['24 €', '8 €']), 'be');
    eq('en sobra una', T(a, ['24 €', '8 €', '3 butxaques']), 'sobra');
    eq('en queda una', T(a, ['24 €']), 'queden');
    eq('cap', T(a, []), 'buida');
    eq('diu que falta i hi és tot', T(a, ['24 €', '8 €'], 0), 'hiestot');
    eq('el tren: no hi és tot', T(t.b, ['9.15 h']), 'nohiestot');
    eq('falta una altra cosa', T(t.b, ['9.15 h'], 0), 'noesaixo');
    eq('falta l’arribada', T(t.b, ['9.15 h'], 1), 'be');
    ok('el primer enunciat va amb la primera operació', L.operacions(En.LLISTA[0], 0).ok && !L.operacions(En.LLISTA[0], 1).ok);
}
suite('Progrés');
{
    const P = En.LLISTA[0],
        R = L.valida(null);
    eq('es comença pel primer', [L.seguent(R, P).E.id, L.seguent(R, P).pas].join(), 'motxilles-a,0');
    R.fets['motxilles-a'] = 4;
    R.fets['motxilles-b'] = 2;
    eq('i es continua', [L.seguent(R, P).E.id, L.seguent(R, P).pas].join(), 'motxilles-b,2');
    R.fets['motxilles-b'] = 4;
    eq('després, comparar', L.seguent(R, P), 'compara');
    R.parelles.motxilles = true;
    eq('es desa i es llegeix igual', JSON.stringify(L.valida(JSON.parse(JSON.stringify(R)))), JSON.stringify(R));
    eq('dades estranyes', JSON.stringify(L.valida({ versio: 1, fets: { x: 3, 'tren-b': 99 }, parelles: { tren: true } })), '{"versio":1,"fets":{"tren-b":3},"parelles":{}}');
}
finish('ENUNCIATS');
