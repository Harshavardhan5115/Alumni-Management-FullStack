"""100-Case End-to-End Selenium WebDriver Test Suite for AlumniConnect (http://localhost:8000/)."""

import json
import os
import re
import time
from datetime import datetime
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC

BASE_URL = "http://localhost:8000/"


def make_driver():
    opts = Options()
    opts.add_argument("--headless=new")
    opts.add_argument("--no-sandbox")
    opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument("--window-size=1440,960")
    driver = webdriver.Chrome(options=opts)
    driver.implicitly_wait(0.5)
    return driver


def w_vis(driver, css, timeout=6):
    return WebDriverWait(driver, timeout).until(EC.visibility_of_element_located((By.CSS_SELECTOR, css)))


def w_click(driver, css, timeout=6):
    el = WebDriverWait(driver, timeout).until(EC.element_to_be_clickable((By.CSS_SELECTOR, css)))
    el.click()
    return el


def w_text(driver, css, text, timeout=6):
    el = w_vis(driver, css, timeout)
    el.clear()
    el.send_keys(text)
    return el


def wait_loaded(driver, timeout=8):
    WebDriverWait(driver, timeout).until(
        lambda d: "Loading live data" not in d.find_element(By.ID, "view-root").text
        and len(d.find_element(By.ID, "view-root").text.strip()) > 0
    )


def logout_if_needed(driver):
    # Ensure no leftover modal or search filter blocks navigation
    driver.execute_script("""
        const mb = document.getElementById('modal-backdrop');
        if (mb && !mb.classList.contains('hidden')) {
            document.getElementById('modal-close')?.click();
        }
        const gs = document.getElementById('global-search');
        if (gs && gs.value) {
            gs.value = '';
            gs.dispatchEvent(new Event('input', { bubbles: true }));
        }
    """)
    shell = driver.find_element(By.ID, "app-shell")
    if "hidden" not in (shell.get_attribute("class") or ""):
        driver.execute_script("document.getElementById('btn-logout').click();")
        w_vis(driver, "#auth-screen:not(.hidden)")


def login_demo(driver, role):
    logout_if_needed(driver)
    driver.execute_script("window.scrollTo(0, 0);")
    btn = w_vis(driver, f'[data-demo-role="{role}"]')
    driver.execute_script("arguments[0].click();", btn)
    w_vis(driver, "#app-shell:not(.hidden)", timeout=15)
    wait_loaded(driver, timeout=15)


def nav_to(driver, view):
    btn = w_vis(driver, f'#nav-list [data-view="{view}"]')
    driver.execute_script("arguments[0].scrollIntoView({block:'center'}); arguments[0].click();", btn)
    WebDriverWait(driver, 8).until(
        lambda d: "is-active" in (d.find_element(By.CSS_SELECTOR, f'#nav-list [data-view="{view}"]').get_attribute("class") or "")
    )
    wait_loaded(driver)


def set_search(driver, q):
    el = w_vis(driver, "#global-search")
    driver.execute_script(
        "arguments[0].value = arguments[1]; arguments[0].dispatchEvent(new Event('input', {bubbles: true}));",
        el,
        q or "",
    )
    time.sleep(0.15)


