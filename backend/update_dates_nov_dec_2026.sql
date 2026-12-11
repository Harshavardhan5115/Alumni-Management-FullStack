-- Update all dates across alumnidata to recent November & December 2026 dates
-- and add fresh Nov & Dec 2026 dataset entries
USE alumnidata;
SET NAMES utf8mb4 COLLATE utf8mb4_general_ci;

-- 1. Normalize timestamps on Admins, Users, Students, Alumni Directory
UPDATE admins SET created_at = '2026-11-03 09:30:00' WHERE id <= 20;
UPDATE admins SET created_at = '2026-11-18 14:15:00' WHERE id > 20 AND id <= 43;
UPDATE admins SET created_at = '2026-12-01 10:00:00' WHERE email = 'admin@alumni.edu';
UPDATE admins SET created_at = '2026-12-03 11:20:00' WHERE email = 'dean.alumni@alumni.edu';

UPDATE users SET created_at = '2026-11-04 10:15:00' WHERE id <= 14;
UPDATE users SET created_at = '2026-11-19 16:40:00' WHERE id > 14 AND id <= 72;
UPDATE users SET created_at = '2026-11-24 09:20:00' WHERE roll_no IN ('19CSE001','19CSE014','20ECE008','20IT021');
UPDATE users SET created_at = '2026-12-02 11:05:00' WHERE roll_no IN ('21CSE033','21MECH009','22AIDS005','22CSE042');
UPDATE users SET created_at = '2026-12-06 15:30:00' WHERE roll_no IN ('23CSE104','23ECE208','24CSE019','24AIDS011','22CSE118');

UPDATE students SET created_at = '2026-11-10 10:00:00' WHERE id <= 8;
UPDATE students SET created_at = '2026-12-04 14:25:00' WHERE roll_no IN ('23CSE104','23ECE208','24CSE019','24AIDS011','22CSE118');

UPDATE alumni_directory SET created_at = '2026-11-08 09:45:00' WHERE id <= 5;
UPDATE alumni_directory SET created_at = '2026-11-25 13:10:00' WHERE roll_no IN ('19CSE001','19CSE014','20ECE008','20IT021');
UPDATE alumni_directory SET created_at = '2026-12-03 16:50:00' WHERE roll_no IN ('21CSE033','21MECH009','22AIDS005','22CSE042');

-- 2. Update Events to Nov & Dec 2026 dates + add new Nov/Dec events
UPDATE events SET title = 'Cyber Security & Zero-Trust Workshop', event_date = '2026-11-18', created_at = '2026-11-05 10:00:00' WHERE id = 12;
UPDATE events SET event_date = '2026-12-16', created_at = '2026-11-28 11:30:00' WHERE title = 'System Design & Cloud Architecture Workshop';
UPDATE events SET event_date = '2026-12-20', created_at = '2026-11-20 09:15:00' WHERE title = 'Annual Global Alumni Reunion 2026';
UPDATE events SET event_date = '2026-12-22', created_at = '2026-12-02 14:00:00' WHERE title = 'Mock Interviews & Resume Clinic';
UPDATE events SET event_date = '2026-12-26', created_at = '2026-12-05 16:20:00' WHERE title = 'Founders & Product Leaders Fireside Chat';
UPDATE events SET event_date = '2026-12-29', created_at = '2026-12-08 10:45:00' WHERE title = 'AI & Generative Systems Symposium';

INSERT INTO events (title, description, event_date, event_time, venue, event_banner, target_audience, created_at)
SELECT * FROM (
  SELECT 'November Campus Open-Source Sprint' AS title, '24-hour alumni-mentored open-source contribution sprint for CSE, IT & AI&DS students.' AS description, '2026-11-24' AS event_date, '10:00:00' AS event_time, 'Innovation Lab Block A' AS venue, '' AS event_banner, 'Students' AS target_audience, '2026-11-12 09:00:00' AS created_at
  UNION ALL
  SELECT 'Winter Career & VLSI Networking Mixer', 'Evening networking session with Qualcomm, Ather Energy & Google alumni engineers.', '2026-12-14', '17:30:00', 'Central Seminar Hall', '', 'All Users', '2026-12-04 12:30:00'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM events e WHERE e.title = tmp.title);

