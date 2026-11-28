import { useEffect, useMemo, useState } from 'react'
import { z } from 'zod'
import './App.css'

const TEAM_MEMBERS = ['Alex Morgan', 'Maya Chen', 'Jordan Lee', 'Sam Rivera']
const PROJECTS = ['Product Launch', 'Website Refresh', 'Mobile App']
const FILTERS = ['All tasks', 'In progress', 'To do', 'Completed']
const WORKSPACE_NAME = import.meta.env.VITE_WORKSPACE_NAME || 'PulseWorks'
const NAV_ITEMS = [
  { label: 'Dashboard', icon: 'grid' },
  { label: 'Tasks', icon: 'check' },
  { label: 'Analytics', icon: 'chart' },
  { label: 'Settings', icon: 'settings' },
]

const externalProfileSchema = z.object({
  name: z.string(),
  username: z.string(),
  email: z.string(),
  company: z.object({
    name: z.string(),
  }),
})

function localDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function dateOffset(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return localDateString(date)
}

function isRealDate(value) {
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

const taskSchema = z.object({
  title: z.string().trim().min(3, 'Add a title with at least 3 characters.').max(80, 'Keep the title under 80 characters.'),
  description: z.string().trim().min(12, 'Add a little more detail (at least 12 characters).').max(500, 'Keep the description under 500 characters.'),
  priority: z.enum(['Low', 'Medium', 'High']),
  assignee: z.enum(TEAM_MEMBERS),
  project: z.enum(PROJECTS),
  dueDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid due date.')
    .refine(isRealDate, 'Choose a real calendar date.')
    .refine((value) => value >= localDateString(), 'The due date cannot be in the past.'),
}).strict()

const initialTasks = [
  {
    id: 'task-1',
    title: 'Finalize Q4 product roadmap',
    description: 'Align the launch milestones with product and engineering.',
    project: 'Product Launch',
    priority: 'High',
    assignee: 'Maya Chen',
    dueDate: dateOffset(0),
    status: 'In progress',
  },
  {
    id: 'task-2',
    title: 'Review onboarding flow',
    description: 'Share feedback on the latest signup experience.',
    project: 'Website Refresh',
    priority: 'Medium',
    assignee: 'Jordan Lee',
    dueDate: dateOffset(1),
    status: 'To do',
  },
  {
    id: 'task-3',
    title: 'Prepare customer interview notes',
    description: 'Pull recurring themes into the research summary.',
    project: 'Mobile App',
    priority: 'Low',
    assignee: 'Sam Rivera',
    dueDate: dateOffset(2),
    status: 'In progress',
  },
  {
    id: 'task-4',
    title: 'Update design system tokens',
    description: 'Document the new spacing and color foundations.',
    project: 'Website Refresh',
    priority: 'Medium',
    assignee: 'Alex Morgan',
    dueDate: dateOffset(3),
    status: 'Completed',
  },
]

const iconShapes = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  check: <><path d="m8 12 2.5 2.5L16 9" /><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h8" /></>,
  folder: <><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M3 10h18" /></>,
  inbox: <><path d="M4 4h16l2 10v5H2v-5z" /><path d="M2 14h6l2 3h4l2-3h6" /></>,
  sparkles: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9z" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4L7.3 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1L11 7.4h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2Z" /></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /><path d="M4 10h6M10 4h6M16 13h6" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 1 1 4.3 1.8c-1.1 1.1-1.9 1.4-1.9 3" /><path d="M12 17h.01" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
  plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  chevron: <path d="m7 10 5 5 5-5" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  close: <><path d="m18 6-12 12M6 6l12 12" /></>,
  filter: <><path d="M4 7h16M7 12h10m-7 5h4" /><circle cx="8" cy="7" r="1.5" /><circle cx="15" cy="12" r="1.5" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
}

function Icon({ name, size = 18, className = '' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconShapes[name]}
    </svg>
  )
}

