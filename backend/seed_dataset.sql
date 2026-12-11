-- Schema migrations & rich realistic dataset for Alumni Management System
USE alumnidata;
SET NAMES utf8mb4 COLLATE utf8mb4_general_ci;

-- 1. Missing tables & columns required by backend PHP endpoints
CREATE TABLE IF NOT EXISTS `community_posts` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `community_id` int(11) NOT NULL,
    `roll_no` varchar(30) NOT NULL,
    `content` text NOT NULL,
    `likes_count` int(11) DEFAULT 0,
    `comments_count` int(11) DEFAULT 0,
    `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
    PRIMARY KEY (`id`),
    KEY `community_id` (`community_id`),
    KEY `roll_no` (`roll_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `post_likes` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `post_id` int(11) NOT NULL,
    `roll_no` varchar(30) NOT NULL,
    `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
    PRIMARY KEY (`id`),
    UNIQUE KEY `unique_like` (`post_id`, `roll_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Safe column additions (compatible with MySQL 8/9)
SET @col_topic = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='alumnidata' AND TABLE_NAME='mentee_requests' AND COLUMN_NAME='topic');
SET @sql_topic = IF(@col_topic=0, 'ALTER TABLE mentee_requests ADD COLUMN topic TEXT NULL AFTER mentor_roll_no', 'SELECT 1');
PREPARE stmt_topic FROM @sql_topic; EXECUTE stmt_topic; DEALLOCATE PREPARE stmt_topic;

SET @col_year = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='alumnidata' AND TABLE_NAME='users' AND COLUMN_NAME='year');
SET @sql_year = IF(@col_year=0, 'ALTER TABLE users ADD COLUMN year VARCHAR(20) DEFAULT NULL AFTER department', 'SELECT 1');
PREPARE stmt_year FROM @sql_year; EXECUTE stmt_year; DEALLOCATE PREPARE stmt_year;

SET @col_cby = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='alumnidata' AND TABLE_NAME='communities' AND COLUMN_NAME='created_by');
SET @sql_cby = IF(@col_cby=0, 'ALTER TABLE communities ADD COLUMN created_by VARCHAR(30) DEFAULT NULL AFTER description', 'SELECT 1');
PREPARE stmt_cby FROM @sql_cby; EXECUTE stmt_cby; DEALLOCATE PREPARE stmt_cby;

SET @col_mc = (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='alumnidata' AND TABLE_NAME='communities' AND COLUMN_NAME='member_count');
SET @sql_mc = IF(@col_mc=0, 'ALTER TABLE communities ADD COLUMN member_count INT(11) DEFAULT 1 AFTER created_by', 'SELECT 1');
PREPARE stmt_mc FROM @sql_mc; EXECUTE stmt_mc; DEALLOCATE PREPARE stmt_mc;

-- 2. Clean up placeholder test gibberish rows while keeping core test accounts if needed
DELETE FROM events WHERE title IN ('saleee', 'pets');
DELETE FROM funds WHERE fund_title IN ('poster fund');
DELETE FROM alumni_directory WHERE department = 'kojja' OR name = 'nash';

-- 3. Seed Admins
INSERT IGNORE INTO admins (name, email, phone, password, usertype) VALUES
('Dr. Meera Krishnan', 'admin@alumni.edu', '9840123456', 'admin123', 'admin'),
('Prof. Arvind Subramanian', 'dean.alumni@alumni.edu', '9840654321', 'admin123', 'admin');