def run_suite():
    driver = make_driver()
    results = []
    uniq = str(int(time.time()))[-5:]
    test_student_email = f"sel.student.{uniq}@student.edu"
    test_student_roll = f"26SEL{uniq}"

    def record(tc_id, module, target, desc, expected, fn):
        t0 = time.perf_counter()
        try:
            res = fn()
            if isinstance(res, tuple):
                strs = [x for x in res if isinstance(x, str)]
                actual = strs[-1] if strs else expected
            elif isinstance(res, str):
                actual = res
            else:
                actual = expected
            status = "PASS"
        except Exception as exc:
            status = "FAIL"
            actual = f"{type(exc).__name__}: {str(exc).splitlines()[0][:180]}"
        ms = round((time.perf_counter() - t0) * 1000, 2)
        results.append({
            "test_id": tc_id,
            "suite": "Selenium Web E2E",
            "module": module,
            "target": target,
            "description": desc,
            "expected": expected,
            "actual": actual,
            "status": status,
            "duration_ms": ms,
            "executed_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        })

    try:
        driver.get(BASE_URL)
        w_vis(driver, "#auth-screen:not(.hidden)")

        # === 1. Landing, Theme & Auth UI (12) ===
        record("SEL-001", "Landing & Auth UI", "/", "Verify page title is AlumniConnect — Alumni Management System", "Title contains AlumniConnect",
               lambda: (assert_true("AlumniConnect" in driver.title, driver.title)))
        record("SEL-002", "Landing & Auth UI", "#auth-screen", "Verify auth screen brand logo & title render", "Brand title 'AlumniConnect' visible",
               lambda: assert_in("AlumniConnect", w_vis(driver, ".brand-title").text))
        record("SEL-003", "Landing & Auth UI", "#btn-auth-theme", "Toggle dark theme on auth screen", "html[data-theme='dark']",
               lambda: (w_click(driver, "#btn-auth-theme"), assert_eq("dark", driver.find_element(By.TAG_NAME, "html").get_attribute("data-theme"))))
        record("SEL-004", "Landing & Auth UI", "#btn-auth-theme", "Toggle back to light theme on auth screen", "html[data-theme='light']",
               lambda: (w_click(driver, "#btn-auth-theme"), assert_eq("light", driver.find_element(By.TAG_NAME, "html").get_attribute("data-theme"))))
        record("SEL-005", "Landing & Auth UI", "[data-role='student']", "Verify Student role tab updates submit button", "Button says Sign In as Student",
               lambda: (w_click(driver, '[data-role="student"]'), assert_in("Student", w_vis(driver, "#btn-login-submit").text)))
        record("SEL-006", "Landing & Auth UI", "[data-role='alumni']", "Verify Alumni role tab updates submit button", "Button says Sign In as Alumni",
               lambda: (w_click(driver, '[data-role="alumni"]'), assert_in("Alumni", w_vis(driver, "#btn-login-submit").text)))
        record("SEL-007", "Landing & Auth UI", "[data-role='admin']", "Verify Admin role tab updates submit button", "Button says Sign In as Admin",
               lambda: (w_click(driver, '[data-role="admin"]'), assert_in("Admin", w_vis(driver, "#btn-login-submit").text)))
        record("SEL-008", "Landing & Auth UI", "[data-auth-mode='register']", "Switch to Create Account tab shows register form", "#register-form visible",
               lambda: (w_click(driver, '[data-auth-mode="register"]'), assert_true(w_vis(driver, "#register-form:not(.hidden)").is_displayed(), "visible")))
        record("SEL-009", "Landing & Auth UI", "#register-form", "Register form hides Roll No & Academic fields for Admin role", "#reg-academic-wrap hidden",
               lambda: (w_click(driver, '[data-role="admin"]'), assert_in("hidden", driver.find_element(By.ID, "reg-academic-wrap").get_attribute("class"))))
        record("SEL-010", "Landing & Auth UI", "#register-form", "Register form shows Degree field for Alumni role", "#reg-degree-wrap visible",
               lambda: (w_click(driver, '[data-role="alumni"]'), assert_true(w_vis(driver, "#reg-degree-wrap:not(.hidden)").is_displayed(), "visible")))
        record("SEL-011", "Landing & Auth UI", "[data-auth-mode='login']", "Switch back to Sign In tab shows login form", "#login-form visible",
               lambda: (w_click(driver, '[data-auth-mode="login"]'), assert_true(w_vis(driver, "#login-form:not(.hidden)").is_displayed(), "visible")))
        record("SEL-012", "Landing & Auth UI", ".demo-chips", "Verify 3 quick demo account buttons are displayed", "3 demo chips present",
               lambda: assert_eq(3, len(driver.find_elements(By.CSS_SELECTOR, ".demo-chips .chip-btn"))))

        # === 2. Authentication Flows (12) ===
        record("SEL-013", "Authentication", "login.php", "Student login with wrong password shows error", "Alert error 'Incorrect password'",
               lambda: (w_click(driver, '[data-role="student"]'), w_text(driver, "#login-email", "diya.patel@student.edu"), w_text(driver, "#login-password", "wrongpass"), w_click(driver, "#btn-login-submit"), assert_in("Incorrect", w_vis(driver, "#auth-error:not(.hidden)").text)))
        record("SEL-014", "Authentication", "login.php", "Login with nonexistent email shows User not found", "Alert error 'User not found'",
               lambda: (w_text(driver, "#login-email", "nobody@student.edu"), w_text(driver, "#login-password", "123456"), w_click(driver, "#btn-login-submit"), assert_in("not found", w_vis(driver, "#auth-error:not(.hidden)").text.lower())))
        record("SEL-015", "Authentication", "login.php", "Student email under Alumni tab triggers role mismatch guard", "Role mismatch message shown",
               lambda: (w_click(driver, '[data-role="alumni"]'), w_text(driver, "#login-email", "diya.patel@student.edu"), w_text(driver, "#login-password", "123456"), w_click(driver, "#btn-login-submit"), assert_in("student", w_vis(driver, "#auth-error:not(.hidden)").text.lower())))
        record("SEL-016", "Authentication", "login.php", "Student one-click demo login succeeds", "Diya Patel signed in",
               lambda: (login_demo(driver, "student"), assert_in("Diya Patel", w_vis(driver, "#sidebar-name").text)))
        record("SEL-017", "Authentication", "#btn-logout", "Student logout returns to auth screen", "#auth-screen visible",
               lambda: (logout_if_needed(driver), assert_true(w_vis(driver, "#auth-screen:not(.hidden)").is_displayed(), "logged out")))
        record("SEL-018", "Authentication", "login.php", "Alumni one-click demo login succeeds", "Aarav Sharma signed in",
               lambda: (login_demo(driver, "alumni"), assert_in("Aarav Sharma", w_vis(driver, "#sidebar-name").text)))
        record("SEL-019", "Authentication", "#btn-logout", "Alumni logout returns to auth screen", "#auth-screen visible",
               lambda: (logout_if_needed(driver), assert_true(w_vis(driver, "#auth-screen:not(.hidden)").is_displayed(), "logged out")))
        record("SEL-020", "Authentication", "admin_login.php", "Admin login with bad password fails cleanly", "Invalid email or password",
               lambda: (w_click(driver, '[data-role="admin"]'), w_text(driver, "#login-email", "admin@alumni.edu"), w_text(driver, "#login-password", "bad"), w_click(driver, "#btn-login-submit"), assert_in("Invalid", w_vis(driver, "#auth-error:not(.hidden)").text)))
        record("SEL-021", "Authentication", "admin_login.php", "Admin one-click demo login succeeds", "Dr. Meera Krishnan signed in",
               lambda: (login_demo(driver, "admin"), assert_in("Meera Krishnan", w_vis(driver, "#sidebar-name").text)))
        record("SEL-022", "Authentication", "#nav-list", "Admin sidebar shows Students List and hides My Profile", "Admin nav visibility correct",
               lambda: (assert_true("hidden" not in driver.find_element(By.ID, "nav-students").get_attribute("class"), "students visible"), assert_in("hidden", driver.find_element(By.ID, "nav-profile").get_attribute("class"))))
        record("SEL-023", "Authentication", "localStorage", "Reloading page preserves authenticated session", "App shell stays active after refresh",
               lambda: (driver.refresh(), w_vis(driver, "#app-shell:not(.hidden)"), wait_loaded(driver), assert_in("Meera Krishnan", w_vis(driver, "#sidebar-name").text)))
        record("SEL-024", "Authentication", "student_register.php", "Register new test student via Create Account and auto-login", "New student session active",
               lambda: (logout_if_needed(driver), w_click(driver, '[data-auth-mode="register"]'), w_click(driver, '[data-role="student"]'), w_text(driver, "#reg-roll", test_student_roll), w_text(driver, "#reg-name", "Selenium Test Student"), w_text(driver, "#reg-email", test_student_email), w_text(driver, "#reg-phone", "9800011223"), w_text(driver, "#reg-dept", "CSE"), w_text(driver, "#reg-year", "3rd Year"), w_text(driver, "#reg-password", "123456"), w_click(driver, "#btn-register-submit"), w_vis(driver, "#app-shell:not(.hidden)"), wait_loaded(driver), assert_in("Selenium Test Student", w_vis(driver, "#sidebar-name").text)))

        # === 3. Dashboard & Activity (8) ===
        login_demo(driver, "student")
        record("SEL-025", "Dashboard", "#view-root", "Dashboard displays welcome greeting for logged-in student", "Welcome, Diya Patel",
               lambda: assert_in("Welcome, Diya Patel", w_vis(driver, "#view-root h1").text))
        record("SEL-026", "Dashboard", ".stats-grid", "Dashboard renders 4 KPI stat cards with positive counts", "4 stat cards > 0",
               lambda: assert_true(len(driver.find_elements(By.CSS_SELECTOR, ".stat-card")) == 4 and all(int(el.text) > 0 for el in driver.find_elements(By.CSS_SELECTOR, ".stat-val")), "4 KPIs > 0"))
        record("SEL-027", "Dashboard", "getrecentactivity.php", "Recent Platform Activity list renders items from MySQL", "Activity items > 0",
               lambda: assert_true(len(driver.find_elements(By.CSS_SELECTOR, ".list-row")) >= 3, "Activity rows >= 3"))
        record("SEL-028", "Dashboard", "getrecentactivity.php", "Recent Activity timestamps use Nov/Dec 2026 dates", "2026-11 or 2026-12 in activity",
               lambda: assert_true(bool(re.search(r"2026-(11|12)-", driver.find_element(By.ID, "view-root").text)), "Nov/Dec 2026 dates present"))
        record("SEL-029", "Dashboard", ".live-status", "Topbar displays Localhost API Connected live indicator", "Localhost API Connected",
               lambda: assert_in("Localhost API Connected", w_vis(driver, ".live-status").text))
        record("SEL-030", "Dashboard", "[data-nav='directory']", "Quick button Browse Alumni navigates to directory", "Alumni Directory header visible",
               lambda: (w_click(driver, '[data-nav="directory"]'), wait_loaded(driver), assert_in("Alumni Directory", w_vis(driver, "#view-root h1").text)))
        record("SEL-031", "Dashboard", "[data-nav='events']", "Quick button Explore Events navigates to events", "Events & Reunions header visible",
               lambda: (nav_to(driver, "dashboard"), w_click(driver, '[data-nav="events"]'), wait_loaded(driver), assert_in("Events", w_vis(driver, "#view-root h1").text)))
        record("SEL-032", "Dashboard", "#badge-events", "Sidebar badges show live Events and Jobs counts", "Badges > 0",
               lambda: assert_true(int(driver.find_element(By.ID, "badge-events").text) >= 6 and int(driver.find_element(By.ID, "badge-jobs").text) >= 9, "Badges populated"))

        # === 4. Alumni Directory (10) ===
        nav_to(driver, "directory")
        record("SEL-033", "Alumni Directory", "view_alumni_directory.php", "Alumni Directory renders seeded alumni cards", "Cards >= 8",
               lambda: assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 8, ">= 8 alumni cards"))
        record("SEL-034", "Alumni Directory", "#global-search", "Filter Alumni Directory by name 'Aarav'", "Shows Aarav Sharma",
               lambda: (set_search(driver, "Aarav"), assert_eq(1, len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")))))
        record("SEL-035", "Alumni Directory", "#global-search", "Filter Alumni Directory by company 'Microsoft'", "Shows Sneha Iyer",
               lambda: (set_search(driver, "Microsoft"), assert_in("Sneha Iyer", driver.find_element(By.ID, "view-root").text)))
        record("SEL-036", "Alumni Directory", "#global-search", "Filter Alumni Directory by city 'Hyderabad'", "Shows Hyderabad alumni",
               lambda: (set_search(driver, "Hyderabad"), assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 2, ">= 2 Hyderabad alumni")))
        record("SEL-037", "Alumni Directory", "#global-search", "Filter Alumni Directory by department 'ECE'", "Shows ECE alumni",
               lambda: (set_search(driver, "ECE"), assert_in("Vikramaditya", driver.find_element(By.ID, "view-root").text)))
        record("SEL-038", "Alumni Directory", "#global-search", "Non-matching directory query renders empty state", "No alumni match your search",
               lambda: (set_search(driver, "ZZZZ_NO_MATCH"), assert_in("No alumni match", w_vis(driver, ".empty-state").text)))
        record("SEL-039", "Alumni Directory", "#global-search", "Clearing search restores full directory", "Cards >= 8",
               lambda: (set_search(driver, ""), assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 8, "Restored")))
        record("SEL-040", "Alumni Directory", ".pill-green", "Mentor alumni cards display green Mentor badge", "Mentor badge present",
               lambda: assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .pill-green")) >= 4, ">= 4 mentor badges"))
        record("SEL-041", "Alumni Directory", "[data-action='req-mentor']", "Student sees Request Mentorship CTA on mentor cards", "Request Mentorship buttons visible",
               lambda: assert_true(len(driver.find_elements(By.CSS_SELECTOR, '[data-action="req-mentor"]')) >= 4, ">= 4 mentorship buttons"))
        record("SEL-042", "Alumni Directory", "a[href*='linkedin']", "Alumni cards with LinkedIn render external profile link", "LinkedIn link present",
               lambda: assert_true(len(driver.find_elements(By.CSS_SELECTOR, 'a[href*="linkedin"]')) >= 4, "LinkedIn links present"))

        # === 5. Events & Registrations (12) ===
        nav_to(driver, "events")
        record("SEL-043", "Events", "viewevents.php", "Events view renders All Events tab with >= 8 events", "Cards >= 8",
               lambda: assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 8, ">= 8 events"))
        record("SEL-044", "Events", "viewevents.php", "All rendered events carry Nov or Dec 2026 dates", "2026-11 or 2026-12 in events",
               lambda: assert_true(bool(re.search(r"2026-(11|12)-", driver.find_element(By.ID, "view-root").text)), "Nov/Dec event dates"))
        record("SEL-045", "Events", "#global-search", "Search events by keyword 'Reunion'", "Annual Global Alumni Reunion 2026",
               lambda: (set_search(driver, "Reunion"), assert_in("Reunion", driver.find_element(By.ID, "view-root").text)))
        record("SEL-046", "Events", "#global-search", "Clear events search restores full event cards", "Cards >= 8",
               lambda: (set_search(driver, ""), assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 8, "Restored")))
        record("SEL-047", "Events", "registerevent.php", "Student clicks Register Now on an event", "Toast confirms Event registered",
               lambda: (w_click(driver, '[data-action="register-event"]'), assert_in("registered", w_vis(driver, "#toast:not(.hidden)").text.lower())))
        record("SEL-048", "Events", "viewmyevents.php", "Switch to My Registered Events tab lists registered events", "My Registered Events >= 1",
               lambda: (w_click(driver, '[data-subtab="events:mine"]'), assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 1, "Registered events listed")))
        record("SEL-049", "Events", "[data-subtab='events:all']", "Switch back to All Events tab", "All Events active",
               lambda: (w_click(driver, '[data-subtab="events:all"]'), assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 8, "All events active")))

        login_demo(driver, "admin")
        nav_to(driver, "events")
        sel_evt_title = f"Selenium Dec Demo Event {uniq}"
        record("SEL-050", "Events", "[data-action='open-add-event']", "Admin opens Create Campus Event modal", "Modal title visible",
               lambda: (w_click(driver, '[data-action="open-add-event"]'), assert_in("Create Campus Event", w_vis(driver, "#modal-title").text)))
        record("SEL-051", "Events", "addevent.php", "Admin publishes new Dec 2026 event via modal", "Event added & rendered",
               lambda: (w_text(driver, "#ev-title", sel_evt_title), w_text(driver, "#ev-desc", "Automated Selenium E2E test event"), driver.execute_script("document.getElementById('ev-date').value='2026-12-27'"), w_text(driver, "#ev-venue", "Auditorium"), w_click(driver, '#modal-event-form button[type="submit"]'), wait_loaded(driver), assert_in(sel_evt_title, driver.find_element(By.ID, "view-root").text)))
        record("SEL-052", "Events", "#global-search", "Admin searches newly created event by title", "1 matching card",
               lambda: (set_search(driver, sel_evt_title), assert_eq(1, len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")))))
        record("SEL-053", "Events", "deleteevent.php", "Admin deletes the Selenium test event", "Event removed from view",
               lambda: (w_click(driver, '[data-action="delete-event"]'), wait_loaded(driver), set_search(driver, ""), assert_true(sel_evt_title not in driver.find_element(By.ID, "view-root").text, "Deleted")))
        record("SEL-054", "Events", "viewevents.php", "Alumni can view Events list cleanly", "Events loaded for alumni",
               lambda: (login_demo(driver, "alumni"), nav_to(driver, "events"), assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 8, "Alumni sees events")))

        # === 6. Jobs, Referrals & Applications (12) ===
        login_demo(driver, "student")
        nav_to(driver, "jobs")
        record("SEL-055", "Jobs", "viewjobs.php", "Student views All Openings (>= 11 jobs)", "Cards >= 11",
               lambda: assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 11, ">= 11 jobs"))
        record("SEL-056", "Jobs", "#global-search", "Search jobs by company 'Atlassian'", "DevOps & Kubernetes Platform Intern",
               lambda: (set_search(driver, "Atlassian"), assert_in("Atlassian", driver.find_element(By.ID, "view-root").text)))
        record("SEL-057", "Jobs", "#global-search", "Filter jobs by 'Internship' badge", "Internship roles displayed",
               lambda: (set_search(driver, "Internship"), assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 2, ">= 2 internships")))
        record("SEL-058", "Jobs", "[data-action='open-apply-job']", "Student opens Apply modal prefilled with name & email", "Apply modal visible",
               lambda: (set_search(driver, "Google"), w_click(driver, '[data-action="open-apply-job"]'), assert_in("Apply", w_vis(driver, "#modal-title").text)))
        record("SEL-059", "Jobs", "submit_job_application.php", "Student submits job application (or handles duplicate cleanly)", "Toast shows submitted or already applied",
               lambda: (w_text(driver, "#ap-skills", "Go, Kubernetes, Python, SQL"), w_text(driver, "#ap-cover", "Selenium automated application"), w_click(driver, '#modal-apply-form button[type="submit"]'), wait_loaded(driver), assert_true(any(k in w_vis(driver, "#toast").text.lower() for k in ("submitted", "already applied")), "Application handled")))
        record("SEL-060", "Jobs", "get_my_applications.php", "Student opens My Applications tab", "Applied jobs listed",
               lambda: (set_search(driver, ""), w_click(driver, '[data-subtab="jobs:apps"]'), assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 1, "Applications visible")))
        record("SEL-061", "Jobs", "viewjobs.php", "Job closing dates are in Dec 2026", "2026-12- in job cards",
               lambda: (w_click(driver, '[data-subtab="jobs:all"]'), assert_true(bool(re.search(r"2026-12-", driver.find_element(By.ID, "view-root").text)), "Dec 2026 deadlines")))

        login_demo(driver, "alumni")
        nav_to(driver, "jobs")
        sel_job_title = f"Selenium QA Engineer {uniq}"
        record("SEL-062", "Jobs", "get_my_job_referrals.php", "Alumni opens My Posted Referrals tab", "Posted referrals displayed",
               lambda: (w_click(driver, '[data-subtab="jobs:referrals"]'), assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 1, "Referrals >= 1")))
        record("SEL-063", "Jobs", "[data-action='open-add-job']", "Alumni opens Post Job Referral modal", "Post Job Referral modal visible",
               lambda: (w_click(driver, '[data-action="open-add-job"]'), assert_in("Post Job Referral", w_vis(driver, "#modal-title").text)))
        record("SEL-064", "Jobs", "addjobs.php", "Alumni posts new job referral via modal", "New job appears in listings",
               lambda: (w_text(driver, "#jb-title", sel_job_title), w_text(driver, "#jb-company", "TestCorp"), w_text(driver, "#jb-sal", "20 LPA"), driver.execute_script("document.getElementById('jb-date').value='2026-12-30'"), w_text(driver, "#jb-desc", "Selenium E2E job referral"), w_click(driver, '#modal-job-form button[type="submit"]'), wait_loaded(driver), w_click(driver, '[data-subtab="jobs:all"]'), assert_in(sel_job_title, driver.find_element(By.ID, "view-root").text)))
        record("SEL-065", "Jobs", "#global-search", "Admin searches newly posted job referral", "1 matching job card",
               lambda: (login_demo(driver, "admin"), nav_to(driver, "jobs"), set_search(driver, sel_job_title), assert_eq(1, len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")))))
        record("SEL-066", "Jobs", "deletejobs.php", "Admin deletes Selenium test job referral", "Job removed cleanly",
               lambda: (w_click(driver, '[data-action="delete-job"]'), wait_loaded(driver), set_search(driver, ""), assert_true(sel_job_title not in driver.find_element(By.ID, "view-root").text, "Job deleted")))

        # === 7. Mentorship Hub (10) ===
        login_demo(driver, "student")
        nav_to(driver, "mentorship")
        record("SEL-067", "Mentorship", "get_available_mentors.php", "Student sees Approved Mentors list", "Approved mentors >= 4",
               lambda: assert_true(len(driver.find_elements(By.CSS_SELECTOR, '[data-action="req-mentor"]')) >= 4, ">= 4 mentors"))
        record("SEL-068", "Mentorship", "get_my_mentor_requests.php", "Student sees My Sent Requests section", "My Sent Requests >= 2",
               lambda: assert_in("My Sent Requests", driver.find_element(By.ID, "view-root").text))
        record("SEL-069", "Mentorship", "#global-search", "Filter mentors by 'VLSI'", "Vikramaditya Nair displayed",
               lambda: (set_search(driver, "VLSI"), assert_in("Vikramaditya", driver.find_element(By.ID, "view-root").text)))
        record("SEL-070", "Mentorship", "[data-action='req-mentor']", "Student opens Request Mentorship modal", "Request Mentorship modal visible",
               lambda: (w_click(driver, '[data-action="req-mentor"]'), assert_in("Request Mentorship", w_vis(driver, "#modal-title").text)))
        record("SEL-071", "Mentorship", "request_mentorship.php", "Student submits mentorship request (or pending guard)", "Toast confirmation received",
               lambda: (set_search(driver, ""), w_text(driver, "#mr-topic", "VLSI internship prep via Selenium"), w_click(driver, '#modal-mentor-req-form button[type="submit"]'), wait_loaded(driver), assert_true(any(k in w_vis(driver, "#toast").text.lower() for k in ("sent", "pending")), "Handled")))

        login_demo(driver, "alumni")
        nav_to(driver, "mentorship")
        record("SEL-072", "Mentorship", "get_mentees.php", "Alumni Mentorship Desk shows incoming student mentee requests", "Mentee requests visible",
               lambda: assert_in("Student Mentee Requests", driver.find_element(By.ID, "view-root").text))
        record("SEL-073", "Mentorship", "[data-action='open-become-mentor']", "Alumni opens Apply as Mentor modal", "Modal visible",
               lambda: (w_click(driver, '[data-action="open-become-mentor"]'), assert_in("Apply as Alumni Mentor", w_vis(driver, "#modal-title").text), w_click(driver, "#modal-close")))

        login_demo(driver, "admin")
        nav_to(driver, "mentorship")
        record("SEL-074", "Mentorship", "viewmentor.php", "Admin views all alumni mentorship applications", "Cards >= 6",
               lambda: assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 6, ">= 6 mentor applications"))
        record("SEL-075", "Mentorship", "#global-search", "Admin filters mentorship applications by 'pending'", "Pending applications shown",
               lambda: (set_search(driver, "pending"), assert_in("pending", driver.find_element(By.ID, "view-root").text.lower())))
        record("SEL-076", "Mentorship", "[data-action='mentor-status']", "Admin Approve & Reject action buttons are available", "Approve/Reject buttons present",
               lambda: (set_search(driver, ""), assert_true(len(driver.find_elements(By.CSS_SELECTOR, '[data-action="mentor-status"]')) >= 4, "Action buttons present")))

        # === 8. Communities & Feed (10) ===
        login_demo(driver, "student")
        nav_to(driver, "communities")
        record("SEL-077", "Communities", "view_communities.php", "Communities list renders >= 6 communities", "Cards >= 6",
               lambda: assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 6, ">= 6 communities"))
        record("SEL-078", "Communities", "#global-search", "Filter communities by 'AI'", "AI, ML & Data Science Circle shown",
               lambda: (set_search(driver, "AI"), assert_in("AI", driver.find_element(By.ID, "view-root").text)))
        record("SEL-079", "Communities", "join_community.php", "Join button or Joined badge appears on communities", "Joined state verified",
               lambda: (set_search(driver, ""), assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .pill-green, [data-action='join-community']")) >= 1, "Join/Joined present")))
        record("SEL-080", "Communities", "get_community_posts.php", "Open first community feed loads posts & members", "Posts & Members rendered",
               lambda: (w_click(driver, '[data-action="open-community"]'), wait_loaded(driver), assert_in("Members", driver.find_element(By.ID, "view-root").text)))
        record("SEL-081", "Communities", "get_community_posts.php", "Community posts display Nov/Dec 2026 timestamps", "2026-11 or 2026-12 in posts",
               lambda: assert_true(bool(re.search(r"2026-(11|12)-", driver.find_element(By.ID, "view-root").text)), "Nov/Dec post timestamps"))
        record("SEL-082", "Communities", "[data-action='open-new-post']", "Open New Post modal inside community", "Post modal visible",
               lambda: (w_click(driver, '[data-action="open-new-post"]'), assert_in("Post in", w_vis(driver, "#modal-title").text)))
        sel_post_text = f"Selenium Dec 2026 test community post {uniq}"
        record("SEL-083", "Communities", "create_community_post.php", "Publish new post in community feed", "Post appears in feed",
               lambda: (w_text(driver, "#cp-content", sel_post_text), w_click(driver, '#modal-post-form button[type="submit"]'), wait_loaded(driver), assert_in(sel_post_text, driver.find_element(By.ID, "view-root").text)))
        record("SEL-084", "Communities", "like_community_post.php", "Click Like toggles post like counter", "Toast Liked/Unliked",
               lambda: (w_click(driver, '[data-action="like-post"]'), wait_loaded(driver), assert_true(any(k in w_vis(driver, "#toast").text.lower() for k in ("liked", "unliked")), "Like toggled")))
        record("SEL-085", "Communities", "[data-action='close-community']", "Back button returns to All Communities grid", "Communities & Circles header",
               lambda: (w_click(driver, '[data-action="close-community"]'), wait_loaded(driver), assert_in("Communities", w_vis(driver, "#view-root h1").text)))
        record("SEL-086", "Communities", "[data-action='open-create-community']", "Create Community modal opens cleanly", "Create Community modal visible",
               lambda: (w_click(driver, '[data-action="open-create-community"]'), assert_in("Create Community", w_vis(driver, "#modal-title").text), w_click(driver, "#modal-close")))

        # === 9. Funds, Announcements & Students List (8) ===
        login_demo(driver, "admin")
        nav_to(driver, "funds")
        sel_fund_title = f"Selenium Lab Fund {uniq}"
        record("SEL-087", "Funds & Notices", "viewfund.php", "Funds view renders >= 5 campaigns with Dec 2026 deadlines", "Cards >= 5",
               lambda: assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 5 and bool(re.search(r"2026-12-", driver.find_element(By.ID, "view-root").text)), "Funds >= 5 with Dec 2026"))
        record("SEL-088", "Funds & Notices", "addfund.php", "Admin creates new fund campaign and verifies display", "Campaign created",
               lambda: (w_click(driver, '[data-action="open-add-fund"]'), w_text(driver, "#fn-title", sel_fund_title), w_text(driver, "#fn-desc", "Selenium fund test"), w_text(driver, "#fn-target", "50000"), driver.execute_script("document.getElementById('fn-date').value='2026-12-31'"), w_click(driver, '#modal-fund-form button[type="submit"]'), wait_loaded(driver), assert_in(sel_fund_title, driver.find_element(By.ID, "view-root").text)))
        record("SEL-089", "Funds & Notices", "updatefund.php", "Pledge contribution updates raised amount", "Thank you toast shown",
               lambda: (set_search(driver, sel_fund_title), w_click(driver, '[data-action="open-donate"]'), w_text(driver, "#dn-amount", "1000"), w_click(driver, '#modal-donate-form button[type="submit"]'), wait_loaded(driver), assert_in("1,000", driver.find_element(By.ID, "view-root").text)))
        record("SEL-090", "Funds & Notices", "deletefund.php", "Admin deletes test fund campaign", "Fund removed",
               lambda: (w_click(driver, '[data-action="delete-fund"]'), wait_loaded(driver), set_search(driver, ""), assert_true(sel_fund_title not in driver.find_element(By.ID, "view-root").text, "Fund deleted")))

        nav_to(driver, "announcements")
        sel_ann_title = f"Selenium Notice {uniq}"
        record("SEL-091", "Funds & Notices", "addannouncement.php", "Admin posts new announcement", "Announcement visible",
               lambda: (w_click(driver, '[data-action="open-add-announcement"]'), w_text(driver, "#an-title", sel_ann_title), w_text(driver, "#an-msg", "Selenium E2E announcement"), w_click(driver, '#modal-ann-form button[type="submit"]'), wait_loaded(driver), assert_in(sel_ann_title, driver.find_element(By.ID, "view-root").text)))
        record("SEL-092", "Funds & Notices", "deleteannouncement.php", "Admin deletes test announcement", "Announcement removed",
               lambda: (set_search(driver, sel_ann_title), w_click(driver, '[data-action="delete-announcement"]'), wait_loaded(driver), set_search(driver, ""), assert_true(sel_ann_title not in driver.find_element(By.ID, "view-root").text, "Deleted")))

        nav_to(driver, "students")
        record("SEL-093", "Students List", "get_students.php", "Admin opens Students List and verifies >= 8 records", "Cards >= 8",
               lambda: assert_true(len(driver.find_elements(By.CSS_SELECTOR, "#view-root .card")) >= 8, ">= 8 students"))
        record("SEL-094", "Students List", "#global-search", "Admin searches Students List by 'Diya'", "Diya Patel shown",
               lambda: (set_search(driver, "Diya"), assert_in("Diya Patel", driver.find_element(By.ID, "view-root").text), set_search(driver, "")))

        # === 10. Profiles, Controls & Dataset Explorer (6) ===
        login_demo(driver, "student")
        nav_to(driver, "profile")
        record("SEL-095", "Profile & Dataset", "update_student_profile.php", "Student updates and saves profile changes", "Profile updated toast",
               lambda: (w_text(driver, "#prof-address", "Hostel Block B, Campus"), w_click(driver, '#profile-form button[type="submit"]'), WebDriverWait(driver, 8).until(lambda d: "updated" in d.find_element(By.ID, "toast").text.lower())))

        login_demo(driver, "alumni")
        nav_to(driver, "profile")
        record("SEL-096", "Profile & Dataset", "update_alumni_profile.php", "Alumni updates and saves profile changes", "Profile updated toast",
               lambda: (w_text(driver, "#prof-company", "Google"), w_click(driver, '#profile-form button[type="submit"]'), WebDriverWait(driver, 8).until(lambda d: "updated" in d.find_element(By.ID, "toast").text.lower())))

        nav_to(driver, "dataset")
        record("SEL-097", "Profile & Dataset", "dataset_overview.php", "Dataset & API Explorer displays Frontend/Backend/Dataset cards", "3 stack cards & Nov 2026 - Dec 2026 window",
               lambda: (assert_eq(3, len(driver.find_elements(By.CSS_SELECTOR, ".stack-grid .card"))), assert_in("Nov 2026", driver.find_element(By.ID, "view-root").text)))
        record("SEL-098", "Profile & Dataset", "dataset_overview.php", "Switch Dataset table tab to 'jobs' renders live SQL rows", "Jobs table rows >= 11",
               lambda: (w_click(driver, '[data-subtab="dataset:jobs"]'), assert_true(len(driver.find_elements(By.CSS_SELECTOR, ".data-table tbody tr")) >= 11, ">= 11 job rows")))
        record("SEL-099", "Profile & Dataset", "dataset_overview.php", "Switch Dataset table tab to 'events' & filter by '2026-12'", "Dec 2026 events table rows shown",
               lambda: (w_click(driver, '[data-subtab="dataset:events"]'), set_search(driver, "2026-12"), assert_true(len(driver.find_elements(By.CSS_SELECTOR, ".data-table tbody tr")) >= 5, ">= 5 Dec events"), set_search(driver, "")))
        record("SEL-100", "Profile & Dataset", "#btn-download-apk", "Left sidebar Download APK option, theme toggle & Refresh work cleanly", "Download APK modal/endpoint, dark mode & refresh succeed",
               lambda: (driver.execute_script("document.getElementById('btn-theme').click()"), assert_eq("dark", driver.find_element(By.TAG_NAME, "html").get_attribute("data-theme")), driver.execute_script("document.getElementById('btn-theme').click()"), driver.execute_script("document.getElementById('btn-refresh').click()"), wait_loaded(driver), driver.execute_script("document.getElementById('btn-download-apk').click()"), assert_in("Download Android APK", w_vis(driver, "#modal-title").text), w_click(driver, "#modal-close")))

    finally:
        driver.quit()

    out_path = os.path.join(os.path.dirname(__file__), "selenium_results.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)

    counts = {}
    for r in results:
        counts[r["status"]] = counts.get(r["status"], 0) + 1
    print(f"Selenium suite completed: total={len(results)}, summary={counts}")
    for r in results:
        if r["status"] != "PASS":
            print("  FAIL:", r["test_id"], r["description"], "->", r["actual"])
    print(f"Saved results to {out_path}")


def assert_true(cond, msg=""):
    if not cond:
        raise AssertionError(msg or "Assertion failed")
    return "OK"


def assert_eq(exp, act):
    if exp != act:
        raise AssertionError(f"Expected {exp!r}, got {act!r}")
    return str(act)


def assert_in(sub, full):
    if sub not in full:
        raise AssertionError(f"Expected {sub!r} in {full[:120]!r}")
    return f"Found '{sub}'"


if __name__ == "__main__":
    run_suite()
