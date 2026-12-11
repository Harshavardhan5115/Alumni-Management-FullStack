import { INITIAL_STATE } from './data.js';

const STORAGE_KEY = 'campuspulse_state_v1';

const clone = (obj) => JSON.parse(JSON.stringify(obj));

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return clone(INITIAL_STATE);
    const parsed = JSON.parse(raw);
    const merged = { ...clone(INITIAL_STATE), ...parsed };
    delete merged.messMenu;
    delete merged.spots;
    if (merged.activeView === 'spots') merged.activeView = 'account';
    return merged;
  } catch {
    return clone(INITIAL_STATE);
  }
}

let state = loadState();
let noticeFilter = 'All';
let eventFilter = 'All';
let clubFilter = 'All';
let buzzTab = 'feed';
let lfFilter = 'All';
let feeFilter = 'All';
let authRole = 'student';
let toastTimer = null;

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

function getActiveUser() {
  const sess = state.currentSession;
  if (!sess || !sess.regNo) return null;
  if (sess.role === 'faculty' && state.faculty?.[sess.regNo]) {
    return { role: 'faculty', profile: state.faculty[sess.regNo] };
  }
  if (sess.role === 'student' && state.students?.[sess.regNo]) {
    return { role: 'student', profile: state.students[sess.regNo] };
  }
  return null;
}

function getInitials(name) {
  return String(name || 'CP')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme || 'light');
  const iconText = state.theme === 'dark' ? '☀' : '☾';
  const icon = document.getElementById('theme-icon');
  const authIcon = document.getElementById('btn-auth-theme');
  if (icon) icon.textContent = iconText;
  if (authIcon) authIcon.textContent = iconText;
}

function syncAuthUI() {
  const user = getActiveUser();
  const authScreen = document.getElementById('auth-screen');
  const appShell = document.getElementById('app-shell');

  if (!user) {
    authScreen.classList.remove('hidden');
    appShell.classList.add('hidden');
    return false;
  }

  authScreen.classList.add('hidden');
  appShell.classList.remove('hidden');

  const { role, profile } = user;
  document.getElementById('sidebar-avatar').textContent = profile.avatar || getInitials(profile.name);
  document.getElementById('sidebar-name').textContent = profile.name;
  const roleBadge = document.getElementById('sidebar-role-badge');
  roleBadge.textContent = role === 'faculty' ? 'Faculty' : 'Student';
  roleBadge.className = `badge ${role === 'faculty' ? 'badge-emerald' : 'badge-accent'}`;
  document.getElementById('sidebar-meta').textContent =
    role === 'faculty' ? `${profile.regNo} · ${profile.department}` : `${profile.regNo} · ${profile.department}`;

  const accountNavSpan = document.querySelector('[data-view="account"] span:last-child');
  if (accountNavSpan) {
    accountNavSpan.textContent = role === 'faculty' ? 'Faculty Profile' : 'Account & Fees';
  }
  return true;
}

function updateClock() {
  const el = document.getElementById('live-clock');
  if (!el) return;
  const now = new Date();
  const day = now.toLocaleDateString(undefined, { weekday: 'short' });
  const time = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  el.textContent = `${day} · ${time}`;
}

function updateBadges() {
  const eventsBadge = document.getElementById('badge-events');
  const tasksBadge = document.getElementById('badge-tasks');
  if (eventsBadge) eventsBadge.textContent = String(state.events.length);
  if (tasksBadge) {
    const openCount = state.deadlines.filter((d) => !d.done).length;
    tasksBadge.textContent = String(openCount);
  }
}

function setActiveNav(view) {
  state.activeView = view;
  saveState();
  document.querySelectorAll('#primary-nav .nav-item').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.view === view);
  });
}

function openModal(title, bodyHtml) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHtml;
  document.getElementById('modal-backdrop').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal-backdrop').classList.add('hidden');
}

/* ---------- Views ---------- */

