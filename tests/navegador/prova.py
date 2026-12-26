#!/usr/bin/env python3
"""
PROJECTE: enunciat (Step Quiz, vanilla JS)
FITXER: tests/navegador/prova.py
ROL: Fa les sis parelles de cap a cap en un navegador de debò, amb la CSP de
     _headers, triant primer totes les respostes dolentes de cada pas.
     No és a tests/run-all.js: necessita Playwright i Chrome.

ÚS (des de l'arrel del repositori):
    python3 tests/navegador/prova.py [carpeta per a les captures]
"""
import functools
import http.server
import pathlib
import sys
import threading

from playwright.sync_api import sync_playwright

ARREL = pathlib.Path(__file__).resolve().parent.parent.parent
CSP = next(l.split(':', 1)[1].strip() for l in (ARREL / '_headers').read_text().split('\n') if 'Content-Security-Policy' in l)
FOTOS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None


class Servidor(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Content-Security-Policy', CSP)
        super().end_headers()

    def log_message(self, *a):
        pass


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Servidor, directory=str(ARREL)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{srv.server_port}/index.html'
    errors, fets = [], 0
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 360, 'height': 740}, has_touch=True)
        ctx.add_init_script("window['clau' + 'de'] = Object.freeze({ visor: true })")
        g = ctx.new_page()
        g.set_default_timeout(5000)
        g.on('pageerror', lambda e: errors.append(f'excepció: {e}'))
        g.on('console', lambda m: errors.append(f'consola: {m.text}') if m.type == 'error' and 'favicon' not in m.text else None)

        def foto(nom):
            ample = g.evaluate('document.documentElement.scrollWidth')
            if ample > 360:
                errors.append(f'{nom}: cal desplaçar-se de costat ({ample} px)')
            if FOTOS:
                FOTOS.mkdir(parents=True, exist_ok=True)
                g.screenshot(path=str(FOTOS / f'{nom}.png'), full_page=True)

        def clica(text):
            g.get_by_role('button', name=text, exact=True).last.click()

        def espera(text, nom):
            if text not in g.inner_text('#cos'):
                errors.append(f'{nom}: no surt «{text}»; es veu: {g.inner_text("#cos")[:300]!r}')

        def tria(sel, bo, nom):
            n = g.locator(sel).count()
            for i in [x for x in range(n) if x != bo] + [bo]:
                g.locator(sel).nth(i).click()
                if i != bo and not g.locator('.avis.mal').count():
                    errors.append(f'{nom}: la {i} no diu res')
            if not g.locator('.avis.be').count():
                errors.append(f'{nom}: la bona no surt bé')

        g.goto(url)
        foto('portada')
        dades = g.evaluate("""Enunciats.LLISTA.map(P => ({ id: P.id, op: P.operacions, e: [P.a, P.b].map(E => ({ id: E.id, pregunta: E.pregunta, bo: E.bo,
            calen: Enunciats.dades(E).filter(d => !E.sobren[d]), sobren: Object.keys(E.sobren), falta: E.falta, raonable: E.raonable && E.raonable.bona })) }))""")
        for P in dades:
            g.goto(url + '#' + P['id'])
            g.reload()
            for E in P['e']:
                tria('.frase', E['pregunta'], E['id'] + ' pregunta')
                foto(E['id'] + '-1')
                clica('Continua')
                clica('Comprova')
                espera('cap dada', E['id'])
                g.locator('.dada', has_text=E['sobren'][0]).first.click()
                clica('Comprova')
                espera(E['sobren'][0] + ':', E['id'] + ' sobra')
                g.locator('.dada', has_text=E['sobren'][0]).first.click()
                for d in E['calen']:
                    g.get_by_role('button', name=d, exact=True).click()
                if E['falta']:
                    clica('Comprova')
                    espera('no n’hi ha prou', E['id'])
                    clica('Hi falta una dada')
                    g.locator('.boto.opcio').nth(0).click()
                    clica('Comprova')
                    g.locator('.boto.opcio').nth(E['falta']['bona']).click()
                else:
                    clica('Hi falta una dada')
                    clica('Comprova')
                    espera('ja hi és tot', E['id'])
                    clica('Hi falta una dada')
                foto(E['id'] + '-2')
                clica('Comprova')
                espera('Molt bé', E['id'] + ' dades')
                clica('Continua')
                tria('.opcio', E['bo'], E['id'] + ' dibuix')
                foto(E['id'] + '-3')
                clica('Continua')
                if E['raonable'] is not None:
                    tria('.opcio', E['raonable'], E['id'] + ' raonable')
                    foto(E['id'] + '-4')
                    clica('Continua')
            clica(P['op'][1])
            espera('va amb l’altre', P['id'])
            clica(P['op'][0])
            espera('Exacte', P['id'])
            foto(P['id'] + '-5')
            clica('Torna als enunciats')
            espera('Fet ✓', P['id'])
            fets += 1
        g.reload()
        if g.inner_text('#cos').count('Fet ✓') != 6:
            errors.append('no s’ha desat')
        # amb el teclat
        g.evaluate('localStorage.clear()')
        g.goto(url + '#motxilles')
        g.reload()
        g.locator('.frase').nth(2).focus()
        g.keyboard.press('Enter')
        espera('Continua', 'teclat')
        b.close()
    srv.shutdown()
    print(f'{fets} parelles de cap a cap;', 'cap error' if not errors else f'{len(errors)} errors')
    for e in errors[:20]:
        print('  ✗', e)
    sys.exit(1 if errors else 0)


if __name__ == '__main__':
    main()
