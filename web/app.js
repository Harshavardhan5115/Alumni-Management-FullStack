const STORAGE_KEY = 'alumniconnect_session_v1';

const state = {
  session: loadSession(),
  view: 'dashboard',
  theme: localStorage.getItem('alumniconnect_theme') || 'light',
  authMode: 'login',
  authRole: 'student',
  search: '',
  subTabs: {
    events: 'all',
    jobs: 'all',
    mentorship: 'browse',
    communities: 'all',
    dataset: 'events'
  },
  activeCommunity: null,
  cache: {
    counts: { alumni: 0, students: 0, events: 0, jobs: 0 },
    activity: [],
    directory: [],
    events: [],
    myEvents: [],
    jobs: [],
    myApps: [],
    myReferrals: [],
    mentors: [],
    myMentorRequests: [],
    mentees: [],
    allMentorRequests: [],
    communities: [],
    myCommunities: [],
    communityPosts: [],
    communityMembers: [],
    funds: [],
    announcements: [],
    students: [],
    datasetOverview: null
  }
};

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
}

function saveSession(user) {
  state.session = user;
  if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  else localStorage.removeItem(STORAGE_KEY);
}

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function initials(name) {
  return String(name || 'AC')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('');
}

function formatINR(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN')}`;
}

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

async function apiGet(path) {
  const res = await fetch(`/${path}`);
  return res.json();
}