function renderTodayView() {
  const user = getActiveUser();
  if (!user) return '';
  const { role, profile } = user;
  const openTasks = state.deadlines.filter((d) => !d.done);
  const todayClasses = state.timetable[state.selectedDay] || [];
  const totalVotes = state.poll.options.reduce((acc, opt) => acc + opt.votes, 0) || 1;

  const categories = ['All', 'Events', 'Academic', 'Clubs', 'Campus', 'Saved'];
  const filteredNotices = state.notices.filter((n) => {
    if (noticeFilter === 'All') return true;
    if (noticeFilter === 'Saved') return state.bookmarkedNotices.includes(n.id);
    return n.category === noticeFilter;
  });

  return `
    <section class="hero-banner">
      <div>
        <div class="hero-kicker">● ${role === 'faculty' ? 'Faculty Portal' : 'Student Portal'} · ${escapeHtml(profile.regNo)}</div>
        <h2>Welcome back, ${escapeHtml(profile.name)}</h2>
        <p>${
          role === 'faculty'
            ? `${escapeHtml(profile.designation)} — publish official campus notices, host college events, and stay connected with students.`
            : `${escapeHtml(profile.program)} — track campus notices, upcoming events, clubs, deadlines, and college fees in one place.`
        }</p>
      </div>
      <div class="hero-stats">
        ${
          role === 'student'
            ? `
          <div class="hero-stat">
            <div class="hero-stat-value">${state.events.length}</div>
            <div class="hero-stat-label">Upcoming Events</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-value">${state.rsvpedEvents.length}</div>
            <div class="hero-stat-label">Your RSVPs</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-value">${openTasks.length}</div>
            <div class="hero-stat-label">Open Deadlines</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-value">${state.joinedClubs.length}</div>
            <div class="hero-stat-label">Clubs Joined</div>
          </div>`
            : `
          <div class="hero-stat">
            <div class="hero-stat-value">${state.notices.length}</div>
            <div class="hero-stat-label">Active Notices</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-value">${state.events.length}</div>
            <div class="hero-stat-label">Campus Events</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-value">${state.clubs.length}</div>
            <div class="hero-stat-label">Active Clubs</div>
          </div>
          <div class="hero-stat">
            <div class="hero-stat-value">${openTasks.length}</div>
            <div class="hero-stat-label">Open Deadlines</div>
          </div>`
        }
      </div>
    </section>

    <div class="dashboard-grid">
      <div>
        <div class="view-header" style="margin-bottom: 12px;">
          <div>
            <h1 class="view-title" style="font-size: 1.25rem;">Campus Noticeboard</h1>
            <p class="view-subtitle">Department updates, exam alerts &amp; fest announcements</p>
          </div>
          <div style="display:flex;gap:8px;">
            ${role === 'faculty' ? `<button class="btn btn-primary btn-sm" type="button" data-action="open-new-notice">+ Publish Notice</button>` : ''}
            <button class="btn btn-sm" type="button" data-action="reset-demo" title="Reset demo data">Reset Demo</button>
          </div>
        </div>

        <div class="filter-bar">
          ${categories
            .map(
              (cat) => `
            <button type="button" class="pill-btn ${noticeFilter === cat ? 'is-active' : ''}" data-action="filter-notice" data-value="${cat}">
              ${cat}
            </button>`
            )
            .join('')}
        </div>

        <div class="stack">
          ${
            filteredNotices.length === 0
              ? `<div class="card"><p style="margin:0;color:var(--text-muted);">No notices match this filter.</p></div>`
              : filteredNotices
                  .map((n) => {
                    const saved = state.bookmarkedNotices.includes(n.id);
                    return `
                  <article class="card">
                    <div class="card-header">
                      <div class="meta-row">
                        <span class="badge ${n.urgent ? 'badge-rose' : 'badge-accent'}">${n.urgent ? 'Urgent' : escapeHtml(n.category)}</span>
                        <span>${escapeHtml(n.author)}</span>
                        <span>· ${escapeHtml(n.time)}</span>
                      </div>
                      <button type="button" class="btn btn-sm ${saved ? 'btn-soft' : ''}" data-action="toggle-bookmark" data-id="${n.id}">
                        ${saved ? '★ Saved' : '☆ Save'}
                      </button>
                    </div>
                    <h3 class="card-title" style="margin-bottom:6px;">${escapeHtml(n.title)}</h3>
                    <p style="margin:0 0 10px;font-size:0.9rem;color:var(--text-muted);">${escapeHtml(n.body)}</p>
                    <div class="meta-row">
                      <span>📍 ${escapeHtml(n.location)}</span>
                    </div>
                  </article>`;
                  })
                  .join('')
          }
        </div>
      </div>

      <aside class="stack">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${escapeHtml(state.selectedDay)} Schedule Snapshot</h3>
            <button type="button" class="btn btn-sm" data-goto="schedule">Full Timetable →</button>
          </div>
          <div class="stack" style="gap:8px;">
            ${todayClasses
              .slice(0, 3)
              .map(
                (cls) => `
              <div class="class-row" style="grid-template-columns: 95px 1fr;">
                <span class="class-time">${escapeHtml(cls.time.split('–')[0].trim())}</span>
                <div>
                  <div style="font-weight:600;font-size:0.88rem;">${escapeHtml(cls.title)}</div>
                  <div style="font-size:0.76rem;color:var(--text-muted);">${escapeHtml(cls.room)} · ${escapeHtml(cls.type)}</div>
                </div>
              </div>`
              )
              .join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Student Poll</h3>
            <span class="badge badge-emerald">${totalVotes} votes</span>
          </div>
          <p style="margin:0 0 12px;font-size:0.88rem;font-weight:600;">${escapeHtml(state.poll.question)}</p>
          <div>
            ${state.poll.options
              .map((opt) => {
                const pct = Math.round((opt.votes / totalVotes) * 100);
                const isVoted = state.votedPollOption === opt.id;
                return `
                <button type="button" class="poll-option ${isVoted ? 'is-voted' : ''}" data-action="vote-poll" data-id="${opt.id}">
                  <span class="poll-bar-bg" style="width:${state.votedPollOption ? pct : 0}%;"></span>
                  <span class="poll-content">
                    <span>${isVoted ? '✓ ' : ''}${escapeHtml(opt.label)}</span>
                    <span>${state.votedPollOption ? `${pct}%` : 'Vote'}</span>
                  </span>
                </button>`;
              })
              .join('')}
          </div>
          <div style="font-size:0.76rem;color:var(--text-muted);margin-top:4px;">${escapeHtml(state.poll.closes)}</div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${role === 'faculty' ? 'Faculty Account' : 'Student Account & Fees'}</h3>
            <button type="button" class="btn btn-sm" data-goto="account">${role === 'faculty' ? 'Profile →' : 'Manage Fees →'}</button>
          </div>
          ${
            role === 'faculty'
              ? `
            <div style="font-size:0.85rem;color:var(--text-muted);">
              <div style="font-weight:700;color:var(--text);">${escapeHtml(profile.name)} (${escapeHtml(profile.regNo)})</div>
              <div style="margin-top:4px;">📍 ${escapeHtml(profile.office)}</div>
              <div>🕒 ${escapeHtml(profile.officeHours)}</div>
            </div>`
              : (() => {
                  const fees = state.feeItems || [];
                  const pendingList = fees.filter((f) => f.status !== 'Paid');
                  const pendingTotal = pendingList.reduce((sum, f) => sum + f.amount, 0);
                  return `
                  <div class="stack" style="gap:9px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                      <div>
                        <div style="font-weight:700;font-size:1.05rem;">${pendingTotal === 0 ? 'All Fees Paid' : `${formatINR(pendingTotal)} Due`}</div>
                        <div style="font-size:0.76rem;color:var(--text-muted);">${pendingList.length} pending item${pendingList.length === 1 ? '' : 's'} · Reg ${escapeHtml(profile.regNo)}</div>
                      </div>
                      <span class="badge ${pendingTotal === 0 ? 'badge-emerald' : 'badge-amber'}">${pendingTotal === 0 ? 'Cleared' : 'Action Needed'}</span>
                    </div>
                  </div>`;
                })()
          }
        </div>
      </aside>
    </div>
  `;
}

function renderEventsView() {
  const user = getActiveUser();
  const isFaculty = user?.role === 'faculty';
  const categories = ['All', 'Tech', 'Cultural', 'Sports', 'Career', 'Clubs', 'My RSVPs'];
  const filtered = state.events.filter((e) => {
    if (eventFilter === 'All') return true;
    if (eventFilter === 'My RSVPs') return state.rsvpedEvents.includes(e.id);
    return e.category === eventFilter;
  });

  return `
    <div class="view-header">
      <div>
        <h1 class="view-title">Events &amp; College Fests</h1>
        <p class="view-subtitle">Discover workshops, hackathons, fests &amp; get instant campus passes</p>
      </div>
      ${
        isFaculty
          ? `<button type="button" class="btn btn-primary" data-action="open-new-event">+ Host Event</button>`
          : `<span class="badge badge-accent">Posted by Faculty</span>`
      }
    </div>

    <div class="filter-bar">
      ${categories
        .map(
          (cat) => `
        <button type="button" class="pill-btn ${eventFilter === cat ? 'is-active' : ''}" data-action="filter-event" data-value="${cat}">
          ${cat}${cat === 'My RSVPs' ? ` (${state.rsvpedEvents.length})` : ''}
        </button>`
        )
        .join('')}
    </div>

    <div class="cards-grid">
      ${
        filtered.length === 0
          ? `<div class="card"><p style="margin:0;color:var(--text-muted);">No events found for this filter.</p></div>`
          : filtered
              .map((ev) => {
                const going = state.rsvpedEvents.includes(ev.id);
                const pct = Math.min(100, Math.round((ev.registered / ev.capacity) * 100));
                return `
              <article class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
                <div>
                  <div class="card-header">
                    <span class="badge badge-accent">${escapeHtml(ev.category)}</span>
                    <span style="font-size:0.8rem;font-weight:600;color:var(--text-muted);">${escapeHtml(ev.date)}</span>
                  </div>
                  <h3 class="card-title" style="margin-bottom:6px;">${escapeHtml(ev.title)}</h3>
                  <p style="margin:0 0 12px;font-size:0.87rem;color:var(--text-muted);">${escapeHtml(ev.description)}</p>
                  <div class="stack" style="gap:4px;font-size:0.81rem;color:var(--text-muted);">
                    <span>🕒 ${escapeHtml(ev.time)}</span>
                    <span>📍 ${escapeHtml(ev.venue)}</span>
                    <span>🏛 ${escapeHtml(ev.organizer)}</span>
                  </div>
                </div>

                <div>
                  <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-muted);">
                    <span>${ev.registered} / ${ev.capacity} seats filled</span>
                    <span>${pct}%</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${pct}%;"></div>
                  </div>
                  <div style="display:flex;gap:8px;margin-top:10px;">
                    <button type="button" class="btn ${going ? 'btn-soft' : 'btn-primary'}" style="flex:1;" data-action="toggle-rsvp" data-id="${ev.id}">
                      ${going ? '✓ Going (Cancel)' : 'RSVP Now'}
                    </button>
                    ${
                      going
                        ? `<button type="button" class="btn" data-action="view-pass" data-id="${ev.id}">🎟 Pass</button>`
                        : ''
                    }
                  </div>
                </div>
              </article>`;
              })
              .join('')
      }
    </div>
  `;
}