-- 4. Seed Users (Alumni & Students)
INSERT IGNORE INTO users (roll_no, name, email, phone, password, usertype, address, cgpa, profile_image, interests, department, year, degree, batch_number) VALUES
('19CSE001', 'Aarav Sharma', 'aarav.sharma@alumni.edu', '9845011223', '123456', 'alumni', 'Bengaluru, Karnataka', 9.15, '', 'Distributed Systems, Cloud, Mentoring', 'CSE', NULL, 'B.Tech CSE', '2019'),
('19CSE014', 'Sneha Iyer', 'sneha.iyer@alumni.edu', '9845022334', '123456', 'alumni', 'Chennai, Tamil Nadu', 9.32, '', 'Machine Learning, NLP, Research', 'CSE', NULL, 'B.Tech CSE', '2019'),
('20ECE008', 'Vikramaditya Nair', 'vikram.nair@alumni.edu', '9845033445', '123456', 'alumni', 'Hyderabad, Telangana', 8.85, '', 'VLSI, Embedded Systems, IoT', 'ECE', NULL, 'B.Tech ECE', '2020'),
('20IT021', 'Priya Menon', 'priya.menon@alumni.edu', '9845044556', '123456', 'alumni', 'Bengaluru, Karnataka', 8.95, '', 'Product Management, SaaS, UX', 'IT', NULL, 'B.Tech IT', '2020'),
('21CSE033', 'Rohan Kulkarni', 'rohan.kulkarni@alumni.edu', '9845055667', '123456', 'alumni', 'Pune, Maharashtra', 8.70, '', 'Full Stack, React, Go, DevOps', 'CSE', NULL, 'B.Tech CSE', '2021'),
('21MECH009', 'Ananya Deshmukh', 'ananya.deshmukh@alumni.edu', '9845066778', '123456', 'alumni', 'Chennai, Tamil Nadu', 8.60, '', 'EV Powertrains, CAD, Robotics', 'MECH', NULL, 'B.E. Mechanical', '2021'),
('22AIDS005', 'Siddharth Verma', 'siddharth.verma@alumni.edu', '9845077889', '123456', 'alumni', 'Hyderabad, Telangana', 9.05, '', 'LLMs, Computer Vision, MLOps', 'AI&DS', NULL, 'B.Tech AI&DS', '2022'),
('22CSE042', 'Kavya Reddy', 'kavya.reddy@alumni.edu', '9845088990', '123456', 'alumni', 'Bengaluru, Karnataka', 8.88, '', 'Frontend Architecture, TypeScript, Accessibility', 'CSE', NULL, 'B.Tech CSE', '2022'),
('23CSE104', 'Diya Patel', 'diya.patel@student.edu', '9811223344', '123456', 'student', 'Hostel Block B, Campus', 8.92, '', 'Backend Engineering, DSA, Hackathons', 'CSE', '3rd Year', 'B.Tech CSE', '2027'),
('23ECE208', 'Karthik Raja', 'karthik.raja@student.edu', '9811223355', '123456', 'student', 'Chennai, Tamil Nadu', 8.45, '', 'Embedded Linux, Robotics, Drone Tech', 'ECE', '3rd Year', 'B.Tech ECE', '2027'),
('24CSE019', 'Ishaan Malhotra', 'ishaan.malhotra@student.edu', '9811223366', '123456', 'student', 'Hostel Block A, Campus', 9.10, '', 'Competitive Programming, Cloud Native', 'CSE', '2nd Year', 'B.Tech CSE', '2028'),
('24AIDS011', 'Neha Krishnan', 'neha.krishnan@student.edu', '9811223377', '123456', 'student', 'Coimbatore, Tamil Nadu', 9.25, '', 'Generative AI, Kaggle, Data Engineering', 'AI&DS', '2nd Year', 'B.Tech AI&DS', '2028'),
('22CSE118', 'Kabir Singh', 'kabir.singh@student.edu', '9811223388', '123456', 'student', 'Hostel Block C, Campus', 8.65, '', 'Open Source, Cybersecurity, Rust', 'CSE', '4th Year', 'B.Tech CSE', '2026');

-- Ensure students table has matching entries
INSERT IGNORE INTO students (name, roll_no, email, phone, password, graduation_year, degree, department, year) VALUES
('Diya Patel', '23CSE104', 'diya.patel@student.edu', '9811223344', '123456', '2027', 'B.Tech CSE', 'CSE', '3rd Year'),
('Karthik Raja', '23ECE208', 'karthik.raja@student.edu', '9811223355', '123456', '2027', 'B.Tech ECE', 'ECE', '3rd Year'),
('Ishaan Malhotra', '24CSE019', 'ishaan.malhotra@student.edu', '9811223366', '123456', '2028', 'B.Tech CSE', 'CSE', '2nd Year'),
('Neha Krishnan', '24AIDS011', 'neha.krishnan@student.edu', '9811223377', '123456', '2028', 'B.Tech AI&DS', 'AI&DS', '2nd Year'),
('Kabir Singh', '22CSE118', 'kabir.singh@student.edu', '9811223388', '123456', '2026', 'B.Tech CSE', 'CSE', '4th Year');

