/**
 * ============================================================================
 * PROJECTE: enunciat (Step Quiz, vanilla JS)
 * FITXER: js/motor/enunciats.js
 * ROL: Els enunciats, de dos en dos: cada PARELLA té els mateixos nombres i
 *      gairebé les mateixes paraules, però no es resol igual.
 *      ESBORRANY: revisat: false fins que l'usuari n'hagi mirat cada frase.
 * ARQUITECTURA: Dades pures. Un enunciat:
 *   { id, frases, pregunta, sobren, falta, dibuixos, bo, raonable, resposta }
 *     frases    les dades, entre claus: «Costa {8 €} més que la blava.»
 *     pregunta  la posició de la frase que diu què es demana
 *     sobren    { dada: per què no cal }  totes les altres dades calen
 *     falta     { opcions, bona } si l'enunciat no diu una cosa que cal; si no, null
 *     dibuixos  tres; el de l'altra meitat de la parella hi és sempre. Vegeu
 *               js/ui/dibuix.js per als tipus. error: què li passa al dolent
 *     bo        la posició del dibuix bo
 *     raonable  { inici, opcions, bona, pista } o null
 *     resposta  la solució: només la fan servir les proves, mai no es veu
 *   Una parella: { id, nom, curs, revisat, que, a, b, operacions: [per a la a, per a la b] }
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Enunciats = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    // Dibuixos que surten a les dues meitats d'una parella
    const files = (...f) => ({ tipus: 'files', files: f });
    const f = (nom, v, t, dif) => ({ nom, v, t, dif });
    const barra = (total, ...s) => ({ tipus: 'barra', total, trossos: s });
    const s = (v, t, celles, c) => ({ v, t, celles, c });

    const LLISTA = [
        {
            id: 'motxilles',
            nom: 'Les motxilles',
            curs: 2,
            revisat: false,
            que: 'Quin preu té la blava?',
            operacions: ['24 − 8', '24 + 8'],
            a: {
                frases: ['La motxilla vermella té {3 butxaques} i costa {24 €}.', 'Costa {8 €} més que la blava.', 'Quant costa la blava?'],
                pregunta: 2,
                sobren: { '3 butxaques': 'Saber quantes butxaques té no t’ajuda a trobar el preu.' },
                falta: null,
                dibuixos: [
                    { ...files(f('Vermella', 24, '24 €'), f('Blava', 32, '?', [8, '8 €'])), error: 'En aquest dibuix la blava és la més cara. Què diu l’enunciat?' },
                    files(f('Vermella', 24, '24 €', [8, '8 €']), f('Blava', 16, '?')),
                    { ...barra('?', s(24, '24 €', 1, 'blau'), s(8, '8 €', 1, 'taronja')), error: 'Aquest dibuix ajunta dues coses. Aquí només busques el preu d’una.' },
                ],
                bo: 1,
                raonable: { inici: 'La blava costa…', opcions: ['menys de 24 €', '24 €', 'més de 24 €'], bona: 0, pista: 'Quina de les dues és la més cara?' },
                resposta: 16,
            },
            b: {
                frases: ['La motxilla vermella té {3 butxaques} i costa {24 €}.', 'La blava costa {8 €} més.', 'Quant costa la blava?'],
                pregunta: 2,
                sobren: { '3 butxaques': 'Saber quantes butxaques té no t’ajuda a trobar el preu.' },
                falta: null,
                dibuixos: [
                    files(f('Vermella', 24, '24 €'), f('Blava', 32, '?', [8, '8 €'])),
                    { ...files(f('Vermella', 24, '24 €', [8, '8 €']), f('Blava', 16, '?')), error: 'En aquest dibuix la vermella és la més cara. Què diu l’enunciat?' },
                    { ...files(f('Vermella', 24, '24 €'), f('Blava', 8, '8 €')), error: 'En aquest dibuix la blava costa 8 €. L’enunciat diu 8 € més.' },
                ],
                bo: 0,
                raonable: { inici: 'La blava costa…', opcions: ['menys de 24 €', '24 €', 'més de 24 €'], bona: 2, pista: 'Quina de les dues és la més cara?' },
                resposta: 32,
            },
        },
        {
            id: 'sabatilles',
            nom: 'Les sabatilles',
            curs: 2,
            revisat: false,
            que: 'Quin preu busques?',
            operacions: ['60 · 0,80', '60 : 0,80'],
            a: {
                frases: ['Unes sabatilles de la talla {39} costaven {60 €}.', 'Avui tenen un descompte del {20 %}.', 'Quant costen avui?'],
                pregunta: 2,
                sobren: { '39': 'La talla no canvia el preu.' },
                falta: null,
                dibuixos: [
                    { ...barra('?', s(4, '60 €', 4, 'blau'), s(1, '20 %', 1, 'buit')), error: 'Aquí 60 € és el que es paga després del descompte. A l’enunciat, 60 € és el preu d’abans.' },
                    { ...barra('?', s(5, '60 €', 5, 'blau'), s(1, '20 %', 1, 'taronja')), error: 'En aquest dibuix el preu puja. Què fa un descompte?' },
                    barra('60 €', s(4, '?', 4, 'blau'), s(1, '20 %', 1, 'buit')),
                ],
                bo: 2,
                raonable: { inici: 'Avui costen…', opcions: ['menys de 60 €', '60 €', 'més de 60 €'], bona: 0, pista: 'Un descompte, fa pujar o baixar el preu?' },
                resposta: 48,
            },
            b: {
                frases: ['Unes sabatilles de la talla {39} tenen un descompte del {20 %}.', 'Avui costen {60 €}.', 'Quant costaven abans?'],
                pregunta: 2,
                sobren: { '39': 'La talla no canvia el preu.' },
                falta: null,
                dibuixos: [
                    barra('?', s(4, '60 €', 4, 'blau'), s(1, '20 %', 1, 'buit')),
                    { ...barra('60 €', s(4, '?', 4, 'blau'), s(1, '20 %', 1, 'buit')), error: 'Aquí 60 € és el preu d’abans. A l’enunciat, 60 € és el que costen avui.' },
                    { ...barra('60 €', s(1, '?', 1, 'blau'), s(4, '20 %', 4, 'buit')), error: 'Aquí el descompte és gairebé tot el preu. El 20 % és una part de cada cinc.' },
                ],
                bo: 0,
                raonable: { inici: 'Abans costaven…', opcions: ['menys de 60 €', '60 €', 'més de 60 €'], bona: 2, pista: 'Avui ja tenen el descompte fet. Abans costaven més o menys?' },
                resposta: 75,
            },
        },
        {
            id: 'pintors',
            nom: 'Els pintors',
            curs: 2,
            revisat: false,
            que: 'Què passa amb el doble de pintors?',
            operacions: ['6 : 2', '6 · 2'],
            a: {
                frases: ['{4 pintors} tarden {6 dies} a pintar un institut.', 'Comencen a les {8 del matí} i tots treballen al mateix ritme.', 'Quants dies tardarien {8 pintors}?'],
                pregunta: 2,
                sobren: { '8 del matí': 'L’hora de començar és la mateixa cada dia: no canvia els dies que calen.' },
                falta: null,
                dibuixos: [
                    { ...files(f('4 pintors', 6, '6 dies'), f('8 pintors', 12, '?')), error: 'Aquí, amb més pintors, es tarda més. Et sembla que passa això?' },
                    { ...files(f('4 pintors', 6, '6 dies'), f('8 pintors', 6, '?')), error: 'Aquí tarden el mateix. Si són el doble de gent, la feina s’acaba igual?' },
                    files(f('4 pintors', 6, '6 dies'), f('8 pintors', 3, '?')),
                ],
                bo: 2,
                raonable: { inici: 'Els 8 pintors tardarien…', opcions: ['menys de 6 dies', '6 dies', 'més de 6 dies'], bona: 0, pista: 'Si hi ha més gent per fer la mateixa feina, s’acaba abans o després?' },
                resposta: 3,
            },
            b: {
                frases: ['{4 pintors} gasten {6 pots} de pintura en un dia.', 'Comencen a les {8 del matí} i tots treballen al mateix ritme.', 'Quants pots gastarien {8 pintors} en un dia?'],
                pregunta: 2,
                sobren: { '8 del matí': 'L’hora de començar és la mateixa per a tothom: no canvia els pots que gasten.' },
                falta: null,
                dibuixos: [
                    { ...files(f('4 pintors', 6, '6 pots'), f('8 pintors', 3, '?')), error: 'Aquí, amb més pintors, es gasta menys pintura. Et sembla que passa això?' },
                    files(f('4 pintors', 6, '6 pots'), f('8 pintors', 12, '?')),
                    { ...files(f('4 pintors', 6, '6 pots'), f('8 pintors', 10, '?', [4, '4 pots'])), error: 'Aquí s’hi han afegit 4 pots, tants com pintors nous. Cada pintor gasta un pot?' },
                ],
                bo: 1,
                raonable: { inici: 'Els 8 pintors gastarien…', opcions: ['menys de 6 pots', '6 pots', 'més de 6 pots'], bona: 2, pista: 'Si hi ha més gent pintant tot el dia, es gasta més o menys pintura?' },
                resposta: 12,
            },
        },
        {
            id: 'apeu',
            nom: 'A peu a l’institut',
            curs: 2,
            revisat: false,
            que: 'Què són els 30 alumnes?',
            operacions: ['30 : 5 · 3', '30 : 2 · 3'],
            a: {
                frases: ['En una classe de 2n hi ha {30 alumnes}.', 'Els {2/5} van a peu a l’institut i la resta, amb bus.', 'El bus passa cada {15 minuts}.', 'Quants alumnes hi van amb bus?'],
                pregunta: 3,
                sobren: { '15 minuts': 'Cada quant passa el bus no diu quanta gent hi puja.' },
                falta: null,
                dibuixos: [
                    barra('30 alumnes', s(2, 'a peu', 2, 'taronja'), s(3, '?', 3, 'blau')),
                    { ...barra('tota la classe', s(2, '30 a peu', 2, 'taronja'), s(3, '?', 3, 'blau')), error: 'Aquí els 30 són els que van a peu. A l’enunciat, 30 són tots els de la classe.' },
                    { ...barra('30 alumnes', s(2, '?', 2, 'taronja'), s(3, 'amb bus', 3, 'blau')), error: 'Aquí l’interrogant és als que van a peu. Què et demanen?' },
                ],
                bo: 0,
                raonable: { inici: 'Amb bus hi van…', opcions: ['menys de 15', 'entre 15 i 30', 'més de 30'], bona: 1, pista: 'A peu hi van 2 parts de 5. Amb bus, són més de la meitat o menys?' },
                resposta: 18,
            },
            b: {
                frases: ['A 2n hi ha {30 alumnes} que van a peu a l’institut.', 'Són els {2/5} dels alumnes de 2n. La resta hi van amb bus.', 'El bus passa cada {15 minuts}.', 'Quants alumnes hi van amb bus?'],
                pregunta: 3,
                sobren: { '15 minuts': 'Cada quant passa el bus no diu quanta gent hi puja.' },
                falta: null,
                dibuixos: [
                    { ...barra('30 alumnes', s(2, 'a peu', 2, 'taronja'), s(3, '?', 3, 'blau')), error: 'Aquí els 30 són tots els alumnes. A l’enunciat, 30 són només els que van a peu.' },
                    { ...barra('30 alumnes', s(3, 'a peu', 3, 'taronja'), s(2, '?', 2, 'blau')), error: 'Mira quantes parts hi van a peu: 2 de 5 o 3 de 5?' },
                    barra('tots els de 2n', s(2, '30 a peu', 2, 'taronja'), s(3, '?', 3, 'blau')),
                ],
                bo: 2,
                raonable: { inici: 'Amb bus hi van…', opcions: ['menys de 15', 'entre 15 i 30', 'més de 30'], bona: 2, pista: 'Els 30 que van a peu són 2 parts. Amb bus, són 3 parts com aquelles.' },
                resposta: 45,
            },
        },
        {
            id: 'termometre',
            nom: 'El termòmetre',
            curs: 2,
            revisat: false,
            que: 'Què et demanen, una temperatura o una diferència?',
            operacions: ['−3 + 8', '8 − (−3)'],
            a: {
                frases: ['A les {7 del matí}, a Puigcerdà, feia {−3 °C}.', 'Fins al migdia la temperatura ha pujat {8 graus}.', 'Quina temperatura fa al migdia?'],
                pregunta: 2,
                sobren: { '7 del matí': 'L’hora no et cal per saber quants graus fa.' },
                falta: null,
                dibuixos: [
                    { tipus: 'recta', de: -3, a: 8, tde: '−3', ta: '8', t: '?', error: 'Aquí s’arriba als 8 graus. L’enunciat diu que n’ha pujat 8.' },
                    { tipus: 'recta', de: -3, a: 5, tde: '−3', ta: '?', t: '+8' },
                    { tipus: 'recta', de: 3, a: 11, tde: '3', ta: '?', t: '+8', error: 'Mira on comença: feia 3 graus o feia −3?' },
                ],
                bo: 1,
                raonable: { inici: 'Al migdia fa…', opcions: ['menys de 0 °C', 'entre 0 i 8 °C', 'més de 8 °C'], bona: 1, pista: 'Comença sota zero i puja 8 graus. Arriba als 8 °C?' },
                resposta: 5,
            },
            b: {
                frases: ['A les {7 del matí}, a Puigcerdà, feia {−3 °C}.', 'Al migdia fa {8 °C}.', 'Quants graus ha pujat la temperatura?'],
                pregunta: 2,
                sobren: { '7 del matí': 'L’hora no et cal per saber quants graus ha pujat.' },
                falta: null,
                dibuixos: [
                    { tipus: 'recta', de: -3, a: 8, tde: '−3', ta: '8', t: '?' },
                    { tipus: 'recta', de: -3, a: 5, tde: '−3', ta: '?', t: '+8', error: 'Aquí ha pujat 8 graus. L’enunciat diu que n’arriba a fer 8.' },
                    { tipus: 'recta', de: 0, a: 8, tde: '0', ta: '8', t: '?', error: 'Mira on comença: feia 0 graus o feia −3?' },
                ],
                bo: 0,
                raonable: { inici: 'Ha pujat…', opcions: ['menys de 8 graus', '8 graus', 'més de 8 graus'], bona: 2, pista: 'De −3 a 0 ja n’ha pujat uns quants. I encara ha d’arribar a 8.' },
                resposta: 11,
            },
        },
        {
            id: 'tren',
            nom: 'El tren',
            curs: 2,
            revisat: false,
            que: 'Es pot saber quant dura el viatge?',
            operacions: ['de les 9.15 a les 9.53', 'no es pot saber'],
            a: {
                frases: ['Volem saber quant dura un viatge amb tren.', 'Surt de Barcelona a les {9.15 h} i arriba a Girona a les {9.53 h}.', 'El bitllet costa {12 €}.'],
                pregunta: 0,
                sobren: { '12 €': 'El preu del bitllet no diu quant dura el viatge.' },
                falta: null,
                dibuixos: [
                    { tipus: 'temps', de: '9.15 h', a: '?', t: '?', error: 'Aquí no se sap quan arriba. L’enunciat, ho diu?' },
                    { tipus: 'temps', de: '9.15 h', a: '9.53 h', t: '?' },
                    { tipus: 'temps', de: '9.15 h', a: '9.53 h', t: '12 €', error: 'Aquí el camí mesura 12 €. Què vols saber del viatge?' },
                ],
                bo: 1,
                raonable: { inici: 'El viatge dura…', opcions: ['menys d’una hora', 'una hora', 'més d’una hora'], bona: 0, pista: 'Si sortís a les 9.15 i durés una hora, a quina hora arribaria?' },
                resposta: 38,
            },
            b: {
                frases: ['Volem saber quant dura un viatge amb tren.', 'Surt de Barcelona a les {9.15 h} i va cap a Girona.', 'El bitllet costa {12 €}.'],
                pregunta: 0,
                sobren: { '12 €': 'El preu del bitllet no diu quant dura el viatge.' },
                falta: { opcions: ['el preu de la tornada', 'l’hora d’arribada', 'quants vagons té'], bona: 1 },
                dibuixos: [
                    { tipus: 'temps', de: '9.15 h', a: '?', t: '?' },
                    { tipus: 'temps', de: '9.15 h', a: '9.53 h', t: '?', error: 'Aquí hi ha una hora d’arribada. L’enunciat no en diu cap.' },
                    { tipus: 'temps', de: '9.15 h', a: '?', t: '12 €', error: 'Aquí el camí mesura 12 €. Què vols saber del viatge?' },
                ],
                bo: 0,
                raonable: null,
                resposta: null,
            },
        },
    ];
    LLISTA.forEach(p => {
        p.a.id = p.id + '-a';
        p.b.id = p.id + '-b';
    });

    /** Les dades d'un enunciat, per ordre: les paraules que van entre claus. */
    const dades = E => E.frases.join(' ').match(/\{[^}]+\}/g).map(t => t.slice(1, -1));
    return { LLISTA, per: id => LLISTA.find(p => p.id === id) || null, dades };
});