function renderClubsView() {
  const categories = ['All', 'Tech', 'Engineering', 'Arts', 'Business', 'Literary', 'Cultural', 'Joined'];
  const filtered = state.clubs.filter((c) => {
    if (clubFilter === 'All') return true;
    if (clubFilter === 'Joined') return state.joinedClubs.includes(c.id);
    return c.category === clubFilter;
  });

  return `
    <div class="view-header">
      <div>
        <h1 class="view-title">Clubs &amp; Student Societies</h1>
        <p class="view-subtitle">Join active communities, see weekly meetup rooms &amp; club announcements</p>
      </div>
      <span class="badge badge-accent" style="font-size:0.82rem;padding:6px 12px;">${state.joinedClubs.length} Joined</span>
    </div>

    <div class="filter-bar">
      ${categories
        .map(
          (cat) => `
        <button type="button" class="pill-btn ${clubFilter === cat ? 'is-active' : ''}" data-action="filter-club" data-value="${cat}">
          ${cat}
        </button>`
        )
        .join('')}
    </div>

    <div class="cards-grid">
      ${filtered
        .map((club) => {
          const joined = state.joinedClubs.includes(club.id);
          return `
          <article class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
            <div>
              <div class="card-header">
                <span class="badge badge-accent">${escapeHtml(club.category)}</span>
                <span style="font-size:0.8rem;color:var(--text-muted);">${club.members} members</span>
              </div>
              <h3 class="card-title" style="margin-bottom:6px;">${escapeHtml(club.name)}</h3>
              <p style="margin:0 0 12px;font-size:0.87rem;color:var(--text-muted);">${escapeHtml(club.tagline)}</p>
              <div class="stack" style="gap:4px;font-size:0.8rem;color:var(--text-muted);">
                <span>📅 ${escapeHtml(club.schedule)}</span>
                <span>🚪 ${escapeHtml(club.room)}</span>
                <span>👤 Lead: ${escapeHtml(club.lead)}</span>
              </div>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn ${joined ? 'btn-soft' : 'btn-primary'}" style="flex:1;" data-action="toggle-club" data-id="${club.id}">
                ${joined ? '✓ Joined' : '+ Join Club'}
              </button>
              <button type="button" class="btn" data-action="club-details" data-id="${club.id}">Updates</button>
            </div>
          </article>`;
        })
        .join('')}
    </div>
  `;
}

