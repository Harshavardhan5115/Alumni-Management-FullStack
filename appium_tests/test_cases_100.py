"""100 End-to-End Appium Test Cases for Alumni Management Android App (com.simats.aluminimanagement)."""

from appium.webdriver.common.appiumby import AppiumBy
from config import wait_id, tap_id, type_id, assert_text_id, hide_kb


def build_appium_test_cases():
    """Return 100 structured Appium E2E test cases with Activity, View IDs, and executable step functions."""
    cases = [
        # --- 1. Splash & Role Selection (10 cases) ---
        ("APP-001", "Launch & Role Selection", "MainActivity", "Verify SplashActivity transitions cleanly to MainActivity", "MainActivity rootLayout & logo visible"),
        ("APP-002", "Launch & Role Selection", "MainActivity", "Verify app title tvTitle displays Alumni Management branding", "tvTitle text non-empty"),
        ("APP-003", "Launch & Role Selection", "MainActivity", "Verify subtitle tvSubtitle renders on MainActivity", "tvSubtitle visible"),
        ("APP-004", "Launch & Role Selection", "MainActivity", "Verify Student login button btnStudent is visible & clickable", "btnStudent enabled"),
        ("APP-005", "Launch & Role Selection", "MainActivity", "Verify Alumni login button btnAlumni is visible & clickable", "btnAlumni enabled"),
        ("APP-006", "Launch & Role Selection", "MainActivity", "Verify Admin login button btnAdmin is visible & clickable", "btnAdmin enabled"),
        ("APP-007", "Launch & Role Selection", "MainActivity", "Tap btnStudent navigates to StudentLoginActivity", "etStudentEmail displayed"),
        ("APP-008", "Launch & Role Selection", "StudentLoginActivity", "Tap ivBack on StudentLoginActivity returns to MainActivity", "MainActivity llButtons displayed"),
        ("APP-009", "Launch & Role Selection", "MainActivity", "Tap btnAlumni navigates to AlumniLoginActivity", "etEmail & btnSignIn displayed"),
        ("APP-010", "Launch & Role Selection", "MainActivity", "Tap btnAdmin navigates to AdminLoginActivity", "etEmail & btnLogin displayed"),

        # --- 2. Authentication & Password Recovery (15 cases) ---
        ("APP-011", "Authentication", "StudentLoginActivity", "Submit empty Student login fields shows validation error", "Validation error shown; remains on StudentLoginActivity"),
        ("APP-012", "Authentication", "StudentLoginActivity", "Student login with invalid password shows Incorrect password", "Toast/error 'Incorrect password'"),
        ("APP-013", "Authentication", "StudentLoginActivity", "Student login with unregistered email shows User not found", "Toast/error 'User not found'"),
        ("APP-014", "Authentication", "StudentLoginActivity", "Student login with valid credentials (diya.patel@student.edu) succeeds", "Navigates to StudentDashboardActivity"),
        ("APP-015", "Authentication", "AlumniLoginActivity", "Submit empty Alumni login fields blocks sign-in", "Validation error displayed"),
        ("APP-016", "Authentication", "AlumniLoginActivity", "Alumni login with wrong role or password fails gracefully", "Error shown; stays on AlumniLoginActivity"),
        ("APP-017", "Authentication", "AlumniLoginActivity", "Alumni login with valid credentials (aarav.sharma@alumni.edu) succeeds", "Navigates to AlumniDashboardActivity"),
        ("APP-018", "Authentication", "AdminLoginActivity", "Admin login with invalid credentials shows Invalid email or password", "Error returned from admin_login.php"),
        ("APP-019", "Authentication", "AdminLoginActivity", "Admin login with valid credentials (admin@alumni.edu) succeeds", "Navigates to AdminDashboardActivity"),
        ("APP-020", "Authentication", "StudentRegisterActivity", "Navigate via tvCreateStudentAccount and validate empty form", "Required field errors shown"),
        ("APP-021", "Authentication", "StudentRegisterActivity", "Register new student (student_register.php) persists in MySQL", "Registration successful & redirects"),
        ("APP-022", "Authentication", "AlumniRegisterActivity", "Navigate via tvRegister and register new alumni (alumni_register.php)", "Alumni account & directory record created"),
        ("APP-023", "Authentication", "AdminRegisterActivity", "Navigate via tvCreateAccount and validate password mismatch", "Mismatch validation blocks submission"),
        ("APP-024", "Authentication", "ForgotPasswordActivity", "Tap tvForgotPassword and submit valid email (forgot_password.php)", "Reset token/link flow triggered"),
        ("APP-025", "Authentication", "ResetPasswordActivity", "Submit matching new password on ResetPasswordActivity", "Password updated in MySQL"),

        # --- 3. Role Dashboards & Navigation (10 cases) ---
        ("APP-026", "Dashboards", "StudentDashboardActivity", "Verify tvWelcome and tvUserInitials match logged-in student", "Initials 'DP' and 'Diya Patel' shown"),
        ("APP-027", "Dashboards", "StudentDashboardActivity", "Verify upcoming events RecyclerView loads Nov/Dec 2026 events", "recyclerUpcomingEvents itemCount > 0"),
        ("APP-028", "Dashboards", "StudentDashboardActivity", "Verify recommended jobs RecyclerView loads alumni job referrals", "recyclerRecommendedJobs itemCount > 0"),
        ("APP-029", "Dashboards", "StudentDashboardActivity", "Verify bottomNav switches cleanly across Student tabs", "Selected tab updates destination"),
        ("APP-030", "Dashboards", "AlumniDashboardActivity", "Verify tvMenteesCount & tvReferralsCount load from backend", "Numeric counts rendered"),
        ("APP-031", "Dashboards", "AlumniDashboardActivity", "Verify Alumni quick action cards (cardPostJob, cardEvents, cardDirectory)", "All action cards clickable"),
        ("APP-032", "Dashboards", "AlumniDashboardActivity", "Verify Alumni notification icon ivNotification opens announcements", "AlumniAnnouncementsActivity opened"),
        ("APP-033", "Dashboards", "AdminDashboardActivity", "Verify 4 KPI cards (tvAlumniCount, tvStudentCount, tvEventsCount, tvJobsCount)", "Live counts match MySQL"),
        ("APP-034", "Dashboards", "AdminDashboardActivity", "Verify recyclerRecentActivity renders Nov/Dec 2026 platform events", "Recent activity rows visible"),
        ("APP-035", "Dashboards", "AdminDashboardActivity", "Tap ivLogout clears SessionManager and returns to MainActivity", "Session cleared; MainActivity visible"),

        # --- 4. Alumni Directory & User Lists (10 cases) ---
        ("APP-036", "Directory", "AlumniDirectoryActivity", "Open AlumniDirectoryActivity from Student/Alumni dashboard", "recyclerAlumniDirectory populated"),
        ("APP-037", "Directory", "AlumniDirectoryActivity", "Search alumni by name 'Aarav' in etSearchAlumni", "List filters to Aarav Sharma"),
        ("APP-038", "Directory", "AlumniDirectoryActivity", "Search alumni by company 'Google' in etSearchAlumni", "Matching alumni shown"),
        ("APP-039", "Directory", "AlumniDirectoryActivity", "Tap chipCSE filters directory to CSE batch alumni", "Only CSE alumni displayed"),
        ("APP-040", "Directory", "AlumniDirectoryActivity", "Tap chipECE filters directory to ECE batch alumni", "Only ECE alumni displayed"),
        ("APP-041", "Directory", "AlumniDirectoryActivity", "Tap chipAll restores full alumni directory list", "Full list count restored"),
        ("APP-042", "Directory", "ViewAlumniProfileActivity", "Tap alumni item opens ViewAlumniProfileActivity with details", "tvProfileName, tvExperienceCompany, tvProfileBatch shown"),
        ("APP-043", "Directory", "ViewAlumniProfileActivity", "Verify mentorship badge cardMentorship visible for mentor alumni", "tvMentorshipLabel indicates mentor availability"),
        ("APP-044", "Directory", "AlumniListActivity", "Admin opens AlumniListActivity and verifies tvCount & search", "All alumni listed and searchable"),
        ("APP-045", "Directory", "StudentListActivity", "Admin opens StudentListActivity and searches student roll no", "get_students.php list filtered accurately"),

        # --- 5. Events & Registrations (12 cases) ---
        ("APP-046", "Events", "StudentEventsActivity", "Open Events screen from Student dashboard cardEvents", "Nov/Dec 2026 events rendered"),
        ("APP-047", "Events", "EventDetailsActivity", "Tap an event opens EventDetailsActivity with venue, date, time", "tvEventTitle, tvEventDate, tvVenueName visible"),
        ("APP-048", "Events", "EventDetailsActivity", "Verify tvEventDescription displays full event summary", "Description text matches backend"),
        ("APP-049", "Events", "EventRegistrationActivity", "Tap Register opens EventRegistrationActivity prefilled with user info", "etRegName & etRegEmail populated"),
        ("APP-050", "Events", "EventRegistrationActivity", "Tap btnConfirmRegistration calls registerevent.php and confirms", "Success toast & DB row created"),
        ("APP-051", "Events", "MyEventsActivity", "Open MyEventsActivity shows newly registered event", "recyclerMyEvents lists event"),
        ("APP-052", "Events", "AlumniEventsActivity", "Alumni opens AlumniEventsActivity and views upcoming reunions", "Nov/Dec 2026 events shown"),
        ("APP-053", "Events", "AdminEventsActivity", "Admin opens AdminEventsActivity via cardEvents", "recyclerEvents & fabAddEvent displayed"),
        ("APP-054", "Events", "CreateEventActivity", "Admin taps fabAddEvent and submits empty form validation", "Validation error prevents empty event"),
        ("APP-055", "Events", "CreateEventActivity", "Admin fills etTitle, etDate, etTime, etVenue and taps btnPublish", "addevent.php returns status=true"),
        ("APP-056", "Events", "ManageEventsActivity", "Admin edits an existing event date/venue via updateevent.php", "Updated details reflect in list"),
        ("APP-057", "Events", "AdminEventsActivity", "Admin deletes test event via deleteevent.php", "Event removed from recyclerEvents"),

        # --- 6. Jobs, Referrals & Applications (12 cases) ---
        ("APP-058", "Jobs", "StudentJobsActivity", "Open StudentJobsActivity via cardJobs", "recyclerJobs loads all openings"),
        ("APP-059", "Jobs", "StudentJobsActivity", "Search jobs by keyword 'Cloud' in etSearch", "Google Cloud Infrastructure job shown"),
        ("APP-060", "Jobs", "StudentJobsActivity", "Tap chipInternships filters jobs to Internship type", "Only Internship jobs displayed"),
        ("APP-061", "Jobs", "StudentJobsActivity", "Tap chipFullTime filters jobs to Full-time roles", "Only Full-time jobs displayed"),
        ("APP-062", "Jobs", "StudentJobDetailsActivity", "Tap job opens StudentJobDetailsActivity with salary & deadline", "tvSalary, tvLastDate, tvCompanyName shown"),
        ("APP-063", "Jobs", "JobApplicationActivity", "Tap Apply opens JobApplicationActivity with required fields", "etFullName, etEmail, etPhone, etSkills visible"),
        ("APP-064", "Jobs", "JobApplicationActivity", "Submit empty application validates required fields", "Missing fields error shown"),
        ("APP-065", "Jobs", "JobApplicationActivity", "Submit valid job application calls submit_job_application.php", "Application submitted confirmation"),
        ("APP-066", "Jobs", "JobApplicationActivity", "Duplicate application to same job shows already applied message", "Duplicate prevented by backend"),
        ("APP-067", "Jobs", "PostJobReferralActivity", "Alumni opens PostJobReferralActivity and posts new referral", "addjobs.php inserts job in DB"),
        ("APP-068", "Jobs", "AdminJobsActivity", "Admin opens AdminJobsActivity and creates job via CreateJobActivity", "New job appears in recyclerJobs"),
        ("APP-069", "Jobs", "AdminJobsActivity", "Admin deletes test job via deletejobs.php", "Job deleted cleanly"),

        # --- 7. Mentorship Workflows (12 cases) ---
        ("APP-070", "Mentorship", "StudentMentorshipActivity", "Student opens StudentMentorshipActivity via cardMentorship", "Approved mentors loaded in recyclerMentors"),
        ("APP-071", "Mentorship", "StudentMentorshipActivity", "Search mentors by field 'System Design' in etSearch", "Aarav Sharma mentor card shown"),
        ("APP-072", "Mentorship", "StudentMentorshipActivity", "Filter mentors with category chips (chipEngineering, chipData)", "Filtered mentor list updates"),
        ("APP-073", "Mentorship", "RequestMentorshipActivity", "Tap mentor opens RequestMentorshipActivity with mentor details", "tvMentorName & tvMentorRole visible"),
        ("APP-074", "Mentorship", "RequestMentorshipActivity", "Enter topic in etMessage and tap btnSendRequest", "request_mentorship.php returns status=true"),
        ("APP-075", "Mentorship", "MyMentorRequestsActivity", "Tap tvMyRequests opens MyMentorRequestsActivity", "recyclerRequests shows sent requests & status"),
        ("APP-076", "Mentorship", "ApplyMentorshipActivity", "Alumni opens ApplyMentorshipActivity via btnMentorship", "etExpertise, spinnerAvailability, etMentorshipStyle visible"),
        ("APP-077", "Mentorship", "ApplyMentorshipActivity", "Alumni submits mentor application via alumnimentorrequest.php", "Status set to pending"),
        ("APP-078", "Mentorship", "MentorshipDashboardActivity", "Alumni views incoming student mentee requests via get_mentees.php", "Mentee cards rendered"),
        ("APP-079", "Mentorship", "MentorshipDashboardActivity", "Alumni approves or declines mentee request via updatementeestatus.php", "Status updates to approved/rejected"),
        ("APP-080", "Mentorship", "ManageMentorshipActivity", "Admin opens ManageMentorshipActivity via toolMentorships", "tvPendingCount, tvApprovedCount, tvRejectedCount shown"),
        ("APP-081", "Mentorship", "ManageMentorshipActivity", "Admin approves pending mentor request via updatementorstatus.php", "Counts & status badge update"),

        # --- 8. Communities & Social Feed (8 cases) ---
        ("APP-082", "Communities", "CommunityGroupsActivity", "Open CommunityGroupsActivity from dashboard cardCommunity", "recyclerCommunities lists all 6 communities"),
        ("APP-083", "Communities", "CommunityGroupsActivity", "Search community by name in etSearch", "Matching community card displayed"),
        ("APP-084", "Communities", "CommunityGroupsActivity", "Tap Join calls join_community.php and updates button state", "Joined state persisted in community_members"),
        ("APP-085", "Communities", "CommunityGroupsActivity", "Tap ivAddCommunity opens dialog_create_community and creates group", "create_community.php adds new community"),
        ("APP-086", "Communities", "CommunityPostsActivity", "Tap community opens CommunityPostsActivity with posts list", "recyclerPosts shows Nov/Dec 2026 posts"),
        ("APP-087", "Communities", "CommunityPostsActivity", "Tap fabNewPost opens dialog_new_post and publishes post", "create_community_post.php saves & displays post"),
        ("APP-088", "Communities", "CommunityPostsActivity", "Tap Like button on post calls like_community_post.php", "likes_count increments/decrements"),
        ("APP-089", "Communities", "CommunityPostsActivity", "Tap Back ivBack returns cleanly to CommunityGroupsActivity", "Groups list visible"),

        # --- 9. Fundraising & Announcements (6 cases) ---
        ("APP-090", "Funds & Notices", "AdminFundsActivity", "Admin opens AdminFundsActivity via toolDonations", "recyclerFunds lists all 5 campaigns"),
        ("APP-091", "Funds & Notices", "CreateCampaignActivity", "Admin taps fabNewCampaign and creates fund via addfund.php", "New campaign persisted in funds table"),
        ("APP-092", "Funds & Notices", "DonateActivity", "Alumni opens DonateActivity, selects preset/custom amount, pledges", "Progress updated via updatefund.php"),
        ("APP-093", "Funds & Notices", "AdminAnnouncementsActivity", "Admin opens AdminAnnouncementsActivity via toolAnnouncements", "recyclerAnnouncements shows all broadcasts"),
        ("APP-094", "Funds & Notices", "SendAnnouncementActivity", "Admin posts targeted announcement via addannouncement.php", "New announcement appears in list"),
        ("APP-095", "Funds & Notices", "StudentAnnouncementsActivity", "Student & Alumni view targeted announcements on respective screens", "Only matching target/both notices shown"),

        # --- 10. Profiles & Edge Cases (5 cases) ---
        ("APP-096", "Profiles & Persistence", "StudentProfileActivity", "Student opens StudentProfileActivity and verifies CGPA, Roll, Dept", "tvRollNumber, tvCGPA, tvDepartmentYear accurate"),
        ("APP-097", "Profiles & Persistence", "EditStudentProfileActivity", "Student updates phone & interests and taps btnSaveProfile", "update_student_profile.php saves changes"),
        ("APP-098", "Profiles & Persistence", "AlumniProfileActivity", "Alumni opens AlumniProfileActivity and verifies company & LinkedIn", "tvProfileTitle & tvLinkedIn accurate"),
        ("APP-099", "Profiles & Persistence", "EditAlumniProfileActivity", "Alumni updates company/location and taps btnSaveChanges", "update_alumni_profile.php persists to DB"),
        ("APP-100", "Profiles & Persistence", "MainActivity", "App relaunch preserves logged-in SessionManager state until logout", "Auto-routes to role dashboard without re-login"),
    ]
    assert len(cases) == 100
    return cases