async function apiPost(path, params = {}) {
  const body = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) body.append(k, String(v));
  });
  const res = await fetch(`/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body
  });
  return res.json();
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  localStorage.setItem('alumniconnect_theme', state.theme);
  const icon = state.theme === 'dark' ? '☀' : '☾';
  document.getElementById('btn-theme').textContent = icon;
  document.getElementById('btn-auth-theme').textContent = icon;
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
}

function openModal(title, html) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = html;
  document.getElementById('modal-backdrop').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal-backdrop').classList.add('hidden');
  document.getElementById('modal-body').innerHTML = '';
}

function syncAuthFormUI() {
  const isLogin = state.authMode === 'login';
  document.getElementById('login-form').classList.toggle('hidden', !isLogin);
  document.getElementById('register-form').classList.toggle('hidden', isLogin);
  document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.authMode === state.authMode));
  document.querySelectorAll('.role-tab').forEach((b) => b.classList.toggle('is-active', b.dataset.role === state.authRole));

  const roleLabel = state.authRole[0].toUpperCase() + state.authRole.slice(1);
  document.getElementById('btn-login-submit').textContent = `Sign In as ${roleLabel}`;
  document.getElementById('btn-register-submit').textContent = `Register as ${roleLabel}`;

  const isAdmin = state.authRole === 'admin';
  const isAlumni = state.authRole === 'alumni';
  document.getElementById('reg-roll-wrap').querySelector('#reg-roll').closest('.field').classList.toggle('hidden', isAdmin);
  document.getElementById('reg-academic-wrap').classList.toggle('hidden', isAdmin);
  document.getElementById('reg-degree-wrap').classList.toggle('hidden', !isAlumni);
  document.getElementById('reg-year-label').textContent = isAlumni ? 'Graduation Year' : 'Current Year / Batch';
  document.getElementById('auth-error').classList.add('hidden');
  document.getElementById('reg-error').classList.add('hidden');
}

function syncShellUI() {
  const user = state.session;
  document.getElementById('auth-screen').classList.toggle('hidden', !!user);
  document.getElementById('app-shell').classList.toggle('hidden', !user);
  if (!user) return;

  document.getElementById('sidebar-avatar').textContent = initials(user.name);
  document.getElementById('sidebar-name').textContent = user.name;
  document.getElementById('sidebar-role').textContent = user.usertype;
  document.getElementById('sidebar-roll').textContent = user.roll_no ? `· ${user.roll_no}` : '';

  const isAdmin = user.usertype === 'admin';
  document.getElementById('nav-students').classList.toggle('hidden', !isAdmin);
  document.getElementById('nav-profile').classList.toggle('hidden', isAdmin);

  document.querySelectorAll('#nav-list .nav-item').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.view === state.view);
  });
}

async function performLogin(role, email, password) {
  const errEl = document.getElementById('auth-error');
  errEl.classList.add('hidden');
  const endpoint = role === 'admin' ? 'admin_login.php' : 'login.php';
  const res = await apiPost(endpoint, { email, password });

  if (!res.status) {
    errEl.textContent = res.message || 'Login failed';
    errEl.classList.remove('hidden');
    return;
  }

  const raw = res.admin || res.user;
  if (role !== 'admin' && raw.usertype !== role) {
    errEl.textContent = `Account found as "${raw.usertype}". Switch role tab to "${raw.usertype}" to continue.`;
    errEl.classList.remove('hidden');
    return;
  }

  saveSession({
    id: raw.id,
    roll_no: raw.roll_no || '',
    name: raw.name,
    email: raw.email,
    phone: raw.phone || '',
    usertype: raw.usertype || role,
    department: raw.department || '',
    year: raw.year || '',
    address: raw.address || '',
    cgpa: raw.cgpa || '',
    interests: raw.interests || '',
    degree: raw.degree || '',
    batch_number: raw.batch_number || ''
  });
  state.view = 'dashboard';
  syncShellUI();
  toast(`Welcome back, ${raw.name}!`);
  await loadViewData();
}

async function loadOverviewCounts() {
  const [al, st, ev, jb, act] = await Promise.all([
    apiGet('getalumnicount.php'),
    apiGet('getstudentcount.php'),
    apiGet('geteventscount.php'),
    apiGet('getjobscount.php'),
    apiGet('getrecentactivity.php')
  ]);
  state.cache.counts = {
    alumni: al.count ?? 0,
    students: st.count ?? 0,
    events: ev.count ?? 0,
    jobs: jb.count ?? 0
  };
  state.cache.activity = Array.isArray(act) ? act : [];
  document.getElementById('badge-events').textContent = String(state.cache.counts.events);
  document.getElementById('badge-jobs').textContent = String(state.cache.counts.jobs);
}

async function loadViewData() {
  if (!state.session) return;
  const root = document.getElementById('view-root');
  root.innerHTML = `<div class="empty-state">Loading live data from MySQL...</div>`;

  try {
    await loadOverviewCounts();
    const role = state.session.usertype;
    const roll = state.session.roll_no;

    switch (state.view) {
      case 'dashboard': {
        const [ev, ann] = await Promise.all([
          apiGet('viewevents.php'),
          apiGet(`viewannouncement.php${role === 'admin' ? '' : `?usertype=${role === 'student' ? 'students' : 'alumni'}`}`)
        ]);
        state.cache.events = ev.events || [];
        state.cache.announcements = ann.announcements || [];
        break;
      }
      case 'directory': {
        const res = await apiGet('view_alumni_directory.php');
        state.cache.directory = res.alumni || [];
        break;
      }
      case 'events': {
        const calls = [apiGet('viewevents.php')];
        if (roll) calls.push(apiPost('viewmyevents.php', { roll_no: roll }));
        const [ev, my] = await Promise.all(calls);
        state.cache.events = ev.events || [];
        state.cache.myEvents = my?.events || [];
        break;
      }
      case 'jobs': {
        const calls = [apiGet('viewjobs.php')];
        if (roll && role === 'student') calls.push(apiPost('get_my_applications.php', { roll_no: roll }));
        if (roll && role === 'alumni') calls.push(apiPost('get_my_job_referrals.php', { email: state.session.email, roll_no: roll }));
        const [jb, extra] = await Promise.all(calls);
        state.cache.jobs = jb.jobs || [];
        if (role === 'student') state.cache.myApps = extra?.jobs || [];
        if (role === 'alumni') state.cache.myReferrals = extra?.jobs || [];
        break;
      }
      case 'mentorship': {
        if (role === 'admin') {
          const res = await apiGet('viewmentor.php');
          state.cache.allMentorRequests = res.requests || [];
        } else if (role === 'alumni') {
          const [mentees, allReq] = await Promise.all([
            apiPost('get_mentees.php', { mentor_roll_no: roll }),
            apiGet('viewmentor.php')
          ]);
          state.cache.mentees = mentees.mentees || [];
          state.cache.allMentorRequests = (allReq.requests || []).filter((r) => r.roll_no === roll);
        } else {
          const [mentors, myReq] = await Promise.all([
            apiGet('get_available_mentors.php'),
            apiPost('get_my_mentor_requests.php', { roll_no: roll })
          ]);
          state.cache.mentors = mentors.requests || [];
          state.cache.myMentorRequests = myReq.requests || [];
        }
        break;
      }
      case 'communities': {
        const [allC, myC] = await Promise.all([
          apiGet('view_communities.php'),
          roll ? apiPost('view_my_communities.php', { roll_no: roll }) : Promise.resolve({ communities: [] })
        ]);
        state.cache.communities = allC.communities || [];
        state.cache.myCommunities = myC.communities || [];
        if (state.activeCommunity) {
          const [posts, members] = await Promise.all([
            apiPost('get_community_posts.php', { community_id: state.activeCommunity.id, roll_no: roll }),
            apiPost('view_community_members.php', { community_id: state.activeCommunity.id })
          ]);
          state.cache.communityPosts = posts.posts || [];
          state.cache.communityMembers = members.members || [];
        }
        break;
      }
      case 'funds': {
        const res = await apiGet('viewfund.php');
        state.cache.funds = res.funds || [];
        break;
      }
      case 'announcements': {
        const res = await apiGet(`viewannouncement.php${role === 'admin' ? '' : `?usertype=${role === 'student' ? 'students' : 'alumni'}`}`);
        state.cache.announcements = res.announcements || [];
        break;
      }
      case 'dataset': {
        const res = await apiGet('dataset_overview.php');
        state.cache.datasetOverview = res;
        break;
      }
      case 'students': {
        const res = await apiGet('get_students.php');
        state.cache.students = res.students || [];
        break;
      }
      case 'profile': {
        if (role === 'alumni') {
          const res = await apiPost('get_alumni_profile.php', { roll_no: roll });
          if (res.status && res.profile) state.cache.profile = res.profile;
        } else if (role === 'student') {
          const res = await apiPost('get_user_profile.php', { roll_no: roll });
          if (res.status && res.user) state.cache.profile = res.user;
        }
        break;
      }
    }
    renderView();
  } catch (err) {
    root.innerHTML = `<div class="empty-state">Failed to reach localhost backend: ${esc(err.message)}</div>`;
  }
}

function matchesSearch(fields) {
  const q = state.search.trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) => String(f ?? '').toLowerCase().includes(q));
}

function renderView() {
  const root = document.getElementById('view-root');
  const map = {
    dashboard: renderDashboard,
    directory: renderDirectory,
    events: renderEvents,
    jobs: renderJobs,
    mentorship: renderMentorship,
    communities: renderCommunities,
    funds: renderFunds,
    announcements: renderAnnouncements,
    dataset: renderDataset,
    students: renderStudents,
    profile: renderProfile
  };
  root.innerHTML = (map[state.view] || renderDashboard)();
}

function renderDashboard() {
  const c = state.cache.counts;
  const user = state.session;
  const upcoming = state.cache.events.slice(0, 3);
  const anns = state.cache.announcements.slice(0, 3);

  return `
    <div class="page-head">
      <div>
        <h1>Welcome, ${esc(user.name)}</h1>
        <p>Signed in as <strong>${esc(user.usertype.toUpperCase())}</strong> · Connected to live <code>alumnidata</code> MySQL database</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-outline btn-sm" data-nav="directory">Browse Alumni</button>
        <button class="btn btn-primary btn-sm" data-nav="events">Explore Events</button>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card"><div class="stat-label">Registered Alumni</div><div class="stat-val">${c.alumni}</div></div>
      <div class="stat-card"><div class="stat-label">Active Students</div><div class="stat-val">${c.students}</div></div>
      <div class="stat-card"><div class="stat-label">Campus Events</div><div class="stat-val">${c.events}</div></div>
      <div class="stat-card"><div class="stat-label">Job Referrals</div><div class="stat-val">${c.jobs}</div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head">
          <h3 class="card-title">Recent Platform Activity</h3>
          <span class="pill pill-blue">Live DB</span>
        </div>
        <div class="list-stack">
          ${state.cache.activity.length ? state.cache.activity.map((a) => `
            <div class="list-row">
              <div>
                <div style="font-weight:600;font-size:0.88rem;">${esc(a.description)}</div>
                <div class="card-sub">${esc(a.time)}</div>
              </div>
              <span class="pill">${esc(a.type)}</span>
            </div>
          `).join('') : '<div class="card-sub">No recent activity yet.</div>'}
        </div>
      </div>

      <div class="list-stack" style="gap:16px;">
        <div class="card">
          <div class="card-head">
            <h3 class="card-title">Upcoming Events</h3>
            <button class="btn btn-outline btn-sm" data-nav="events">View All</button>
          </div>
          <div class="list-stack">
            ${upcoming.map((e) => `
              <div class="list-row">
                <div>
                  <div style="font-weight:700;font-size:0.9rem;">${esc(e.title)}</div>
                  <div class="card-sub">${esc(e.event_date)} · ${esc(e.venue)}</div>
                </div>
                <span class="pill pill-green">${esc(e.target_audience || 'All')}</span>
              </div>
            `).join('') || '<div class="card-sub">No events scheduled.</div>'}
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <h3 class="card-title">Latest Announcements</h3>
            <button class="btn btn-outline btn-sm" data-nav="announcements">View All</button>
          </div>
          <div class="list-stack">
            ${anns.map((a) => `
              <div class="list-row">
                <div>
                  <div style="font-weight:700;font-size:0.9rem;">${esc(a.title)}</div>
                  <div class="card-sub">${esc(a.message)}</div>
                </div>
                <span class="pill pill-amber">${esc(a.target)}</span>
              </div>
            `).join('') || '<div class="card-sub">No announcements.</div>'}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderDirectory() {
  const list = state.cache.directory.filter((a) =>
    matchesSearch([a.name, a.roll_no, a.department, a.company, a.location, a.batch_year, a.interests])
  );
  const isStudent = state.session.usertype === 'student';

  return `
    <div class="page-head">
      <div>
        <h1>Alumni Directory (${list.length})</h1>
        <p>Verified graduates across batches, companies, and mentorship tracks</p>
      </div>
    </div>
    <div class="grid-3">
      ${list.length ? list.map((a) => `
        <article class="card">
          <div class="card-head">
            <div>
              <h3 class="card-title">${esc(a.name)}</h3>
              <div class="card-sub">${esc(a.roll_no)} · ${esc(a.department || 'Dept')} '${esc(a.batch_year || '')}</div>
            </div>
            ${a.mentorship ? '<span class="pill pill-green">Mentor</span>' : '<span class="pill">Alumni</span>'}
          </div>
          <div class="card-body">
            <div><strong>${esc(a.company || 'Independent')}</strong> · ${esc(a.location || 'Remote')}</div>
            ${a.interests ? `<div class="card-sub" style="margin-top:4px;">${esc(a.interests)}</div>` : ''}
          </div>
          <div class="card-actions">
            ${isStudent && a.mentorship ? `<button class="btn btn-primary btn-sm" data-action="req-mentor" data-roll="${esc(a.roll_no)}" data-name="${esc(a.name)}">Request Mentorship</button>` : ''}
            ${a.linkedin && a.linkedin.startsWith('http') ? `<a class="btn btn-outline btn-sm" href="${esc(a.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>` : ''}
          </div>
        </article>
      `).join('') : '<div class="empty-state">No alumni match your search.</div>'}
    </div>
  `;
}

function renderEvents() {
  const isAdmin = state.session.usertype === 'admin';
  const tab = state.subTabs.events;
  const items = (tab === 'mine' ? state.cache.myEvents : state.cache.events).filter((e) =>
    matchesSearch([e.title, e.description, e.venue, e.event_date])
  );

  return `
    <div class="page-head">
      <div>
        <h1>Events &amp; Reunions</h1>
        <p>Browse campus workshops, alumni reunions, and register with one click</p>
      </div>
      ${isAdmin ? '<button class="btn btn-primary" data-action="open-add-event">+ Create Event</button>' : ''}
    </div>

    ${!isAdmin ? `
      <div class="tabs-bar">
        <button class="tab-btn ${tab === 'all' ? 'is-active' : ''}" data-subtab="events:all">All Events (${state.cache.events.length})</button>
        <button class="tab-btn ${tab === 'mine' ? 'is-active' : ''}" data-subtab="events:mine">My Registered Events (${state.cache.myEvents.length})</button>
      </div>
    ` : ''}

    <div class="grid-2">
      ${items.length ? items.map((e) => `
        <article class="card">
          <div class="card-head">
            <div>
              <h3 class="card-title">${esc(e.title)}</h3>
              <div class="card-sub">📅 ${esc(e.event_date)} ${e.event_time ? `· ⏰ ${esc(e.event_time)}` : ''}</div>
            </div>
            ${e.target_audience ? `<span class="pill pill-blue">${esc(e.target_audience)}</span>` : '<span class="pill pill-green">Registered</span>'}
          </div>
          <div class="card-body">${esc(e.description)}</div>
          ${e.venue ? `<div class="card-sub">📍 ${esc(e.venue)}</div>` : ''}
          <div class="card-actions">
            ${tab === 'all' && !isAdmin ? `<button class="btn btn-primary btn-sm" data-action="register-event" data-id="${esc(e.id)}">Register Now</button>` : ''}
            ${isAdmin ? `<button class="btn btn-danger btn-sm" data-action="delete-event" data-id="${esc(e.id)}">Delete</button>` : ''}
          </div>
        </article>
      `).join('') : '<div class="empty-state">No events found.</div>'}
    </div>
  `;
}

function renderJobs() {
  const role = state.session.usertype;
  const tab = state.subTabs.jobs;
  let items = state.cache.jobs;
  if (tab === 'apps') items = state.cache.myApps;
  if (tab === 'referrals') items = state.cache.myReferrals;
  items = items.filter((j) => matchesSearch([j.title, j.company, j.location, j.job_type, j.description]));

  return `
    <div class="page-head">
      <div>
        <h1>Jobs &amp; Alumni Referrals</h1>
        <p>Direct job openings and internships posted by alumni &amp; placement admins</p>
      </div>
      ${role !== 'student' ? '<button class="btn btn-primary" data-action="open-add-job">+ Post Job Referral</button>' : ''}
    </div>

    <div class="tabs-bar">
      <button class="tab-btn ${tab === 'all' ? 'is-active' : ''}" data-subtab="jobs:all">All Openings (${state.cache.jobs.length})</button>
      ${role === 'student' ? `<button class="tab-btn ${tab === 'apps' ? 'is-active' : ''}" data-subtab="jobs:apps">My Applications (${state.cache.myApps.length})</button>` : ''}
      ${role === 'alumni' ? `<button class="tab-btn ${tab === 'referrals' ? 'is-active' : ''}" data-subtab="jobs:referrals">My Posted Referrals (${state.cache.myReferrals.length})</button>` : ''}
    </div>

    <div class="grid-2">
      ${items.length ? items.map((j) => `
        <article class="card">
          <div class="card-head">
            <div>
              <h3 class="card-title">${esc(j.title)}</h3>
              <div class="card-sub"><strong>${esc(j.company)}</strong> · ${esc(j.location || 'India')}</div>
            </div>
            <span class="pill pill-blue">${esc(j.job_type || 'Full-time')}</span>
          </div>
          <div class="card-body">${esc(j.description)}</div>
          <div class="card-sub">💰 ${esc(j.salary || 'Not specified')} · Apply before ${esc(j.last_date || 'Open')}</div>
          <div class="card-actions">
            ${j.application_status ? `<span class="pill pill-green">Status: ${esc(j.application_status)}</span>` : ''}
            ${tab === 'all' && role === 'student' ? `<button class="btn btn-primary btn-sm" data-action="open-apply-job" data-id="${esc(j.id)}" data-title="${esc(j.title)}" data-company="${esc(j.company)}">Apply Now</button>` : ''}
            ${role === 'admin' ? `<button class="btn btn-danger btn-sm" data-action="delete-job" data-id="${esc(j.id)}">Delete</button>` : ''}
          </div>
        </article>
      `).join('') : '<div class="empty-state">No job listings in this view.</div>'}
    </div>
  `;
}

function renderMentorship() {
  const role = state.session.usertype;

  if (role === 'admin') {
    const reqs = state.cache.allMentorRequests.filter((r) => matchesSearch([r.name, r.roll_no, r.mentorship_field, r.status]));
    return `
      <div class="page-head">
        <div><h1>Mentorship Applications (Admin)</h1><p>Approve or reject alumni volunteering as mentors</p></div>
      </div>
      <div class="grid-2">
        ${reqs.map((r) => `
          <article class="card">
            <div class="card-head">
              <div>
                <h3 class="card-title">${esc(r.name)}</h3>
                <div class="card-sub">${esc(r.roll_no)} · ${esc(r.email)}</div>
              </div>
              <span class="pill ${r.status === 'approved' ? 'pill-green' : r.status === 'rejected' ? 'pill-rose' : 'pill-amber'}">${esc(r.status)}</span>
            </div>
            <div class="card-body">
              <div><strong>Field:</strong> ${esc(r.mentorship_field)}</div>
              <div class="card-sub">Hours: ${esc(r.working_hours)} · Style: ${esc(r.mentorship_style)}</div>
            </div>
            <div class="card-actions">
              <button class="btn btn-success btn-sm" data-action="mentor-status" data-id="${esc(r.id)}" data-roll="${esc(r.roll_no)}" data-status="approved">Approve</button>
              <button class="btn btn-danger btn-sm" data-action="mentor-status" data-id="${esc(r.id)}" data-roll="${esc(r.roll_no)}" data-status="rejected">Reject</button>
            </div>
          </article>
        `).join('') || '<div class="empty-state">No mentor requests.</div>'}
      </div>
    `;
  }

  if (role === 'alumni') {
    const mentees = state.cache.mentees.filter((m) => matchesSearch([m.name, m.student_id, m.topic, m.status]));
    return `
      <div class="page-head">
        <div><h1>Alumni Mentorship Desk</h1><p>Manage incoming student requests or apply to become a verified mentor</p></div>
        <button class="btn btn-primary" data-action="open-become-mentor">+ Apply as Mentor</button>
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-head"><h3 class="card-title">My Mentor Applications (${state.cache.allMentorRequests.length})</h3></div>
          <div class="list-stack">
            ${state.cache.allMentorRequests.map((r) => `
              <div class="list-row">
                <div>
                  <div style="font-weight:700;">${esc(r.mentorship_field)}</div>
                  <div class="card-sub">${esc(r.working_hours)} · ${esc(r.mentorship_style)}</div>
                </div>
                <span class="pill ${r.status === 'approved' ? 'pill-green' : r.status === 'rejected' ? 'pill-rose' : 'pill-amber'}">${esc(r.status)}</span>
              </div>
            `).join('') || '<div class="card-sub">You have not applied as a mentor yet.</div>'}
          </div>
        </div>

        <div class="card">
          <div class="card-head"><h3 class="card-title">Student Mentee Requests (${mentees.length})</h3></div>
          <div class="list-stack">
            ${mentees.map((m) => `
              <div class="list-row" style="flex-direction:column;align-items:stretch;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <div><strong>${esc(m.name)}</strong> <span class="card-sub">(${esc(m.student_id)})</span></div>
                  <span class="pill ${m.status === 'approved' ? 'pill-green' : m.status === 'rejected' ? 'pill-rose' : 'pill-amber'}">${esc(m.status)}</span>
                </div>
                <div class="card-sub">${esc(m.topic)}</div>
                ${m.status === 'pending' ? `
                  <div style="display:flex;gap:8px;margin-top:4px;">
                    <button class="btn btn-success btn-sm" data-action="mentee-status" data-student="${esc(m.student_id)}" data-status="approved">Approve</button>
                    <button class="btn btn-danger btn-sm" data-action="mentee-status" data-student="${esc(m.student_id)}" data-status="rejected">Decline</button>
                  </div>
                ` : ''}
              </div>
            `).join('') || '<div class="card-sub">No student mentee requests yet.</div>'}
          </div>
        </div>
      </div>
    `;
  }

  // Student view
  const mentors = state.cache.mentors.filter((m) => matchesSearch([m.name, m.mentorship_field, m.mentorship_style]));
  return `
    <div class="page-head">
      <div><h1>Find an Alumni Mentor</h1><p>Connect 1-on-1 with verified alumni mentors for career &amp; research guidance</p></div>
    </div>
    <div class="grid-2">
      <div>
        <h3 style="margin-top:0;">Approved Mentors (${mentors.length})</h3>
        <div class="list-stack">
          ${mentors.map((m) => `
            <div class="card">
              <div class="card-head">
                <div>
                  <h4 class="card-title">${esc(m.name)}</h4>
                  <div class="card-sub">${esc(m.roll_no)} · ${esc(m.mentorship_field)}</div>
                </div>
                <span class="pill pill-green">Approved</span>
              </div>
              <div class="card-sub">🕒 ${esc(m.working_hours)} · 💬 ${esc(m.mentorship_style)}</div>
              <div class="card-actions">
                <button class="btn btn-primary btn-sm" data-action="req-mentor" data-roll="${esc(m.roll_no)}" data-name="${esc(m.name)}">Request Mentorship</button>
              </div>
            </div>
          `).join('') || '<div class="empty-state">No mentors available.</div>'}
        </div>
      </div>
      <div>
        <h3 style="margin-top:0;">My Sent Requests (${state.cache.myMentorRequests.length})</h3>
        <div class="list-stack">
          ${state.cache.myMentorRequests.map((r) => `
            <div class="card">
              <div class="card-head">
                <div>
                  <h4 class="card-title">${esc(r.mentor_name)}</h4>
                  <div class="card-sub">Mentor Roll: ${esc(r.mentor_roll_no)}</div>
                </div>
                <span class="pill ${r.status === 'approved' ? 'pill-green' : r.status === 'rejected' ? 'pill-rose' : 'pill-amber'}">${esc(r.status)}</span>
              </div>
              <div class="card-body">${esc(r.topic)}</div>
            </div>
          `).join('') || '<div class="empty-state">You have not requested a mentor yet.</div>'}
        </div>
      </div>
    </div>
  `;
}

function renderCommunities() {
  if (state.activeCommunity) {
    const c = state.activeCommunity;
    return `
      <div class="page-head">
        <div>
          <button class="btn btn-outline btn-sm" data-action="close-community" style="margin-bottom:8px;">← All Communities</button>
          <h1>${esc(c.name)}</h1>
          <p>${esc(c.description || '')}</p>
        </div>
        <button class="btn btn-primary" data-action="open-new-post">+ New Post</button>
      </div>
      <div class="grid-2">
        <div class="list-stack">
          ${state.cache.communityPosts.map((p) => `
            <article class="card">
              <div class="card-head">
                <div>
                  <div style="font-weight:700;">${esc(p.user_name || p.user_roll_no)}</div>
                  <div class="card-sub">${esc(p.user_roll_no)} · ${esc(p.created_at)}</div>
                </div>
              </div>
              <div class="card-body">${esc(p.content)}</div>
              <div class="card-actions">
                <button class="btn ${p.is_liked ? 'btn-primary' : 'btn-outline'} btn-sm" data-action="like-post" data-id="${esc(p.id)}">
                  ♥ ${p.likes_count} ${p.is_liked ? 'Liked' : 'Like'}
                </button>
              </div>
            </article>
          `).join('') || '<div class="empty-state">No posts in this community yet. Start the conversation!</div>'}
        </div>
        <div class="card" style="align-self:start;">
          <div class="card-head"><h3 class="card-title">Members (${state.cache.communityMembers.length})</h3></div>
          <div class="list-stack">
            ${state.cache.communityMembers.map((m) => `
              <div class="list-row">
                <div>
                  <div style="font-weight:700;font-size:0.88rem;">${esc(m.name)}</div>
                  <div class="card-sub">${esc(m.roll_no)} · ${esc(m.email)}</div>
                </div>
              </div>
            `).join('') || '<div class="card-sub">No members listed yet.</div>'}
          </div>
        </div>
      </div>
    `;
  }

  const joinedIds = new Set(state.cache.myCommunities.map((m) => String(m.id)));
  const items = state.cache.communities.filter((c) => matchesSearch([c.name, c.description]));
  return `
    <div class="page-head">
      <div><h1>Communities &amp; Circles</h1><p>Join interest groups, share referrals, and post updates</p></div>
      ${state.session.roll_no ? '<button class="btn btn-primary" data-action="open-create-community">+ Create Community</button>' : ''}
    </div>
    <div class="grid-3">
      ${items.map((c) => {
        const joined = joinedIds.has(String(c.id));
        return `
          <article class="card">
            <div class="card-head">
              <h3 class="card-title">${esc(c.name)}</h3>
              ${joined ? '<span class="pill pill-green">Joined</span>' : '<span class="pill">Open</span>'}
            </div>
            <div class="card-body">${esc(c.description || '')}</div>
            <div class="card-actions">
              <button class="btn btn-primary btn-sm" data-action="open-community" data-id="${esc(c.id)}">Open Feed</button>
              ${!joined && state.session.roll_no ? `<button class="btn btn-outline btn-sm" data-action="join-community" data-id="${esc(c.id)}">Join</button>` : ''}
            </div>
          </article>
        `;
      }).join('') || '<div class="empty-state">No communities found.</div>'}
    </div>
  `;
}

function renderFunds() {
  const isAdmin = state.session.usertype === 'admin';
  const items = state.cache.funds.filter((f) => matchesSearch([f.fund_title, f.description]));
  return `
    <div class="page-head">
      <div><h1>Fundraising &amp; Scholarships</h1><p>Support student scholarships, lab upgrades, and campus sustainability</p></div>
      ${isAdmin ? '<button class="btn btn-primary" data-action="open-add-fund">+ Create Fund Campaign</button>' : ''}
    </div>
    <div class="grid-2">
      ${items.map((f) => {
        const target = Number(f.target_amount || 1);
        const collected = Number(f.collected_amount || 0);
        const pct = Math.min(100, Math.round((collected / target) * 100));
        return `
          <article class="card">
            <div class="card-head">
              <h3 class="card-title">${esc(f.fund_title)}</h3>
              <span class="pill pill-blue">${pct}% funded</span>
            </div>
            <div class="card-body">${esc(f.description || '')}</div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
            <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-weight:600;">
              <span>Raised: ${formatINR(collected)}</span>
              <span class="card-sub">Goal: ${formatINR(target)} · Ends ${esc(f.last_date || 'Open')}</span>
            </div>
            <div class="card-actions">
              <button class="btn btn-primary btn-sm" data-action="open-donate" data-id="${esc(f.id)}">Contribute / Pledge</button>
              ${isAdmin ? `<button class="btn btn-danger btn-sm" data-action="delete-fund" data-id="${esc(f.id)}">Delete</button>` : ''}
            </div>
          </article>
        `;
      }).join('') || '<div class="empty-state">No active fund campaigns.</div>'}
    </div>
  `;
}

function renderAnnouncements() {
  const isAdmin = state.session.usertype === 'admin';
  const items = state.cache.announcements.filter((a) => matchesSearch([a.title, a.message, a.target]));
  return `
    <div class="page-head">
      <div><h1>Announcements</h1><p>Official university &amp; alumni network broadcasts</p></div>
      ${isAdmin ? '<button class="btn btn-primary" data-action="open-add-announcement">+ Post Announcement</button>' : ''}
    </div>
    <div class="list-stack">
      ${items.map((a) => `
        <article class="card">
          <div class="card-head">
            <div>
              <h3 class="card-title">${esc(a.title)}</h3>
              <div class="card-sub">${esc(a.created_at || '')}</div>
            </div>
            <span class="pill pill-amber">Target: ${esc(a.target)}</span>
          </div>
          <div class="card-body">${esc(a.message)}</div>
          ${isAdmin ? `<div class="card-actions"><button class="btn btn-danger btn-sm" data-action="delete-announcement" data-id="${esc(a.id)}">Delete</button></div>` : ''}
        </article>
      `).join('') || '<div class="empty-state">No announcements found.</div>'}
    </div>
  `;
}

function renderDataset() {
  const ds = state.cache.datasetOverview;
  if (!ds || !ds.tables) return '<div class="empty-state">No dataset metadata available.</div>';

  const selectedName = state.subTabs.dataset || ds.tables[0]?.name;
  const activeTable = ds.tables.find((t) => t.name === selectedName) || ds.tables[0];
  const rows = (activeTable?.rows || []).filter((r) => matchesSearch(Object.values(r)));
  const cols = rows.length ? Object.keys(rows[0]) : (activeTable?.rows?.[0] ? Object.keys(activeTable.rows[0]) : []);

  return `
    <div class="page-head">
      <div>
        <h1>Live Dataset &amp; Full-Stack Explorer</h1>
        <p>Database <code>${esc(ds.database)}</code> · Window: <strong>${esc(ds.date_window)}</strong> · Direct Frontend → PHP → MySQL sync</p>
      </div>
      <span class="pill pill-green">${ds.tables.reduce((acc, t) => acc + t.count, 0)} Total Records</span>
    </div>

    <div class="stack-grid">
      <div class="card">
        <div class="card-head"><h3 class="card-title">Frontend Layer</h3><span class="pill pill-blue">UI</span></div>
        <div class="card-sub">${esc(ds.stack?.frontend)}</div>
      </div>
      <div class="card">
        <div class="card-head"><h3 class="card-title">Backend Layer</h3><span class="pill pill-green">API</span></div>
        <div class="card-sub">${esc(ds.stack?.backend)}</div>
      </div>
      <div class="card">
        <div class="card-head"><h3 class="card-title">Dataset Layer</h3><span class="pill pill-amber">MySQL</span></div>
        <div class="card-sub">${esc(ds.stack?.dataset)}</div>
      </div>
    </div>

    <div class="tabs-bar">
      ${ds.tables.map((t) => `
        <button class="tab-btn ${t.name === activeTable.name ? 'is-active' : ''}" data-subtab="dataset:${esc(t.name)}">
          ${esc(t.name)} (${t.count})
        </button>
      `).join('')}
    </div>

    <div class="card" style="margin-bottom:16px;">
      <div class="card-head">
        <div>
          <h3 class="card-title">Table: <code>${esc(activeTable.name)}</code></h3>
          <div class="card-sub">PHP Endpoint(s): <code>${esc(activeTable.endpoint)}</code></div>
        </div>
        <span class="pill pill-blue">${esc(activeTable.min_date || 'N/A')} → ${esc(activeTable.max_date || 'N/A')}</span>
      </div>
    </div>

    <div class="data-table-wrap">
      ${rows.length ? `
        <table class="data-table">
          <thead>
            <tr>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${rows.map((r) => `
              <tr>${cols.map((c) => `<td title="${esc(r[c])}">${esc(r[c] ?? '')}</td>`).join('')}</tr>
            `).join('')}
          </tbody>
        </table>
      ` : '<div class="empty-state">No rows match the current filter.</div>'}
    </div>
  `;
}

function renderStudents() {
  const items = state.cache.students.filter((s) => matchesSearch([s.name, s.roll_no, s.email, s.department]));
  return `
    <div class="page-head">
      <div><h1>Registered Students (${items.length})</h1><p>Student accounts synchronized in MySQL</p></div>
    </div>
    <div class="grid-3">
      ${items.map((s) => `
        <article class="card">
          <div class="card-head">
            <div><h3 class="card-title">${esc(s.name)}</h3><div class="card-sub">${esc(s.roll_no)}</div></div>
            <span class="pill pill-blue">${esc(s.department || 'Student')}</span>
          </div>
          <div class="card-sub">✉ ${esc(s.email)}</div>
          ${s.year ? `<div class="card-sub">🎓 ${esc(s.year)}</div>` : ''}
        </article>
      `).join('') || '<div class="empty-state">No students found.</div>'}
    </div>
  `;
}

function renderProfile() {
  const role = state.session.usertype;
  const p = state.cache.profile || state.session;
  const isAlumni = role === 'alumni';

  return `
    <div class="page-head">
      <div><h1>My ${isAlumni ? 'Alumni' : 'Student'} Profile</h1><p>Updates persist directly to MySQL via <code>update_${role}_profile.php</code></p></div>
    </div>
    <form id="profile-form" class="card" style="max-width:680px;">
      <div class="form-row-2">
        <div class="field"><label>Roll Number</label><input type="text" value="${esc(p.roll_no || state.session.roll_no)}" disabled /></div>
        <div class="field"><label>Full Name</label><input type="text" id="prof-name" value="${esc(p.name || '')}" required /></div>
      </div>
      <div class="form-row-2">
        <div class="field"><label>Email</label><input type="email" id="prof-email" value="${esc(p.email || state.session.email || '')}" /></div>
        <div class="field"><label>Phone</label><input type="text" id="prof-phone" value="${esc(p.phone || state.session.phone || '')}" /></div>
      </div>
      <div class="form-row-2">
        <div class="field"><label>Department</label><input type="text" id="prof-dept" value="${esc(p.department || '')}" /></div>
        <div class="field"><label>CGPA</label><input type="text" id="prof-cgpa" value="${esc(p.cgpa || '')}" /></div>
      </div>
      ${isAlumni ? `
        <div class="form-row-2">
          <div class="field"><label>Company</label><input type="text" id="prof-company" value="${esc(p.company || '')}" /></div>
          <div class="field"><label>Location</label><input type="text" id="prof-location" value="${esc(p.location || '')}" /></div>
        </div>
        <div class="form-row-2">
          <div class="field"><label>Batch Year</label><input type="text" id="prof-batch" value="${esc(p.batch_year || '')}" /></div>
          <div class="field"><label>Degree</label><input type="text" id="prof-degree" value="${esc(p.degree || '')}" /></div>
        </div>
        <div class="field"><label>LinkedIn URL</label><input type="text" id="prof-linkedin" value="${esc(p.linkedin || '')}" /></div>
      ` : ''}
      <div class="field"><label>Address</label><input type="text" id="prof-address" value="${esc(p.address || '')}" /></div>
      <div class="field"><label>Interests / Skills</label><textarea id="prof-interests" rows="2">${esc(p.interests || '')}</textarea></div>
      <div class="card-actions"><button type="submit" class="btn btn-primary">Save Profile Changes</button></div>
    </form>
  `;
}

// Event Delegation
document.addEventListener('click', async (e) => {
  const demo = e.target.closest('[data-demo-email]');
  if (demo) {
    state.authMode = 'login';
    state.authRole = demo.dataset.demoRole;
    syncAuthFormUI();
    document.getElementById('login-email').value = demo.dataset.demoEmail;
    document.getElementById('login-password').value = demo.dataset.demoPass;
    await performLogin(state.authRole, demo.dataset.demoEmail, demo.dataset.demoPass);
    return;
  }

  const modeBtn = e.target.closest('[data-auth-mode]');
  if (modeBtn) {
    state.authMode = modeBtn.dataset.authMode;
    syncAuthFormUI();
    return;
  }

  const roleBtn = e.target.closest('[data-role]');
  if (roleBtn) {
    state.authRole = roleBtn.dataset.role;
    syncAuthFormUI();
    return;
  }

  const navBtn = e.target.closest('[data-view], [data-nav]');
  if (navBtn) {
    state.view = navBtn.dataset.view || navBtn.dataset.nav;
    state.activeCommunity = null;
    syncShellUI();
    await loadViewData();
    return;
  }

  const subTab = e.target.closest('[data-subtab]');
  if (subTab) {
    const [group, val] = subTab.dataset.subtab.split(':');
    state.subTabs[group] = val;
    renderView();
    return;
  }

  const act = e.target.closest('[data-action]');
  if (!act) return;
  const action = act.dataset.action;

  if (action === 'register-event') {
    const res = await apiPost('registerevent.php', { roll_no: state.session.roll_no, event_id: act.dataset.id });
    toast(res.message || 'Registered!');
    await loadViewData();
  } else if (action === 'delete-event') {
    const res = await apiPost('deleteevent.php', { id: act.dataset.id });
    toast(res.message || 'Deleted');
    await loadViewData();
  } else if (action === 'open-add-event') {
    openModal('Create Campus Event', `
      <form id="modal-event-form" class="form-stack">
        <div class="field"><label>Title</label><input id="ev-title" required /></div>
        <div class="field"><label>Description</label><textarea id="ev-desc" rows="3" required></textarea></div>
        <div class="form-row-2">
          <div class="field"><label>Date</label><input type="date" id="ev-date" required /></div>
          <div class="field"><label>Time</label><input type="time" id="ev-time" required value="10:00" /></div>
        </div>
        <div class="form-row-2">
          <div class="field"><label>Venue</label><input id="ev-venue" required /></div>
          <div class="field"><label>Audience</label><select id="ev-aud"><option>All Users</option><option>Students</option><option>Alumni</option></select></div>
        </div>
        <button type="submit" class="btn btn-primary">Publish Event</button>
      </form>
    `);
  } else if (action === 'open-add-job') {
    openModal('Post Job Referral', `
      <form id="modal-job-form" class="form-stack">
        <div class="form-row-2">
          <div class="field"><label>Job Title</label><input id="jb-title" required /></div>
          <div class="field"><label>Company</label><input id="jb-company" required /></div>
        </div>
        <div class="form-row-2">
          <div class="field"><label>Location</label><input id="jb-loc" value="Bengaluru" /></div>
          <div class="field"><label>Job Type</label><select id="jb-type"><option>Full-time</option><option>Internship</option><option>Part-time</option></select></div>
        </div>
        <div class="form-row-2">
          <div class="field"><label>Salary / Stipend</label><input id="jb-sal" placeholder="e.g. 18 LPA" /></div>
          <div class="field"><label>Last Date</label><input type="date" id="jb-date" /></div>
        </div>
        <div class="field"><label>Description</label><textarea id="jb-desc" rows="3" required></textarea></div>
        <button type="submit" class="btn btn-primary">Post Job</button>
      </form>
    `);
  } else if (action === 'open-apply-job') {
    const u = state.session;
    openModal(`Apply · ${act.dataset.title} (${act.dataset.company})`, `
      <form id="modal-apply-form" class="form-stack" data-job-id="${esc(act.dataset.id)}">
        <div class="form-row-2">
          <div class="field"><label>Full Name</label><input id="ap-name" value="${esc(u.name)}" required /></div>
          <div class="field"><label>Email</label><input id="ap-email" value="${esc(u.email)}" required /></div>
        </div>
        <div class="form-row-2">
          <div class="field"><label>Phone</label><input id="ap-phone" value="${esc(u.phone || '9876543210')}" required /></div>
          <div class="field"><label>Experience</label><input id="ap-exp" value="Fresher" /></div>
        </div>
        <div class="field"><label>Key Skills</label><input id="ap-skills" placeholder="Python, React, SQL, Java" required /></div>
        <div class="field"><label>Cover Note</label><textarea id="ap-cover" rows="2"></textarea></div>
        <button type="submit" class="btn btn-primary">Submit Application</button>
      </form>
    `);
  } else if (action === 'delete-job') {
    const res = await apiPost('deletejobs.php', { id: act.dataset.id });
    toast(res.message || 'Deleted');
    await loadViewData();
  } else if (action === 'req-mentor') {
    openModal(`Request Mentorship · ${act.dataset.name}`, `
      <form id="modal-mentor-req-form" class="form-stack" data-mentor-roll="${esc(act.dataset.roll)}">
        <div class="field"><label>Mentorship Topic / Goal</label><textarea id="mr-topic" rows="3" required placeholder="e.g. System design prep & resume feedback"></textarea></div>
        <button type="submit" class="btn btn-primary">Send Request</button>
      </form>
    `);
  } else if (action === 'open-become-mentor') {
    openModal('Apply as Alumni Mentor', `
      <form id="modal-become-mentor-form" class="form-stack">
        <div class="field"><label>Mentorship Field</label><input id="bm-field" required placeholder="e.g. Cloud Backend & DSA" /></div>
        <div class="field"><label>Weekly Availability</label><input id="bm-hours" required value="2 hours / week" /></div>
        <div class="field"><label>Mentorship Style</label><input id="bm-style" required value="1-on-1 Video & Resume Review" /></div>
        <button type="submit" class="btn btn-primary">Submit Application</button>
      </form>
    `);
  } else if (action === 'mentor-status') {
    const res = await apiPost('updatementorstatus.php', { id: act.dataset.id, roll_no: act.dataset.roll, status: act.dataset.status });
    toast(res.message || 'Updated');
    await loadViewData();
  } else if (action === 'mentee-status') {
    const res = await apiPost('updatementeestatus.php', { roll_no: act.dataset.student, mentor_roll_no: state.session.roll_no, status: act.dataset.status });
    toast(res.message || 'Updated');
    await loadViewData();
  } else if (action === 'join-community') {
    const res = await apiPost('join_community.php', { roll_no: state.session.roll_no, community_id: act.dataset.id });
    toast(res.message || 'Joined!');
    await loadViewData();
  } else if (action === 'open-community') {
    state.activeCommunity = state.cache.communities.find((c) => String(c.id) === String(act.dataset.id)) || null;
    await loadViewData();
  } else if (action === 'close-community') {
    state.activeCommunity = null;
    await loadViewData();
  } else if (action === 'open-create-community') {
    openModal('Create Community', `
      <form id="modal-comm-form" class="form-stack">
        <div class="field"><label>Community Name</label><input id="cm-name" required /></div>
        <div class="field"><label>Description</label><textarea id="cm-desc" rows="3" required></textarea></div>
        <button type="submit" class="btn btn-primary">Create</button>
      </form>
    `);
  } else if (action === 'open-new-post') {
    openModal(`Post in ${state.activeCommunity.name}`, `
      <form id="modal-post-form" class="form-stack">
        <div class="field"><label>Message</label><textarea id="cp-content" rows="4" required placeholder="Share an update, referral, or question..."></textarea></div>
        <button type="submit" class="btn btn-primary">Publish Post</button>
      </form>
    `);
  } else if (action === 'like-post') {
    if (!state.session.roll_no) return toast('Sign in as Student or Alumni with a Roll No to like posts.');
    const res = await apiPost('like_community_post.php', { post_id: act.dataset.id, roll_no: state.session.roll_no });
    toast(res.message || 'Updated');
    await loadViewData();
  } else if (action === 'open-add-fund') {
    openModal('Create Fund Campaign', `
      <form id="modal-fund-form" class="form-stack">
        <div class="field"><label>Campaign Title</label><input id="fn-title" required /></div>
        <div class="field"><label>Description</label><textarea id="fn-desc" rows="3" required></textarea></div>
        <div class="form-row-2">
          <div class="field"><label>Target Amount (INR)</label><input type="number" id="fn-target" required value="100000" /></div>
          <div class="field"><label>Last Date</label><input type="date" id="fn-date" required /></div>
        </div>
        <button type="submit" class="btn btn-primary">Launch Campaign</button>
      </form>
    `);
  } else if (action === 'open-donate') {
    const f = state.cache.funds.find((x) => String(x.id) === String(act.dataset.id));
    if (!f) return;
    openModal(`Contribute · ${f.fund_title}`, `
      <form id="modal-donate-form" class="form-stack" data-id="${esc(f.id)}">
        <div class="card-sub">Current raised: <strong>${formatINR(f.collected_amount)}</strong> of ${formatINR(f.target_amount)}</div>
        <div class="field"><label>Contribution Amount (INR)</label><input type="number" id="dn-amount" min="100" step="100" value="2500" required /></div>
        <button type="submit" class="btn btn-primary">Confirm Contribution</button>
      </form>
    `);
  } else if (action === 'delete-fund') {
    const res = await apiPost('deletefund.php', { id: act.dataset.id });
    toast(res.message || 'Deleted');
    await loadViewData();
  } else if (action === 'open-add-announcement') {
    openModal('Post Announcement', `
      <form id="modal-ann-form" class="form-stack">
        <div class="field"><label>Title</label><input id="an-title" required /></div>
        <div class="field"><label>Target Audience</label><select id="an-target"><option value="both">Both (Students & Alumni)</option><option value="students">Students</option><option value="alumni">Alumni</option></select></div>
        <div class="field"><label>Message</label><textarea id="an-msg" rows="3" required></textarea></div>
        <button type="submit" class="btn btn-primary">Broadcast Announcement</button>
      </form>
    `);
  } else if (action === 'delete-announcement') {
    const res = await apiPost('deleteannouncement.php', { id: act.dataset.id });
    toast(res.message || 'Deleted');
    await loadViewData();
  }
});

// Form Submissions
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = e.target.id;

  if (id === 'login-form') {
    await performLogin(
      state.authRole,
      document.getElementById('login-email').value.trim(),
      document.getElementById('login-password').value
    );
  } else if (id === 'register-form') {
    const errEl = document.getElementById('reg-error');
    errEl.classList.add('hidden');
    const role = state.authRole;
    const payload = {
      name: document.getElementById('reg-name').value.trim(),
      email: document.getElementById('reg-email').value.trim(),
      phone: document.getElementById('reg-phone').value.trim(),
      password: document.getElementById('reg-password').value
    };
    let endpoint = 'student_register.php';
    if (role === 'student') {
      payload.roll_no = document.getElementById('reg-roll').value.trim();
      payload.department = document.getElementById('reg-dept').value.trim();
      payload.year = document.getElementById('reg-year').value.trim();
    } else if (role === 'alumni') {
      endpoint = 'alumni_register.php';
      payload.roll_no = document.getElementById('reg-roll').value.trim();
      payload.department = document.getElementById('reg-dept').value.trim();
      payload.graduation_year = document.getElementById('reg-year').value.trim();
      payload.degree = document.getElementById('reg-degree').value.trim();
    } else {
      endpoint = 'admin_register.php';
    }
    const res = await apiPost(endpoint, payload);
    if (!res.status) {
      errEl.textContent = res.message || 'Registration failed';
      errEl.classList.remove('hidden');
      return;
    }
    toast(res.message || 'Registered! Signing you in...');
    await performLogin(role, payload.email, payload.password);
  } else if (id === 'modal-event-form') {
    const res = await apiPost('addevent.php', {
      title: document.getElementById('ev-title').value,
      description: document.getElementById('ev-desc').value,
      event_date: document.getElementById('ev-date').value,
      event_time: document.getElementById('ev-time').value,
      venue: document.getElementById('ev-venue').value,
      target_audience: document.getElementById('ev-aud').value
    });
    closeModal();
    toast(res.message || 'Event added');
    await loadViewData();
  } else if (id === 'modal-job-form') {
    const res = await apiPost('addjobs.php', {
      title: document.getElementById('jb-title').value,
      company: document.getElementById('jb-company').value,
      location: document.getElementById('jb-loc').value,
      job_type: document.getElementById('jb-type').value,
      salary: document.getElementById('jb-sal').value,
      last_date: document.getElementById('jb-date').value,
      description: document.getElementById('jb-desc').value,
      roll_no: state.session.roll_no || state.session.name
    });
    closeModal();
    toast(res.message || 'Job posted');
    await loadViewData();
  } else if (id === 'modal-apply-form') {
    const res = await apiPost('submit_job_application.php', {
      roll_no: state.session.roll_no,
      job_id: e.target.dataset.jobId,
      full_name: document.getElementById('ap-name').value,
      email: document.getElementById('ap-email').value,
      phone: document.getElementById('ap-phone').value,
      experience: document.getElementById('ap-exp').value,
      skills: document.getElementById('ap-skills').value,
      cover_letter: document.getElementById('ap-cover').value
    });
    closeModal();
    toast(res.message || 'Application submitted');
    await loadViewData();
  } else if (id === 'modal-mentor-req-form') {
    const res = await apiPost('request_mentorship.php', {
      student_roll_no: state.session.roll_no,
      mentor_roll_no: e.target.dataset.mentorRoll,
      topic: document.getElementById('mr-topic').value
    });
    closeModal();
    toast(res.message || 'Request sent');
    state.view = 'mentorship';
    syncShellUI();
    await loadViewData();
  } else if (id === 'modal-become-mentor-form') {
    const res = await apiPost('alumnimentorrequest.php', {
      roll_no: state.session.roll_no,
      mentorship_field: document.getElementById('bm-field').value,
      working_hours: document.getElementById('bm-hours').value,
      mentorship_style: document.getElementById('bm-style').value
    });
    closeModal();
    toast(res.message || 'Submitted');
    await loadViewData();
  } else if (id === 'modal-comm-form') {
    const res = await apiPost('create_community.php', {
      roll_no: state.session.roll_no,
      name: document.getElementById('cm-name').value,
      description: document.getElementById('cm-desc').value
    });
    closeModal();
    toast(res.message || 'Created');
    await loadViewData();
  } else if (id === 'modal-post-form') {
    const res = await apiPost('create_community_post.php', {
      community_id: state.activeCommunity.id,
      roll_no: state.session.roll_no || 'ADMIN',
      content: document.getElementById('cp-content').value
    });
    closeModal();
    toast(res.message || 'Posted');
    await loadViewData();
  } else if (id === 'modal-fund-form') {
    const res = await apiPost('addfund.php', {
      fund_title: document.getElementById('fn-title').value,
      description: document.getElementById('fn-desc').value,
      target_amount: document.getElementById('fn-target').value,
      last_date: document.getElementById('fn-date').value
    });
    closeModal();
    toast(res.message || 'Campaign created');
    await loadViewData();
  } else if (id === 'modal-donate-form') {
    const f = state.cache.funds.find((x) => String(x.id) === String(e.target.dataset.id));
    const add = Number(document.getElementById('dn-amount').value || 0);
    const res = await apiPost('updatefund.php', {
      id: f.id,
      fund_title: f.fund_title,
      description: f.description || '',
      target_amount: f.target_amount,
      collected_amount: Number(f.collected_amount || 0) + add,
      last_date: f.last_date || '2026-12-31'
    });
    closeModal();
    toast(res.status ? `Thank you! Contributed ${formatINR(add)}` : res.message);
    await loadViewData();
  } else if (id === 'modal-ann-form') {
    const res = await apiPost('addannouncement.php', {
      title: document.getElementById('an-title').value,
      target: document.getElementById('an-target').value,
      message: document.getElementById('an-msg').value
    });
    closeModal();
    toast(res.message || 'Posted');
    await loadViewData();
  } else if (id === 'profile-form') {
    const role = state.session.usertype;
    let res;
    if (role === 'alumni') {
      res = await apiPost('update_alumni_profile.php', {
        roll_no: state.session.roll_no,
        name: document.getElementById('prof-name').value,
        email: document.getElementById('prof-email').value,
        phone: document.getElementById('prof-phone').value,
        department: document.getElementById('prof-dept').value,
        cgpa: document.getElementById('prof-cgpa').value,
        company: document.getElementById('prof-company').value,
        location: document.getElementById('prof-location').value,
        batch_year: document.getElementById('prof-batch').value,
        degree: document.getElementById('prof-degree').value,
        linkedin: document.getElementById('prof-linkedin').value,
        address: document.getElementById('prof-address').value,
        interests: document.getElementById('prof-interests').value
      });
    } else {
      res = await apiPost('update_student_profile.php', {
        roll_no: state.session.roll_no,
        name: document.getElementById('prof-name').value,
        phone: document.getElementById('prof-phone').value,
        department: document.getElementById('prof-dept').value,
        cgpa: document.getElementById('prof-cgpa').value,
        address: document.getElementById('prof-address').value,
        interests: document.getElementById('prof-interests').value
      });
    }
    toast(res.message || 'Profile saved');
    if (res.status) {
      saveSession({ ...state.session, name: document.getElementById('prof-name').value });
      syncShellUI();
      await loadViewData();
    }
  }
});