function renderScheduleView() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const classes = state.timetable[state.selectedDay] || [];

  return `
    <div class="view-header">
      <div>
        <h1 class="view-title">Timetable &amp; Tasks</h1>
        <p class="view-subtitle">Weekly schedule alongside assignment &amp; exam reminders</p>
      </div>
    </div>

    <div class="dashboard-grid">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Weekly Timetable</h3>
          <div style="display:flex;gap:6px;">
            ${days
              .map(
                (day) => `
              <button type="button" class="pill-btn ${state.selectedDay === day ? 'is-active' : ''}" data-action="select-day" data-day="${day}">
                ${day}
              </button>`
              )
              .join('')}
          </div>
        </div>

        <div class="stack" style="gap:10px;">
          ${classes
            .map(
              (c) => `
            <div class="class-row">
              <div class="class-time">${escapeHtml(c.time)}</div>
              <div>
                <div style="font-weight:700;font-size:0.93rem;">${escapeHtml(c.code)} · ${escapeHtml(c.title)}</div>
                <div style="font-size:0.8rem;color:var(--text-muted);">📍 ${escapeHtml(c.room)} · ${escapeHtml(c.prof)}</div>
              </div>
              <span class="badge ${c.type === 'Lab' ? 'badge-amber' : c.type === 'Event' ? 'badge-emerald' : 'badge-accent'}">${escapeHtml(c.type)}</span>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Deadlines &amp; Tasks</h3>
          <span class="badge badge-amber">${state.deadlines.filter((d) => !d.done).length} remaining</span>
        </div>

        <form id="add-task-form" class="form-grid" style="margin-bottom:14px;">
          <input type="text" id="new-task-title" class="input" placeholder="Add assignment, quiz, or lab due..." required />
          <div style="display:flex;gap:8px;">
            <input type="text" id="new-task-course" class="input" placeholder="Course (e.g. CS301)" value="CS301" style="flex:1;" />
            <select id="new-task-priority" class="select" style="width:120px;">
              <option value="High">High</option>
              <option value="Medium" selected>Medium</option>
              <option value="Low">Low</option>
            </select>
            <button type="submit" class="btn btn-primary">Add</button>
          </div>
        </form>

        <div class="stack" style="gap:8px;">
          ${state.deadlines
            .map((task) => {
              const pBadge = task.priority === 'High' ? 'badge-rose' : task.priority === 'Medium' ? 'badge-amber' : 'badge-emerald';
              return `
              <div class="task-row ${task.done ? 'is-done' : ''}">
                <input type="checkbox" class="task-check" ${task.done ? 'checked' : ''} data-action="toggle-task" data-id="${task.id}" aria-label="Mark task complete" />
                <div style="flex:1;">
                  <div class="task-title" style="font-weight:600;font-size:0.88rem;">${escapeHtml(task.title)}</div>
                  <div class="meta-row" style="margin-top:3px;">
                    <span class="badge">${escapeHtml(task.course)}</span>
                    <span class="badge ${pBadge}">${escapeHtml(task.priority)}</span>
                    <span>Due: ${escapeHtml(task.due)}</span>
                  </div>
                </div>
                <button type="button" class="btn btn-sm" data-action="delete-task" data-id="${task.id}" aria-label="Delete task">×</button>
              </div>`;
            })
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderBuzzView() {
  const lfCategories = ['All', 'Lost', 'Found', 'Swap'];
  const filteredLf = state.lostFound.filter((item) => lfFilter === 'All' || item.type === lfFilter);

  return `
    <div class="view-header">
      <div>
        <h1 class="view-title">Campus Buzz &amp; Lost/Found</h1>
        <p class="view-subtitle">Real-time student chatter, study groups, shuttle tips &amp; lost items</p>
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="pill-btn ${buzzTab === 'feed' ? 'is-active' : ''}" data-action="switch-buzz-tab" data-tab="feed">
          Campus Feed (${state.buzzPosts.length})
        </button>
        <button type="button" class="pill-btn ${buzzTab === 'lf' ? 'is-active' : ''}" data-action="switch-buzz-tab" data-tab="lf">
          Lost, Found &amp; Swap (${state.lostFound.filter((x) => !x.resolved).length})
        </button>
      </div>
    </div>

    ${
      buzzTab === 'feed'
        ? `
      <div class="card" style="margin-bottom:18px;">
        <form id="new-buzz-form" class="inline-form" style="margin-top:0;">
          <input type="text" id="buzz-text" class="input" placeholder="Share what's happening on campus (e.g., free snacks, study spot, shuttle alert)..." required />
          <select id="buzz-tag" class="select" style="width:150px;">
            <option value="Campus Tip">Campus Tip</option>
            <option value="Study Group">Study Group</option>
            <option value="Transit">Transit</option>
            <option value="Question">Question</option>
          </select>
          <button type="submit" class="btn btn-primary">Post</button>
        </form>
      </div>

      <div class="stack">
        ${state.buzzPosts
          .map((post) => {
            const upvoted = state.upvotedBuzz.includes(post.id);
            return `
            <article class="card">
              <div class="card-header">
                <div class="meta-row">
                  <span class="badge badge-accent">${escapeHtml(post.tag)}</span>
                  <strong style="color:var(--text);">${escapeHtml(post.author)}</strong>
                  <span>· ${escapeHtml(post.time)}</span>
                </div>
                <button type="button" class="btn btn-sm ${upvoted ? 'btn-soft' : ''}" data-action="upvote-buzz" data-id="${post.id}">
                  ▲ ${post.upvotes}
                </button>
              </div>
              <p style="margin:0;font-size:0.93rem;">${escapeHtml(post.content)}</p>

              <div class="comment-list">
                ${post.comments
                  .map(
                    (c) => `<div class="comment-item"><strong>${escapeHtml(c.author)}:</strong> ${escapeHtml(c.text)}</div>`
                  )
                  .join('')}
                <form class="inline-form comment-form" data-post-id="${post.id}">
                  <input type="text" class="input" placeholder="Write a reply..." required />
                  <button type="submit" class="btn btn-sm">Reply</button>
                </form>
              </div>
            </article>`;
          })
          .join('')}
      </div>`
        : `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
        <div class="filter-bar" style="margin-bottom:0;">
          ${lfCategories
            .map(
              (cat) => `
            <button type="button" class="pill-btn ${lfFilter === cat ? 'is-active' : ''}" data-action="filter-lf" data-value="${cat}">${cat}</button>`
            )
            .join('')}
        </div>
        <button type="button" class="btn btn-primary" data-action="open-new-lf">+ Report Lost / Found</button>
      </div>

      <div class="cards-grid">
        ${filteredLf
          .map((item) => {
            const badgeCls = item.type === 'Lost' ? 'badge-rose' : item.type === 'Found' ? 'badge-emerald' : 'badge-amber';
            return `
            <article class="card" style="opacity:${item.resolved ? '0.6' : '1'};">
              <div class="card-header">
                <span class="badge ${badgeCls}">${escapeHtml(item.type)}</span>
                <span style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(item.time)}</span>
              </div>
              <h3 class="card-title" style="margin-bottom:6px;${item.resolved ? 'text-decoration:line-through;' : ''}">${escapeHtml(item.title)}</h3>
              <div class="stack" style="gap:4px;font-size:0.82rem;color:var(--text-muted);margin-bottom:12px;">
                <span>📍 ${escapeHtml(item.location)}</span>
                <span>📞 ${escapeHtml(item.contact)}</span>
              </div>
              <button type="button" class="btn btn-sm ${item.resolved ? 'btn-soft' : ''}" data-action="toggle-lf-resolved" data-id="${item.id}">
                ${item.resolved ? '✓ Resolved (Reopen)' : 'Mark as Resolved'}
              </button>
            </article>`;
          })
          .join('')}
      </div>`
    }
  `;
}

function renderAccountView() {
  const user = getActiveUser();
  if (!user) return '';
  const { role, profile } = user;

  if (role === 'faculty') {
    return `
      <div class="view-header">
        <div>
          <h1 class="view-title">Faculty Profile &amp; Controls</h1>
          <p class="view-subtitle">Faculty Reg No: ${escapeHtml(profile.regNo)} · ${escapeHtml(profile.designation)}</p>
        </div>
        <span class="badge badge-emerald">Verified Faculty</span>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <div class="stack" style="gap:8px;">
          <div style="font-size:1.15rem;font-weight:800;">${escapeHtml(profile.name)}</div>
          <div style="font-size:0.88rem;color:var(--text-muted);">🏛 Department: ${escapeHtml(profile.department)}</div>
          <div style="font-size:0.88rem;color:var(--text-muted);">📍 Office: ${escapeHtml(profile.office)}</div>
          <div style="font-size:0.88rem;color:var(--text-muted);">🕒 Office Hours: ${escapeHtml(profile.officeHours)}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Faculty Actions</h3>
          <span class="badge badge-accent">Faculty Permissions</span>
        </div>
        <p style="margin:0 0 14px;font-size:0.88rem;color:var(--text-muted);">As verified faculty, you can host campus events and publish official notices.</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <button type="button" class="btn btn-primary" data-action="open-new-event">+ Host Event</button>
          <button type="button" class="btn" data-action="open-new-notice">+ Publish Notice</button>
        </div>
      </div>
    `;
  }

  const fees = state.feeItems || [];
  const totalAmount = fees.reduce((sum, f) => sum + f.amount, 0) || 1;
  const paidAmount = fees.filter((f) => f.status === 'Paid').reduce((sum, f) => sum + f.amount, 0);
  const pendingAmount = fees.filter((f) => f.status !== 'Paid').reduce((sum, f) => sum + f.amount, 0);
  const paidPct = Math.round((paidAmount / totalAmount) * 100);
  const filteredFees = fees.filter((f) => feeFilter === 'All' || f.status === feeFilter);

  return `
    <div class="view-header">
      <div>
        <h1 class="view-title">Student Account &amp; College Fees</h1>
        <p class="view-subtitle">Reg No: ${escapeHtml(profile.regNo)} · ${escapeHtml(profile.program)}</p>
      </div>
      <span class="badge badge-emerald">${escapeHtml(profile.accountStatus)}</span>
    </div>

    <div class="card" style="margin-bottom:18px;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;margin-bottom:10px;">
        <div>
          <div style="font-size:0.8rem;color:var(--text-muted);">${escapeHtml(profile.name)} · ${escapeHtml(profile.scholarship)}</div>
          <div style="font-size:1.35rem;font-weight:800;margin-top:4px;">
            ${pendingAmount === 0 ? 'All Semester Fees Cleared' : `${formatINR(pendingAmount)} Pending`}
          </div>
        </div>
        <div style="display:flex;gap:18px;">
          <div>
            <div style="font-size:0.75rem;color:var(--text-muted);">Total Paid</div>
            <div style="font-weight:700;color:var(--emerald);">${formatINR(paidAmount)}</div>
          </div>
          <div>
            <div style="font-size:0.75rem;color:var(--text-muted);">Semester Total</div>
            <div style="font-weight:700;">${formatINR(totalAmount)}</div>
          </div>
        </div>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${paidPct}%;background:var(--emerald);"></div>
      </div>
      <div style="font-size:0.78rem;color:var(--text-muted);">${paidPct}% of semester fees paid</div>
    </div>

    <div class="filter-bar">
      ${['All', 'Pending', 'Paid']
        .map(
          (status) => `
        <button type="button" class="pill-btn ${feeFilter === status ? 'is-active' : ''}" data-action="filter-fee" data-value="${status}">
          ${status}
        </button>`
        )
        .join('')}
    </div>

    <div class="cards-grid">
      ${filteredFees
        .map((fee) => {
          const isPaid = fee.status === 'Paid';
          return `
          <article class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
            <div>
              <div class="card-header">
                <span class="badge badge-accent">${escapeHtml(fee.category)}</span>
                <span class="badge ${isPaid ? 'badge-emerald' : 'badge-amber'}">${escapeHtml(fee.status)}</span>
              </div>
              <h3 class="card-title" style="margin-bottom:4px;">${escapeHtml(fee.title)}</h3>
              <div style="font-size:1.25rem;font-weight:800;margin-bottom:8px;">${formatINR(fee.amount)}</div>
              <div style="font-size:0.8rem;color:var(--text-muted);">
                ${
                  isPaid
                    ? `Paid on ${escapeHtml(fee.paidOn)} via ${escapeHtml(fee.method)}`
                    : `Due by ${escapeHtml(fee.dueDate)}`
                }
              </div>
            </div>
            <div>
              ${
                isPaid
                  ? `<button type="button" class="btn btn-sm" style="width:100%;" data-action="view-receipt" data-id="${fee.id}">🧾 View Receipt</button>`
                  : `<button type="button" class="btn btn-primary btn-sm" style="width:100%;" data-action="open-pay-fee" data-id="${fee.id}">Pay ${formatINR(fee.amount)}</button>`
              }
            </div>
          </article>`;
        })
        .join('')}
    </div>
  `;
}

function renderActiveView() {
  if (!syncAuthUI()) return;
  const root = document.getElementById('view-root');
  updateBadges();

  switch (state.activeView) {
    case 'events':
      root.innerHTML = renderEventsView();
      break;
    case 'clubs':
      root.innerHTML = renderClubsView();
      break;
    case 'schedule':
      root.innerHTML = renderScheduleView();
      break;
    case 'buzz':
      root.innerHTML = renderBuzzView();
      break;
    case 'account':
      root.innerHTML = renderAccountView();
      break;
    case 'today':
    default:
      root.innerHTML = renderTodayView();
      break;
  }
}

/* ---------- Search ---------- */

function handleSearch(query) {
  const panel = document.getElementById('search-results-panel');
  const clearBtn = document.getElementById('clear-search');
  const q = query.trim().toLowerCase();

  clearBtn.classList.toggle('hidden', q.length === 0);

  if (!q) {
    panel.classList.add('hidden');
    panel.innerHTML = '';
    return;
  }

  const hits = [];
  state.notices.forEach((n) => {
    if (`${n.title} ${n.body} ${n.author}`.toLowerCase().includes(q)) {
      hits.push({ kind: 'Notice', label: n.title, sub: n.author, view: 'today' });
    }
  });
  state.events.forEach((e) => {
    if (`${e.title} ${e.venue} ${e.organizer} ${e.category}`.toLowerCase().includes(q)) {
      hits.push({ kind: 'Event', label: e.title, sub: `${e.date} · ${e.venue}`, view: 'events' });
    }
  });
  state.clubs.forEach((c) => {
    if (`${c.name} ${c.tagline} ${c.category}`.toLowerCase().includes(q)) {
      hits.push({ kind: 'Club', label: c.name, sub: c.schedule, view: 'clubs' });
    }
  });
  state.lostFound.forEach((l) => {
    if (`${l.title} ${l.location}`.toLowerCase().includes(q)) {
      hits.push({ kind: l.type, label: l.title, sub: l.location, view: 'buzz' });
    }
  });
  state.deadlines.forEach((d) => {
    if (`${d.title} ${d.course}`.toLowerCase().includes(q)) {
      hits.push({ kind: 'Deadline', label: d.title, sub: d.due, view: 'schedule' });
    }
  });
  (state.feeItems || []).forEach((f) => {
    if (`${f.title} ${f.category} ${f.status}`.toLowerCase().includes(q)) {
      hits.push({ kind: 'Fee', label: f.title, sub: `${formatINR(f.amount)} · ${f.status}`, view: 'account' });
    }
  });

  panel.classList.remove('hidden');
  if (hits.length === 0) {
    panel.innerHTML = `<div style="font-size:0.88rem;color:var(--text-muted);">No campus matches for "<strong>${escapeHtml(query)}</strong>".</div>`;
    return;
  }

  panel.innerHTML = `
    <div style="font-size:0.78rem;font-weight:700;color:var(--text-muted);margin-bottom:6px;">
      ${hits.length} match${hits.length === 1 ? '' : 'es'} across campus
    </div>
    ${hits
      .slice(0, 6)
      .map(
        (h) => `
      <div class="search-hit">
        <div>
          <span class="badge badge-accent" style="margin-right:6px;">${escapeHtml(h.kind)}</span>
          <strong style="font-size:0.88rem;">${escapeHtml(h.label)}</strong>
          <span style="font-size:0.78rem;color:var(--text-muted);margin-left:6px;">${escapeHtml(h.sub)}</span>
        </div>
        <button type="button" class="btn btn-sm" data-goto="${h.view}">Open →</button>
      </div>`
      )
      .join('')}
  `;
}

/* ---------- Modals ---------- */

function openPostUpdateModal(defaultType = 'buzz') {
  const user = getActiveUser();
  const isFaculty = user?.role === 'faculty';
  const safeDefault = (defaultType === 'event' || defaultType === 'notice') && !isFaculty ? 'buzz' : defaultType;
  openModal(
    'Post Campus Update',
    `
    <form id="modal-post-form" class="form-grid">
      <div>
        <label class="field-label" for="post-kind">What would you like to share?</label>
        <select id="post-kind" class="select">
          <option value="buzz" ${safeDefault === 'buzz' ? 'selected' : ''}>Campus Buzz / Tip</option>
          <option value="lf" ${safeDefault === 'lf' ? 'selected' : ''}>Lost &amp; Found / Swap</option>
          ${isFaculty ? `<option value="event" ${safeDefault === 'event' ? 'selected' : ''}>New Campus Event (Faculty)</option>` : ''}
          ${isFaculty ? `<option value="notice" ${safeDefault === 'notice' ? 'selected' : ''}>Official Notice (Faculty)</option>` : ''}
        </select>
      </div>

      <div id="post-fields"></div>

      <button type="submit" class="btn btn-primary">Publish to CampusPulse</button>
    </form>`
  );

  const kindSelect = document.getElementById('post-kind');
  const fieldsEl = document.getElementById('post-fields');

  const renderFields = () => {
    const kind = kindSelect.value;
    if (kind === 'notice') {
      fieldsEl.innerHTML = `
        <div class="form-grid">
          <div><label class="field-label">Notice Title</label><input class="input" id="f-title" required placeholder="e.g., CS301 Lab Rescheduled to Friday" /></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div><label class="field-label">Category</label>
              <select class="select" id="f-cat"><option>Academic</option><option>Events</option><option>Campus</option><option>Clubs</option></select>
            </div>
            <div><label class="field-label">Location</label><input class="input" id="f-loc" required value="Academic Block" /></div>
          </div>
          <div><label class="field-label">Details</label><textarea class="textarea" id="f-desc" rows="3" required placeholder="Details for students..."></textarea></div>
        </div>`;
    } else if (kind === 'event') {
      fieldsEl.innerHTML = `
        <div class="form-grid">
          <div><label class="field-label">Event Title</label><input class="input" id="f-title" required placeholder="e.g., AI Study Jam" /></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div><label class="field-label">Category</label>
              <select class="select" id="f-cat"><option>Tech</option><option>Cultural</option><option>Sports</option><option>Career</option><option>Clubs</option></select>
            </div>
            <div><label class="field-label">Date</label><input class="input" id="f-date" required value="Sat, Dec 12" /></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div><label class="field-label">Time</label><input class="input" id="f-time" required value="04:00 PM" /></div>
            <div><label class="field-label">Venue</label><input class="input" id="f-venue" required placeholder="Seminar Hall 2" /></div>
          </div>
          <div><label class="field-label">Description</label><textarea class="textarea" id="f-desc" rows="2" required placeholder="Short summary for students..."></textarea></div>
        </div>`;
    } else if (kind === 'lf') {
      fieldsEl.innerHTML = `
        <div class="form-grid">
          <div><label class="field-label">Type</label>
            <select class="select" id="f-lf-type"><option>Lost</option><option>Found</option><option>Swap</option></select>
          </div>
          <div><label class="field-label">Item Name</label><input class="input" id="f-title" required placeholder="e.g., Blue Hydroflask Bottle" /></div>
          <div><label class="field-label">Location</label><input class="input" id="f-loc" required placeholder="e.g., Library 2nd Floor" /></div>
          <div><label class="field-label">Contact / Pickup Info</label><input class="input" id="f-contact" required placeholder="e.g., DM @aarav_cs or Security Gate" /></div>
        </div>`;
    } else {
      fieldsEl.innerHTML = `
        <div class="form-grid">
          <div><label class="field-label">Tag</label>
            <select class="select" id="f-tag"><option>Campus Tip</option><option>Study Group</option><option>Transit</option><option>Question</option></select>
          </div>
          <div><label class="field-label">Message</label><textarea class="textarea" id="f-content" rows="3" required placeholder="What's happening around college right now?"></textarea></div>
        </div>`;
    }
  };

  renderFields();
  kindSelect.addEventListener('change', renderFields);

  document.getElementById('modal-post-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const kind = kindSelect.value;
    const activeUser = getActiveUser();
    const actorLabel = activeUser ? `${activeUser.profile.name} (${activeUser.profile.regNo})` : 'Campus Member';

    if ((kind === 'notice' || kind === 'event') && activeUser?.role !== 'faculty') {
      showToast('Only faculty can publish notices or events');
      return;
    }

    if (kind === 'notice') {
      state.notices.unshift({
        id: `not-${Date.now()}`,
        title: document.getElementById('f-title').value.trim(),
        category: document.getElementById('f-cat').value,
        urgent: false,
        author: actorLabel,
        time: 'Just now',
        location: document.getElementById('f-loc').value.trim(),
        body: document.getElementById('f-desc').value.trim()
      });
      setActiveNav('today');
      showToast('Official notice published!');
    } else if (kind === 'event') {
      const id = `evt-${Date.now()}`;
      state.events.unshift({
        id,
        title: document.getElementById('f-title').value.trim(),
        category: document.getElementById('f-cat').value,
        date: document.getElementById('f-date').value.trim(),
        time: document.getElementById('f-time').value.trim(),
        venue: document.getElementById('f-venue').value.trim(),
        organizer: actorLabel,
        capacity: 100,
        registered: 1,
        featured: false,
        description: document.getElementById('f-desc').value.trim()
      });
      state.rsvpedEvents.push(id);
      setActiveNav('events');
      showToast('Event published & added to your RSVPs!');
    } else if (kind === 'lf') {
      state.lostFound.unshift({
        id: `lf-${Date.now()}`,
        type: document.getElementById('f-lf-type').value,
        title: document.getElementById('f-title').value.trim(),
        location: document.getElementById('f-loc').value.trim(),
        time: 'Just now',
        contact: document.getElementById('f-contact').value.trim(),
        resolved: false
      });
      buzzTab = 'lf';
      setActiveNav('buzz');
      showToast('Item posted to Lost & Found!');
    } else {
      state.buzzPosts.unshift({
        id: `buzz-${Date.now()}`,
        author: actorLabel,
        tag: document.getElementById('f-tag').value,
        time: 'Just now',
        content: document.getElementById('f-content').value.trim(),
        upvotes: 1,
        comments: []
      });
      buzzTab = 'feed';
      setActiveNav('buzz');
      showToast('Update shared to Campus Buzz!');
    }

    saveState();
    closeModal();
    renderActiveView();
  });
}

