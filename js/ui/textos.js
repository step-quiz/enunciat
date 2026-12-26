/**
 * ============================================================================
 * PROJECTE: enunciat (Step Quiz, vanilla JS)
 * FITXER: js/ui/textos.js
 * ROL: Els textos de la interfície. Curts (≤ 40 paraules, ho comprova
 *      tests/repo.test.js) i en segona persona. Els dels enunciats són a
 *      js/motor/enunciats.js. ESBORRANY: l'usuari els ha de revisar.
 * ARQUITECTURA: Dades pures. **negreta** la posa Comu.frase.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Textos = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    return {
        titol: "Entén l'enunciat",
        torna: '‹ Enunciats',
        comprova: 'Comprova',
        continua: 'Continua',
        inici: {
            titol: 'Llegeix abans de calcular',
            lema: 'Aquí no has de fer cap càlcul. Només has d’entendre què diu cada enunciat.',
            curs: c => (c === 2 ? '2n d’ESO' : `${c}r d’ESO`),
            dos: k => (k === 0 ? 'Dos enunciats' : k === 1 ? 'En falta un' : 'Compara’ls'),
            fet: 'Fet ✓',
        },
        quin: (nom, k) => `${nom} · ${k === 0 ? 'primer' : 'segon'} enunciat`,
        passos: { pregunta: 'Què et demanen', dades: 'Les dades', dibuix: 'El dibuix', raonable: 'La resposta' },
        pregunta: {
            titol: 'Què et demanen?',
            enunciat: 'Toca la frase que ho diu.',
            mal: 'Aquesta frase et dona informació. Quina diu què has de trobar?',
            be: 'Això mateix.',
        },
        dades: {
            titol: 'Quines dades necessites?',
            enunciat: "Toca-les. N'hi pot sobrar alguna, i també n'hi pot faltar.",
            falta: 'Hi falta una dada',
            quina: 'Què hi falta?',
            buida: 'Encara no has tocat cap dada.',
            queden: 'Te’n deixes alguna. Amb les que has tocat, ho podries trobar?',
            hiestot: 'Mira-ho bé: per saber el que et demanen, ja hi és tot.',
            nohiestot: 'Amb això no n’hi ha prou. Hi ha alguna cosa que l’enunciat no diu.',
            noesaixo: 'Si et diguessin això, ja ho podries trobar?',
            be: 'Molt bé. Has separat el que cal del que no.',
            beFalta: 'Molt bé. Sense aquesta dada no es pot saber.',
        },
        dibuix: { titol: 'Quin dibuix explica la història?', enunciat: 'L’interrogant és el que has de trobar.', be: 'Sí, és aquest.', opcio: k => `Dibuix ${k}` },
        raonable: { titol: 'Quina resposta seria raonable?', enunciat: 'No la calculis.', be: 'Sí. Quan el resolguis, mira si et dona una cosa així.' },
        compara: {
            titol: 'S’assemblen molt',
            enunciat: 'Tenen els mateixos nombres i gairebé les mateixes paraules. Quina operació va amb el primer?',
            primer: 'Primer',
            segon: 'Segon',
            mal: 'Aquesta va amb l’altre. Pensa en els dos dibuixos que has triat.',
            be: 'Exacte. No són els nombres els que diuen què has de fer, sinó la història.',
            acaba: 'Torna als enunciats',
        },
        alt: {
            fila: (nom, t) => `${nom}: ${t}`,
            barra: (total, t) => `Una barra. En total: ${total}. Parts: ${t}`,
            recta: (de, a, t) => `Una recta amb una fletxa de ${de} a ${a}, i a sobre hi diu ${t}`,
            temps: (de, a, t) => `Un camí que surt a les ${de} i arriba a les ${a}. Al mig hi diu ${t}`,
        },
    };
});