-- Ensure alumni table has matching entries
INSERT IGNORE INTO alumni (roll_no, name, graduation_year, degree, department) VALUES
('19CSE001', 'Aarav Sharma', '2019', 'B.Tech CSE', 'CSE'),
('19CSE014', 'Sneha Iyer', '2019', 'B.Tech CSE', 'CSE'),
('20ECE008', 'Vikramaditya Nair', '2020', 'B.Tech ECE', 'ECE'),
('20IT021', 'Priya Menon', '2020', 'B.Tech IT', 'IT'),
('21CSE033', 'Rohan Kulkarni', '2021', 'B.Tech CSE', 'CSE'),
('21MECH009', 'Ananya Deshmukh', '2021', 'B.E. Mechanical', 'MECH'),
('22AIDS005', 'Siddharth Verma', '2022', 'B.Tech AI&DS', 'AI&DS'),
('22CSE042', 'Kavya Reddy', '2022', 'B.Tech CSE', 'CSE');

-- 5. Seed Alumni Directory
INSERT IGNORE INTO alumni_directory (roll_no, name, department, batch_year, degree, cgpa, interests, address, company, location, profile_image, linkedin, mentorship) VALUES
('19CSE001', 'Aarav Sharma', 'CSE', '2019', 'B.Tech CSE', 9.15, 'Distributed Systems, Cloud, Mentoring', 'Indiranagar, Bengaluru', 'Google', 'Bengaluru', '', 'https://linkedin.com/in/aarav-sharma', 'yes'),
('19CSE014', 'Sneha Iyer', 'CSE', '2019', 'B.Tech CSE', 9.32, 'Machine Learning, NLP, Research', 'Adyar, Chennai', 'Microsoft Research', 'Chennai', '', 'https://linkedin.com/in/sneha-iyer', 'yes'),
('20ECE008', 'Vikramaditya Nair', 'ECE', '2020', 'B.Tech ECE', 8.85, 'VLSI, Embedded Systems, IoT', 'Madhapur, Hyderabad', 'Qualcomm', 'Hyderabad', '', 'https://linkedin.com/in/vikram-nair', 'yes'),
('20IT021', 'Priya Menon', 'IT', '2020', 'B.Tech IT', 8.95, 'Product Management, SaaS, UX', 'Koramangala, Bengaluru', 'Swiggy', 'Bengaluru', '', 'https://linkedin.com/in/priya-menon', 'yes'),
('21CSE033', 'Rohan Kulkarni', 'CSE', '2021', 'B.Tech CSE', 8.70, 'Full Stack, React, Go, DevOps', 'Baner, Pune', 'Amazon', 'Pune', '', 'https://linkedin.com/in/rohan-kulkarni', 'yes'),
('21MECH009', 'Ananya Deshmukh', 'MECH', '2021', 'B.E. Mechanical', 8.60, 'EV Powertrains, CAD, Robotics', 'Guindy, Chennai', 'Ather Energy', 'Chennai', '', 'https://linkedin.com/in/ananya-deshmukh', 'no'),
('22AIDS005', 'Siddharth Verma', 'AI&DS', '2022', 'B.Tech AI&DS', 9.05, 'LLMs, Computer Vision, MLOps', 'Gachibowli, Hyderabad', 'NVIDIA', 'Hyderabad', '', 'https://linkedin.com/in/siddharth-verma', 'yes'),
('22CSE042', 'Kavya Reddy', 'CSE', '2022', 'B.Tech CSE', 8.88, 'Frontend Architecture, TypeScript, Accessibility', 'HSR Layout, Bengaluru', 'Freshworks', 'Bengaluru', '', 'https://linkedin.com/in/kavya-reddy', 'no');