/* ---------- Event Delegation ---------- */

document.addEventListener('click', (e) => {
  const navBtn = e.target.closest('[data-view]');
  if (navBtn) {
    setActiveNav(navBtn.dataset.view);
    renderActiveView();
    return;
  }

  const gotoBtn = e.target.closest('[data-goto]');
  if (gotoBtn) {
    setActiveNav(gotoBtn.dataset.goto);
    document.getElementById('search-results-panel').classList.add('hidden');
    renderActiveView();
    return;
  }

  const actionEl = e.target.closest('[data-action]');
  if (!actionEl) return;

  const { action, id, value, day, tab, level } = actionEl.dataset;

  switch (action) {
    case 'filter-notice':
      noticeFilter = value;
      renderActiveView();
      break;

    case 'toggle-bookmark': {
      const idx = state.bookmarkedNotices.indexOf(id);
      if (idx >= 0) {
        state.bookmarkedNotices.splice(idx, 1);
        showToast('Removed from saved notices');
      } else {
        state.bookmarkedNotices.push(id);
        showToast('Notice saved');
      }
      saveState();
      renderActiveView();
      break;
    }

    case 'vote-poll': {
      if (state.votedPollOption === id) break;
      if (state.votedPollOption) {
        const prev = state.poll.options.find((o) => o.id === state.votedPollOption);
        if (prev && prev.votes > 0) prev.votes -= 1;
      }
      const next = state.poll.options.find((o) => o.id === id);
      if (next) next.votes += 1;
      state.votedPollOption = id;
      saveState();
      showToast('Vote recorded!');
      renderActiveView();
      break;
    }

    case 'filter-event':
      eventFilter = value;
      renderActiveView();
      break;

    case 'toggle-rsvp': {
      const ev = state.events.find((item) => item.id === id);
      if (!ev) break;
      const idx = state.rsvpedEvents.indexOf(id);
      if (idx >= 0) {
        state.rsvpedEvents.splice(idx, 1);
        ev.registered = Math.max(0, ev.registered - 1);
        showToast('RSVP cancelled');
      } else {
        state.rsvpedEvents.push(id);
        ev.registered = Math.min(ev.capacity, ev.registered + 1);
        showToast('RSVP confirmed! Campus pass ready');
      }
      saveState();
      renderActiveView();
      break;
    }

    case 'view-pass': {
      const ev = state.events.find((item) => item.id === id);
      if (!ev) break;
      const user = getActiveUser();
      const passId = `CP-${ev.id.toUpperCase()}-2026`;
      openModal(
        'Campus Event Pass',
        `
        <div class="pass-box">
          <span class="badge badge-emerald">Confirmed Entry</span>
          <h3 style="margin:10px 0 4px;">${escapeHtml(ev.title)}</h3>
          <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">${escapeHtml(ev.date)} · ${escapeHtml(ev.time)}</p>
          <p style="margin:4px 0 12px;font-size:0.86rem;color:var(--text-muted);">📍 ${escapeHtml(ev.venue)}</p>
          <div class="pass-code">${escapeHtml(passId)}</div>
          <div style="font-size:0.78rem;color:var(--text-muted);">Holder: ${escapeHtml(user?.profile.name || 'Student')} · ${escapeHtml(user?.profile.regNo || '')}</div>
        </div>`
      );
      break;
    }

    case 'open-new-event':
      if (getActiveUser()?.role !== 'faculty') {
        showToast('Only faculty can host events');
        break;
      }
      openPostUpdateModal('event');
      break;

    case 'filter-club':
      clubFilter = value;
      renderActiveView();
      break;

    case 'toggle-club': {
      const club = state.clubs.find((c) => c.id === id);
      if (!club) break;
      const idx = state.joinedClubs.indexOf(id);
      if (idx >= 0) {
        state.joinedClubs.splice(idx, 1);
        club.members = Math.max(0, club.members - 1);
        showToast(`Left ${club.name}`);
      } else {
        state.joinedClubs.push(id);
        club.members += 1;
        showToast(`Welcome to ${club.name}!`);
      }
      saveState();
      renderActiveView();
      break;
    }

    case 'club-details': {
      const club = state.clubs.find((c) => c.id === id);
      if (!club) break;
      openModal(
        club.name,
        `
        <div class="stack">
          <div class="meta-row">
            <span class="badge badge-accent">${escapeHtml(club.category)}</span>
            <span>${club.members} active members</span>
          </div>
          <p style="margin:0;font-size:0.92rem;">${escapeHtml(club.tagline)}</p>
          <div class="card" style="background:var(--surface-alt);">
            <div style="font-size:0.78rem;font-weight:700;color:var(--accent);margin-bottom:4px;">LATEST CLUB UPDATE</div>
            <div style="font-size:0.88rem;">${escapeHtml(club.nextUpdate)}</div>
          </div>
          <div style="font-size:0.84rem;color:var(--text-muted);">
            <div>📅 Meets: ${escapeHtml(club.schedule)}</div>
            <div>🚪 Location: ${escapeHtml(club.room)}</div>
            <div>👤 Lead: ${escapeHtml(club.lead)}</div>
          </div>
        </div>`
      );
      break;
    }

    case 'select-day':
      state.selectedDay = day;
      saveState();
      renderActiveView();
      break;

    case 'delete-task':
      state.deadlines = state.deadlines.filter((t) => t.id !== id);
      saveState();
      showToast('Deadline removed');
      renderActiveView();
      break;

    case 'switch-buzz-tab':
      buzzTab = tab;
      renderActiveView();
      break;

    case 'upvote-buzz': {
      const post = state.buzzPosts.find((p) => p.id === id);
      if (!post) break;
      const idx = state.upvotedBuzz.indexOf(id);
      if (idx >= 0) {
        state.upvotedBuzz.splice(idx, 1);
        post.upvotes = Math.max(0, post.upvotes - 1);
      } else {
        state.upvotedBuzz.push(id);
        post.upvotes += 1;
      }
      saveState();
      renderActiveView();
      break;
    }

    case 'filter-lf':
      lfFilter = value;
      renderActiveView();
      break;

    case 'open-new-lf':
      openPostUpdateModal('lf');
      break;

    case 'toggle-lf-resolved': {
      const item = state.lostFound.find((x) => x.id === id);
      if (!item) break;
      item.resolved = !item.resolved;
      saveState();
      showToast(item.resolved ? 'Marked as resolved' : 'Reopened item');
      renderActiveView();
      break;
    }

    case 'open-new-notice':
      if (getActiveUser()?.role !== 'faculty') {
        showToast('Only faculty can publish notices');
        break;
      }
      openPostUpdateModal('notice');
      break;

    case 'filter-fee':
      feeFilter = value;
      renderActiveView();
      break;

    case 'open-pay-fee': {
      const fee = (state.feeItems || []).find((f) => f.id === id);
      if (!fee) break;
      openModal(
        'Pay College Fee',
        `
        <form id="pay-fee-form" data-fee-id="${fee.id}" class="form-grid">
          <div class="card" style="background:var(--surface-alt);">
            <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(fee.category)} · Due ${escapeHtml(fee.dueDate)}</div>
            <div style="font-weight:700;font-size:1rem;margin:4px 0;">${escapeHtml(fee.title)}</div>
            <div style="font-size:1.35rem;font-weight:800;color:var(--accent);">${formatINR(fee.amount)}</div>
          </div>
          <div>
            <label class="field-label" for="fee-pay-method">Payment Method</label>
            <select id="fee-pay-method" class="select">
              <option value="UPI (Campus Pay)">UPI (Campus Pay)</option>
              <option value="NetBanking">NetBanking</option>
              <option value="Debit / Credit Card">Debit / Credit Card</option>
              <option value="Education Loan / Aid">Education Loan / Aid</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary">Confirm Payment (${formatINR(fee.amount)})</button>
        </form>`
      );
      break;
    }

    case 'view-receipt': {
      const fee = (state.feeItems || []).find((f) => f.id === id);
      if (!fee) break;
      const user = getActiveUser();
      openModal(
        'Official Fee Receipt',
        `
        <div class="pass-box">
          <span class="badge badge-emerald">Payment Verified</span>
          <h3 style="margin:10px 0 4px;">${escapeHtml(fee.title)}</h3>
          <div style="font-size:1.4rem;font-weight:800;margin:6px 0;">${formatINR(fee.amount)}</div>
          <p style="margin:0;font-size:0.84rem;color:var(--text-muted);">Paid on ${escapeHtml(fee.paidOn)} via ${escapeHtml(fee.method)}</p>
          <div class="pass-code">${escapeHtml(fee.receiptId)}</div>
          <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(user?.profile.name || 'Student')} · Reg ${escapeHtml(user?.profile.regNo || '')}</div>
        </div>`
      );
      break;
    }

    case 'reset-demo': {
      const savedSession = state.currentSession;
      localStorage.removeItem(STORAGE_KEY);
      state = clone(INITIAL_STATE);
      state.currentSession = savedSession;
      saveState();
      noticeFilter = 'All';
      eventFilter = 'All';
      clubFilter = 'All';
      lfFilter = 'All';
      feeFilter = 'All';
      applyTheme();
      renderActiveView();
      showToast('Demo data restored');
      break;
    }
  }
});

