"""End-to-end check of NEXORA in a real browser (Playwright).
Run: python -m http.server 8766 --directory dist  &  python tests/test_nexora.py
"""
from playwright.sync_api import sync_playwright
URL = 'http://localhost:8766/'
errs, ok = [], []
def check(name, cond):
    (ok if cond else errs).append(name); print(('✓ ' if cond else '✗ ') + name)

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1440, 'height': 900}, accept_downloads=True)
    pg.on('pageerror', lambda e: errs.append('JS: ' + str(e)))
    pg.goto(URL); pg.wait_for_timeout(800)
    check('overview renders balance', '€' in pg.inner_text('main'))
    # sidebar navigation for all 7 sections
    for k, h in [('transactions', 'Transactions'), ('analytics', 'Analytics'), ('budgets', 'Budgets'), ('goals', 'Financial goals'), ('assistant', 'what would you like to know'), ('settings', 'Settings'), ('overview', 'Good')]:
        pg.click(f'aside a[href="#{k}"]'); pg.wait_for_timeout(250)
        check(f'nav → {k}', h in pg.inner_text('main'))
    # chart tabs
    pg.get_by_role('tab', name='7D').click(); check('7D tab', '7 days' in pg.inner_text('main'))
    pg.get_by_role('tab', name='6M').click(); check('6M tab', '6 months' in pg.inner_text('main'))
    # add transaction with validation
    pg.click('header >> text=Add transaction'); pg.get_by_role('button', name='Save transaction').click()
    check('add: validation message', 'greater than zero' in pg.inner_text('[role=dialog]'))
    pg.fill('[role=dialog] input[inputmode=decimal]', '42.50'); pg.fill('[role=dialog] input[placeholder^="e.g."]', 'Test Merchant')
    pg.get_by_role('button', name='Save transaction').click(); pg.wait_for_timeout(200)
    check('add: appears in recent', 'Test Merchant' in pg.inner_text('main'))
    # header search → transactions
    pg.fill('header input', 'test merch'); pg.press('header input', 'Enter'); pg.wait_for_timeout(300)
    rows = pg.locator('main ul > li').count(); check('search filters to 1 row', rows == 1)
    pg.click('button[aria-label="Delete Test Merchant"]'); pg.wait_for_timeout(150)
    check('delete removes row', 'No transactions match' in pg.inner_text('main'))
    pg.click('text=Undo'); pg.wait_for_timeout(150); check('undo restores row', 'Test Merchant' in pg.inner_text('main'))
    pg.fill('header input', '')
    # filters
    pg.get_by_role('tab', name='Income').click(); pg.wait_for_timeout(150)
    txt = pg.inner_text('main'); check('income filter', 'Salary' in txt and 'Aldi' not in txt)
    pg.get_by_role('tab', name='All').click(); pg.select_option('select[aria-label=Category]', 'Dining'); pg.wait_for_timeout(150)
    check('category filter', 'Groceries' not in pg.inner_text('main ul'))
    with pg.expect_download() as d: pg.get_by_role('button', name='Export').click()
    check('CSV export', d.value.suggested_filename.endswith('.csv'))
    # budgets edit
    pg.click('aside a[href="#budgets"]'); pg.locator('text=Edit limit').first.click()
    inp = pg.locator('input[aria-label^="New limit"]'); inp.fill('999'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
    check('budget edited', '€999' in pg.inner_text('main'))
    # goals create + fund
    pg.click('aside a[href="#goals"]'); pg.click('text=New goal')
    pg.fill('[role=dialog] input[placeholder="e.g. New car"]', 'Test goal'); pg.fill('[role=dialog] input[placeholder="5000"]', '1000')
    pg.get_by_role('button', name='Create goal').click(); pg.wait_for_timeout(200)
    check('goal created', 'Test goal' in pg.inner_text('main'))
    pg.locator('text=Add funds').last.click(); pg.click('[role=dialog] >> text=€250'); pg.get_by_role('button', name='Add funds').last.click(); pg.wait_for_timeout(200)
    check('goal funded to 25%', '25%' in pg.inner_text('main'))
    # AI assistant
    pg.click('aside a[href="#assistant"]'); pg.click('main >> text=Can I afford to spend €300 on a new phone this month?'); pg.wait_for_timeout(1500)
    t = pg.inner_text('main'); check('AI affordability answer', 'month-end forecast' in t.lower() and 'phone' in t)
    pg.fill('input[aria-label=Message]', 'Review my subscriptions'); pg.press('input[aria-label=Message]', 'Enter'); pg.wait_for_timeout(1500)
    check('AI subscriptions answer', 'Netflix' in pg.inner_text('main'))
    pg.fill('input[aria-label=Message]', 'How can I save €200 more per month?'); pg.press('input[aria-label=Message]', 'Enter'); pg.wait_for_timeout(1500)
    check('AI savings plan', 'Potential savings' in pg.inner_text('main'))
    pg.screenshot(path='/tmp/n_chat.png', full_page=True)
    # settings: clear → empty states → restore
    pg.click('aside a[href="#settings"]'); pg.get_by_role('tab', name='Data').click(); pg.click('text=Clear data'); pg.locator('[role=dialog] >> text=Clear data').last.click()
    pg.click('aside a[href="#overview"]'); pg.wait_for_timeout(200); check('empty states', 'No transactions yet' in pg.inner_text('main'))
    pg.screenshot(path='/tmp/n_empty.png', full_page=True)
    pg.click('aside a[href="#settings"]'); pg.get_by_role('tab', name='Data').click(); pg.get_by_role('button', name='Restore').click(); pg.wait_for_timeout(200)
    pg.click('aside a[href="#transactions"]'); import re
    cnt=lambda: int(re.search(r'(\d+) transactions', pg.inner_text('main')).group(1))
    check('restore demo data', cnt() > 100)
    # persistence
    pg.reload(); pg.wait_for_timeout(500); check('data persists after reload', cnt() > 100)
    # responsive
    for w, h, n in [(820, 1180, 'tablet'), (390, 844, 'mobile')]:
        m = b.new_page(viewport={'width': w, 'height': h}); m.on('pageerror', lambda e: errs.append('JS: ' + str(e)))
        m.goto(URL); m.wait_for_timeout(700)
        check(f'{n}: no horizontal scroll', m.evaluate('document.documentElement.scrollWidth') <= w)
        m.click('button[aria-label="Open menu"]'); m.locator('aside a[href="#assistant"]').last.click(); m.wait_for_timeout(300)
        check(f'{n}: drawer navigation', 'what would you like' in m.inner_text('main'))
        m.click('aside a[href="#overview"]') if m.locator('aside a[href="#overview"]').is_visible() else None
        m.goto(URL + '#overview'); m.wait_for_timeout(500); m.screenshot(path=f'/tmp/n_{n}.png', full_page=True)
    b.close()
print(f'\n{len(ok)} passed, {len(errs)} failed', errs)