// Static Listeners
document.getElementById('btn-theme').addEventListener('click', toggleTheme);
document.getElementById('btn-auth-theme').addEventListener('click', toggleTheme);
document.getElementById('btn-refresh').addEventListener('click', loadViewData);
document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-backdrop').addEventListener('click', (e) => {
  if (e.target.id === 'modal-backdrop') closeModal();
});
document.getElementById('btn-logout').addEventListener('click', () => {
  saveSession(null);
  state.activeCommunity = null;
  syncShellUI();
  syncAuthFormUI();
});
document.getElementById('btn-download-apk').addEventListener('click', async () => {
  try {
    const info = await apiGet('download_apk.php?check=1');
    if (info.available) {
      toast('Downloading AlumniConnect.apk...');
      window.location.href = '/download_apk.php';
      return;
    }
    openModal('Download Android APK (com.simats.aluminimanagement)', `
      <div class="form-stack">
        <div class="alert-error" style="background:var(--amber-soft);color:var(--amber);">
          Compiled <code>app-debug.apk</code> was not found on this machine yet because Android SDK / Studio is not installed.
        </div>
        <div class="card-sub">
          <strong>Localhost Backend Ready:</strong> <code>ApiClient.kt</code> is already attached to <code>http://10.0.2.2:8000/</code>.
        </div>
        <div class="field">
          <label>Expected APK Path</label>
          <input type="text" readonly value="${esc(info.expected_path || '')}" />
        </div>
        <div class="field">
          <label>Build Command (once Android SDK is installed)</label>
          <input type="text" readonly value="${esc(info.build_command || '')}" />
        </div>
        <div class="card-actions">
          <a class="btn btn-primary btn-sm" href="/download_apk.php?bundle=source" download>⬇ Download Android Project (.zip)</a>
          <button type="button" class="btn btn-outline btn-sm" id="btn-apk-close">Close</button>
        </div>
      </div>
    `);
    document.getElementById('btn-apk-close')?.addEventListener('click', closeModal);
  } catch (err) {
    toast(`APK check failed: ${err.message}`);
  }
});
document.getElementById('global-search').addEventListener('input', (e) => {
  state.search = e.target.value;
  renderView();
});

// Boot
applyTheme();
syncAuthFormUI();
syncShellUI();
if (state.session) loadViewData();
