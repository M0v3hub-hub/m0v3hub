"""Ende-zu-Ende-Test im Browser (optional, Entwickler): python3 tests/e2e.py  (benötigt Playwright + Chromium)."""
import atexit, json, datetime, os, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT = 8765; BASE = f"http://localhost:{PORT}/"
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--directory", ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
res, errs = [], []
def until(page, js, arg=None, timeout=6000):
    end = time.time() + timeout / 1000
    while time.time() < end:
        if page.evaluate(js, arg): return True
        time.sleep(0.1)
    raise TimeoutError(js)
def ok(name, cond, info=""): res.append((name, bool(cond))); print(("OK    " if cond else "FEHLER"), name, "" if cond else info)
today = datetime.date.today(); iso_wd = today.isoweekday()
plan = json.load(open(os.path.join(ROOT, "examples/beispielplan-einstieg.json"), encoding="utf-8"))
plan["startDate"] = (today - datetime.timedelta(days=today.weekday() + 21)).isoformat()  # heute liegt in Planwoche 4
plan["schedule"][1]["days"][1]["weekday"] = iso_wd  # Laufeinheit liegt auf dem heutigen Wochentag
for i_, d_ in enumerate(plan["schedule"][1]["days"]):  # an jedem Wochentag soll heute genau die Laufeinheit anstehen
    if i_ != 1 and d_["weekday"] == iso_wd: d_["weekday"] = iso_wd % 7 + 1
tmp = os.environ.get("MOVEHUB_TEST_RESULTS") or tempfile.mkdtemp()
os.makedirs(tmp, exist_ok=True)
trace_saved = False
def save_diagnostics():
    global trace_saved
    try:
        if "pg" in globals() and not pg.is_closed():
            pg.screenshot(path=os.path.join(tmp, "failure.png"), full_page=True)
    except Exception:
        pass
    try:
        if "ctx" in globals() and not trace_saved:
            ctx.tracing.stop(path=os.path.join(tmp, "playwright-trace.zip"))
            trace_saved = True
    except Exception:
        pass
    try:
        if srv.poll() is None: srv.terminate()
    except Exception:
        pass
def check_plan_integrity(browser):
    # Isolierter Bestand, damit die bisherigen Tests ihre eigenen Pläne behalten.
    context = browser.new_context(viewport={"width": 360, "height": 800}, color_scheme="dark", accept_downloads=True)
    page = context.new_page()
    page.on("dialog", lambda d: d.dismiss() if "vorher als Datei" in d.message else d.accept())
    page.goto(BASE + "#/heute")
    logo = page.locator(".brand .logo")
    logo.wait_for()
    for theme in ("light", "dark"):
        page.emulate_media(color_scheme=theme)
        ok("Kopfzeile im Modus " + theme, "movehub-" + theme + ".svg" in
           logo.evaluate("el => getComputedStyle(el).backgroundImage"))
    page.goto(BASE + "#/plaene")
    page.locator(".plan-day").first.wait_for()
    for width in (320, 336, 347, 348, 360, 390, 1280):
        page.set_viewport_size({"width": width, "height": 800})
        boxes = page.locator(".plan-day").evaluate_all("""days => days.map(day => {
            const {left, right, top, width, height} = day.getBoundingClientRect();
            return {left, right, top, width, height};
        })""")
        ok(f"Wochenraster mit 48-px-Zielen bei {width} px", len(boxes) == 7 and
           all(b["width"] >= 48 and b["height"] >= 48 and b["left"] >= 0 and b["right"] <= width for b in boxes) and
           len({b["top"] for b in boxes}) == (2 if width < 336 else 1))
    page.set_viewport_size({"width": 360, "height": 800})
    page.get_by_role("button", name="Plan importieren", exact=True).click()
    sample = json.loads(json.dumps(plan))
    start = today - datetime.timedelta(days=today.weekday() + 7)
    sample["startDate"] = start.isoformat()
    sample["internal"] = "PRIVAT_MARKER"
    # Synthetische Ziele nur im DOM prüfen, keine externen Seiten aufrufen.
    direct = "https://open.spotify.com/episode/test-1?part=1&lang=de"
    sample["extensions"] = {"personalPlanning": {
        "tasks": [{"id": "test", "area": "motivation", "title": "Testaufgabe", "date": start.isoformat(),
                   "appId": "spotify", "offer": "Spotify https://open.spotify.com/episode/test-2"}],
        "workouts": [{"workoutId": "w-str-1", "goal": "Stabilität",
                      "companion": {"appId": "spotify", "text": "Testfolge · Spotify " + direct}}],
        "milestones": [{"title": "Test <Etappe>", "criterion": "Ruhig durchhalten", "phaseId": sample["phases"][0]["id"]}],
        "impulses": [{"date": (start + datetime.timedelta(days=41)).isoformat(), "text": "Impuls"}]}}
    page.fill("#plText", json.dumps(sample))
    page.locator("[data-t=imp-check]").click()
    page.locator("[data-t=imp-go][data-m=new]").click()
    page.locator("[data-t=act]").click()
    page.locator(".plan-active-card > summary").click()
    page.locator("[data-g=open]").click()
    page.locator("[data-g=review]").click()
    until(page, "() => document.querySelector('#gPrompt').value.includes('AKTUELLER PLAN (JSON)')")
    prompt = page.input_value("#gPrompt")
    ok("Keine unbekannten Planfelder im Bericht", "PRIVAT_MARKER" not in prompt)
    ok("Überprüfung trennt Empfehlung und Revision", "nur mit einer Textempfehlung ohne JSON" in prompt and
       "FORMAT NUR FÜR EINE BEAUFTRAGTE REVISION" in prompt and "FORMAT (verbindlich)" not in prompt)
    page.locator("#gptForm [name=plan]").uncheck()
    page.locator("#gPlanHint").wait_for()
    ok("Abgewählter Plan sperrt Überprüfung und Kopieren", not page.input_value("#gPrompt") and
       page.locator("[data-g=copy]").is_disabled() and page.locator("[data-g=go]").is_disabled())
    page.locator("[data-g=new]").click()
    page.locator("[data-g=copy]:enabled").wait_for()
    prompt = page.input_value("#gPrompt")
    ok("Neuer Bericht ohne Plandaten bleibt möglich", sample["planId"] not in prompt and
       "FORMAT (verbindlich)" in prompt and "extensions.personalPlanning fachlich verbindlich" in prompt)
    page.locator("[data-g=close]").click()
    page.locator(".plan-active-card").wait_for()
    # Folgewoche in Phase 2 hat je nach Wochentag eine andere Belegung.
    future = start + datetime.timedelta(days=14 + sample["schedule"][1]["days"][0]["weekday"] - 1)
    page.goto(BASE + "#/tag?date=" + future.isoformat() + "&from=plaene")
    page.locator(".plan-session").first.wait_for()
    ok("Zukunft nur verschiebbar", page.locator("[data-t=day-done], [data-t=day-miss]").count() == 0 and
       page.locator(".plan-move").count() > 0)
    page.goto(BASE + "#/fortschritt")
    milestones = page.locator(".progress-motivation .progress-inner").filter(has_text="Meilensteine")
    before = milestones.inner_text()
    ok("Planmeilenstein vor dem ersten Training", "Geplant · Test <Etappe>" in before and
       "Ruhig durchhalten" in before and sample["phases"][0]["name"] in before and "Erreicht" not in before)
    page.goto(BASE + "#/tag?date=" + start.isoformat() + "&from=plaene")
    page.locator("[data-t=day-done]").first.wait_for()
    link = page.locator(".plan-companion .plan-content-link")
    ok("Begleitung und eigenständige Aufgabe mit separaten Inhaltslinks", link.get_attribute("href") == direct and
       link.get_attribute("rel") == "noopener noreferrer" and link.get_attribute("target") == "_blank" and
       page.locator(".area-motivation .plan-content-link").get_attribute("href") == "https://open.spotify.com/episode/test-2" and
       page.locator(".plan-companion a").count() == 2 and page.locator(".plan-companion button").count() == 0 and
       page.locator("[data-t=personal-done]").count() == 1)
    page.locator("[data-t=day-done]").first.click()
    page.locator("[data-t=day-undo]").first.wait_for()
    page.emulate_media(color_scheme="light")
    page.goto(BASE + "#/fortschritt")
    after = milestones.inner_text()
    ok("Erste Einheit belegt, freies Plankriterium unverändert", "Erreicht · Erste Einheit geschafft" in after and
       "Geplant · Test <Etappe>" in after)
    page.goto(BASE + "#/plaene")
    page.locator(".plan-active-card > summary").click()
    page.locator(".plan-manage > summary").click()
    page.locator("[data-t=editp]").click()
    index = next(i for i, w in enumerate(sample["workouts"]) if w["id"] == "w-str-1")
    page.fill("#epWS" + str(index), "Rückwirkende Änderung")
    page.locator("[data-t-form=editplan] button[type=submit]").click()
    page.get_by_text("Änderungen können noch nicht gespeichert werden").wait_for()
    page.locator("[data-t=editp-cancel]").click()
    page.locator(".plan-active-card > summary").click()
    page.locator(".plan-manage > summary").click()
    page.locator("[data-t=complete]").click()
    page.locator("[data-t=reuse]").click()
    page.locator("[data-t=act]").wait_for()
    page.goto(BASE + "#/einstellungen")
    with page.expect_download() as downloaded:
        page.locator("[data-act=export]").click()
    path = os.path.join(tmp, "kopie.json")
    downloaded.value.save_as(path)
    with open(path, encoding="utf-8") as saved:
        data = json.load(saved)["data"]
    copy = next(row["plan"] for row in data["plans"] if row["status"] == "planned")
    details = copy["extensions"]["personalPlanning"]
    ok("Kopie bewahrt alle Termine und Protokoll des Originals", len(data["sessionLogs"]) == 1 and
       data["sessionLogs"][0]["planId"] == sample["planId"] and details["tasks"][0]["date"] == copy["startDate"] and
       datetime.date.fromisoformat(details["impulses"][0]["date"]) == datetime.date.fromisoformat(copy["startDate"]) + datetime.timedelta(days=41))
    with page.expect_file_chooser() as picker:
        page.locator("[data-act=pick]").click()
    picker.value.set_files(path)
    until(page, "() => document.querySelector('#toast').textContent.includes('wiederhergestellt')")
    page.goto(BASE + "#/plaene")
    page.locator("[data-t=act]").wait_for()
    ok("Wiederherstellung nach Wiederverwendung erhält beide Pläne", page.locator(".plan-library-card").count() == 2)
    context.close()

