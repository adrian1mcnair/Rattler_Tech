import { useEffect, useState } from 'react'
import { createApiClient } from './api.js'
import './App.css'

const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true'
const api = createApiClient()
const DEMO_USERS = {
  student: {
    user_id: 'student-demo',
    first_name: 'Avery',
    last_name: 'Jordan',
    role: 'student'
  },
  technician: {
    user_id: 'technician-demo',
    first_name: 'Morgan',
    last_name: 'Chen',
    role: 'technician'
  }
}
const CATEGORIES = [
  { category_id: 1, name: 'Network' },
  { category_id: 2, name: 'Software' },
  { category_id: 3, name: 'Account Access' },
  { category_id: 4, name: 'Hardware' },
  { category_id: 5, name: 'Other' }
]
const TECHNICIANS = [
  { user_id: 'technician-demo', first_name: 'Morgan', last_name: 'Chen' },
  { user_id: 'technician-two-demo', first_name: 'Taylor', last_name: 'Reed' }
]
const INITIAL_TICKETS = [
  {
    ticket_id: 2101,
    title: 'Wi-Fi disconnects between buildings',
    description: 'A demo report about a fictional campus network issue.',
    category_id: 1,
    category: 'Network',
    priority: 'High',
    status: 'Open',
    created_by: 'student-demo',
    assigned_to: null,
    assigned_to_name: null
  },
  {
    ticket_id: 2102,
    title: 'Course software freezes on startup',
    description: 'A demo report about a fictional software issue.',
    category_id: 2,
    category: 'Software',
    priority: 'Medium',
    status: 'In Progress',
    created_by: 'student-demo',
    assigned_to: 'technician-two-demo',
    assigned_to_name: 'Taylor Reed'
  },
  {
    ticket_id: 2103,
    title: 'Lab printer unavailable',
    description: 'A demo report about a fictional printer issue.',
    category_id: 4,
    category: 'Hardware',
    priority: 'Low',
    status: 'Resolved',
    created_by: 'faculty-demo',
    assigned_to: 'technician-demo',
    assigned_to_name: 'Morgan Chen'
  },
  {
    ticket_id: 2104,
    title: 'Projector input stays blank',
    description: 'A demo report about a fictional classroom display issue.',
    category_id: 4,
    category: 'Hardware',
    priority: 'Critical',
    status: 'Open',
    created_by: 'student-two-demo',
    assigned_to: null,
    assigned_to_name: null
  },
  {
    ticket_id: 2105,
    title: 'Password reset confirmation needed',
    description: 'A demo report about a fictional account access issue.',
    category_id: 3,
    category: 'Account Access',
    priority: 'Medium',
    status: 'In Progress',
    created_by: 'student-demo',
    assigned_to: 'technician-demo',
    assigned_to_name: 'Morgan Chen'
  }
]
const EMPTY_FORM = {
  title: '',
  category_id: '1',
  priority: 'Medium',
  description: ''
}