document.addEventListener('change', (e) => {
  const check = e.target.closest('[data-action="toggle-task"]');
  if (!check) return;
  const task = state.deadlines.find((t) => t.id === check.dataset.id);
  if (!task) return;
  task.done = check.checked;
  saveState();
  renderActiveView();
});

document.addEventListener('submit', (e) => {
  if (e.target.id === 'add-task-form') {
    e.preventDefault();
    const titleInput = document.getElementById('new-task-title');
    const courseInput = document.getElementById('new-task-course');
    const priorityInput = document.getElementById('new-task-priority');
    const title = titleInput.value.trim();
    if (!title) return;

    state.deadlines.unshift({
      id: `dl-${Date.now()}`,
      title,
      course: courseInput.value.trim() || 'General',
      due: 'Upcoming',
      priority: priorityInput.value,
      done: false
    });
    saveState();
    showToast('Deadline added');
    renderActiveView();
    return;
  }

  if (e.target.id === 'new-buzz-form') {
    e.preventDefault();
    const textInput = document.getElementById('buzz-text');
    const tagInput = document.getElementById('buzz-tag');
    const text = textInput.value.trim();
    if (!text) return;
    const activeUser = getActiveUser();

    state.buzzPosts.unshift({
      id: `buzz-${Date.now()}`,
      author: activeUser ? `${activeUser.profile.name} · ${activeUser.profile.regNo}` : 'Campus Member',
      tag: tagInput.value,
      time: 'Just now',
      content: text,
      upvotes: 1,
      comments: []
    });
    saveState();
    showToast('Posted to Campus Buzz!');
    renderActiveView();
    return;
  }

  if (e.target.id === 'pay-fee-form') {
    e.preventDefault();
    const feeId = e.target.dataset.feeId;
    const fee = (state.feeItems || []).find((f) => f.id === feeId);
    if (!fee) return;
    fee.status = 'Paid';
    fee.paidOn = 'Dec 11, 2026';
    fee.method = document.getElementById('fee-pay-method').value;
    fee.receiptId = `RCP-2026-${String(Date.now()).slice(-4)}`;
    saveState();
    closeModal();
    showToast(`Paid ${formatINR(fee.amount)} — Receipt generated!`);
    renderActiveView();
    return;
  }

  if (e.target.classList.contains('comment-form')) {
    e.preventDefault();
    const postId = e.target.dataset.postId;
    const input = e.target.querySelector('input');
    const text = input.value.trim();
    if (!text) return;

    const post = state.buzzPosts.find((p) => p.id === postId);
    if (!post) return;
    const activeUser = getActiveUser();
    post.comments.push({ author: activeUser ? activeUser.profile.name : 'Student', text });
    saveState();
    renderActiveView();
  }
});