def check_weight_backfill(browser, width=390, theme="dark"):
    with browser.new_context(viewport={"width": width, "height": 844}, color_scheme=theme) as context:
        page = context.new_page()
        page.goto(BASE + "#/einstellungen")
        page.locator(f"[data-p=day][data-id=weight][data-d='{iso_wd}']").click()
        page.locator(f"[data-p=day][data-id=weight][data-d='{iso_wd}'][aria-pressed=true]").wait_for()

        past = (today - datetime.timedelta(days=7)).isoformat()
        page.get_by_role("link", name="Pläne", exact=True).click()
        page.get_by_role("button", name="Vorherige Woche").click()
        page.locator(f'.plan-day[data-date="{past}"]').click()
        page.locator(f'.day-details-link[href="#/tag?date={past}&from=plaene"]').click()
        form = page.locator(f'.habit form[data-h-form=weight][data-date="{past}"]')
        form.locator("[name=kg]").fill("82.5")
        ok("Offener Wiegetag erscheint im Tagesfortschritt", page.locator(".day-progress progress").get_attribute("value") == "0")
        for invalid in ("2025-02-30", (today + datetime.timedelta(days=7)).isoformat()):
            form.evaluate("(el, date) => { el.dataset.date = date; el.requestSubmit(); }", invalid)
            page.get_by_role("status").filter(has_text="Bitte einen gültigen Wiegetag").wait_for()
            form = page.locator(".habit form[data-h-form=weight]")
        form.evaluate("(el, date) => { el.dataset.date = date; el.requestSubmit(); }", past)
        done = page.locator(".habit").filter(has_text="Gewicht erfassen")
        done.get_by_text("Gewicht · Erledigt").wait_for()
        ok("Nachtrag erledigt den ausgewählten Wiegetag", page.locator(".day-progress progress").get_attribute("value") == "1")
        page.reload()
        done.get_by_text("Gewicht · Erledigt").wait_for()
        ok("Erledigung bleibt nach Neuladen erhalten", done.locator("form").count() == 0)
        records = page.evaluate("""() => new Promise(resolve => {
            const r = indexedDB.open('movehub');
            r.onsuccess = () => {
                const q = r.result.transaction('weights').objectStore('weights').getAll();
                q.onsuccess = () => resolve(q.result);
            };
        })""")
        ok("Ein Messwert am ausgewählten Datum ohne erfundene Uhrzeit",
           len(records) == 1 and records[0]["date"] == past and records[0]["weightKg"] == 82.5 and records[0]["time"] is None)

        for offset in (-6, 7):
            date = (today + datetime.timedelta(days=offset)).isoformat()
            page.goto(BASE + "#/tag?date=" + date + "&from=plaene")
            page.get_by_role("heading", name="Gewohnheiten").wait_for()
            ok(f"Kein Eingabefeld für Tag mit Abstand {offset}", page.locator("form[data-h-form=weight]").count() == 0)
        page.goto(BASE + "#/tag")
        current = page.locator(".habit form[data-h-form=weight]")
        current.locator("[name=kg]").fill("83")
        current.get_by_role("button", name="Gewicht speichern").click()
        page.get_by_role("heading", name="✓ Gewicht eingetragen").wait_for()
        ok("Heutige Gewichtseingabe bleibt möglich", page.get_by_text("Heute zuletzt: 83 kg").count() == 1)


