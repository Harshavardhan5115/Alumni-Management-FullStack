export const INITIAL_STATE = {
  theme: 'light',
  activeView: 'today',
  selectedDay: 'Fri',
  currentSession: null,
  students: {
    '23CSE104': {
      regNo: '23CSE104',
      name: 'Aarav Rao',
      avatar: 'AR',
      program: 'B.Tech Computer Science · Sem 6',
      department: 'CSE',
      scholarship: 'Merit Scholarship (15% Applied)',
      accountStatus: 'Active · Good Standing'
    },
    '23ECE208': {
      regNo: '23ECE208',
      name: 'Diya Patel',
      avatar: 'DP',
      program: 'B.Tech Electronics & Comm. · Sem 4',
      department: 'ECE',
      scholarship: 'Dean Honors Grant',
      accountStatus: 'Active · Good Standing'
    },
    '23CSE118': {
      regNo: '23CSE118',
      name: 'Kabir Singh',
      avatar: 'KS',
      program: 'B.Tech Computer Science · Sem 6',
      department: 'CSE',
      scholarship: 'Standard Enrollment',
      accountStatus: 'Active · Good Standing'
    }
  },
  faculty: {
    'FAC-CS-012': {
      regNo: 'FAC-CS-012',
      name: 'Dr. S. Nair',
      avatar: 'SN',
      designation: 'Associate Professor · CSE',
      department: 'CSE',
      office: 'Academic Block B · Room 308',
      officeHours: 'Mon & Wed · 3:00 PM – 5:00 PM'
    },
    'FAC-EC-007': {
      regNo: 'FAC-EC-007',
      name: 'Prof. R. Menon',
      avatar: 'RM',
      designation: 'Assistant Professor · ECE',
      department: 'ECE',
      office: 'EC Block · Room 204',
      officeHours: 'Tue & Thu · 2:00 PM – 4:00 PM'
    }
  },
  votedPollOption: null,
  rsvpedEvents: ['evt-1'],
  bookmarkedNotices: ['not-1'],
  joinedClubs: ['club-1', 'club-4'],
  upvotedBuzz: ['buzz-1'],
  poll: {
    id: 'poll-fest-theme',
    question: 'Which headline vibe should we pick for Spring Fest Night?',
    closes: 'Closes tonight at 9:00 PM',
    options: [
      { id: 'opt-1', label: 'Indie & Synthwave Live Band', votes: 142 },
      { id: 'opt-2', label: 'EDM + Laser DJ Arena', votes: 186 },
      { id: 'opt-3', label: 'Acoustic Unplugged + Stand-up', votes: 94 }
    ]
  },
  notices: [
    {
      id: 'not-1',
      title: 'HackCampus 24h Registration Extended Until Sunday',
      category: 'Events',
      urgent: false,
      author: 'Tech Council',
      time: '25 mins ago',
      location: 'Innovation Hub · Block B',
      body: 'Due to high demand from first- and second-year teams, team registration (2–4 members) is open until Sunday 11:59 PM. Free midnight snacks & mentorship included.'
    },
    {
      id: 'not-2',
      title: 'Mid-Sem Practical Seating Plan Published (CS & ECE)',
      category: 'Academic',
      urgent: true,
      author: 'Exam Cell',
      time: '1 hr ago',
      location: 'Labs 201–208 · Academic Block',
      body: 'Students must carry their physical ID card and arrive 15 minutes early. Lab batch allocations are pinned on the CS department noticeboard.'
    },
    {
      id: 'not-3',
      title: 'Central Library Extending Hours to 2:00 AM This Month',
      category: 'Campus',
      urgent: false,
      author: 'Dean of Student Affairs',
      time: '3 hrs ago',
      location: 'Central Library · All Floors',
      body: 'Night shuttle buses to Hostel Blocks A–D will run every 30 minutes starting 10:30 PM from the Library East Gate.'
    },
    {
      id: 'not-4',
      title: 'Auditions Open: Annual Drama & Street Play Showcase',
      category: 'Clubs',
      urgent: false,
      author: 'Dramatics Society',
      time: 'Yesterday',
      location: 'Open Air Theatre',
      body: 'No prior stage experience required! Looking for actors, scriptwriters, beatboxers, and stage lighting crew.'
    }
  ],
  events: [
    {
      id: 'evt-1',
      title: 'HackCampus 2026: Build for Sustainability',
      category: 'Tech',
      date: 'Sat, Dec 12',
      time: '09:00 AM – Sun 09:00 AM',
      venue: 'Auditorium & Block B',
      organizer: 'ACM & Coding Club',
      capacity: 200,
      registered: 174,
      featured: true,
      description: '24-hour flagship college hackathon with ₹50,000 prize pool, hardware kits, and alumni judges.'
    },
    {
      id: 'evt-2',
      title: 'Sunset Acoustic Jam & Open Mic',
      category: 'Cultural',
      date: 'Fri, Dec 11',
      time: '05:30 PM – 08:00 PM',
      venue: 'Amphitheatre Lawn',
      organizer: 'Music Collective',
      capacity: 150,
      registered: 118,
      featured: true,
      description: 'Bring your guitar, poetry, or just chill on the lawn with hot chai and live acoustic sets.'
    },
    {
      id: 'evt-3',
      title: 'Inter-Department Futsal Knockouts',
      category: 'Sports',
      date: 'Sat, Dec 12',
      time: '04:00 PM – 07:30 PM',
      venue: 'AstroTurf Arena',
      organizer: 'Sports Council',
      capacity: 120,
      registered: 92,
      featured: false,
      description: 'Quarterfinals and semis under floodlights. CSE vs MECH kicks off at 4:15 PM sharp.'
    },
    {
      id: 'evt-4',
      title: 'Resume Roast & Mock Interview Clinic',
      category: 'Career',
      date: 'Mon, Dec 14',
      time: '02:30 PM – 04:30 PM',
      venue: 'Seminar Hall 104',
      organizer: 'Placement Cell & Alumni',
      capacity: 80,
      registered: 69,
      featured: false,
      description: '1-on-1 feedback from senior alumni working at top product startups and research labs.'
    },
    {
      id: 'evt-5',
      title: 'Astrophotography & Stargazing Night',
      category: 'Clubs',
      date: 'Tue, Dec 15',
      time: '08:00 PM – 11:00 PM',
      venue: 'Science Block Rooftop',
      organizer: 'Shutterbugs & Astronomy Club',
      capacity: 60,
      registered: 54,
      featured: false,
      description: 'Spot Jupiter and Orion Nebula with our 8-inch Dobsonian telescope and learn long-exposure shots.'
    }
  ],
  clubs: [
    {
      id: 'club-1',
      name: 'ByteCraft Coding Club',
      category: 'Tech',
      members: 312,
      schedule: 'Wednesdays · 5:00 PM',
      room: 'CS Lab 3',
      lead: 'Riya Sharma (CSE 4th Yr)',
      tagline: 'Competitive coding, open-source sprints, and hackathons.',
      nextUpdate: 'Prep session for HackCampus APIs this Friday at 4 PM.'
    },
    {
      id: 'club-2',
      name: 'RoboForge Makerspace',
      category: 'Engineering',
      members: 148,
      schedule: 'Thursdays · 5:30 PM',
      room: 'Workshop Bay 2',
      lead: 'Kabir Mehta (ECE 3rd Yr)',
      tagline: 'Drones, autonomous rovers, 3D printing & IoT builds.',
      nextUpdate: 'PCB soldering workshop open to all branches.'
    },
    {
      id: 'club-3',
      name: 'Shutterbugs Photography',
      category: 'Arts',
      members: 194,
      schedule: 'Fridays · 4:30 PM',
      room: 'Student Center 202',
      lead: 'Neha Verma (Design 3rd Yr)',
      tagline: 'Campus photowalks, fest coverage & film editing.',
      nextUpdate: 'Photowalk around the botanical garden Saturday 7 AM.'
    },
    {
      id: 'club-4',
      name: 'E-Cell & Startup Studio',
      category: 'Business',
      members: 225,
      schedule: 'Tuesdays · 6:00 PM',
      room: 'Incubation Cell',
      lead: 'Devansh Kulkarni (MBA 2nd Yr)',
      tagline: 'Founder fireside chats, pitch decks & seed grants.',
      nextUpdate: 'Campus Founders Pitch Night submissions open.'
    },
    {
      id: 'club-5',
      name: 'Orators Debate Union',
      category: 'Literary',
      members: 112,
      schedule: 'Mondays · 5:15 PM',
      room: 'Humanities 108',
      lead: 'Ananya Iyer (BA 3rd Yr)',
      tagline: 'British Parliamentary debates, MUNs & public speaking.',
      nextUpdate: 'Novice sparring round for freshers next Monday.'
    },
    {
      id: 'club-6',
      name: 'Rhythm & Beats Collective',
      category: 'Cultural',
      members: 260,
      schedule: 'Fridays · 6:00 PM',
      room: 'Music Room B1',
      lead: 'Zaid Khan (Mech 4th Yr)',
      tagline: 'Bands, vocals, hip-hop cyphers & studio sessions.',
      nextUpdate: 'Hosting Sunset Acoustic Jam today at 5:30 PM!'
    }
  ],
  timetable: {
    Mon: [
      { id: 'c-1', time: '09:00 – 10:00', code: 'CS301', title: 'Operating Systems', room: 'LH-204', prof: 'Dr. S. Nair', type: 'Lecture' },
      { id: 'c-2', time: '10:15 – 11:15', code: 'CS304', title: 'Computer Networks', room: 'LH-201', prof: 'Prof. R. Kapoor', type: 'Lecture' },
      { id: 'c-3', time: '02:00 – 04:00', code: 'CS351', title: 'OS & Systems Lab', room: 'Lab-302', prof: 'Dr. S. Nair', type: 'Lab' }
    ],
    Tue: [
      { id: 'c-4', time: '09:30 – 10:30', code: 'CS308', title: 'Machine Learning', room: 'LH-105', prof: 'Dr. P. Menon', type: 'Lecture' },
      { id: 'c-5', time: '11:30 – 12:30', code: 'HS210', title: 'Engineering Economics', room: 'LH-102', prof: 'Prof. M. Das', type: 'Seminar' }
    ],
    Wed: [
      { id: 'c-6', time: '09:00 – 10:00', code: 'CS301', title: 'Operating Systems', room: 'LH-204', prof: 'Dr. S. Nair', type: 'Lecture' },
      { id: 'c-7', time: '11:00 – 12:30', code: 'CS308', title: 'Machine Learning', room: 'LH-105', prof: 'Dr. P. Menon', type: 'Lecture' },
      { id: 'c-8', time: '05:00 – 06:30', code: 'CLUB', title: 'ByteCraft Coding Club', room: 'CS Lab 3', prof: 'Student Lead', type: 'Club' }
    ],
    Thu: [
      { id: 'c-9', time: '10:15 – 11:15', code: 'CS304', title: 'Computer Networks', room: 'LH-201', prof: 'Prof. R. Kapoor', type: 'Lecture' },
      { id: 'c-10', time: '02:00 – 04:00', code: 'CS354', title: 'Networks Socket Lab', room: 'Lab-205', prof: 'Prof. R. Kapoor', type: 'Lab' }
    ],
    Fri: [
      { id: 'c-11', time: '09:30 – 10:30', code: 'CS308', title: 'Machine Learning', room: 'LH-105', prof: 'Dr. P. Menon', type: 'Lecture' },
      { id: 'c-12', time: '11:00 – 12:00', code: 'CS312', title: 'Cloud Architecture', room: 'LH-301', prof: 'Dr. A. Bose', type: 'Lecture' },
      { id: 'c-13', time: '05:30 – 08:00', code: 'FEST', title: 'Sunset Acoustic Jam', room: 'Amphitheatre', prof: 'Music Collective', type: 'Event' }
    ]
  },
  deadlines: [
    { id: 'dl-1', title: 'OS Process Scheduler Assignment #3', course: 'CS301', due: 'Tomorrow, 11:59 PM', priority: 'High', done: false },
    { id: 'dl-2', title: 'ML Dataset Cleaning Notebook', course: 'CS308', due: 'Sun, Dec 13', priority: 'Medium', done: false },
    { id: 'dl-3', title: 'Submit HackCampus Team Abstract', course: 'Event', due: 'Sun, Dec 13', priority: 'High', done: true },
    { id: 'dl-4', title: 'Networks Wireshark Lab Report', course: 'CS304', due: 'Tue, Dec 15', priority: 'Low', done: false }
  ],
  buzzPosts: [
    {
      id: 'buzz-1',
      author: 'Priya · CSE 3rd Yr',
      tag: 'Campus Tip',
      time: '18 mins ago',
      content: 'Extra cold coffee & samosas just restocked at the South Gate Kiosk — no queue right now!',
      upvotes: 34,
      comments: [
        { author: 'Rohan', text: 'Lifesaver, heading down from Block B.' }
      ]
    },
    {
      id: 'buzz-2',
      author: 'Arjun · ECE 2nd Yr',
      tag: 'Study Group',
      time: '1 hr ago',
      content: 'Anyone prepping for Operating Systems mid-sem on Library 3rd Floor quiet zone? Looking to swap past papers.',
      upvotes: 19,
      comments: [
        { author: 'Meera', text: 'Sitting near table 12 with 2024 & 2025 papers!' }
      ]
    },
    {
      id: 'buzz-3',
      author: 'Campus Shuttle Watch',
      tag: 'Transit',
      time: '2 hrs ago',
      content: 'Main Gate EV shuttle #2 is running 10 mins ahead of schedule today due to lighter traffic.',
      upvotes: 27,
      comments: []
    }
  ],
  lostFound: [
    {
      id: 'lf-1',
      type: 'Lost',
      title: 'Silver MacBook USB-C Hub + Black Pouch',
      location: 'Lecture Hall 204 (Front Row)',
      time: 'Today, 12:15 PM',
      contact: 'Drop at Security Desk / @rohan_cs',
      resolved: false
    },
    {
      id: 'lf-2',
      type: 'Found',
      title: 'Student ID Card — Sneha Kulkarni (ECE)',
      location: 'Main Canteen Counter 2',
      time: 'Today, 01:40 PM',
      contact: 'Kept at Student Affairs Window 1',
      resolved: false
    },
    {
      id: 'lf-3',
      type: 'Swap',
      title: 'Casio fx-991EX Scientific Calculator',
      location: 'Hostel Block B',
      time: 'Yesterday',
      contact: 'DM @tanya_me for exam week borrow',
      resolved: false
    }
  ],
  studentAccount: {
    studentId: '23CSE104',
    name: 'Aarav Rao',
    program: 'B.Tech Computer Science · Sem 6',
    scholarship: 'Merit Scholarship (15% Applied)',
    accountStatus: 'Active · Good Standing'
  },
  feeItems: [
    {
      id: 'fee-1',
      title: 'Semester 6 Tuition Fee',
      category: 'Academic',
      amount: 62500,
      dueDate: 'Nov 30, 2026',
      status: 'Paid',
      paidOn: 'Nov 24, 2026',
      method: 'UPI AutoPay',
      receiptId: 'RCP-2026-8841'
    },
    {
      id: 'fee-2',
      title: 'Mid-Sem & Practical Exam Fee',
      category: 'Examination',
      amount: 4500,
      dueDate: 'Dec 18, 2026',
      status: 'Pending',
      paidOn: null,
      method: null,
      receiptId: null
    },
    {
      id: 'fee-3',
      title: 'Hostel & Campus Utility Fee',
      category: 'Hostel',
      amount: 18000,
      dueDate: 'Dec 22, 2026',
      status: 'Pending',
      paidOn: null,
      method: null,
      receiptId: null
    },
    {
      id: 'fee-4',
      title: 'Library, Lab & Student Activity Fee',
      category: 'Campus',
      amount: 2000,
      dueDate: 'Nov 30, 2026',
      status: 'Paid',
      paidOn: 'Nov 24, 2026',
      method: 'NetBanking',
      receiptId: 'RCP-2026-8104'
    }
  ]
};