-- 6. Seed Events (Upcoming in 2026-2027)
INSERT INTO events (title, description, event_date, event_time, venue, event_banner, target_audience)
SELECT * FROM (
  SELECT 'Annual Global Alumni Reunion 2026' AS title, 'Reconnect with classmates across 15+ batches, keynote by distinguished alumni, campus tour, and gala dinner.' AS description, '2026-12-20' AS event_date, '10:00:00' AS event_time, 'Main Auditorium & Heritage Lawn' AS venue, '' AS event_banner, 'All Users' AS target_audience
  UNION ALL
  SELECT 'System Design & Cloud Architecture Workshop', 'Hands-on session on scaling microservices to millions of users led by Aarav Sharma (Google).', '2026-12-16', '15:00:00', 'CSE Seminar Hall 204', '', 'Students & Alumni'
  UNION ALL
  SELECT 'Mock Interviews & Resume Clinic', '1-on-1 technical and behavioral mock interviews with alumni hiring managers from Amazon, Freshworks & Qualcomm.', '2026-12-22', '09:30:00', 'Placement Cell Block B', '', 'Students'
  UNION ALL
  SELECT 'Founders & Product Leaders Fireside Chat', 'Interactive Q&A on transitioning from campus projects to venture-backed startups and product leadership.', '2027-01-08', '17:00:00', 'Innovation Hub Amphitheatre', '', 'All Users'
  UNION ALL
  SELECT 'AI & Generative Systems Symposium', 'Talks on LLM evaluation, edge inference, and research fellowships with Microsoft Research and NVIDIA alumni.', '2027-01-15', '11:00:00', 'Central Convention Center', '', 'All Users'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM events e WHERE e.title = tmp.title);

-- Event registrations for demo users
INSERT IGNORE INTO event_registrations (event_id, roll_no)
SELECT id, '23CSE104' FROM events WHERE title = 'System Design & Cloud Architecture Workshop' LIMIT 1;
INSERT IGNORE INTO event_registrations (event_id, roll_no)
SELECT id, '23CSE104' FROM events WHERE title = 'Mock Interviews & Resume Clinic' LIMIT 1;
INSERT IGNORE INTO event_registrations (event_id, roll_no)
SELECT id, '19CSE001' FROM events WHERE title = 'Annual Global Alumni Reunion 2026' LIMIT 1;

-- 7. Seed Jobs & Referrals
INSERT INTO jobs (title, company, description, location, job_type, salary, last_date, posted_by)
SELECT * FROM (
  SELECT 'Software Engineer II (Cloud Infrastructure)' AS title, 'Google' AS company, 'Build high-throughput distributed control planes using Go, C++, and Kubernetes. Referral available for strong DSA & systems candidates.' AS description, 'Bengaluru' AS location, 'Full-time' AS job_type, '32–42 LPA' AS salary, '2027-01-31' AS last_date, '19CSE001' AS posted_by
  UNION ALL
  SELECT 'ML Research Intern (Summer 2027)', 'Microsoft Research', 'Work on efficient fine-tuning and multimodal reasoning models alongside senior researchers. Final/pre-final year students eligible.', 'Chennai', 'Internship', '85,000 / month', '2027-01-25', '19CSE014'
  UNION ALL
  SELECT 'SDE-1 (Backend & Payments)', 'Amazon', 'Design resilient microservices handling high-volume checkout flows using Java, AWS DynamoDB, and SQS.', 'Pune / Hyderabad', 'Full-time', '24–28 LPA', '2027-02-15', '21CSE033'
  UNION ALL
  SELECT 'Associate Product Manager', 'Swiggy', 'Own consumer discovery experiments, funnel analytics, and cross-functional launches for quick-commerce.', 'Bengaluru', 'Full-time', '18–22 LPA', '2027-02-10', '20IT021'
  UNION ALL
  SELECT 'VLSI & Embedded Firmware Engineer', 'Qualcomm', 'Low-level C/RTOS driver development and SoC power optimization for next-gen Snapdragon platforms.', 'Hyderabad', 'Full-time', '20–26 LPA', '2027-02-20', '20ECE008'
  UNION ALL
  SELECT 'Frontend Engineer (React & TypeScript)', 'Freshworks', 'Craft accessible, high-performance SaaS workflows and design-system components.', 'Chennai', 'Full-time', '16–20 LPA', '2027-01-28', '22CSE042'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM jobs j WHERE j.title = tmp.title AND j.company = tmp.company);