def check_spontaneous_activities(browser, width=390, theme="dark"):
    with browser.new_context(viewport={"width": width, "height": 844}, color_scheme=theme) as context:
        page = context.new_page()
        page.set_default_timeout(10000)
        page.goto(BASE + "#/einstellungen")
        profile = page.locator("form").filter(has=page.locator("#otherSports"))
        page.locator("#otherSports").fill("Schwimmen, Radfahren, schwimmen")
        profile.get_by_role("button", name="Profil speichern").click()
        until(page, "() => document.querySelector('#toast').textContent.includes('gespeichert')")
        page.goto(BASE + "#/plaene")
        page.get_by_role("button", name="Plan importieren", exact=True).click()
        sample = json.loads(json.dumps(plan))
        date = (today - datetime.timedelta(days=today.weekday() + 7)).isoformat()
        sample["startDate"] = date
        page.locator("#plText").fill(json.dumps(sample))
        page.locator("[data-t=imp-check]").click()
        page.locator("[data-t=imp-go][data-m=new]").click()
        page.locator("[data-t=act]").click()
        page.locator(".plan-active-card").wait_for()

        page.goto(BASE + "#/heute")
        page.get_by_role("link", name="Spontane Aktivität eintragen").click()
        form = page.locator(".plan-activity form")
        form.locator("[name=sport]").wait_for()
        options = form.locator("[name=sport] option").all_text_contents()
        ok("Konfigurierte Sportarten ohne Duplikate im Einstieg von Heute", options == ["Tennis", "Radfahren", "Schwimmen", "Sonstiges"])

        page.goto(BASE + "#/plaene")
        page.get_by_role("button", name="Vorherige Woche").click()
        page.locator(f'.plan-day[data-date="{date}"]').click()
        page.locator(f'.day-details-link[href="#/tag?date={date}&from=plaene"]').click()
        page.get_by_text("Spontane Aktivität eintragen", exact=True).click()
        form.locator("[name=sport]").select_option("Schwimmen")
        form.locator("[name=minutes]").fill("25")
        form.get_by_role("button", name="Aktivität speichern").click()
        page.get_by_role("heading", name="Schwimmen", exact=True).wait_for()
        ok("Nachgetragene Zusatzaktivität lässt Tagesaufgabe offen", page.locator(".plan-session-status").first.inner_text() == "Geplant")

        page.goto(BASE + "#/fortschritt")
        panel = page.locator(".progress-fitness")
        panel.get_by_text("Schwimmen", exact=True).wait_for()
        ok("Zusatzaktivität erscheint einmal im Verlauf und lässt die Planerfüllung bei null",
           panel.get_by_text("Schwimmen", exact=True).count() == 1 and panel.locator(".progress-plan strong, .progress-plan .h b").last.inner_text().startswith("0/"))

        page.goto(BASE + "#/tag?date=" + date + "&from=plaene")
        page.get_by_text("Spontane Aktivität eintragen", exact=True).click()
        form.locator("[name=sport]").select_option("Radfahren")
        target = form.locator("[name=replaces] option").nth(1).get_attribute("value")
        form.locator("[name=replaces]").select_option(target)
        form.get_by_role("button", name="Aktivität speichern").click()
        page.get_by_text("Ersetzt durch Radfahren", exact=True).wait_for()
        records = "(await new Promise(resolve => { const r = indexedDB.open('movehub'); r.onsuccess = () => { const q = r.result.transaction('sessionLogs').objectStore('sessionLogs').getAll(); q.onsuccess = () => resolve(q.result); }; }))"
        saved = page.evaluate("async () => " + records)
        ok("Ersatz schreibt genau eine Planrückmeldung ohne fiktive Ist-Dauer",
           len(saved) == 2 and sum(x.get("replacementActivity") == "Radfahren" and x["date"] == date and "actualDurationMin" not in x for x in saved) == 1)
        page.goto(BASE + "#/fortschritt")
        panel.get_by_text("Radfahren", exact=True).wait_for()
        ok("Der Ersatz zählt im Plan genau einmal", panel.locator(".progress-plan .h b").last.inner_text().startswith("1/"))

        page.goto(BASE + "#/einstellungen")
        page.locator("#otherSports").fill("Klettern")
        profile.get_by_role("button", name="Profil speichern").click()
        until(page, "() => document.querySelector('#toast').textContent.includes('gespeichert')")
        page.goto(BASE + "#/tag?date=" + date + "&from=plaene")
        page.get_by_role("heading", name="Schwimmen", exact=True).wait_for()
        ok("Umbenennung oder Entfernung ändert alte Einträge nicht",
           form.locator("[name=sport] option").all_text_contents() == ["Tennis", "Radfahren", "Klettern", "Sonstiges"])
        future = (today + datetime.timedelta(days=1)).isoformat()
        page.goto(BASE + "#/tag?date=" + future + "&from=plaene")
        page.reload()
        page.get_by_role("heading", name="Tagesdetails", exact=True).first.wait_for()
        ok("Zukünftige Tage bieten keine spontane Erfassung", form.count() == 0)

        page.goto(BASE + "#/plaene")
        page.locator(".plan-active-card > summary").click()
        page.locator(".plan-manage > summary").click()
        page.once("dialog", lambda d: d.accept())
        page.locator("[data-t=complete]").click()
        correction = page.get_by_role("link", name="Korrektur am abgeschlossenen Plan")
        correction.click()
        page.locator("[data-t-form=history-date] [name=date]").fill(date)
        page.get_by_role("button", name="Plantag anzeigen").click()
        page.get_by_text("Ersetzt durch Radfahren", exact=True).wait_for()
        ok("Abgeschlossener Plantag ohne reguläre Trainingsrückmeldung", page.locator("[data-t=day-undo], [data-t=day-done]").count() == 0)
        page.get_by_text("Aktivität im abgeschlossenen Plan korrigieren", exact=True).click()
        form.locator("[name=sport]").select_option("")
        form.locator("[name=customSport]").fill("Spaziergang")
        page.once("dialog", lambda d: d.dismiss())
        form.get_by_role("button", name="Korrektur bestätigen").click()
        ok("Abbruch speichert keine Korrektur", len(page.evaluate("async () => " + records)) == 2)
        page.once("dialog", lambda d: d.accept())
        form.get_by_role("button", name="Korrektur bestätigen").click()
        page.get_by_role("heading", name="Spaziergang", exact=True).wait_for()
        ok("Bewusste Korrektur speichert einen zusätzlichen Eintrag", len(page.evaluate("async () => " + records)) == 3)

        page.goto(BASE + "#/plaene")
        page.locator("[data-t=arch]").click()
        page.locator("[data-t=unarch]").click()
        page.locator(".plan-library-card .status-completed").wait_for()
        correction.wait_for()
        ok("Archivieren und Wiederherstellen lässt den Plan abgeschlossen", page.locator("[data-t=act]").count() == 0)
        page.get_by_role("button", name="Plan importieren", exact=True).click()
        sample["revision"] = (sample.get("revision") or 1) + 1
        page.locator("#plText").fill(json.dumps(sample))
        page.locator("[data-t=imp-check]").click()
        page.get_by_text("Dieser Plan ist abgeschlossen.", exact=False).wait_for()
        ok("Import kann abgeschlossene Fassung nur kopieren", page.locator("[data-t=imp-go][data-m=replace]").count() == 0)
        page.locator("[data-t=imp-cancel]").click()

        page.locator("[data-t=arch]").click()
        page.locator(".plan-library-card .status-archived").wait_for()
        page.goto(BASE + "#/einstellungen")
        with page.expect_download() as downloaded:
            page.locator("[data-act=export]").click()
        path = os.path.join(tmp, "aktivitaeten.json")
        downloaded.value.save_as(path)
        with open(path, encoding="utf-8") as file:
            backup = json.load(file)["data"]
        ok("Sicherung enthält Abschlusszeitpunkt, Ersatz und Zusatz",
           backup["plans"][0]["status"] == "archived" and bool(backup["plans"][0].get("completedAt")) and len(backup["sessionLogs"]) == 3)
        page.on("dialog", lambda d: d.dismiss() if "vorher als Datei" in d.message else d.accept())
        with page.expect_file_chooser() as picker:
            page.locator("[data-act=pick]").click()
        picker.value.set_files(path)
        until(page, "() => document.querySelector('#toast').textContent.includes('wiederhergestellt')")
        page.goto(BASE + "#/plaene")
        page.locator("[data-t=unarch]").click()
        page.locator(".plan-library-card .status-completed").wait_for()
        ok("Wiederhergestellte Sicherung schützt den abgeschlossenen Plan",
           correction.count() == 1 and page.locator("[data-t=act]").count() == 0)



