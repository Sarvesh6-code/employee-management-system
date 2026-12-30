import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import EmployeeDialog from './EmployeeDialog'
import { request } from './api'
import './style.css'

function App() {
  const [employees, setEmployees] = useState([])
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('')
  const [dialog, setDialog] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadEmployees() {
    setLoading(true)
    setError('')
    try {
      setEmployees(await request())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadEmployees() }, [])

  async function openDialog(mode, row) {
    setMessage('')
    setError('')
    try {
      const employee = row ? await request('/' + row.employee_id) : {}
      setDialog({ mode, employee })
    } catch (err) {
      setError(err.message)
    }
  }

  function saved(text) {
    setDialog(null)
    setMessage(text)
    setSearch('')
    setDepartment('')
    loadEmployees()
  }

  const departments = [...new Set(employees.map(employee => employee.department))].sort()
  const query = search.trim().toLowerCase()
  const visible = employees.filter(employee => {
    const matches = employee.employee_id.toLowerCase().includes(query) || employee.full_name.toLowerCase().includes(query)
    return matches && (!department || employee.department === department)
  })

  return (
    <>
      <header>
        <div className="container">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v1M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5q4 1 4 5"/>
          </svg>
          Employee Management System
        </div>
      </header>
      <main className="container">
        <div className="heading">
          <h1>Employees</h1>
          <button className="primary" onClick={() => openDialog('Add')}><span aria-hidden="true">+</span> Add Employee</button>
        </div>
        {message && <p role="status">{message}</p>}
        {error && <p role="alert">{error} <button onClick={loadEmployees}>Retry</button></p>}
        <section aria-label="Employee directory">
          <div className="toolbar">
            <div className="search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>
              </svg>
              <input type="search" aria-label="Search employees" placeholder="Search by employee ID or name" value={search}
                onChange={event => { setSearch(event.target.value); setMessage('') }} />
            </div>
            <select aria-label="Department" value={department} onChange={event => { setDepartment(event.target.value); setMessage('') }}>
              <option value="">All Departments</option>
              {departments.map(name => <option key={name}>{name}</option>)}
            </select>
          </div>
          <table>
            <thead><tr><th>Employee ID</th><th>Full Name</th><th>Email</th><th>Department</th><th>Designation</th><th>Actions</th></tr></thead>
            <tbody>
              {visible.map(row => (
                <tr key={row.employee_id}>
                  <td data-label="Employee ID">{row.employee_id}</td>
                  <td data-label="Full Name"><strong>{row.full_name}</strong></td>
                  <td data-label="Email">{row.email}</td>
                  <td data-label="Department">{row.department}</td>
                  <td data-label="Designation">{row.designation}</td>
                  <td className="actions">
                    {['View', 'Edit', 'Delete'].map(action => (
                      <button key={action} className={action} onClick={() => openDialog(action, row)}>{action}</button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading ? <p className="empty">Loading employees…</p> :
            !visible.length && !error && <p className="empty">{employees.length ? 'No matching employees.' : 'No employees yet. Add an employee to get started.'}</p>}
          {!loading && !error && <div className="count">Showing {visible.length} of {employees.length} employees</div>}
        </section>
      </main>
      {dialog && <EmployeeDialog {...dialog} onClose={() => setDialog(null)} onSaved={saved} />}
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