-- Sample job application for student 23CSE104
INSERT INTO job_applications (roll_no, job_id, full_name, email, phone, skills, experience, current_company, linkedin, cover_letter, expected_salary, status)
SELECT '23CSE104', CAST(j.id AS CHAR), 'Diya Patel', 'diya.patel@student.edu', '9811223344', 'Java, Python, Spring Boot, SQL, Docker', 'Fresher (2 internships)', 'Campus Tech Lab', 'https://linkedin.com/in/diya-patel', 'Excited to apply for the SDE role via alumni referral.', '18 LPA', 'shortlisted'
FROM jobs j WHERE j.company = 'Amazon' AND NOT EXISTS (
  SELECT 1 FROM job_applications ja WHERE ja.roll_no = '23CSE104' AND ja.job_id = CAST(j.id AS CHAR)
) LIMIT 1;

-- 8. Seed Funds & Campaigns
UPDATE funds SET last_date = '2027-03-31', collected_amount = 18500.00 WHERE fund_title = 'Library Funds';
UPDATE funds SET last_date = '2027-02-28', collected_amount = 12000.00 WHERE fund_title = 'Hostel Breakage';

INSERT INTO funds (fund_title, description, target_amount, collected_amount, last_date)
SELECT * FROM (
  SELECT 'Merit-cum-Means Student Scholarship 2027' AS fund_title, 'Full tuition support for 15 undergraduate scholars from underrepresented and low-income backgrounds.' AS description, 500000.00 AS target_amount, 342500.00 AS collected_amount, '2027-03-31' AS last_date
  UNION ALL
  SELECT 'AI & Robotics Innovation Lab Upgrade', 'Sponsor GPU workstations, ROS2 autonomous kits, and student hackathon micro-grants.', 350000.00, 215000.00, '2027-02-28'
  UNION ALL
  SELECT 'Campus Solar & Green Microgrid Fund', 'Transition Academic Block B and Student Center to 100% solar rooftop power.', 250000.00, 140000.00, '2027-04-30'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM funds f WHERE f.fund_title = tmp.fund_title);

-- 9. Seed Announcements
INSERT INTO announcements (title, message, target)
SELECT * FROM (
  SELECT 'Spring 2027 Placement Mentorship Cohort Open' AS title, 'Students in 3rd & 4th year can now apply for 1-on-1 alumni mentorship across Cloud, AI, VLSI, and Product Management.' AS message, 'students' AS target
  UNION ALL
  SELECT 'Call for Alumni Speakers: Tech & Career Week', 'Interested in hosting a 60-minute workshop or mock interview panel? Submit your topic via the Mentorship or Events desk.' , 'alumni'
  UNION ALL
  SELECT 'Alumni Portal 2.0 & Direct Job Referrals Live', 'Verified alumni can now post direct referral openings and track student applicants directly from the Jobs tab.', 'both'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM announcements a WHERE a.title = tmp.title);

-- 10. Seed Communities, Members & Posts
INSERT INTO communities (name, description, created_by, member_count)
SELECT * FROM (
  SELECT 'AI, ML & Data Science Circle' AS name, 'Papers, Kaggle sprints, LLM engineering, and research internship guidance from industry & research alumni.' AS description, '19CSE014' AS created_by, 48 AS member_count
  UNION ALL
  SELECT 'Founders & Product Builders' , 'Startup ideation, PM interview prep, pitch deck reviews, and alumni founder AMAs.', '20IT021', 34
  UNION ALL
  SELECT 'Core Systems, VLSI & Robotics', 'Hardware, firmware, RTOS, and semiconductor career discussions.', '20ECE008', 29
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM communities c WHERE c.name = tmp.name);

UPDATE communities SET member_count = 64, created_by = '19CSE001' WHERE id = 1 AND created_by IS NULL;
UPDATE communities SET member_count = 41, created_by = '21CSE033' WHERE id = 2 AND created_by IS NULL;
UPDATE communities SET member_count = 22, created_by = '22CSE042' WHERE id = 3 AND created_by IS NULL;