function App() {
  const [page, setPage] = useState('dashboard')
  const [currentUser, setCurrentUser] = useState(null)
  const [tickets, setTickets] = useState(DEMO_MODE ? INITIAL_TICKETS : [])
  const [categories, setCategories] = useState(DEMO_MODE ? CATEGORIES : [])
  const [technicians, setTechnicians] = useState(DEMO_MODE ? TECHNICIANS : [])
  const [dashboardStats, setDashboardStats] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [nextTicketId, setNextTicketId] = useState(2106)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [busyTicketId, setBusyTicketId] = useState(null)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const isStaff = ['technician', 'admin'].includes(currentUser?.role)

  useEffect(() => {
    if (DEMO_MODE) {
      if (!currentUser) {
        setTickets(INITIAL_TICKETS)
        setCategories(CATEGORIES)
        setTechnicians(TECHNICIANS)
      }
      setLoading(false)
      return undefined
    }

    if (!currentUser) {
      setTickets([])
      setCategories([])
      setTechnicians([])
      setDashboardStats(null)
      setLoading(false)
      return undefined
    }

    let cancelled = false
    setLoading(true)
    setError('')
    const ticketQuery = isStaff
      ? ''
      : `?created_by=${encodeURIComponent(currentUser.user_id)}`
    const requests = [
      api.get('/categories'),
      api.get(`/tickets${ticketQuery}`),
      isStaff ? api.get('/stats') : Promise.resolve(null),
      isStaff ? api.get('/users?role=technician') : Promise.resolve([])
    ]

    Promise.all(requests)
      .then(([loadedCategories, loadedTickets, stats, loadedTechnicians]) => {
        if (cancelled) return
        setCategories(loadedCategories)
        setTickets(loadedTickets)
        setDashboardStats(stats)
        setTechnicians(loadedTechnicians)
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [currentUser, isStaff, refreshKey])

  useEffect(() => {
    if (categories.length) {
      setForm((previousForm) => ({
        ...previousForm,
        category_id: previousForm.category_id || String(categories[0].category_id)
      }))
    }
  }, [categories])

  function signInDemo(role) {
    setCurrentUser(DEMO_USERS[role])
    setPage('dashboard')
  }

  async function submitLogin(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      const result = await api.post('/auth/login', loginForm)
      setCurrentUser(result.user)
      setLoginForm({ email: '', password: '' })
      setPage('dashboard')
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setSaving(false)
    }
  }

  function signOut() {
    setCurrentUser(null)
    setPage('dashboard')
    setForm({ ...EMPTY_FORM })
    setError('')
  }

  async function submitTicket(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    const category = categories.find(
      (item) => item.category_id === Number(form.category_id)
    )
    if (!category || !currentUser) {
      setSaving(false)
      return
    }

    const newTicket = {
      ticket_id: nextTicketId,
      title: form.title.trim(),
      description: form.description.trim(),
      category_id: category.category_id,
      category: category.name,
      priority: form.priority,
      status: 'Open',
      created_by: currentUser.user_id,
      assigned_to: null,
      assigned_to_name: null
    }

    try {
      if (DEMO_MODE) {
        setTickets((currentTickets) => [newTicket, ...currentTickets])
      } else {
        await api.post('/tickets', {
          title: newTicket.title,
          description: newTicket.description,
          category_id: newTicket.category_id,
          created_by: currentUser.user_id,
          priority: newTicket.priority
        })
        setRefreshKey((key) => key + 1)
      }
      setNextTicketId((id) => id + 1)
      setForm({ ...EMPTY_FORM })
      setPage('tickets')
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setSaving(false)
    }
  }

  async function updateTicket(id, changes) {
    setError('')
    if (DEMO_MODE) {
      setTickets((currentTickets) => currentTickets.map((ticket) => (
        ticket.ticket_id === id ? { ...ticket, ...changes } : ticket
      )))
      return
    }

    setBusyTicketId(id)
    try {
      await api.patch(`/tickets/${id}`, changes)
      setRefreshKey((key) => key + 1)
    } catch (updateError) {
      setError(updateError.message)
    } finally {
      setBusyTicketId(null)
    }
  }

  async function updateAssignment(ticket, technicianId) {
    setError('')
    if (DEMO_MODE) {
      const technician = TECHNICIANS.find(
        (person) => person.user_id === technicianId
      )
      setTickets((currentTickets) => currentTickets.map((item) => (
        item.ticket_id === ticket.ticket_id
          ? {
              ...item,
              assigned_to: technician?.user_id || null,
              assigned_to_name: technician
                ? `${technician.first_name} ${technician.last_name}`
                : null,
              status: technician && item.status === 'Open'
                ? 'In Progress'
                : item.status
            }
          : item
      )))
      return
    }

    setBusyTicketId(ticket.ticket_id)
    try {
      if (technicianId) {
        await api.post(`/tickets/${ticket.ticket_id}/assign`, {
          technician_id: Number(technicianId),
          assigned_by: currentUser.user_id
        })
      } else {
        await api.delete(`/tickets/${ticket.ticket_id}/assign`)
      }
      setRefreshKey((key) => key + 1)
    } catch (assignmentError) {
      setError(assignmentError.message)
    } finally {
      setBusyTicketId(null)
    }
  }

  if (!currentUser) {
    return (
      <div className="login-page">
        <section className="login-card">
          <div className="brand-icon">R</div>
          <p className="eyebrow">Florida A&amp;M University</p>
          <h1>RattlerTech Help Desk</h1>
          {DEMO_MODE ? (
            <>
              <p className="muted">
                Explore with fictional accounts and synthetic records.
              </p>
              <div className="demo-notice" role="note">
                Static demo only. No account, API, or database data is loaded.
              </div>
              <button
                className="primary-btn demo-entry-btn"
                onClick={() => signInDemo('student')}
              >
                Continue as student
              </button>
              <button
                className="secondary-btn demo-entry-btn"
                onClick={() => signInDemo('technician')}
              >
                Continue as IT staff
              </button>
            </>
          ) : (
            <>
              <p className="muted">Sign in to the local synthetic-data help desk.</p>
              {error && <p className="error-message" role="alert">{error}</p>}
              <form onSubmit={submitLogin}>
                <label htmlFor="login-email">Demo account email</label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={loginForm.email}
                  onChange={(event) => setLoginForm({
                    ...loginForm,
                    email: event.target.value
                  })}
                />
                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={loginForm.password}
                  onChange={(event) => setLoginForm({
                    ...loginForm,
                    password: event.target.value
                  })}
                />
                <button type="submit" className="primary-btn" disabled={saving}>
                  {saving ? 'Signing in…' : 'Sign in'}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    )
  }

  const visibleTickets = tickets
  const openTickets = dashboardStats
    ? dashboardStats.by_status.Open || 0
    : visibleTickets.filter((ticket) => ticket.status === 'Open').length
  const progressTickets = dashboardStats
    ? dashboardStats.by_status['In Progress'] || 0
    : visibleTickets.filter((ticket) => ticket.status === 'In Progress').length
  const resolvedTickets = dashboardStats
    ? dashboardStats.by_status.Resolved || 0
    : visibleTickets.filter((ticket) => ticket.status === 'Resolved').length
  const totalTickets = dashboardStats?.total_tickets ?? visibleTickets.length

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">R</div>
          <div>
            <h2>RattlerTech</h2>
            <p>FAMU IT Help Desk</p>
          </div>
        </div>

        <nav>
          <button
            className={page === 'dashboard' ? 'active' : ''}
            onClick={() => setPage('dashboard')}
          >
            Dashboard
          </button>
          <button
            className={page === 'submit' ? 'active' : ''}
            onClick={() => setPage('submit')}
          >
            Submit Ticket
          </button>
          <button
            className={page === 'tickets' ? 'active' : ''}
            onClick={() => setPage('tickets')}
          >
            My Tickets
          </button>
          {isStaff && (
            <button
              className={page === 'staff' ? 'active' : ''}
              onClick={() => setPage('staff')}
            >
              IT Staff Dashboard
            </button>
          )}
        </nav>

        <div className="sidebar-footer">
          <span>{currentUser.first_name} {currentUser.last_name}</span>
          <span className="user-role">{currentUser.role}</span>
          <button className="sign-out-btn" onClick={signOut}>
            {DEMO_MODE ? 'Exit demo' : 'Sign out'}
          </button>
          <span>{DEMO_MODE ? 'Fictional data · session only' : 'Synthetic database'}</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">Florida A&amp;M University</p>
            <h1>
              {page === 'dashboard' && 'Help Desk Dashboard'}
              {page === 'submit' && 'Submit a Support Ticket'}
              {page === 'tickets' && 'My Support Tickets'}
              {page === 'staff' && 'IT Staff Dashboard'}
            </h1>
          </div>
          <span className="demo-badge">
            {DEMO_MODE ? 'Synthetic demo' : loading ? 'Connecting…' : 'Database connected'}
          </span>
        </header>

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button onClick={() => setRefreshKey((key) => key + 1)}>Retry</button>
          </div>
        )}

        {loading ? (
          <div className="panel" role="status">Loading support data…</div>
        ) : (
          <>
            {page === 'dashboard' && (
              <>
                <div className="welcome">
                  <h2>Welcome to RattlerTech!</h2>
                  <p>
                    Your central hub for reporting and tracking
                    technology support requests at FAMU.
                  </p>
                  <p className="demo-disclaimer">
                    {DEMO_MODE
                      ? 'All records are fictional; demo changes reset when you refresh.'
                      : 'This local integration uses a dedicated synthetic MySQL dataset.'}
                  </p>
                  <button onClick={() => setPage('submit')}>
                    + Create New Ticket
                  </button>
                </div>

                <div className="stats">
                  <div className="stat-card">
                    <p>Total Tickets</p>
                    <h2>{totalTickets}</h2>
                  </div>
                  <div className="stat-card">
                    <p>Open Tickets</p>
                    <h2>{openTickets}</h2>
                  </div>
                  <div className="stat-card">
                    <p>In Progress</p>
                    <h2>{progressTickets}</h2>
                  </div>
                  <div className="stat-card">
                    <p>Resolved</p>
                    <h2>{resolvedTickets}</h2>
                  </div>
                </div>

                <div className="panel">
                  <h2>Recent Support Requests</h2>
                  <TicketTable tickets={visibleTickets.slice(0, 5)} />
                </div>
              </>
            )}

            {page === 'submit' && (
              <div className="panel form-panel">
                <h2>Report a Technical Issue</h2>
                <p className="muted">
                  {DEMO_MODE
                    ? 'This fictional ticket will only exist for this browser session.'
                    : 'Provide details so the IT team can assist you.'}
                </p>

                <form onSubmit={submitTicket}>
                  <label htmlFor="title">Issue Title</label>
                  <input
                    id="title"
                    required
                    maxLength="150"
                    value={form.title}
                    placeholder="Example: Unable to connect to Wi-Fi"
                    onChange={(event) => setForm({
                      ...form,
                      title: event.target.value
                    })}
                  />

                  <label htmlFor="category">Issue Category</label>
                  <select
                    id="category"
                    required
                    value={form.category_id}
                    onChange={(event) => setForm({
                      ...form,
                      category_id: event.target.value
                    })}
                  >
                    {categories.map((category) => (
                      <option key={category.category_id} value={category.category_id}>
                        {category.name}
                      </option>
                    ))}
                  </select>

                  <label htmlFor="priority">Priority</label>
                  <select
                    id="priority"
                    value={form.priority}
                    onChange={(event) => setForm({
                      ...form,
                      priority: event.target.value
                    })}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Critical</option>
                  </select>

                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    required
                    rows="5"
                    value={form.description}
                    placeholder="Describe the issue..."
                    onChange={(event) => setForm({
                      ...form,
                      description: event.target.value
                    })}
                  />

                  <button
                    type="submit"
                    className="primary-btn"
                    disabled={saving || categories.length === 0}
                  >
                    {saving ? 'Submitting…' : DEMO_MODE ? 'Add Demo Ticket' : 'Submit Support Ticket'}
                  </button>
                </form>
              </div>
            )}

            {page === 'tickets' && (
              <div className="panel">
                <div className="section-heading">
                  <h2>Support Ticket History</h2>
                  <button onClick={() => setPage('submit')}>
                    + New Ticket
                  </button>
                </div>
                <TicketTable tickets={visibleTickets} />
              </div>
            )}

            {page === 'staff' && isStaff && (
              <div className="panel">
                <h2>Manage Support Tickets</h2>
                <p className="muted">
                  Update ticket priorities, assignments and statuses.
                </p>

                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Ticket</th>
                        <th>Issue</th>
                        <th>Priority</th>
                        <th>Assigned To</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tickets.map((ticket) => (
                        <tr key={ticket.ticket_id}>
                          <td>#{ticket.ticket_id}</td>
                          <td>{ticket.title}</td>
                          <td>
                            <select
                              aria-label={`Priority for ticket ${ticket.ticket_id}`}
                              value={ticket.priority}
                              disabled={busyTicketId === ticket.ticket_id}
                              onChange={(event) => updateTicket(ticket.ticket_id, {
                                priority: event.target.value
                              })}
                            >
                              <option>Low</option>
                              <option>Medium</option>
                              <option>High</option>
                              <option>Critical</option>
                            </select>
                          </td>
                          <td>
                            <select
                              aria-label={`Assignment for ticket ${ticket.ticket_id}`}
                              value={ticket.assigned_to || ''}
                              disabled={busyTicketId === ticket.ticket_id}
                              onChange={(event) => updateAssignment(ticket, event.target.value)}
                            >
                              <option value="">Unassigned</option>
                              {technicians.map((technician) => (
                                <option key={technician.user_id} value={technician.user_id}>
                                  {technician.first_name} {technician.last_name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <select
                              aria-label={`Status for ticket ${ticket.ticket_id}`}
                              value={ticket.status}
                              disabled={busyTicketId === ticket.ticket_id}
                              onChange={(event) => updateTicket(ticket.ticket_id, {
                                status: event.target.value
                              })}
                            >
                              <option>Open</option>
                              <option>In Progress</option>
                              <option>Resolved</option>
                              <option>Closed</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                      {tickets.length === 0 && (
                        <tr><td colSpan="5">No tickets available.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

function TicketTable({ tickets }) {
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Ticket ID</th>
            <th>Issue</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.ticket_id}>
              <td>#{ticket.ticket_id}</td>
              <td>{ticket.title}</td>
              <td>{ticket.category}</td>
              <td>
                <span className={`priority ${ticket.priority.toLowerCase()}`}>
                  {ticket.priority}
                </span>
              </td>
              <td>
                <span className={`status ${ticket.status.toLowerCase().replace(' ', '-')}`}>
                  {ticket.status}
                </span>
              </td>
            </tr>
          ))}
          {tickets.length === 0 && (
            <tr>
              <td colSpan="5">No tickets available.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default App