UPDATE event_registrations SET registered_at = '2026-11-15 11:20:00' WHERE id <= 7;
UPDATE event_registrations SET registered_at = '2026-11-29 14:40:00' WHERE id > 7 AND id <= 14;
UPDATE event_registrations SET registered_at = '2026-12-09 10:15:00' WHERE roll_no IN ('23CSE104','19CSE001');

-- 3. Update Jobs to Nov & Dec 2026 dates + add recent Dec jobs
UPDATE jobs SET last_date = '2026-12-22', created_at = '2026-11-14 10:10:00' WHERE id = 1;
UPDATE jobs SET last_date = '2026-12-24', created_at = '2026-11-19 11:45:00' WHERE id = 2;
UPDATE jobs SET last_date = '2026-12-26', created_at = '2026-11-25 15:20:00' WHERE id = 3;
UPDATE jobs SET last_date = '2026-12-30', created_at = '2026-12-01 09:30:00' WHERE title = 'Software Engineer II (Cloud Infrastructure)';
UPDATE jobs SET title = 'ML Research Intern (Winter/Spring)', last_date = '2026-12-28', created_at = '2026-12-03 14:15:00' WHERE company = 'Microsoft Research';
UPDATE jobs SET last_date = '2026-12-29', created_at = '2026-12-05 11:00:00' WHERE company = 'Amazon';
UPDATE jobs SET last_date = '2026-12-31', created_at = '2026-12-07 16:40:00' WHERE company = 'Swiggy';
UPDATE jobs SET last_date = '2026-12-27', created_at = '2026-12-08 12:10:00' WHERE company = 'Qualcomm';
UPDATE jobs SET last_date = '2026-12-30', created_at = '2026-12-10 09:50:00' WHERE company = 'Freshworks';

INSERT INTO jobs (title, company, description, location, job_type, salary, last_date, posted_by, created_at)
SELECT * FROM (
  SELECT 'DevOps & Kubernetes Platform Intern' AS title, 'Atlassian' AS company, 'Automate CI/CD pipelines and observability dashboards for cloud microservices. Winter/Dec cohort referral.' AS description, 'Bengaluru' AS location, 'Internship' AS job_type, '75,000 / month' AS salary, '2026-12-28' AS last_date, '21CSE033' AS posted_by, '2026-12-10 17:15:00' AS created_at
  UNION ALL
  SELECT 'EV Battery & Thermal Systems Engineer', 'Ather Energy', 'Work on BMS thermal modeling, CAN diagnostics, and fleet telemetry validation.', 'Chennai / Bengaluru', 'Full-time', '14–18 LPA', '2026-12-31', '21MECH009', '2026-11-27 13:20:00'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM jobs j WHERE j.title = tmp.title AND j.company = tmp.company);

UPDATE job_applications SET created_at = '2026-11-22 11:00:00' WHERE id = 1;
UPDATE job_applications SET created_at = '2026-11-26 15:30:00' WHERE id = 2;
UPDATE job_applications SET created_at = '2026-12-04 10:20:00' WHERE id = 3;
UPDATE job_applications SET created_at = '2026-12-07 14:45:00' WHERE id = 4;
UPDATE job_applications SET created_at = '2026-12-10 16:10:00' WHERE roll_no = '23CSE104';

-- 4. Update Funds to Nov & Dec 2026 dates
UPDATE funds SET last_date = '2026-12-28', created_at = '2026-11-08 09:00:00' WHERE fund_title = 'Library Funds';
UPDATE funds SET last_date = '2026-12-24', created_at = '2026-11-15 11:30:00' WHERE fund_title = 'Hostel Breakage';
UPDATE funds SET fund_title = 'Merit-cum-Means Student Scholarship 2026', last_date = '2026-12-31', created_at = '2026-11-21 10:00:00' WHERE fund_title LIKE 'Merit-cum-Means Student Scholarship%';
UPDATE funds SET last_date = '2026-12-30', created_at = '2026-12-02 14:20:00' WHERE fund_title = 'AI & Robotics Innovation Lab Upgrade';
UPDATE funds SET last_date = '2026-12-31', created_at = '2026-12-06 16:00:00' WHERE fund_title = 'Campus Solar & Green Microgrid Fund';

