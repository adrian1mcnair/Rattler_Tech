import { useState } from 'react'
import './App.css'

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
  const [tickets, setTickets] = useState(INITIAL_TICKETS)
  const [form, setForm] = useState(EMPTY_FORM)
  const [nextTicketId, setNextTicketId] = useState(2106)
  const isStaff = currentUser?.role === 'technician'
  const visibleTickets = isStaff
    ? tickets
    : tickets.filter((ticket) => ticket.created_by === currentUser?.user_id)

  function signIn(role) {
    setCurrentUser(DEMO_USERS[role])
    setPage('dashboard')
  }

  function signOut() {
    setCurrentUser(null)
    setPage('dashboard')
  }

  function submitTicket(event) {
    event.preventDefault()
    const category = CATEGORIES.find(
      (item) => item.category_id === Number(form.category_id)
    )
    if (!category || !currentUser) return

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

    setTickets((currentTickets) => [newTicket, ...currentTickets])
    setNextTicketId((id) => id + 1)
    setForm({ ...EMPTY_FORM })
    setPage('tickets')
  }

  function updateTicket(id, changes) {
    setTickets((currentTickets) => currentTickets.map((ticket) => (
      ticket.ticket_id === id ? { ...ticket, ...changes } : ticket
    )))
  }

  function updateAssignment(ticket, technicianId) {
    const technician = TECHNICIANS.find(
      (person) => person.user_id === technicianId
    )
    updateTicket(ticket.ticket_id, {
      assigned_to: technician?.user_id || null,
      assigned_to_name: technician
        ? `${technician.first_name} ${technician.last_name}`
        : null,
      status: technician && ticket.status === 'Open'
        ? 'In Progress'
        : ticket.status
    })
  }

  if (!currentUser) {
    return (
      <div className="login-page">
        <section className="login-card">
          <div className="brand-icon">R</div>
          <p className="eyebrow">Florida A&amp;M University</p>
          <h1>RattlerTech Help Desk</h1>
          <p className="muted">
            Explore the help desk using a fictional student or IT staff account.
          </p>
          <div className="demo-notice" role="note">
            Synthetic demo only. No account, ticket, or database data is loaded.
          </div>
          <button
            className="primary-btn demo-entry-btn"
            onClick={() => signIn('student')}
          >
            Continue as student
          </button>
          <button
            className="secondary-btn demo-entry-btn"
            onClick={() => signIn('technician')}
          >
            Continue as IT staff
          </button>
        </section>
      </div>
    )
  }

  const openTickets = visibleTickets.filter(
    (ticket) => ticket.status === 'Open'
  ).length
  const progressTickets = visibleTickets.filter(
    (ticket) => ticket.status === 'In Progress'
  ).length
  const resolvedTickets = visibleTickets.filter(
    (ticket) => ticket.status === 'Resolved'
  ).length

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
          <span className="user-role">{currentUser.role} demo</span>
          <button className="sign-out-btn" onClick={signOut}>Exit demo</button>
          <span>Fictional data · session only</span>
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
          <span className="demo-badge">Synthetic demo</span>
        </header>

        {page === 'dashboard' && (
          <>
            <div className="welcome">
              <h2>Welcome to RattlerTech!</h2>
              <p>
                Explore reporting and tracking technology support requests
                with a fictional, local-only dataset.
              </p>
              <p className="demo-disclaimer">
                Submissions and staff edits stay in this browser session and
                reset when you refresh.
              </p>
              <button onClick={() => setPage('submit')}>
                + Create New Ticket
              </button>
            </div>

            <div className="stats">
              <div className="stat-card">
                <p>Total Tickets</p>
                <h2>{visibleTickets.length}</h2>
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
              This fictional ticket will only exist for this browser session.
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
                {CATEGORIES.map((category) => (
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
                placeholder="Describe this fictional issue..."
                onChange={(event) => setForm({
                  ...form,
                  description: event.target.value
                })}
              />

              <button type="submit" className="primary-btn">
                Add Demo Ticket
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
              Change ticket priorities, assignments and statuses in this demo.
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
                          onChange={(event) => updateAssignment(ticket, event.target.value)}
                        >
                          <option value="">Unassigned</option>
                          {TECHNICIANS.map((technician) => (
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