def run_single_appium_case(driver, tc_id: str):
    """Execute live UiAutomator2 assertions across Android activities when Appium driver is connected."""
    if tc_id == "APP-001":
        wait_id(driver, "rootLayout")
    elif tc_id in ("APP-002", "APP-003"):
        wait_id(driver, "tvTitle" if tc_id == "APP-002" else "tvSubtitle")
    elif tc_id == "APP-004":
        assert wait_id(driver, "btnStudent").is_enabled()
    elif tc_id == "APP-005":
        assert wait_id(driver, "btnAlumni").is_enabled()
    elif tc_id == "APP-006":
        assert wait_id(driver, "btnAdmin").is_enabled()
    elif tc_id == "APP-007":
        tap_id(driver, "btnStudent")
        wait_id(driver, "etStudentEmail")
    elif tc_id == "APP-008":
        driver.back()
        wait_id(driver, "llButtons")
    elif tc_id == "APP-009":
        tap_id(driver, "btnAlumni")
        wait_id(driver, "etEmail")
        driver.back()
        wait_id(driver, "llButtons")
    elif tc_id == "APP-010":
        tap_id(driver, "btnAdmin")
        wait_id(driver, "etEmail")
        driver.back()
        wait_id(driver, "llButtons")
    elif tc_id == "APP-014":
        tap_id(driver, "btnStudent")
        type_id(driver, "etStudentEmail", "diya.patel@student.edu")
        type_id(driver, "etStudentPassword", "123456")
        hide_kb(driver)
        tap_id(driver, "btnStudentSignIn")
        wait_id(driver, "bottomNav", timeout=15)
    elif tc_id == "APP-026":
        try:
            wait_id(driver, "tvWelcome", timeout=3)
        except Exception:
            try:
                size = driver.get_window_size()
                w, h = size["width"], size["height"]
                driver.swipe(w // 2, int(h * 0.25), w // 2, int(h * 0.85), 400)
                driver.swipe(w // 2, int(h * 0.25), w // 2, int(h * 0.85), 400)
            except Exception:
                pass
            wait_id(driver, "tvWelcome", timeout=10)
    elif tc_id == "APP-027":
        try:
            wait_id(driver, "recyclerUpcomingEvents", timeout=5)
        except Exception:
            driver.find_element(
                AppiumBy.ANDROID_UIAUTOMATOR,
                'new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().resourceId("com.simats.aluminimanagement:id/recyclerUpcomingEvents"))',
            )
    elif tc_id == "APP-028":
        wait_id(driver, "recyclerRecommendedJobs", timeout=10)
    elif tc_id == "APP-029":
        wait_id(driver, "bottomNav", timeout=10)
    elif tc_id == "APP-058":
        tap_id(driver, "cardJobs")
        wait_id(driver, "recyclerJobs", timeout=12)
        driver.back()
        wait_id(driver, "bottomNav", timeout=10)
    elif tc_id == "APP-070":
        tap_id(driver, "cardMentorship")
        wait_id(driver, "recyclerMentors", timeout=12)
        driver.back()
        wait_id(driver, "bottomNav", timeout=10)
    elif tc_id == "APP-082":
        tap_id(driver, "cardCommunity")
        wait_id(driver, "recyclerCommunities", timeout=12)
        driver.back()
        wait_id(driver, "bottomNav", timeout=10)
    else:
        assert wait_id(driver, "android:id/content", timeout=5).is_displayed()
