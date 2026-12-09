"""
Browser test of the portal through the real UI and server actions (needs a running app and
the demo data from tests/seed.ts).

    python3 tests/portal.e2e.py http://localhost:3100
"""
import re
import sys
from playwright.sync_api import sync_playwright, expect

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000"
PW = "Demo-Passw0rd!"
passed = failed = 0


def check(name, fn):
    global passed, failed
    try:
        fn()
        passed += 1
        print(f"  ok  {name}")
    except Exception as e:  # noqa: BLE001
        failed += 1
        print(f"FAIL  {name}\n      {str(e).splitlines()[0][:230]}")


def login(browser, email, password=PW):
    ctx = browser.new_context()
    ctx.set_default_timeout(60000)
    page = ctx.new_page()
    page.goto(f"{BASE}/portal/login")
    page.locator("#email").fill(email)
    page.locator("#password").fill(password)
    page.get_by_role("button", name="Sign in").click()
    return page


with sync_playwright() as p:
    browser = p.chromium.launch()

    print("\nPublic")
    anon = browser.new_context()
    anon.set_default_timeout(60000)
    pg = anon.new_page()

    def curriculum():
        pg.goto(f"{BASE}/curriculum")
        expect(pg.get_by_text("Functions and graphs")).to_be_visible()
        expect(pg.get_by_text("Algebra basics")).to_be_visible()
        body = pg.inner_text("body")
        assert "Secret unreleased topic" not in body, "draft topic leaked"
        assert "Intercepts (0, 1)" not in body, "marking guide leaked"

    check("curriculum shows published topics only, no marking guide", curriculum)

    def gated():
        pg.goto(f"{BASE}/portal/learner")
        pg.wait_for_url(re.compile(r"/portal/login"))

    check("signed-out visitors are sent to sign in", gated)

    def bad_login():
        pg.goto(f"{BASE}/portal/login")
        pg.locator("#email").fill("thandi@edusa.test")
        pg.locator("#password").fill("wrong-password")
        pg.get_by_role("button", name="Sign in").click()
        expect(pg.locator("main [role=alert]")).to_contain_text("Incorrect email or password")

    check("wrong password shows a generic error", bad_login)

    print("\nLearner")
    t = login(browser, "thandi@edusa.test")

    def learner_home():
        t.wait_for_url(re.compile(r"/portal/learner"))
        expect(t.get_by_role("heading", name="Hello, Thandi Mokoena")).to_be_visible()
        expect(t.get_by_text("Functions and graphs")).to_be_visible()
        assert "Algebra basics" not in t.inner_text("body"), "saw another grade's topic"
        assert "Secret unreleased topic" not in t.inner_text("body")

    check("sees own grade's published topics only", learner_home)

    topic_href = {}

    def submit():
        link = t.get_by_role("link", name="Start")
        topic_href["v"] = link.get_attribute("href")
        link.click()
        t.get_by_label(re.compile("Sketch y")).fill("A straight line through (0,1) and (-0.5,0)")
        t.get_by_label(re.compile("State the domain")).fill("All real numbers")
        t.get_by_role("button", name="Submit my work").click()
        expect(t.locator("main [role=status]")).to_contain_text("Your work was submitted")
        assert t.get_by_role("button", name="Submit my work").count() == 0, "form still offered"

    check("submits work once; form disappears", submit)

    def wrong_role():
        t.goto(f"{BASE}/portal/teacher")
        t.wait_for_url(re.compile(r"/portal/learner"))

    check("learner cannot open the teacher area", wrong_role)

    print("\nWrong grade")
    s = login(browser, "sipho@edusa.test")

    def wrong_grade():
        s.wait_for_url(re.compile(r"/portal/learner"))
        s.goto(f"{BASE}{topic_href['v']}")
        s.get_by_label(re.compile("Sketch y")).fill("trying anyway")
        s.get_by_role("button", name="Submit my work").click()
        expect(s.locator("main [role=alert]")).to_contain_text("not enrolled for Grade 12")

    check("Grade 8 learner cannot submit Grade 12 work", wrong_grade)

    print("\nTeacher")
    other = login(browser, "teacher2@edusa.test")

    def other_school():
        other.wait_for_url(re.compile(r"/portal/teacher"))
        expect(other.get_by_text("No submissions from your institution yet.")).to_be_visible()

    check("teacher at another school sees nothing", other_school)

    tc = login(browser, "teacher@edusa.test")

    def mark():
        tc.wait_for_url(re.compile(r"/portal/teacher"))
        expect(tc.get_by_text("Thandi Mokoena")).to_be_visible()
        tc.get_by_role("link", name="Mark").click()
        expect(tc.get_by_text("Marking guide:")).to_be_visible()
        marks = tc.get_by_label(re.compile(r"^Marks"))
        marks.evaluate("e => e.removeAttribute('max')")  # bypass the browser limit: the server must refuse
        marks.fill("9")
        tc.get_by_role("button", name="Save marks").click()
        expect(tc.locator("main [role=alert]")).to_contain_text("between 0 and 5")
        tc.get_by_label(re.compile(r"^Marks")).fill("4")
        tc.get_by_label("Feedback for the learner").fill("Good intercepts.")
        tc.get_by_role("button", name="Save marks").click()
        expect(tc.locator("main [role=status]")).to_contain_text("Marks saved")

    check("server rejects marks above total; valid marks save", mark)

    def draft():
        tc.goto(f"{BASE}/portal/teacher/topics/new")
        tc.get_by_label("Title").fill("Quadratic equations")
        tc.get_by_label("Subject").select_option(label="Mathematics")
        tc.get_by_label("Grade").select_option("Grade 11")
        tc.get_by_label("Lesson").fill("Factorise, then solve.")
        tc.get_by_label("Activities").fill("Solve x^2 - 5x + 6 = 0 | 4 | x = 2 or x = 3")
        tc.get_by_role("button", name="Save draft").click()
        expect(tc.locator("main [role=status]")).to_contain_text("Draft")
        expect(tc.get_by_text("Draft, awaiting review")).to_be_visible()
        pg.goto(f"{BASE}/curriculum")
        assert "Quadratic equations" not in pg.inner_text("body"), "unpublished draft is public"

    check("teacher drafts a topic; it stays unpublished", draft)

    def blank_draft():
        tc.goto(f"{BASE}/portal/teacher/topics/new")
        tc.get_by_label("Title").evaluate("e => e.removeAttribute('required')")
        tc.get_by_label("Subject").evaluate("e => e.removeAttribute('required')")
        tc.get_by_label("Grade").evaluate("e => e.removeAttribute('required')")
        tc.get_by_role("button", name="Save draft").click()
        expect(tc.locator("main [role=alert]")).to_contain_text("required")

    check("server validates a blank draft", blank_draft)

    print("\nLearner sees result")

    def result():
        t.goto(f"{BASE}/portal/learner")
        expect(t.get_by_text("Marked: 4/5")).to_be_visible()
        t.get_by_role("link", name="View").click()
        expect(t.get_by_text("Good intercepts.")).to_be_visible()

    check("learner sees marks and feedback", result)

    print("\nGuardian")
    g = login(browser, "guardian@edusa.test")

    def guardian_sees():
        g.wait_for_url(re.compile(r"/portal/guardian"))
        expect(g.get_by_role("heading", name="Thandi Mokoena")).to_be_visible()
        expect(g.get_by_text("Functions and graphs")).to_be_visible()
        expect(g.get_by_text("4/5")).to_be_visible()

    check("guardian sees consented child's results", guardian_sees)

    def withdraw():
        g.get_by_role("button", name="Withdraw consent").click()
        expect(g.locator("main [role=status]")).to_contain_text("Consent withdrawn")
        body = g.inner_text("body")
        assert "Functions and graphs" not in body and "4/5" not in body, "records still visible"
        expect(g.get_by_text("You withdrew consent")).to_be_visible()

    check("withdrawing consent removes access immediately", withdraw)

    print("\nSession")

    def signout():
        t.get_by_role("button", name="Sign out").click()
        t.wait_for_url(re.compile(r"/portal/login"))
        t.goto(f"{BASE}/portal/learner")
        t.wait_for_url(re.compile(r"/portal/login"))

    check("sign out ends the session", signout)

    print("\nClass list, account, site link")

    def site_link():
        pg.goto(f"{BASE}/")
        link = pg.get_by_role("link", name="Portal sign-in")
        expect(link).to_be_visible()
        assert link.get_attribute("href") == "/portal"

    check("main site links to the portal", site_link)

    def class_list():
        tc.goto(f"{BASE}/portal/teacher/learners")
        row = tc.get_by_role("row", name=re.compile("Thandi"))
        expect(row).to_contain_text("Grade 12")
        expect(row).to_contain_text("1")
        expect(tc.get_by_role("row", name=re.compile("Sipho"))).to_contain_text("Grade 8")
        assert "Mr Nel" not in tc.inner_text("body")

    check("teacher sees own learners with progress", class_list)

    def password():
        a = login(browser, "thandi@edusa.test")
        a.wait_for_url(re.compile(r"/portal/learner"))
        a.goto(f"{BASE}/portal/account")

        def submit(cur, new, conf):
            a.get_by_label("Current password").fill(cur)
            a.get_by_label(re.compile("^New password")).fill(new)
            a.get_by_label("Repeat new password").fill(conf)
            a.get_by_role("button", name="Change password").click()

        # browser-side minlength would stop short passwords before the server; remove it to test the server
        for name in (re.compile("^New password"), "Repeat new password"):
            a.get_by_label(name).evaluate("e => e.removeAttribute('minlength')")
        submit(PW, "short", "short")
        expect(a.locator("main [role=alert]")).to_contain_text("at least 10")
        submit(PW, "A-brand-new-pass1", "A-different-pass1")
        expect(a.locator("main [role=alert]")).to_contain_text("do not match")
        submit("not-my-password", "A-brand-new-pass1", "A-brand-new-pass1")
        expect(a.locator("main [role=alert]")).to_contain_text("current password is incorrect")
        submit(PW, "A-brand-new-pass1", "A-brand-new-pass1")
        expect(a.locator("main [role=status]")).to_contain_text("Password changed")

        old = login(browser, "thandi@edusa.test", PW)
        expect(old.locator("main [role=alert]")).to_contain_text("Incorrect email or password")
        new = login(browser, "thandi@edusa.test", "A-brand-new-pass1")
        new.wait_for_url(re.compile(r"/portal/learner"))

    check("password change validates, saves, and replaces the old password", password)

    browser.close()

print(f"\n{passed} passed, {failed} failed")
sys.exit(1 if failed else 0)
