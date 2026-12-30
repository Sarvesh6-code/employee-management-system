import React, { useEffect, useRef, useState } from 'react'
import { request } from './api'

const fields = [
  { name: 'employee_id', label: 'Employee ID', maxLength: 20, pattern: '[A-Za-z0-9_\\-]+', title: 'Letters, digits, underscores and hyphens only' },
  { name: 'full_name', label: 'Full Name', maxLength: 100 },
  { name: 'email', label: 'Email', type: 'email', maxLength: 254 },
  { name: 'phone', label: 'Phone Number', type: 'tel', pattern: '\\+?[0-9]{10,15}', title: '10 to 15 digits with an optional leading +' },
  { name: 'department', label: 'Department', maxLength: 60 },
  { name: 'designation', label: 'Designation', maxLength: 80 },
  { name: 'joining_date', label: 'Joining Date', type: 'date', min: '1000-01-01', max: '9999-12-31' },
  { name: 'salary', label: 'Salary', type: 'number', min: 0, max: 9999999999.99, step: '0.01' }
]

export default function EmployeeDialog({ mode, employee, onClose, onSaved }) {
  const dialog = useRef(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const titles = { Add: 'Add Employee', Edit: 'Edit Employee', View: 'Employee Details', Delete: 'Delete Employee' }

  useEffect(() => {
    dialog.current.showModal()
  }, [])

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    const data = Object.fromEntries(new FormData(event.currentTarget))
    const path = '/' + employee.employee_id
    try {
      if (mode === 'Delete') await request(path, 'DELETE')
      if (mode === 'Add') await request('', 'POST', data)
      if (mode === 'Edit') await request(path, 'PUT', data)
      const messages = { Add: 'Employee added.', Edit: 'Employee updated.', Delete: 'Employee deleted.' }
      onSaved(messages[mode])
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="title" onCancel={event => saving ? event.preventDefault() : onClose()}>
      <form onSubmit={submit}>
        <div className="dialog-heading">
          <h2 id="title">{titles[mode]}</h2>
          <button type="button" aria-label="Close" className="close" disabled={saving} onClick={onClose}>×</button>
        </div>
        {mode === 'Delete' ? (
          <p>Delete <strong>{employee.full_name}</strong> ({employee.employee_id})? This cannot be undone.</p>
        ) : (
          <div className="fields">
            {fields.map(({ label, ...input }) => mode === 'View' ? (
              <div key={input.name}><small>{label}</small>{employee[input.name]}</div>
            ) : (
              <label key={input.name}>{label}
                <input {...input} required defaultValue={employee[input.name]} />
              </label>
            ))}
          </div>
        )}
        {error && <p role="alert">{error}</p>}
        <footer>
          <button type="button" disabled={saving} onClick={onClose}>{mode === 'View' ? 'Close' : 'Cancel'}</button>
          {mode !== 'View' && <button disabled={saving} className={mode === 'Delete' ? 'danger' : 'primary'}>
            {mode === 'Edit' ? 'Save Changes' : titles[mode]}
          </button>}
        </footer>
      </form>
    </dialog>
  )
}