INSERT IGNORE INTO community_members (community_id, roll_no) VALUES
(1, '19CSE001'), (1, '19CSE014'), (1, '21CSE033'), (1, '23CSE104'),
(2, '23CSE104'), (2, '24CSE019'), (2, '21CSE033');

INSERT INTO community_posts (community_id, roll_no, content, likes_count, comments_count, created_at)
SELECT * FROM (
  SELECT 1 AS community_id, '19CSE001' AS roll_no, 'We have 4 backend/cloud openings on my team at Google Bengaluru this quarter. Happy to review resumes and refer graduating seniors and 2022-2024 alumni!' AS content, 18 AS likes_count, 6 AS comments_count, DATE_SUB(NOW(), INTERVAL 3 HOUR) AS created_at
  UNION ALL
  SELECT 1, '19CSE014', 'Sharing our curated reading list for LLM evaluation & retrieval-augmented generation. Feel free to drop questions if you are applying for summer research internships.', 24, 9, DATE_SUB(NOW(), INTERVAL 1 DAY)
  UNION ALL
  SELECT 1, '21CSE033', 'Hosting a live System Design teardown of payment idempotency this Saturday at 5 PM. Link posted in the Events section!', 14, 4, DATE_SUB(NOW(), INTERVAL 2 DAY)
  UNION ALL
  SELECT 2, '23CSE104', 'Looking for 2 teammates (frontend + ML) for the upcoming HackCampus sustainability track. DM or reply if interested!', 11, 5, DATE_SUB(NOW(), INTERVAL 5 HOUR)
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM community_posts cp WHERE cp.content = tmp.content);

-- 11. Seed Mentor Requests (Approved Mentors + Pending Requests for Admin review)
INSERT INTO mentor_requests (roll_no, mentorship_field, working_hours, mentorship_style, status)
SELECT * FROM (
  SELECT '19CSE001' AS roll_no, 'System Design & Cloud Backend' AS mentorship_field, '2-3 hours / week' AS working_hours, '1-on-1 Video & Code Review' AS mentorship_style, 'approved' AS status
  UNION ALL
  SELECT '19CSE014', 'Machine Learning & Research Fellowships', '2 hours / week', 'Bi-weekly Paper & Project Review', 'approved'
  UNION ALL
  SELECT '20ECE008', 'VLSI & Embedded Systems Careers', '1-2 hours / week', '1-on-1 Technical Coaching', 'approved'
  UNION ALL
  SELECT '20IT021', 'Product Management & Case Prep', '2 hours / week', 'Mock PM Interviews', 'approved'
  UNION ALL
  SELECT '21CSE033', 'Full-Stack & SDE Placement Prep', '3 hours / week', 'DSA + Resume Clinic', 'pending'
  UNION ALL
  SELECT '22AIDS005', 'LLMs, MLOps & Portfolio Building', '1-2 hours / week', 'Async + Bi-weekly Call', 'pending'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM mentor_requests mr WHERE mr.roll_no = tmp.roll_no AND mr.mentorship_field = tmp.mentorship_field);

-- 12. Seed Mentee Requests (Students requesting Alumni Mentors)
INSERT INTO mentee_requests (roll_no, mentor_roll_no, topic, status)
SELECT * FROM (
  SELECT '23CSE104' AS roll_no, '19CSE001' AS mentor_roll_no, 'Preparing for backend SDE interviews and distributed systems fundamentals' AS topic, 'approved' AS status
  UNION ALL
  SELECT '23CSE104', '20IT021', 'Transitioning from engineering projects to Product Management internships', 'pending'
  UNION ALL
  SELECT '24AIDS011', '19CSE014', 'Guidance on publishing an undergrad NLP paper & Microsoft Research internship', 'pending'
  UNION ALL
  SELECT '23ECE208', '20ECE008', 'RTOS firmware projects and Qualcomm internship prep', 'approved'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM mentee_requests m WHERE m.roll_no = tmp.roll_no AND m.mentor_roll_no = tmp.mentor_roll_no);