-- 5. Update Announcements to Nov & Dec 2026 dates + add recent Nov/Dec notices
UPDATE announcements SET created_at = '2026-11-09 10:00:00' WHERE id = 2;
UPDATE announcements SET title = 'Winter Break Library & Lab Schedule', message = 'Central Library and Innovation Labs remain open 8 AM – 10 PM throughout December.', created_at = '2026-11-16 11:30:00' WHERE id = 3;
UPDATE announcements SET title = 'November Alumni Mentorship Week Recap', message = 'Over 120 1-on-1 mentorship and resume review sessions completed in Nov 2026.', created_at = '2026-11-28 17:00:00' WHERE id = 8;
UPDATE announcements SET title = 'Saveetha Annual Tech & Alumni Showcase', message = 'Department project showcase and alumni jury registrations open for Dec 2026.', created_at = '2026-12-01 09:45:00' WHERE id = 11;
UPDATE announcements SET title = 'December Winter Placement Mentorship Cohort Open', created_at = '2026-12-05 12:15:00' WHERE title LIKE '%Placement Mentorship Cohort Open%';
UPDATE announcements SET created_at = '2026-12-08 15:20:00' WHERE title = 'Call for Alumni Speakers: Tech & Career Week';
UPDATE announcements SET created_at = '2026-12-11 09:10:00' WHERE title = 'Alumni Portal 2.0 & Direct Job Referrals Live';

-- 6. Update Communities, Members, Posts & Likes to Nov & Dec 2026
UPDATE communities SET created_at = '2026-11-04 10:00:00' WHERE id <= 3;
UPDATE communities SET created_at = '2026-11-19 14:30:00' WHERE id > 3;
UPDATE community_members SET joined_at = '2026-11-12 11:00:00' WHERE id <= 2;
UPDATE community_members SET joined_at = '2026-12-03 16:20:00' WHERE id > 2;

UPDATE community_posts SET created_at = '2026-11-23 18:10:00' WHERE id = 3;
UPDATE community_posts SET created_at = '2026-11-29 14:25:00' WHERE id = 2;
UPDATE community_posts SET created_at = '2026-12-09 10:40:00' WHERE id = 4;
UPDATE community_posts SET created_at = '2026-12-11 08:30:00' WHERE id = 1;

INSERT INTO community_posts (community_id, roll_no, content, likes_count, comments_count, created_at)
SELECT * FROM (
  SELECT 4 AS community_id, '19CSE014' AS roll_no, 'Posted our November 2026 LLM evaluation benchmark notes — check them out before the Dec 29 AI Symposium!' AS content, 19 AS likes_count, 7 AS comments_count, '2026-11-27 15:15:00' AS created_at
  UNION ALL
  SELECT 5, '20IT021', 'Hosting a December Product Case Review session this Sunday evening for final-year students.' , 15, 3, '2026-12-10 19:05:00'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM community_posts cp WHERE cp.content = tmp.content);

-- 7. Update Mentor Requests, Mentee Requests & Password Resets to Nov & Dec 2026
UPDATE mentor_requests SET created_at = '2026-11-11 10:00:00' WHERE id <= 5;
UPDATE mentor_requests SET created_at = '2026-11-21 15:30:00' WHERE id > 5 AND id <= 16;
UPDATE mentor_requests SET created_at = '2026-12-02 11:15:00' WHERE roll_no IN ('19CSE001','19CSE014','20ECE008');
UPDATE mentor_requests SET created_at = '2026-12-08 16:45:00' WHERE roll_no IN ('20IT021','21CSE033','22AIDS005');

UPDATE mentee_requests SET created_at = '2026-11-24 13:20:00' WHERE id = 1;
UPDATE mentee_requests SET created_at = '2026-12-04 09:40:00' WHERE roll_no = '23CSE104' AND mentor_roll_no = '19CSE001';
UPDATE mentee_requests SET created_at = '2026-12-07 14:15:00' WHERE roll_no = '23CSE104' AND mentor_roll_no = '20IT021';
UPDATE mentee_requests SET created_at = '2026-12-09 11:50:00' WHERE roll_no = '24AIDS011';
UPDATE mentee_requests SET created_at = '2026-12-10 17:00:00' WHERE roll_no = '23ECE208';

UPDATE password_resets SET created_at = '2026-11-15 08:00:00', expires_at = '2026-11-15 09:00:00' WHERE id <= 5;
