"""Test aplikacji Budżet domowy w przeglądarce (Playwright).
Uruchom: pip install playwright && playwright install chromium && python testy/test_budzet.py
"""
from playwright.sync_api import sync_playwright
import os, pathlib, tempfile
APP=(pathlib.Path(__file__).resolve().parent.parent/'budzet'/'index.html').as_uri()
TMP=tempfile.gettempdir()
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    ctx=b.new_context(viewport={'width':1280,'height':900},accept_downloads=True)
    pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/fonts.*/**',lambda r:r.abort())
    pg.goto(APP)
    print('empty:', 'Wczytaj' in pg.inner_text('#list'))
    # validation
    pg.click('#save'); print('err:', pg.inner_text('#ferr'))
    pg.fill('#amt','24,99'); pg.fill('#note','Test <b>x</b>'); pg.click('#save')
    print('bal after expense:', pg.inner_text('#bal'), '| row:', pg.inner_text('#list tbody tr').replace('\n',' '))
    pg.click('.seg button[data-t=inc]'); pg.fill('#amt','5000'); pg.click('#save')
    print('bal:', pg.inner_text('#bal'), pg.inner_text('#ksv'))
    # edit
    pg.click('button[data-e]'); pg.fill('#amt','6000'); pg.click('#save'); print('after edit:', pg.inner_text('#bal'))
    # delete + undo
    n=pg.locator('#list tbody tr').count(); pg.locator('button[data-d]').last.click(); m=pg.locator('#list tbody tr').count()
    pg.click('#undo'); print('del/undo:', n, m, pg.locator('#list tbody tr').count())
    # limit
    pg.fill('input[data-lim=Jedzenie]','10'); pg.press('input[data-lim=Jedzenie]','Tab')
    print('limit:', pg.inner_text('.lim.over') if pg.locator('.lim.over').count() else 'no over')
    # export
    with pg.expect_download() as d: pg.click('#exp')
    path=d.value.path(); csv=open(path,encoding='utf-8-sig').read(); print('csv:', csv.splitlines()[:3])
    # persistence
    pg.reload(); print('rows after reload:', pg.locator('#list tbody tr').count())
    # import
    open(TMP+'/t.csv','w').write('data;typ;kategoria;kwota;opis\n2026-12-02;wydatek;Transport;"1 200,50";"Bilet; miesięczny"\nzła;linia\n2026-11-05;przychód;Premia;300;\n')
    pg.set_input_files('#imp',TMP+'/t.csv'); pg.wait_for_timeout(300); print('import toast:', pg.inner_text('#tmsg'))
    # search
    pg.fill('#q','bilet'); print('search rows:', pg.locator('#list tbody tr').count())
    pg.fill('#q','')
    pg.screenshot(path=TMP+'/b1.png',full_page=True)
    # demo in fresh context, mobile
    c2=b.new_context(viewport={'width':375,'height':812}); p2=c2.new_page(); p2.on('pageerror',lambda e:errs.append(str(e)))
    p2.goto(APP); p2.click('#demo'); p2.click('#prev')
    print('mobile scrollW:', p2.evaluate('document.documentElement.scrollWidth'))
    p2.screenshot(path=TMP+'/b2.png',full_page=True)
    print('errors:', errs); b.close()