atexit.register(save_diagnostics)
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 390, "height": 844}, accept_downloads=True); ctx.tracing.start(screenshots=True, snapshots=True, sources=True); pg = ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    def dlg(d):
        m = d.message
        if d.type == "prompt": d.accept("LÖSCHEN" if "LÖSCHEN" in m else "Testkat" if "Kategorie" in m else "x")
        elif "vorher als Datei sichern" in m: d.dismiss()
        else: d.accept()
    pg.on("dialog", dlg)
    def toast(t): return until(pg, "t => document.querySelector('#toast').textContent.includes(t)", t)
    def detail(): pg.evaluate("location.hash='#/tag'"); pg.wait_for_timeout(350)
    reqs = []; pg.on("request", lambda r: reqs.append(r.url))
    def nav(n): pg.locator("#nav a", has_text=n).click(); pg.wait_for_timeout(250)
    pg.goto(BASE); pg.wait_for_selector(".tile2")
    ok("Start: fünf Hauptbereiche, Übersicht zuerst", pg.locator("#nav a").count() == 5 and pg.locator("#nav a").first.inner_text() == "Übersicht" and "MoveHub" in pg.inner_text("main"))
    # Globale Darstellung: gespeicherte Auswahl, Systemwechsel und Apps-Seite in beiden Modi.
    nav("Einstellungen")
    ok("Darstellung: Systemeinstellung ist Standard", pg.input_value("#appearance") == "system")
    pg.select_option("#appearance", "light"); toast("Darstellung gespeichert")
    ok("Darstellung: Hell wirkt sofort global", pg.evaluate("document.documentElement.dataset.theme === 'light' && getComputedStyle(document.body).backgroundColor === 'rgb(246, 248, 250)'"))
    nav("Apps")
    # Ein Bild-Element als CSS-Fixture prüft die transparente Logo-Darstellung auch bei leerer CI-Datenbank.
    pg.evaluate("""() => { const img = document.createElement('img'); img.className = 'app-logo'; img.alt = ''; document.querySelector('.pillar').append(img); }""")
    light_apps = pg.evaluate("""() => ({bg:getComputedStyle(document.body).backgroundColor, text:getComputedStyle(document.querySelector('.apps-page')).color, heading:getComputedStyle(document.querySelector('.apps-head h1')).color, extra:getComputedStyle(document.querySelector('.apps-extra')).backgroundColor, pillars:[...document.querySelectorAll('.pillar')].map(x=>getComputedStyle(x).backgroundColor), grid:getComputedStyle(document.querySelector('.pillars')).gridTemplateColumns.split(' ').length, logos:[...document.querySelectorAll('img.app-logo')].every(x=>getComputedStyle(x).backgroundColor === 'rgba(0, 0, 0, 0)' && getComputedStyle(x).borderRadius === '0px'), links:document.querySelectorAll('.pillar a.app-item[href]').length})""")
    ok("Apps Light: globaler Hintergrund, vier Originalfarben, 2-Spalten-Anordnung und Logo-Transparenz", light_apps["bg"] == "rgb(246, 248, 250)" and light_apps["text"] == "rgb(20, 35, 52)" and light_apps["heading"] == "rgb(20, 35, 52)" and light_apps["extra"] == "rgb(255, 255, 255)" and light_apps["pillars"] == ["rgb(15, 122, 122)", "rgb(92, 122, 46)", "rgb(30, 78, 154)", "rgb(233, 118, 43)"] and light_apps["grid"] == 2 and light_apps["logos"] and light_apps["links"] > 0, str(light_apps))
    nav("Einstellungen"); pg.select_option("#appearance", "dark"); toast("Darstellung gespeichert"); nav("Apps")
    dark_apps = pg.evaluate("() => ({bg:getComputedStyle(document.body).backgroundColor, text:getComputedStyle(document.querySelector('.apps-page')).color, heading:getComputedStyle(document.querySelector('.apps-head h1')).color, extra:getComputedStyle(document.querySelector('.apps-extra')).backgroundColor, pillars:[...document.querySelectorAll('.pillar')].map(x=>getComputedStyle(x).backgroundColor)})")
    ok("Apps Dark: dunkler globaler Hintergrund, helle Texte und unveränderte Säulenfarben", dark_apps["bg"] == "rgb(14, 21, 29)" and dark_apps["text"] == "rgb(240, 244, 248)" and dark_apps["heading"] == "rgb(240, 244, 248)" and dark_apps["extra"] == "rgb(23, 33, 44)" and dark_apps["pillars"] == light_apps["pillars"], str(dark_apps))
    pg.emulate_media(color_scheme="dark"); nav("Einstellungen"); pg.select_option("#appearance", "system"); toast("Darstellung gespeichert"); nav("Apps")
    ok("Systemeinstellung: folgt Dark Mode des Geräts", pg.evaluate("document.documentElement.dataset.theme === 'system' && getComputedStyle(document.body).backgroundColor === 'rgb(14, 21, 29)'"))
    pg.emulate_media(color_scheme="light"); pg.wait_for_timeout(150)
    ok("Systemeinstellung: folgt anschließend Light Mode des Geräts", pg.evaluate("getComputedStyle(document.body).backgroundColor === 'rgb(246, 248, 250)'"))
    pg.set_viewport_size({"width": 1280, "height": 900})
    desktop_grid = pg.evaluate("getComputedStyle(document.querySelector('.pillars')).gridTemplateColumns.split(' ').length")
    ok("Apps Desktop: vier Säulen bleiben im 2-Spalten-Layout", desktop_grid == 2)
    pg.set_viewport_size({"width": 390, "height": 844})
    mobile_grid = pg.evaluate("getComputedStyle(document.querySelector('.pillars')).gridTemplateColumns.split(' ').length")
    ok("Apps Smartphone: 2-Spalten-Layout ohne horizontale Überbreite", mobile_grid == 2 and pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
    pg.reload(); pg.wait_for_selector("#nav a"); nav("Einstellungen")
    ok("Darstellung bleibt nach Neustart gespeichert", pg.input_value("#appearance") == "system")
    ok("Darstellung steht direkt vor dem Speichern der Einstellungen", pg.evaluate("""() => { const a=document.querySelector('.settings-appearance'), b=document.querySelector('form[data-form=settings] button[type=submit]'); return !!a && !!b && !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING); }"""))
    feedback = pg.locator("details.settings-feedback")
    ok("Feedback-Bereich ist am Ende zunächst eingeklappt", feedback.count() == 1 and not feedback.evaluate("(x) => x.open") and pg.locator(".settings-page").evaluate("(x) => x.lastElementChild.classList.contains('settings-feedback')"))
    feedback.locator("summary").click()
    pg.select_option("#feedbackCategory", "bug"); pg.fill("#feedbackTitle", "Testfehler"); pg.fill("#feedbackDescription", "Ein reproduzierbarer Testfehler."); pg.locator("form[data-form=feedback] button[type=submit]").click(); toast("Feedback gespeichert")
    pg.reload(); pg.wait_for_selector("#nav a"); nav("Einstellungen")
    feedback = pg.locator("details.settings-feedback"); feedback.locator("summary").click()
    ok("Feedback bleibt nach Neuladen lokal gespeichert und wird angezeigt", "Testfehler" in feedback.inner_text())
    feedback.locator("[data-act=feedback-edit]").click()
    pg.wait_for_function("() => document.querySelector('#feedbackTitle')?.value === 'Testfehler'")
    ok("Feedback kann bearbeitet werden", pg.input_value("#feedbackTitle") == "Testfehler")
    pg.fill("#feedbackTitle", "Testfehler aktualisiert"); pg.select_option("#feedbackStatus", "in-progress"); pg.locator("form[data-form=feedback] button[type=submit]").click(); toast("Feedback aktualisiert")
    feedback = pg.locator("details.settings-feedback"); feedback.locator("summary").click()
    ok("Änderung und Status bleiben erhalten", "Testfehler aktualisiert" in feedback.inner_text() and "In Bearbeitung" in feedback.inner_text())
    with pg.expect_download() as feedback_dl: feedback.locator("[data-act=feedback-export]").click()
    feedback_path = os.path.join(tmp, "feedback.json"); feedback_dl.value.save_as(feedback_path); feedback_json = json.load(open(feedback_path, encoding="utf-8"))
    ok("Feedback-Export enthält nur maschinenlesbare Feedbackdaten", feedback_json["kind"] == "movehub-feedback" and len(feedback_json["entries"]) == 1 and feedback_json["entries"][0]["title"] == "Testfehler aktualisiert" and "profile" not in feedback_json and "plans" not in feedback_json)
    pg.emulate_media(color_scheme="light")
    nav("Übersicht")
    pg.evaluate("navigator.serviceWorker.ready"); until(pg, "() => !!navigator.serviceWorker.controller", timeout=8000)
    ctx.set_offline(True); pg.reload(); pg.wait_for_selector(".tile2")
    ok("Offline: App startet ohne Netz", "Everything connected" in pg.inner_text("main")); ctx.set_offline(False)
    detail(); t = pg.inner_text("main")
    ok("Ernährung erscheint ohne Trainingsplan, Gewicht nicht als Aufgabe", "Ernährung noch nicht dokumentiert" in t and "Wiegetag" not in t and "Gewicht manuell eintragen" in t, t[:300])
    pg.locator("[data-p=done][data-id=nutrition]").click(); pg.wait_for_timeout(300)
    ok("Ernährung kann als dokumentiert markiert werden", "Ernährung dokumentiert" in pg.inner_text("main") and "noch nicht" not in pg.inner_text("main"))
    pg.reload(); pg.wait_for_selector(".habit"); ok("Abhaken bleibt nach Neustart erhalten", "Ernährung dokumentiert" in pg.inner_text("main"))
    history_before = pg.evaluate("""() => new Promise(resolve => { const r=indexedDB.open('movehub'); r.onsuccess=()=>{ const t=r.result.transaction('habitCompletions','readonly'), q=t.objectStore('habitCompletions').getAll(); q.onsuccess=()=>resolve(JSON.stringify(q.result)); }; })""")
    nav("Fortschritt"); pg.wait_for_timeout(250); nutrition_text = pg.locator(".progress-nutrition").inner_text()
    history_after = pg.evaluate("""() => new Promise(resolve => { const r=indexedDB.open('movehub'); r.onsuccess=()=>{ const t=r.result.transaction('habitCompletions','readonly'), q=t.objectStore('habitCompletions').getAll(); q.onsuccess=()=>resolve(JSON.stringify(q.result)); }; })""")
    ok("Fortschritt zeigt nur tatsächlich gespeicherte Ernährungs-Abhakungen", "Ernährung dokumentieren" in nutrition_text and "1 dokumentiert" in nutrition_text)
    ok("Gewohnheitshistorie wird vom Fortschritt nur gelesen", history_before == history_after)
    detail(); pg.wait_for_timeout(200)
    pg.locator("[data-p=undo][data-id=nutrition]").click(); pg.wait_for_timeout(300)
    nav("Einstellungen"); pg.locator(f"[data-p=day][data-id=weight][data-d='{iso_wd}']").click(); pg.wait_for_timeout(300)
    ok("Wiegetag per Tipp wählbar", pg.locator(f"[data-p=day][data-id=weight][data-d='{iso_wd}']").get_attribute("aria-pressed") == "true")
    detail(); pg.wait_for_timeout(200); ok("Am Wiegetag erscheint die Aufgabe", "Heute ist dein Wiegetag" in pg.inner_text("main"))
    pg.locator("section, main").first.locator("div.habit form[data-h-form=weight] input[name=kg]").fill("92"); pg.locator("div.habit form[data-h-form=weight] .btn").click(); pg.wait_for_timeout(400)
    ok("Nach Gewichtseingabe gilt die Aufgabe als erledigt", "Gewicht eingetragen" in pg.inner_text("main") and "Heute ist dein Wiegetag" not in pg.inner_text("main"))
    pg.locator("summary", has_text="Gewicht manuell eintragen").click(); f = pg.locator("details form[data-h-form=weight]").first; f.locator("input[name=kg]").fill("91.5"); f.locator("input[name=comment]").fill("abends"); f.locator(".btn").click(); toast("Gewicht gespeichert")
    nav("Fortschritt"); ok("Mehrere Einträge am selben Tag bleiben erhalten", "92 kg" in pg.inner_text("main") and "91,5 kg" in pg.inner_text("main") and "abends" in pg.inner_text("main"))
    nav("Einstellungen"); pg.locator(f"[data-p=cleardays][data-id=weight]").click(); pg.wait_for_timeout(300); detail(); pg.wait_for_timeout(200)
    ok("Ohne Wiegetage keine Aufgabe, manuelle Eingabe bleibt möglich", "Wiegetag" not in pg.inner_text("main") and pg.locator("summary", has_text="Gewicht manuell eintragen").count() == 1)
    nav("Einstellungen"); pg.locator("[data-p=toggle][data-id=nutrition]").click(); pg.wait_for_timeout(300); detail(); pg.wait_for_timeout(200)
    ok("Deaktivierte Gewohnheit erscheint nicht mehr", "Ernährung" not in pg.inner_text("main").split("Training")[0]); nav("Einstellungen"); pg.locator("[data-p=toggle][data-id=nutrition]").click(); pg.wait_for_timeout(300)
    pg.locator("summary", has_text="Alltagsroutine").click(); pg.locator("summary", has_text="Montag").click(); pg.select_option("select[name=d1_status]", "no_training"); pg.fill("input[name=d1_work]", "8-16 Uhr"); pg.fill("input[name=preferredTimes]", "abends"); pg.fill("input[name=maxTrainingDurationMin]", "30")
    pg.locator("form[data-p-form=routine] .btn.p").click(); toast("Alltagsroutine gespeichert"); pg.reload(); pg.wait_for_selector("#nav a"); nav("Einstellungen"); pg.locator("summary", has_text="Alltagsroutine").click(); pg.locator("summary", has_text="Montag").click()
    ok("Alltagsroutine bleibt nach Neustart erhalten", pg.input_value("input[name=d1_work]") == "8-16 Uhr" and pg.input_value("input[name=preferredTimes]") == "abends" and pg.input_value("input[name=maxTrainingDurationMin]") == "30")
    layout = pg.evaluate("() => ({overflow: document.documentElement.scrollWidth > window.innerWidth, days: getComputedStyle(document.querySelector('.settings-routine-days')).gridTemplateColumns.split(' ').length, fields: getComputedStyle(document.querySelector('.settings-grid')).gridTemplateColumns.split(' ').length})")
    ok("Einstellungen mobil: einspaltige Tages- und Feldgruppen ohne horizontalen Überlauf", not layout["overflow"] and layout["days"] == 1 and layout["fields"] == 1, str(layout))
    pg.fill("#background", "Einsteiger"); pg.locator("form[data-form=profile] .btn.p").click(); toast("Profil gespeichert")
    # Apps
    nav("Apps"); ok("App-Hub: 8 Standard-Apps", pg.locator(".apps-page .app-item").count() == 8 and "FDDB" in pg.inner_text("main"))
    pg.locator("[data-ap=toggle]").click()
    pg.locator("[data-ap=addapp]").click(); pg.fill("#apName", "Testapp"); pg.fill("#apLaunch", "javascript:alert(1)"); pg.locator("[data-ap=save]").click()
    ok("Unsichere Links werden abgelehnt", toast("https://") and pg.locator("#apName").count() == 1)
    pg.fill("#apLaunch", "https://example.org"); pg.locator("[data-ap=save]").click(); pg.wait_for_selector("[data-ap=toggle]"); pg.locator("[data-ap=toggle]").click()
    pg.reload(); pg.wait_for_selector("#nav a"); nav("Apps")
    ok("Neue App bleibt nach Neustart erhalten", "Testapp" in pg.inner_text("main"))
    pg.locator("[data-ap=toggle]").click(); pg.locator(".pillar-body .app-item[data-ap=edit]", has_text="Testapp").click(); pg.locator("[data-ap=del]").click(); pg.wait_for_timeout(250)
    ok("App löschen", "Testapp" not in pg.inner_text("main"))
    # Profil
    nav("Einstellungen"); pg.fill("#heightCm", "180"); pg.locator("form[data-form=profile] .btn.p").click(); toast("Profil gespeichert")
    pg.reload(); pg.wait_for_selector("#nav a"); nav("Einstellungen"); ok("Profil bleibt nach Neustart erhalten", pg.input_value("#heightCm") == "180")
    nav("Pläne")
    pg.wait_for_selector(".plan-day")
    ok("Sieben Tage ohne aktiven Plan", pg.locator(".plan-day").count() == 7)
    first_day = datetime.date.fromisoformat(pg.locator(".plan-day").first.get_attribute("data-date"))
    selected_date = (first_day + datetime.timedelta(days=13)).isoformat()
    pg.locator("[data-t=week-next]").click()
    pg.locator(f'.plan-day[data-date="{selected_date}"]').click()
    pg.locator(f'.plan-day.selected[data-date="{selected_date}"]').wait_for()
    pg.locator(f'.day-details-link[href*="date={selected_date}"]').click()
    pg.wait_for_selector("h1:text-is('Tagesdetails')")
    ok("Gewohnheiten in der Vorschau ohne heutigen Schreibzugriff", "Ernährung" in pg.inner_text("main") and pg.locator("[data-p=done], [data-h-form=weight]").count() == 0)
    pg.get_by_role("link", name="Zur Wochenplanung").click()
    pg.wait_for_selector(".plan-day.selected")
    ok("Rückkehr zur ausgewählten Woche und zum ausgewählten Tag", pg.locator(".plan-day.selected").get_attribute("data-date") == selected_date)
    ok("Kompakte Wochenkarten und eine Tageskarte", pg.locator(".plan-day").count() == 7 and pg.locator(".selected-day").count() == 1 and pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
    # Import
    nav("Pläne"); pg.get_by_role("button", name="Plan importieren", exact=True).click(); pg.fill("#plText", '{"a":1}'); pg.locator("[data-t=imp-check]").click(); pg.wait_for_timeout(400)
    ok("Fehlerhafter Plan wird mit Ursache abgelehnt", "Pflichtfeld fehlt" in pg.inner_text("main"))
    pg.fill("#plText", "```json\n" + json.dumps(plan) + "\n```"); pg.locator("[data-t=imp-check]").click(); pg.locator("[data-t=imp-go]").click(); toast("Plan gespeichert")
    pg.locator("[data-t=act]").click(); pg.wait_for_timeout(300)
    ok("Plan importiert und aktiviert", "Wochenübersicht" in pg.inner_text("main") and pg.locator(".plan-active-card:not([open])").count() == 1 and pg.locator("[data-t=week-next]").count() == 1)
    week_before = pg.locator(".plan-week-head").inner_text(); pg.locator("[data-t=week-next]").click(); pg.wait_for_timeout(250); week_after = pg.locator(".plan-week-head").inner_text()
    ok("Folgewoche im Plan mindestens 14 Tage voraus erreichbar", week_before != week_after and "Wochenübersicht" in pg.inner_text("main"))
    pg.locator("[data-t=week-today]").click(); pg.wait_for_timeout(200)
    detail(); pg.wait_for_timeout(300)
    ok("Medizinische Phasenfreigaben werden nicht angezeigt", "Vor Phase" not in pg.inner_text("main") and pg.locator("[data-t=gate]").count() == 0)
    t = pg.inner_text("main"); ok("Heute zeigt Einheit, App und Ablauf", "Gehen und Joggen 2" in t and "Nike Run Club" in t and "Ablauf" in t, t[:300])
    pg.screenshot(path=os.path.join(tmp, "heute.png"))
    pg.locator("[data-t=quick][data-e=hard]").click(); pg.wait_for_timeout(400); t = pg.inner_text("main")
    ok("Rückmeldung gespeichert", "Erledigt" in t and "anstrengend" in t)
    ok("Vorschlag zur Wiederholung erscheint mit Begründung", "Vorschlag zur Planänderung" in t and "wiederholen" in t, t[:400])
    pg.locator("[data-t=prop-yes]").click(); pg.wait_for_timeout(400)
    ok("Bestätigter Vorschlag senkt die Stufe", "Gehen und Joggen 1" in pg.inner_text("main"))
    pg.locator("summary", has_text="Gewicht manuell eintragen").click(); f = pg.locator("details form[data-h-form=weight]").first; f.locator("input[name=kg]").fill("90.5"); f.locator(".btn").click(); toast("Gewicht gespeichert")
    nav("Fortschritt"); t = pg.inner_text("main")
    ok("Fortschritt: Verlauf, Gewicht, Planänderung, Diagramm", "90,5 kg" in t and "Bestätigt" in t and "Erste Einheit" in t and pg.locator("svg.chart").count() >= 1, t[:300])
    ok("Fortschritt zeigt vier Bereiche und übernommene Farbtokens", all(x in t for x in ["Fitness", "Health", "Nutrition", "Motivation", "Abgeschlossene Pläne", "Einheiten gesamt"]) and pg.evaluate("""() => ['.progress-fitness','.progress-health','.progress-nutrition','.progress-motivation'].map(s => getComputedStyle(document.querySelector(s)).backgroundColor).join('|')""") == "rgb(15, 122, 122)|rgb(30, 78, 154)|rgb(92, 122, 46)|rgb(233, 118, 43)")
    ok("Fortschritt bleibt mobil ohne horizontalen Überlauf", pg.evaluate("document.documentElement.scrollWidth <= window.innerWidth"))
    pg.set_viewport_size({"width": 1280, "height": 900}); pg.wait_for_timeout(150)
    ok("Health und Nutrition stehen am Desktop nebeneinander", pg.evaluate("""() => { const a=document.querySelector('.progress-health').getBoundingClientRect(), b=document.querySelector('.progress-nutrition').getBoundingClientRect(); return Math.abs(a.top-b.top)<4 && a.right<=b.left+4; }"""))
    pg.evaluate("""() => { document.documentElement.dataset.theme='dark'; return true; }""")
    ok("Säulenfarben bleiben im Dark Mode identisch", pg.evaluate("""() => ['.progress-fitness','.progress-health','.progress-nutrition','.progress-motivation'].map(s => getComputedStyle(document.querySelector(s)).backgroundColor).join('|')""") == "rgb(15, 122, 122)|rgb(30, 78, 154)|rgb(92, 122, 46)|rgb(233, 118, 43)")
    pg.evaluate("""() => { document.documentElement.dataset.theme='light'; return true; }"""); pg.set_viewport_size({"width":390,"height":844}); pg.wait_for_timeout(150)
    nav("Pläne"); pg.locator("[data-t=imp-new]").click(); p2 = json.loads(json.dumps(plan)); p2["revision"] = 2; p2["changeLog"] = [{"revision": 2, "summary": "Teständerung"}]
    pg.fill("#plText", json.dumps(p2)); pg.locator("[data-t=imp-check]").click(); pg.wait_for_timeout(400); vt = pg.inner_text("main")
    ok("Planänderung zeigt Unterschiede und Beschreibung", "Änderungen gegenüber Revision 1" in vt and "Teständerung" in vt and "Unverändert bleiben" in vt)
    pg.locator("[data-t=imp-go][data-m=replace]").click(); toast("Plan ersetzt"); nav("Einstellungen")
    ok("Plan-Import verändert Profil, Routine und Gewohnheiten nicht", pg.input_value("#heightCm") == "180" and pg.input_value("#background") == "Einsteiger" and "Ernährung dokumentieren" in pg.inner_text("main"))
    nav("Pläne"); pg.wait_for_timeout(300); pg.locator(".plan-active-card > summary").press("Enter"); pg.locator("details.plan-manage > summary").click(); pl = pg.inner_text("main")
    history = pg.evaluate("""() => new Promise(res => { const r = indexedDB.open('movehub'); r.onsuccess = () => { const q = r.result.transaction('plans').objectStore('plans').getAll(); q.onsuccess = () => res(q.result); }; })""")
    current = next((x for x in history if x["planId"] == plan["planId"]), None); archived = next((x for x in history if x.get("revisionOf") == plan["planId"] and x.get("status") == "archived"), None)
    ok("Beim Ersetzen bleibt die alte Fassung archiviert", "Archivierte Fassung" in pl and "Revision 1" in pl and current is not None and current["plan"]["revision"] == 2 and archived is not None and archived["plan"]["revision"] == 1, pl[:300])
    stored = pg.evaluate("""() => new Promise(res => { const r = indexedDB.open('movehub'); r.onsuccess = () => { const q = r.result.transaction('plans').objectStore('plans').getAll(); q.onsuccess = () => res(q.result.every(p => Object.keys(p.plan.profile).length === 0 && !p.plan.safety && p.plan.phases.every(x => !x.gate) && p.plan.workouts.every(x => !x.safetyNote) && p.plan.progressionRules.rules.every(x => !x.hold || (!('onPain' in x.hold) && !('onIllness' in x.hold))) && p.plan.adaptationRules.every(x => !['illness_reported','pain_reported'].includes(x.trigger.event)))); }; })""")
    ok("Gesundheits- und Freigabefelder werden beim Planimport entfernt", stored)
    nav("Übersicht"); pg.wait_for_timeout(400); main = pg.inner_text("main")
    ok("Startseite: Marke, Claim, Motto, keine Begrüßung", all(x in main for x in ["MoveHub", "Fitness & Health Hub", "Everything connected. One intelligent hub."]) and "Deine Zentrale" not in main)
    tl = pg.locator(".tile2"); bx = [tl.nth(i).bounding_box() for i in range(4)]
    ok("Vier gleich große Navigationskacheln mit richtigen Zielen", tl.count() == 4 and len({(round(b["width"]), round(b["height"])) for b in bx}) == 1 and 112 <= bx[0]["height"] <= 124 and [tl.nth(i).get_attribute("href") for i in range(4)] == ["#/plaene", "#/apps", "#/fortschritt", "#/einstellungen"], str(bx[:1]))
    ok("Statuskarte in Brand Navy mit weißer Schrift", pg.evaluate("(() => { const s = getComputedStyle(document.querySelector('.status')); return s.backgroundColor + '|' + getComputedStyle(document.querySelector('.status h2')).color; })()") == "rgb(26, 43, 60)|rgb(255, 255, 255)")
    ok("Startseite ohne dauerhaft sichtbare Eingabefelder", pg.locator("main input:visible, main textarea:visible, main select:visible").count() == 0)
    ok("Dein Tag: Ernährung, heutige Einheit, spontane Aktivität; kein Wiegetag ohne Auswahl", "Ernährung dokumentieren" in main and "Gehen und Joggen" in main and "Spontane Aktivität eintragen" in main and "Wiegetag" not in main, main[:400])
    pg.locator("button", has_text="Gewicht freiwillig eintragen").click(); pg.wait_for_timeout(200)
    ok("Freiwilliges Gewicht über Dialog erreichbar", pg.locator("dialog#wDlg").is_visible())
    pg.locator("dialog#wDlg input[name=kg]").fill("90"); pg.locator("dialog#wDlg .btn.p").click(); pg.wait_for_timeout(500)
    nav("Fortschritt"); wt = pg.inner_text("main")
    ok("Fortschritt zeigt vorhandene Gewichtsdaten", "Health" in wt and "Letzter Wert" in wt and "90 kg" in wt)
    nav("Übersicht")
    pg.locator("[data-action='settings.habitDone']").first.click(); pg.wait_for_timeout(400)
    ok("Startseite: Gewohnheit über benannte Aktion abhaken und zurücknehmen", pg.locator("[data-action='settings.habitUndo']").count() >= 1)
    pg.locator("[data-action='settings.habitUndo']").first.click(); pg.wait_for_timeout(400)
    ok("Schriften Montserrat und DM Sans geladen", pg.evaluate("document.fonts.ready.then(() => document.fonts.check('700 16px Montserrat') && document.fonts.check('16px \"DM Sans\"'))"))
    # ChatGPT: Einzelprotokolle sind standardmäßig aus; geprüft wird die kompakte Trainingszusammenfassung.
    nav("Pläne"); pg.locator(".plan-active-card > summary").click(); pg.locator("[data-g=open]").click(); pg.wait_for_selector("#gPrompt"); v = pg.input_value("#gPrompt")
    ok("ChatGPT-Bericht enthält Auftrag, Plan, Protokoll, Format", all(x in v for x in ["AUFTRAG", "AKTUELLER PLAN", "TRAININGSZUSAMMENFASSUNG", "schemaVersion", "=== C. GEWOHNHEITEN UND TÄGLICHE AUFGABEN", "Ernährung dokumentieren"]))
    pg.locator("#gptForm input[name=logs]").uncheck(); pg.wait_for_timeout(400)
    ok("ChatGPT-Dialog schließt Krankheits- und Beschwerdedaten grundsätzlich aus", "Datenschutz" in pg.inner_text("main") and "werden in MoveHub nicht erfasst und nicht an ChatGPT übergeben" in pg.inner_text("main") and "Datenschutzeinstellungen deines ChatGPT-Kontos" in pg.inner_text("main") and "Beschwerden und Krankmeldungen" not in pg.inner_text("main"))
    ok("Abgewählter Abschnitt fehlt im Bericht", "TRAININGSZUSAMMENFASSUNG" not in pg.input_value("#gPrompt"))
    v = pg.input_value("#gPrompt"); ok("Bericht enthält Standard-Regeln, Profil, Routine, Gewohnheiten", all(x in v for x in ["STANDARD-REGELN (Version 2.6)", "=== A. STAMMDATEN UND ROUTINE ===", "=== B. AKTUELLER KONTEXT UND FORTSCHRITT", "=== C. GEWOHNHEITEN UND TÄGLICHE AUFGABEN", "Sportliche Ausgangssituation: Einsteiger", "Mo: Training nicht möglich; Arbeit: 8-16 Uhr", "Bevorzugte Trainingszeiten: abends", "Maximal gewünschte Trainingsdauer: 30 Minuten", "Ernährung dokumentieren", "Gewicht erfassen"])); pg.locator("[data-g=close]").click()
    ok("Keine externen Netzwerkzugriffe (auch keine Schriften)", all(u.startswith(BASE) for u in reqs), [u for u in reqs if not u.startswith(BASE)][:2])
    # Backup, Reset, Restore: Der Reset-Hinweis liegt im zunächst eingeklappten Wartungsbereich.
    nav("Einstellungen")
    with pg.expect_download() as dl: pg.locator("[data-act=export]").click()
    path = os.path.join(tmp, "backup.json"); dl.value.save_as(path); bk = json.load(open(path, encoding="utf-8"))
    ok("Backup-Datei vollständig", bk["kind"] == "movehub-backup" and len(bk["data"]["plans"]) == 2 and len(bk["data"]["sessionLogs"]) == 1 and len(bk["data"]["apps"]) == 8 and bk["data"]["profile"]["heightCm"] == 180 and len(bk["data"]["weightEntries"]) == 4 and bk["schemaVersion"] == "1.1" and len(bk["data"]["habits"]) == 2)
    with pg.expect_file_chooser() as chooser:
        pg.locator("[data-act=pick]").click()
    chooser.value.set_files(path); toast("wiederhergestellt")
    nav("Einstellungen"); feedback = pg.locator("details.settings-feedback"); feedback.locator("summary").click()
    ok("Feedback bleibt bei normaler Backup-Wiederherstellung erhalten", "Testfehler aktualisiert" in feedback.inner_text())
    feedback.locator("[data-act=feedback-delete]").click(); toast("Feedback gelöscht")
    feedback.locator(".feedback-item", has_text="Testfehler aktualisiert").wait_for(state="detached")
    ok("Feedback kann endgültig gelöscht werden", "Testfehler aktualisiert" not in pg.inner_text("main"))
    pg.locator("details.settings-reset > summary").click()
    ok("Zurücksetzen weist auf Sicherungsdateien und Zwischenablage hin", "Zwischenablage bleiben bestehen" in pg.inner_text("main"))
    pg.locator("[data-act=reset]").click(); toast("zurückgesetzt") if False else pg.wait_for_timeout(500); detail()
    ok("Zurücksetzen löscht Daten", "Noch kein aktiver Plan" in pg.inner_text("main"))
    nav("Einstellungen")
    with pg.expect_file_chooser() as chooser:
        pg.locator("[data-act=pick]").click()
    chooser.value.set_files(path); toast("wiederhergestellt"); detail(); pg.wait_for_timeout(300)
    ok("Wiederherstellung bringt Plan, Protokoll und Apps zurück", "Gehen und Joggen 1" in pg.inner_text("main"))
    bad = os.path.join(tmp, "bad.json"); open(bad, "w").write('{"kind":"x"}'); nav("Einstellungen"); pg.set_input_files("#file", bad)
    ok("Fremde Datei wird abgefangen", toast("keine MoveHub-Sicherung"))
    ok("Keine Browserfehler in der Konsole", not errs, "; ".join(errs[:3]))
    # Migration: Datenbank im Format von Version 1 anlegen, App starten, Daten prüfen
    c2 = b.new_context(viewport={"width": 390, "height": 844}, accept_downloads=True); q = c2.new_page(); errs2 = []
    q.on("pageerror", lambda e: errs2.append(str(e))); q.on("dialog", lambda d: d.accept()); q.goto(BASE + "manifest.webmanifest")
    q.evaluate("""async plan => { await new Promise((ok, no) => { const r = indexedDB.open('movehub', 1); r.onupgradeneeded = () => { const d = r.result; const S = {meta:'key',profile:'id',settings:'id',categories:'id',apps:'id',plans:'planId',sessionLogs:'id',adaptationLog:'id',weightEntries:'date',dailyChecks:'date'}; for (const [s, k] of Object.entries(S)) d.createObjectStore(s, {keyPath: k}); };
      r.onsuccess = () => { const d = r.result, t = d.transaction(['meta','profile','settings','plans','weightEntries','dailyChecks','sessionLogs','adaptationLog'], 'readwrite');
        t.objectStore('meta').put({key:'createdAt', value:'2026-01-01T00:00:00Z'}); t.objectStore('profile').put({id:'main', ageYears:41, heightCm:190, notes:'alte Notiz'}); t.objectStore('settings').put({id:'main', backupIntervalDays:14});
        t.objectStore('plans').put({planId: plan.planId, status:'active', updatedAt: plan.updatedAt, plan}); t.objectStore('weightEntries').put({date:'2026-01-02', weightKg:100, note:'alt'}); t.objectStore('dailyChecks').put({date:'2026-01-02', nutritionDocumented:true});
        t.objectStore('sessionLogs').put({id:'x|2026-01-05|track:t-strength', planId: plan.planId, date:'2026-01-05', refKey:'track:t-strength', workoutId:'w-str-1', status:'completed', loggedAt:'2026-01-05T08:00:00Z', pain:{present:true,location:'Knie'}, illness:true, reason:'illness'}); t.objectStore('adaptationLog').put({id:'legacy-health',planId:plan.planId,ruleId:'legacy-health',status:'proposed',reason:'Krankheit'}); t.oncomplete = () => { d.close(); ok(); }; t.onerror = () => no(t.error); }; r.onerror = () => no(r.error); }); }""", plan)
    with q.expect_download() as dl2: q.goto(BASE); q.wait_for_selector("#nav a")
    raw = json.load(open(dl2.value.path(), encoding="utf-8")); ok("Migration: Rohdaten vor dem Update werden gesichert", raw["kind"] == "movehub-rohdaten-vor-update" and raw["data"]["weightEntries"][0]["weightKg"] == 100)
    q.locator("#nav a", has_text="Fortschritt").click(); q.wait_for_timeout(300); tt = q.inner_text("main")
    ok("Migration: altes Gewicht und Protokoll sind erhalten", "100 kg" in tt and "Kraft Basis 1" in tt, tt[:200])
    old_health_purged = q.evaluate("""() => new Promise(res => { const r=indexedDB.open('movehub'); r.onsuccess=()=>{ const t=r.result.transaction(['plans','sessionLogs','adaptationLog']); const a=t.objectStore('plans').getAll(), b=t.objectStore('sessionLogs').getAll(), c=t.objectStore('adaptationLog').getAll(); t.oncomplete=()=>{ const p=a.result.find(x=>x.status==='active').plan; res(!p.safety && p.phases.every(x=>!x.gate) && p.workouts.every(x=>!x.safetyNote) && p.progressionRules.rules.every(x=>!x.hold || (!('onPain' in x.hold) && !('onIllness' in x.hold))) && p.adaptationRules.every(x=>!['illness_reported','pain_reported'].includes(x.trigger.event)) && b.result.every(x=>!('pain' in x) && !('illness' in x) && !['pain','illness'].includes(x.reason)) && c.result.length===0); }; }; })""")
    ok("Migration: alte Krankheits- und Beschwerdefelder aus Plan, Protokoll und Anpassungen gelöscht", old_health_purged)
    q.locator("#nav a", has_text="Pläne").click(); q.wait_for_timeout(300); q.locator(".plan-active-card > summary").click(); ok("Migration: bestehender Plan ist weiter aktiv", "Aktiv" in q.inner_text("main") and "Beispiel" in q.inner_text("main"))
    q.locator("#nav a", has_text="Einstellungen").click(); q.wait_for_timeout(300)
    clean_profile = q.evaluate("""() => new Promise(res => { const r = indexedDB.open('movehub'); r.onsuccess = () => { const x = r.result.transaction('profile').objectStore('profile').get('main'); x.onsuccess = () => res(!('notes' in x.result) && !('healthNotes' in x.result)); }; })""")
    ok("Migration: Profilnotizen entfernt, übrige Profildaten und Gewohnheiten erhalten", q.input_value("#heightCm") == "190" and q.locator("#notes").count() == 0 and clean_profile and "Ernährung dokumentieren" in q.inner_text("main"))
    q.evaluate("location.hash='#/tag'"); q.wait_for_timeout(300)
    ok("Migration: frühere Ernährungsabhakung bleibt als Erledigung erhalten", q.evaluate("""() => new Promise(res => { const r = indexedDB.open('movehub'); r.onsuccess = () => { const q = r.result.transaction('habitCompletions').objectStore('habitCompletions').getAll(); q.onsuccess = () => res(q.result.length === 1 && q.result[0].date === '2026-01-02'); }; })"""))
    q.reload(); q.wait_for_selector("#nav a"); ok("Migration wiederholt sich nicht und startet ohne Fehler", not errs2, "; ".join(errs2[:2]))
    # Dunkelmodus, Desktop, Ruhetag und Wiegetag; Import-Schaltfläche über eindeutigen Namen wählen.
    c3 = b.new_context(viewport={"width": 1280, "height": 800}, color_scheme="dark"); r = c3.new_page(); r.on("dialog", lambda d: d.accept()); r.goto(BASE); r.wait_for_selector(".tile2")
    col = r.evaluate("[getComputedStyle(document.body).backgroundColor, getComputedStyle(document.querySelector('.tile2')).backgroundColor, getComputedStyle(document.body).color].join('|')")
    ok("Dunkelmodus: Hintergrund, Karten und Text laut Farbschema", col == "rgb(14, 21, 29)|rgb(23, 33, 44)|rgb(240, 244, 248)", col)
    nb = r.locator("#nav").bounding_box(); mb = r.locator("main").bounding_box(); tx = {round(r.locator(".tile2").nth(i).bounding_box()["y"]) for i in range(4)}
    ok("Desktop: linke Navigation, großzügige Ränder, Kacheln in einer Reihe", nb["x"] == 0 and 200 <= nb["width"] <= 260 and nb["height"] >= 780 and mb["x"] >= nb["width"] and len(tx) == 1, f"{nb} {mb} {tx}")
    pr = json.loads(json.dumps(plan)); pr["startDate"] = (today - datetime.timedelta(days=today.weekday())).isoformat(); tm = iso_wd % 7 + 1
    for d_ in pr["schedule"][0]["days"]: d_["weekday"] = tm
    r.goto(BASE + "#/plaene"); r.wait_for_selector("[data-t=imp-new]"); r.get_by_role("button", name="Plan importieren", exact=True).click(); r.fill("#plText", json.dumps(pr)); r.locator("[data-t=imp-check]").click(); r.wait_for_timeout(300); r.locator("[data-t=imp-go]").click(); r.wait_for_timeout(300); r.locator("[data-t=act]").click(); r.wait_for_timeout(300)
    r.goto(BASE + "#/einstellungen")
    with open(os.path.join(ROOT, "js/core/version.js"), encoding="utf-8") as version_file:
        expected_version = version_file.read().split("VERSION = '")[1].split("'")[0]
    r.wait_for_selector(".settings-info")
    ok("Sichtbare App-Version entspricht dem Entwicklungs- oder Releasestand", "MoveHub " + expected_version + "." in r.inner_text(".settings-info"))
    r.goto(BASE + "#/einstellungen"); r.wait_for_selector("[data-p=day][data-id=weight]"); r.locator(f"[data-p=day][data-id=weight][data-d='{iso_wd}']").click(); r.wait_for_timeout(300)
    r.goto(BASE + "#/heute"); r.wait_for_selector(".status"); r.wait_for_timeout(300); mr = r.inner_text("main")
    ok("Ruhetag wird positiv dargestellt (Status und Dein Tag)", r.locator(".status h2").inner_text() == "Ruhetag" and "Erholung gehört zum Training" in mr and "Gehen" not in r.locator(".day").inner_text().split("Ruhetag")[0], mr[:300])
    ok("Wiegetag erscheint als Aufgabe auf der Startseite", "Heute ist dein Wiegetag" in mr)
    r.locator(".task button", has_text="Eintragen").first.click(); r.locator("dialog#wDlg input[name=kg]").fill("88"); r.locator("dialog#wDlg .btn.p").click(); r.wait_for_timeout(500)
    ok("Nach Eintrag am Wiegetag gilt die Aufgabe als erledigt", "Gewicht eingetragen" in r.inner_text("main") and "Heute ist dein Wiegetag" not in r.inner_text("main"))
    r.get_by_role("link", name="Spontane Aktivität eintragen").click()
    activity = r.locator(".plan-activity form")
    activity.locator("[name=sport]").select_option("Tennis")
    activity.get_by_role("button", name="Aktivität speichern").click()
    r.get_by_role("heading", name="Tennis", exact=True).wait_for()
    ok("Startseite: Tennis als spontane Aktivität erfassen", r.get_by_text("Zusätzlich erfasst", exact=True).count() == 1)
    xs = json.loads(json.dumps(pr)); xs["planId"] = "xss-test"; xs["planName"] = '<img src=x onerror="window.__x=1"><b>fett</b>'
    r.goto(BASE + "#/plaene"); r.wait_for_selector("[data-t=imp-new]"); r.locator("[data-t=imp-new]").click(); r.fill("#plText", json.dumps(xs)); r.locator("[data-t=imp-check]").click(); r.wait_for_timeout(500)
    ok("Eingeschleuster HTML-Code im Plan wird als Text angezeigt und nie ausgeführt", r.evaluate("window.__x") is None and "<img src=x" in r.inner_text("main") and r.locator("main img").count() == 0)
    ok("Content-Security-Policy und Referrer-Policy sind gesetzt", "script-src 'self'" in r.locator('meta[http-equiv="Content-Security-Policy"]').get_attribute("content") and r.locator('meta[name=referrer]').get_attribute("content") == "no-referrer")
    c3.close()
    # Sicherung im alten Format 1.0 wiederherstellen
    old = {"kind": "movehub-backup", "schemaVersion": "1.0", "exportedAt": "2026-01-04T10:00:00Z", "appVersion": "1.0.0", "data": {"profile": {"ageYears": 50}, "settings": {"backupIntervalDays": 14}, "plans": [{"status": "inactive", "plan": plan}], "categories": [], "apps": [], "sessionLogs": [], "weightEntries": [{"date": "2026-01-03", "weightKg": 99}], "dailyChecks": [{"date": "2026-01-03", "nutritionDocumented": True}], "adaptationLog": []}}
    oldp = os.path.join(tmp, "alt10.json"); json.dump(old, open(oldp, "w", encoding="utf-8")); q.locator("#nav a", has_text="Einstellungen").click(); q.wait_for_timeout(300)
    q.set_input_files("#file", oldp); until(q, "() => document.querySelector('#toast').textContent.includes('wiederhergestellt')"); q.locator("#nav a", has_text="Fortschritt").click(); q.wait_for_timeout(300)
    ok("Sicherung im Format 1.0 lässt sich wiederherstellen (Gewicht, Ernährung, Gewohnheiten)", "99 kg" in q.inner_text("main") and q.evaluate("""() => new Promise(res => { const r = indexedDB.open('movehub'); r.onsuccess = () => { const t = r.result.transaction(['habitCompletions', 'habits']); const a = t.objectStore('habitCompletions').getAll(), h = t.objectStore('habits').getAll(); t.oncomplete = () => res(a.result.some(c => c.date === '2026-01-03' && c.habitId === 'nutrition') && h.result.length === 2); }; })"""))
    badbk = json.loads(json.dumps(old)); del badbk["data"]["plans"][0]["plan"]["goals"]; badp = os.path.join(tmp, "badplan.json"); json.dump(badbk, open(badp, "w", encoding="utf-8")); q.locator("#nav a", has_text="Einstellungen").click(); q.wait_for_timeout(300)
    q.set_input_files("#file", badp); until(q, "() => document.querySelector('#toast').textContent.includes('fehlerhaft')"); q.locator("#nav a", has_text="Fortschritt").click(); q.wait_for_timeout(300)
    ok("Sicherung mit fehlerhaftem Plan wird abgelehnt, bestehende Daten bleiben", "99 kg" in q.inner_text("main"))
    check_plan_integrity(b)
    check_weight_backfill(b)
    check_spontaneous_activities(b)
    if not all(r[1] for r in res):
        pg.screenshot(path=os.path.join(tmp, "failure.png"), full_page=True)
    ctx.tracing.stop(path=os.path.join(tmp, "playwright-trace.zip")); trace_saved = True
    b.close()
srv.terminate(); print(f"\n{sum(r[1] for r in res)} von {len(res)} Prüfungen bestanden"); print("Testergebnisse:", tmp); print("Screenshot:", os.path.join(tmp, "heute.png")); sys.exit(0 if all(r[1] for r in res) else 1)
