"""Run from the repository root with Python, Playwright and Chromium."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

game = Path('index.html').read_text(encoding='utf-8')
strategy = Path('tests/campaign.js').read_text(encoding='utf-8')
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 1440, "height": 810})
    page.on('pageerror', lambda error: errors.append(str(error)))
    def click(x, y):
        page.mouse.click(x*2, y*2)
    def check(expr):
        assert page.evaluate(expr), expr
    def load(initial=''):
        import json
        page.goto('about:blank')
        page.set_content(game.replace('<script>', '<script>window.initialSave='+json.dumps(initial)+';window.writeCheckpoint=async s=>{window.saved=s;return true};',1))
        page.wait_for_function("buttons.length>0")

    load('{"stage":3,"keep":2,"money":130}')
    check("stage===3 && keep===2 && profile.gold===130 && unlocked()===3")
    click(85,365)
    click(600,150)
    click(580,350)
    check("swap===4 && scene==='deck' && profile.gold===95")
    click(145,78)
    check("profile.deck[0]===4 && swap===-1")
    click(60,30)
    click(77,366)
    click(430,72)
    click(581,346)
    check("profile.gold===55 && own(0)")
    load(page.evaluate('window.saved'))
    check("profile.gold===55 && own(0) && profile.deck[0]===4")
    click(535,227)
    check("stage===3")
    click(65,243)
    click(635,365)
    check("stage===1 && scene==='battle'")
    click(120,370)
    click(180,170)
    check("spots.length===1 && money===90")
    click(120,370)
    click(199,170)
    check("spots.length===1 && money===90")
    page.keyboard.press('Escape')
    click(180,155)
    click(356,308)
    check("spots[0].level===2 && money===35")
    click(521,306)
    check("spots.length===0 && money===122")
    page.keyboard.press('Space')
    page.keyboard.press('f')
    page.keyboard.press('Space')
    check("cd>0 && paused")
    click(370,180)
    page.evaluate("()=>{while(!over){if(!running)launch();tick(.04)}}")
    check("!won && over==='Поражение'")
    page.evaluate("()=>{for(let i=0;i<10;i++){start(1);money=999;selected=i;place(145,161);launch();for(let j=0;j<50;j++)tick(.04);render();if(!spots[0].cd)throw Error('Idle '+i)}}")
    for i in [1,2]:
        load()
        result = page.evaluate(strategy, i)
        assert len(result)==12
        print('Campaign',i,'passed, 12 levels, 36 waves')
    assert not errors,errors
    print('Controls, profile, shop, cards and battle checks passed')