function Avatar({ name, size = 'normal' }) {
  const initials = name.split(' ').map((part) => part[0]).join('')
  const colorClass = `avatar-${name.split(' ')[0].toLowerCase()}`
  return <span className={`avatar ${colorClass} avatar-${size}`} aria-label={name}>{initials}</span>
}

function Sidebar({ activeItem, onNavigate, isOpen, onClose }) {
  return (
    <>
      {isOpen && <button className="sidebar-backdrop" type="button" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <a className="brand" href="#dashboard" onClick={() => onNavigate('Dashboard')}>
          <span className="brand-mark"><Icon name="sparkles" size={20} /></span>
          <span className="brand-name">{WORKSPACE_NAME.toLowerCase()}<span>AI</span></span>
        </a>

        <button className="workspace-switcher" type="button">
          <span className="workspace-avatar">P</span>
          <span className="workspace-copy"><strong>{WORKSPACE_NAME}</strong><small>Workspace</small></span>
          <Icon name="chevron" size={16} />
        </button>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button
              className={`nav-item ${activeItem === item.label ? 'nav-item-active' : ''}`}
              key={item.label}
              type="button"
              onClick={() => onNavigate(item.label)}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
              {item.count && <span className="nav-count">{item.count}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-label projects-label">YOUR PROJECTS <button type="button" aria-label="Add project"><Icon name="plus" size={15} /></button></div>
        <div className="project-shortcuts">
          <button type="button" onClick={() => onNavigate('Product Launch')}><span className="project-dot dot-violet" />Product Launch</button>
          <button type="button" onClick={() => onNavigate('Website Refresh')}><span className="project-dot dot-blue" />Website Refresh</button>
          <button type="button" onClick={() => onNavigate('Mobile App')}><span className="project-dot dot-amber" />Mobile App</button>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-usage">
            <div className="usage-top"><span>Workspace usage</span><strong>68%</strong></div>
            <div className="usage-track"><span /></div>
            <small>68 of 100 AI credits used</small>
          </div>
          <button className="nav-item" type="button" onClick={() => onNavigate('Settings')}><Icon name="settings" size={18} /><span>Settings</span></button>
          <button className="nav-item" type="button" onClick={() => onNavigate('Help & support')}><Icon name="help" size={18} /><span>Help &amp; support</span></button>
          <div className="sidebar-profile">
            <Avatar name="Alex Morgan" />
            <span className="profile-copy"><strong>Alex Morgan</strong><small>Workspace admin</small></span>
            <button type="button" aria-label="Profile options"><Icon name="more" size={18} /></button>
          </div>
        </div>
      </aside>
    </>
  )
}

function Navbar({ onMenuClick, search, onSearchChange, activeItem }) {
  return (
    <header className="topbar">
      <button className="mobile-menu" type="button" onClick={onMenuClick} aria-label="Open navigation"><Icon name="menu" size={20} /></button>
      <div className="breadcrumbs"><span>Workspace</span><span className="breadcrumb-divider">/</span><strong>{activeItem}</strong></div>
      <label className="search-box">
        <Icon name="search" size={17} />
        <input aria-label="Search tasks" placeholder="Search anything..." value={search} onChange={(event) => onSearchChange(event.target.value)} />
        <kbd>⌘ K</kbd>
      </label>
      <div className="topbar-actions">
        <button className="icon-button help-button" type="button" aria-label="Help and support"><Icon name="help" size={19} /></button>
        <button className="icon-button notification-button" type="button" aria-label="Notifications"><Icon name="bell" size={19} /><span /></button>
        <span className="topbar-divider" />
        <button className="topbar-user" type="button" aria-label="Open Alex Morgan profile"><Avatar name="Alex Morgan" size="small" /><Icon name="chevron" size={15} /></button>
      </div>
    </header>
  )
}

function SystemBanner({ now, tasks }) {
  const dueToday = tasks.filter((task) => task.dueDate === localDateString(now) && task.status !== 'Completed').length
  const formattedDate = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(now)
  const formattedTime = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(now)

  return (
    <section className="system-banner" aria-label="Workspace system status">
      <span className="system-icon"><Icon name="sparkles" size={19} /></span>
      <div className="system-copy">
        <strong>Your workspace is looking good<span className="system-period">.</span></strong>
        <span>{dueToday ? `${dueToday} task${dueToday === 1 ? '' : 's'} due today` : 'You’re all caught up for today'} · {formattedDate}</span>
      </div>
      <div className="system-live"><span className="live-dot" />Local preview <span className="live-separator">·</span> {formattedTime}</div>
    </section>
  )
}

function TaskCard({ task, onToggle }) {
  const date = new Date(`${task.dueDate}T00:00:00`)
  const dueLabel = task.dueDate === localDateString()
    ? 'Today'
    : new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(date)

  return (
    <article className={`task-card ${task.status === 'Completed' ? 'task-card-completed' : ''}`}>
      <button
        className={`task-check ${task.status === 'Completed' ? 'task-check-done' : ''}`}
        type="button"
        aria-label={task.status === 'Completed' ? `Reopen ${task.title}` : `Mark ${task.title} complete`}
        onClick={() => onToggle(task.id)}
      >
        {task.status === 'Completed' && <span>✓</span>}
      </button>
      <div className="task-main">
        <div className="task-heading">
          <h3>{task.title}</h3>
          <button className="task-more" type="button" aria-label={`More options for ${task.title}`}><Icon name="more" size={18} /></button>
        </div>
        <p>{task.description}</p>
        <div className="task-meta">
          <span className="project-tag"><span className={`project-dot ${task.project === 'Product Launch' ? 'dot-violet' : task.project === 'Website Refresh' ? 'dot-blue' : 'dot-amber'}`} />{task.project}</span>
          <span className={`priority-tag priority-${task.priority.toLowerCase()}`}><span />{task.priority}</span>
        </div>
      </div>
      <div className="task-assignee"><Avatar name={task.assignee} /><span>{task.assignee.split(' ')[0]}</span></div>
      <div className={`task-due ${task.status !== 'Completed' && task.dueDate === localDateString() ? 'task-due-today' : ''}`}><Icon name="calendar" size={15} />{dueLabel}</div>
      <span className={`task-status status-${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span>
    </article>
  )
}

function TaskForm({ onClose, onCreate }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    assignee: TEAM_MEMBERS[0],
    project: PROJECTS[0],
    dueDate: dateOffset(1),
  })
  const [errors, setErrors] = useState({})

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const result = taskSchema.safeParse(form)
    if (!result.success) {
      const nextErrors = {}
      result.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (typeof field === 'string' && !nextErrors[field]) nextErrors[field] = issue.message
      })
      setErrors(nextErrors)
      return
    }

    onCreate({
      ...result.data,
      id: `task-${Date.now()}`,
      status: 'To do',
    })
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="create-task-title">
        <div className="modal-heading">
          <div><span className="modal-eyebrow">NEW TASK</span><h2 id="create-task-title">Create a task</h2><p>Give your team a clear next step.</p></div>
          <button className="icon-button modal-close" type="button" onClick={onClose} aria-label="Close task form"><Icon name="close" size={19} /></button>
        </div>
        <form className="task-form" onSubmit={handleSubmit} noValidate>
          <label className={`form-field ${errors.title ? 'form-field-error' : ''}`}>
            <span>Task title <b>*</b></span>
            <input autoFocus name="title" value={form.title} onChange={updateField} placeholder="e.g. Prepare launch checklist" aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'title-error' : undefined} />
            {errors.title && <small id="title-error">{errors.title}</small>}
          </label>
          <label className={`form-field ${errors.description ? 'form-field-error' : ''}`}>
            <span>Description <b>*</b></span>
            <textarea name="description" rows="3" value={form.description} onChange={updateField} placeholder="Add context so your team knows what to do..." aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'description-error' : undefined} />
            {errors.description && <small id="description-error">{errors.description}</small>}
          </label>
          <div className="form-grid">
            <label className={`form-field ${errors.project ? 'form-field-error' : ''}`}>
              <span>Project <b>*</b></span>
              <select name="project" value={form.project} onChange={updateField}>{PROJECTS.map((project) => <option key={project}>{project}</option>)}</select>
              {errors.project && <small>{errors.project}</small>}
            </label>
            <label className={`form-field ${errors.priority ? 'form-field-error' : ''}`}>
              <span>Priority <b>*</b></span>
              <select name="priority" value={form.priority} onChange={updateField}><option>Low</option><option>Medium</option><option>High</option></select>
              {errors.priority && <small>{errors.priority}</small>}
            </label>
            <label className={`form-field ${errors.assignee ? 'form-field-error' : ''}`}>
              <span>Assignee <b>*</b></span>
              <select name="assignee" value={form.assignee} onChange={updateField}>{TEAM_MEMBERS.map((member) => <option key={member}>{member}</option>)}</select>
              {errors.assignee && <small>{errors.assignee}</small>}
            </label>
            <label className={`form-field ${errors.dueDate ? 'form-field-error' : ''}`}>
              <span>Due date <b>*</b></span>
              <input type="date" name="dueDate" min={localDateString()} value={form.dueDate} onChange={updateField} aria-invalid={Boolean(errors.dueDate)} />
              {errors.dueDate && <small>{errors.dueDate}</small>}
            </label>
          </div>
          <div className="form-footer"><span><span className="required-dot">*</span> Required fields</span><div><button className="button button-quiet" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit"><Icon name="plus" size={17} />Create task</button></div></div>
        </form>
      </section>
    </div>
  )
}

function TasksPage({ tasks, activeFilter, setActiveFilter, search, setSearch, toggleTask, onCreate }) {
  const filteredTasks = tasks.filter((task) => {
    const matchesFilter = activeFilter === 'All tasks' || task.status === activeFilter
    const query = search.trim().toLowerCase()
    const matchesSearch = !query || `${task.title} ${task.description} ${task.project} ${task.assignee}`.toLowerCase().includes(query)
    return matchesFilter && matchesSearch
  })

  return (
    <main className="dashboard">
      <div className="page-heading">
        <div><div className="page-date">Workspace tasks</div><h1>Tasks <span className="wave">✦</span></h1><p>Plan, prioritize, and complete the work that matters.</p></div>
        <button className="button button-primary create-button" type="button" onClick={onCreate}><Icon name="plus" size={18} />Create task</button>
      </div>
      <section className="tasks-section" aria-labelledby="tasks-page-heading">
        <div className="section-heading">
          <div><div className="section-title-row"><h2 id="tasks-page-heading">All tasks</h2><span className="task-total">{tasks.length}</span></div><p>Keep your momentum going.</p></div>
          <button className="button button-secondary" type="button" onClick={() => setActiveFilter(activeFilter === 'All tasks' ? 'In progress' : 'All tasks')}><Icon name="filter" size={16} />{activeFilter === 'All tasks' ? 'Filter' : 'Clear filter'}</button>
        </div>
        <div className="task-toolbar">
          <div className="task-tabs" role="tablist" aria-label="Filter tasks">
            {FILTERS.map((filter) => (
              <button className={`task-tab ${activeFilter === filter ? 'task-tab-active' : ''}`} key={filter} type="button" role="tab" aria-selected={activeFilter === filter} onClick={() => setActiveFilter(filter)}>
                {filter}<span>{filter === 'All tasks' ? tasks.length : tasks.filter((task) => task.status === filter).length}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="task-list">
          {filteredTasks.length > 0
            ? filteredTasks.map((task) => <TaskCard key={task.id} task={task} onToggle={toggleTask} />)
            : <div className="empty-state"><span className="empty-icon"><Icon name="search" size={21} /></span><strong>No tasks found</strong><p>Try a different search or filter.</p><button type="button" onClick={() => { setSearch(''); setActiveFilter('All tasks') }}>Clear search and filters</button></div>}
        </div>
      </section>
    </main>
  )
}

function AnalyticsPage({ tasks }) {
  const [profile, setProfile] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const completed = tasks.filter((task) => task.status === 'Completed').length
  const inProgress = tasks.filter((task) => task.status === 'In progress').length
  const toDo = tasks.filter((task) => task.status === 'To do').length

  useEffect(() => {
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 8000)
    const apiUrl = import.meta.env.VITE_EXTERNAL_API_URL || 'https://jsonplaceholder.typicode.com/users/1'

    async function loadProfile() {
      try {
        setStatus('loading')
        setError('')
        const response = await fetch(apiUrl, { signal: controller.signal, headers: { Accept: 'application/json' } })
        if (!response.ok) throw new Error(`Request failed (${response.status})`)
        const json = await response.json()
        const result = externalProfileSchema.safeParse(json)
        if (!result.success) throw new Error('The external API returned an unexpected response.')
        setProfile(result.data)
        setStatus('success')
      } catch (requestError) {
        if (controller.signal.aborted) {
          setError('The external API took too long to respond.')
        } else {
          setError(requestError instanceof Error ? requestError.message : 'Could not load external data.')
        }
        setStatus('error')
      } finally {
        window.clearTimeout(timeoutId)
      }
    }

    loadProfile()
    return () => {
      window.clearTimeout(timeoutId)
      controller.abort()
    }
  }, [])

  return (
    <main className="dashboard">
      <div className="page-heading">
        <div><div className="page-date">Workspace analytics</div><h1>Analytics <span className="wave">✦</span></h1><p>Understand workload and delivery trends at a glance.</p></div>
      </div>
      <section className="analytics-grid" aria-label="Task analytics">
        <article className="analytics-card"><span>Completed</span><strong>{completed}</strong><small>tasks finished</small></article>
        <article className="analytics-card"><span>In progress</span><strong>{inProgress}</strong><small>currently active</small></article>
        <article className="analytics-card"><span>To do</span><strong>{toDo}</strong><small>ready to start</small></article>
        <article className="analytics-card"><span>Total</span><strong>{tasks.length}</strong><small>workspace tasks</small></article>
      </section>
      <section className="api-card" aria-live="polite">
        <div className="api-card-heading">
          <div><span className="modal-eyebrow">EXTERNAL DATA</span><h2>Team profile</h2></div>
          <span className={`api-status api-status-${status}`}>{status === 'loading' ? 'Connecting' : status === 'success' ? 'Live' : 'Unavailable'}</span>
        </div>
        {status === 'loading' && <div className="api-loading">Loading verified profile data...</div>}
        {status === 'error' && <div className="api-error"><strong>External service unavailable</strong><span>{error}</span></div>}
        {status === 'success' && profile && (
          <div className="api-profile">
            <Avatar name={profile.name} />
            <div><strong>{profile.name}</strong><span>@{profile.username}</span></div>
            <span>{profile.email}</span>
            <span>{profile.company.name}</span>
          </div>
        )}
      </section>
    </main>
  )
}

function SettingsPage({ notice, onNotice }) {
  const [settings, setSettings] = useState({
    taskUpdates: true,
    weeklySummary: true,
    mentions: false,
  })

  function toggleSetting(key) {
    setSettings((current) => ({ ...current, [key]: !current[key] }))
  }

  function saveSettings() {
    onNotice('Workspace settings saved.')
  }

  return (
    <main className="dashboard">
      <div className="page-heading">
        <div><div className="page-date">Workspace preferences</div><h1>Settings <span className="wave">✦</span></h1><p>Manage notifications and workspace behavior.</p></div>
        <button className="button button-primary" type="button" onClick={saveSettings}>Save changes</button>
      </div>
      <section className="settings-card">
        <div className="settings-section-heading"><div><span className="modal-eyebrow">NOTIFICATIONS</span><h2>Stay informed</h2></div></div>
        {[
          ['taskUpdates', 'Task updates', 'Get notified when a task changes status.'],
          ['weeklySummary', 'Weekly summary', 'Receive a Monday summary of workspace progress.'],
          ['mentions', 'Mentions', 'Get notified when someone mentions you.'],
        ].map(([key, title, description]) => (
          <label className="setting-row" key={key}>
            <span><strong>{title}</strong><small>{description}</small></span>
            <input type="checkbox" checked={settings[key]} onChange={() => toggleSetting(key)} />
          </label>
        ))}
      </section>
      {notice && <div className="settings-saved" role="status">{notice}</div>}
    </main>
  )
}

function App() {
  const [tasks, setTasks] = useState(initialTasks)
  const [activeFilter, setActiveFilter] = useState('All tasks')
  const [activeItem, setActiveItem] = useState(() => {
    const hash = window.location.hash.replace('#', '').toLowerCase()
    return hash === 'tasks' ? 'Tasks' : hash === 'analytics' ? 'Analytics' : hash === 'settings' ? 'Settings' : 'Dashboard'
  })
  const [search, setSearch] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [now, setNow] = useState(() => new Date())
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(intervalId)
  }, [])

  useEffect(() => {
    function syncPageFromHash() {
      const hash = window.location.hash.replace('#', '').toLowerCase()
      setActiveItem(hash === 'tasks' ? 'Tasks' : hash === 'analytics' ? 'Analytics' : hash === 'settings' ? 'Settings' : 'Dashboard')
    }
    window.addEventListener('hashchange', syncPageFromHash)
    return () => window.removeEventListener('hashchange', syncPageFromHash)
  }, [])

  const completedTasks = tasks.filter((task) => task.status === 'Completed').length
  const activeTasks = tasks.filter((task) => task.status !== 'Completed').length
  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase()
    return tasks.filter((task) => {
      const matchesFilter = activeFilter === 'All tasks' || task.status === activeFilter
      const matchesSearch = !query || `${task.title} ${task.description} ${task.project} ${task.assignee}`.toLowerCase().includes(query)
      return matchesFilter && matchesSearch
    })
  }, [tasks, activeFilter, search])

  function toggleTask(id) {
    setTasks((current) => current.map((task) => task.id === id
      ? { ...task, status: task.status === 'Completed' ? 'To do' : 'Completed' }
      : task))
  }

  function createTask(task) {
    setTasks((current) => [task, ...current])
    setActiveFilter('All tasks')
    setSearch('')
    setIsFormOpen(false)
    setNotice('Task created and added to your workspace.')
    window.setTimeout(() => setNotice(''), 3500)
  }

  function navigate(item) {
    setActiveItem(item)
    window.location.hash = item.toLowerCase()
    setIsSidebarOpen(false)
  }

  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening'
  const formattedDate = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(now)

  return (
    <div className="app-shell">
      <Sidebar activeItem={activeItem} onNavigate={navigate} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="workspace">
        <Navbar onMenuClick={() => setIsSidebarOpen(true)} search={search} onSearchChange={setSearch} activeItem={activeItem} />
        {activeItem === 'Tasks' ? (
          <TasksPage tasks={tasks} activeFilter={activeFilter} setActiveFilter={setActiveFilter} search={search} setSearch={setSearch} toggleTask={toggleTask} onCreate={() => setIsFormOpen(true)} />
        ) : activeItem === 'Analytics' ? (
          <AnalyticsPage tasks={tasks} />
        ) : activeItem === 'Settings' ? (
          <SettingsPage notice={notice} onNotice={setNotice} />
        ) : (
        <main className="dashboard">
          <div className="page-heading">
            <div><div className="page-date">{formattedDate}</div><h1>{greeting}, Alex <span className="wave">✦</span></h1><p>Here’s what’s happening across your workspace today.</p></div>
            <button className="button button-primary create-button" type="button" onClick={() => setIsFormOpen(true)}><Icon name="plus" size={18} />Create task</button>
          </div>

          <SystemBanner now={now} tasks={tasks} />

          <section className="stats-grid" aria-label="Workspace overview">
            <article className="stat-card">
              <div className="stat-icon stat-icon-lavender"><Icon name="check" size={19} /></div>
              <span className="stat-label">My open tasks</span>
              <div className="stat-value">{activeTasks}<span className="stat-trend trend-green">+2</span></div>
              <span className="stat-footnote">Across all projects</span>
            </article>
            <article className="stat-card">
              <div className="stat-icon stat-icon-mint"><Icon name="target" size={19} /></div>
              <span className="stat-label">Completed this week</span>
              <div className="stat-value">{completedTasks + 12}<span className="stat-trend trend-green">↑ 18%</span></div>
              <span className="stat-footnote">Compared to last week</span>
            </article>
            <article className="stat-card">
              <div className="stat-icon stat-icon-peach"><Icon name="users" size={19} /></div>
              <span className="stat-label">Team members</span>
              <div className="stat-value">08<span className="stat-trend trend-neutral">+1 this month</span></div>
              <span className="stat-footnote">Across 3 active projects</span>
            </article>
            <article className="stat-card stat-card-progress">
              <div className="stat-icon stat-icon-blue"><Icon name="sparkles" size={19} /></div>
              <span className="stat-label">Project health</span>
              <div className="stat-value">On track<span className="health-pulse" /></div>
              <div className="health-track"><span /></div>
            </article>
          </section>

          <section className="tasks-section" aria-labelledby="tasks-heading">
            <div className="section-heading">
              <div><div className="section-title-row"><h2 id="tasks-heading">Your tasks</h2><span className="task-total">{tasks.length}</span></div><p>Keep your momentum going.</p></div>
              <button className="button button-secondary" type="button" onClick={() => setActiveFilter(activeFilter === 'All tasks' ? 'In progress' : 'All tasks')}><Icon name="filter" size={16} />{activeFilter === 'All tasks' ? 'Filter' : 'Clear filter'}</button>
            </div>
            <div className="task-toolbar">
              <div className="task-tabs" role="tablist" aria-label="Filter tasks">
                {FILTERS.map((filter) => (
                  <button className={`task-tab ${activeFilter === filter ? 'task-tab-active' : ''}`} key={filter} type="button" role="tab" aria-selected={activeFilter === filter} onClick={() => setActiveFilter(filter)}>
                    {filter}<span>{filter === 'All tasks' ? tasks.length : tasks.filter((task) => task.status === filter).length}</span>
                  </button>
                ))}
              </div>
              <button className="view-all-button" type="button" onClick={() => { setActiveFilter('All tasks'); setSearch('') }}>View all <Icon name="arrow" size={15} /></button>
            </div>
            <div className="task-list">
              {filteredTasks.length > 0
                ? filteredTasks.map((task) => <TaskCard key={task.id} task={task} onToggle={toggleTask} />)
                : <div className="empty-state"><span className="empty-icon"><Icon name="search" size={21} /></span><strong>No tasks found</strong><p>Try a different search or filter.</p><button type="button" onClick={() => { setSearch(''); setActiveFilter('All tasks') }}>Clear search and filters</button></div>}
            </div>
          </section>

          <footer className="dashboard-footer"><span>Made for teams that move work forward.</span><span><span className="footer-status-dot" />All changes saved</span></footer>
        </main>
        )}
      </div>
      {isFormOpen && <TaskForm onClose={() => setIsFormOpen(false)} onCreate={createTask} />}
      {notice && <div className="toast-message" role="status"><span>✓</span>{notice}</div>}
    </div>
  )
}

export default App