/* ---------- Auth Gate ---------- */

function setAuthRole(role) {
  authRole = role;
  document.querySelectorAll('.auth-tab').forEach((tab) => {
    const active = tab.dataset.authRole === role;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  const regInput = document.getElementById('login-regno');
  const regLabel = document.getElementById('login-reg-label');
  const hint = document.getElementById('login-format-hint');
  const submitBtn = document.getElementById('login-submit-btn');
  const errEl = document.getElementById('login-error');

  errEl.classList.add('hidden');
  document.getElementById('login-name-wrap').classList.add('hidden');

  if (role === 'faculty') {
    regLabel.textContent = 'Faculty Reg No';
    regInput.placeholder = 'e.g., FAC-CS-012';
    hint.textContent = 'Faculty Format: FAC-DEPT-ID (e.g. FAC-CS-012, FAC-EC-007)';
    submitBtn.textContent = 'Sign In as Faculty';
  } else {
    regLabel.textContent = 'Student College Reg No';
    regInput.placeholder = 'e.g., 23CSE104';
    hint.textContent = 'Student Format: Year + Dept + Roll (e.g. 23CSE104, 23ECE208)';
    submitBtn.textContent = 'Sign In as Student';
  }
}

function showLoginError(msg) {
  const errEl = document.getElementById('login-error');
  errEl.textContent = msg;
  errEl.classList.remove('hidden');
}

function loginWithRegNo(role, rawReg, customName = '') {
  const regNo = rawReg.trim().toUpperCase();
  if (!regNo) {
    showLoginError('Please enter your college registration number.');
    return false;
  }

  if (role === 'student') {
    if (regNo.startsWith('FAC-')) {
      showLoginError('Faculty Reg No (FAC-...) must sign in on the Faculty Login tab.');
      return false;
    }
    if (!/^[0-9]{2}[A-Z]{2,5}[0-9]{2,4}$/.test(regNo)) {
      showLoginError('Invalid Student Reg No format. Example: 23CSE104 or 23ECE208.');
      return false;
    }
    if (!state.students[regNo]) {
      const deptMatch = regNo.match(/^[0-9]{2}([A-Z]{2,5})/);
      const dept = deptMatch ? deptMatch[1] : 'CSE';
      const displayName = customName.trim() || `Student ${regNo}`;
      state.students[regNo] = {
        regNo,
        name: displayName,
        avatar: getInitials(displayName),
        program: `B.Tech ${dept} · Active Sem`,
        department: dept,
        scholarship: 'Standard Enrollment',
        accountStatus: 'Active · Good Standing'
      };
    }
    state.currentSession = { role: 'student', regNo };
  } else {
    if (!regNo.startsWith('FAC-')) {
      showLoginError('Faculty Reg No must start with FAC- (e.g., FAC-CS-012). Student Reg Nos belong on the Student tab.');
      return false;
    }
    if (!/^FAC-[A-Z]{2,5}-[0-9]{2,4}$/.test(regNo)) {
      showLoginError('Invalid Faculty Reg No format. Example: FAC-CS-012 or FAC-EC-007.');
      return false;
    }
    if (!state.faculty[regNo]) {
      const dept = regNo.split('-')[1] || 'CSE';
      const displayName = customName.trim() || `Prof. ${regNo}`;
      state.faculty[regNo] = {
        regNo,
        name: displayName,
        avatar: getInitials(displayName),
        designation: `Faculty · ${dept}`,
        department: dept,
        office: `${dept} Block · Room 210`,
        officeHours: 'Mon & Thu · 3:00 PM – 4:30 PM'
      };
    }
    state.currentSession = { role: 'faculty', regNo };
  }

  saveState();
  setActiveNav('today');
  renderActiveView();
  showToast(`Signed in as ${regNo}`);
  return true;
}

function signOut() {
  state.currentSession = null;
  saveState();
  document.getElementById('login-regno').value = '';
  document.getElementById('login-name').value = '';
  document.getElementById('login-error').classList.add('hidden');
  document.getElementById('login-name-wrap').classList.add('hidden');
  syncAuthUI();
}

/* ---------- Init ---------- */

function init() {
  applyTheme();
  updateClock();
  setInterval(updateClock, 30000);
  setAuthRole('student');

  if (syncAuthUI()) {
    setActiveNav(state.activeView || 'today');
    renderActiveView();
  }

  const toggleTheme = () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
  };
  document.getElementById('btn-theme').addEventListener('click', toggleTheme);
  document.getElementById('btn-auth-theme').addEventListener('click', toggleTheme);

  document.querySelectorAll('.auth-tab').forEach((tab) => {
    tab.addEventListener('click', () => setAuthRole(tab.dataset.authRole));
  });

  document.getElementById('login-regno').addEventListener('input', (e) => {
    const val = e.target.value.trim().toUpperCase();
    document.getElementById('login-error').classList.add('hidden');
    const isUnknownStudent = authRole === 'student' && /^[0-9]{2}[A-Z]{2,5}[0-9]{2,4}$/.test(val) && !state.students[val];
    const isUnknownFaculty = authRole === 'faculty' && /^FAC-[A-Z]{2,5}-[0-9]{2,4}$/.test(val) && !state.faculty[val];
    document.getElementById('login-name-wrap').classList.toggle('hidden', !(isUnknownStudent || isUnknownFaculty));
  });

  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const reg = document.getElementById('login-regno').value;
    const name = document.getElementById('login-name').value;
    loginWithRegNo(authRole, reg, name);
  });

  document.querySelectorAll('[data-demo-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setAuthRole(btn.dataset.demoRole);
      document.getElementById('login-regno').value = btn.dataset.demoReg;
      loginWithRegNo(btn.dataset.demoRole, btn.dataset.demoReg);
    });
  });

  document.getElementById('btn-logout').addEventListener('click', signOut);
  document.getElementById('btn-topbar-logout').addEventListener('click', signOut);

  document.getElementById('btn-open-post').addEventListener('click', () => {
    openPostUpdateModal('buzz');
  });

  const searchInput = document.getElementById('global-search');
  searchInput.addEventListener('input', (e) => handleSearch(e.target.value));
  document.getElementById('clear-search').addEventListener('click', () => {
    searchInput.value = '';
    handleSearch('');
  });

  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

init();
