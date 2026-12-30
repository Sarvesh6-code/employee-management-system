import express from 'express'
import { readFileSync } from 'node:fs'
import mysql from 'mysql2/promise'

const app = express()
app.use(express.json())

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  serverPublicKey: process.env.DB_PUBLIC_KEY ? readFileSync(process.env.DB_PUBLIC_KEY, 'utf8') : undefined,
  dateStrings: true
})

function validate(employee) {
  const { employee_id, full_name, email, phone, department, designation, joining_date, salary } = employee
  if (Object.values(employee).some(value => !value)) return 'All fields are required.'
  if (!/^[A-Za-z0-9_-]{1,20}$/.test(employee_id)) return 'Use letters, digits, hyphens or underscores for the employee ID.'
  if (full_name.length > 100 || department.length > 60 || designation.length > 80) return 'Name, department or designation is too long.'
  if (email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) return 'Enter a valid email address.'
  if (!/^\+?\d{10,15}$/.test(phone)) return 'Enter 10 to 15 digits with an optional leading +.'
  const date = new Date(joining_date)
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(joining_date) || isNaN(date) || date.toISOString().slice(0, 10) !== joining_date) {
    return 'Enter a valid joining date.'
  }
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(salary)) return 'Enter a non-negative salary with up to two decimal places.'
}

function readEmployee(req, res, next) {
  const fields = ['employee_id', 'full_name', 'email', 'phone', 'department', 'designation', 'joining_date', 'salary']
  const employee = {}
  for (const field of fields) {
    const value = req.body?.[field]
    if (typeof value !== 'string' && !(field === 'salary' && typeof value === 'number')) {
      return res.status(400).json({ message: 'All fields are required.' })
    }
    employee[field] = String(value).trim()
  }
  const error = validate(employee)
  if (error) return res.status(400).json({ message: error })
  req.employee = employee
  next()
}

app.get('/api/employees', async (req, res) => {
  const [rows] = await db.execute('SELECT * FROM employees ORDER BY employee_id')
  res.json(rows)
})

app.get('/api/employees/:id', async (req, res) => {
  const [rows] = await db.execute('SELECT * FROM employees WHERE employee_id = ?', [req.params.id])
  if (!rows.length) return res.status(404).json({ message: 'Employee not found.' })
  res.json(rows[0])
})

app.post('/api/employees', readEmployee, async (req, res) => {
  await db.execute(
    'INSERT INTO employees (employee_id, full_name, email, phone, department, designation, joining_date, salary) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    Object.values(req.employee)
  )
  res.status(201).json(req.employee)
})

app.put('/api/employees/:id', readEmployee, async (req, res) => {
  const [result] = await db.execute(
    'UPDATE employees SET employee_id=?, full_name=?, email=?, phone=?, department=?, designation=?, joining_date=?, salary=? WHERE employee_id=?',
    [...Object.values(req.employee), req.params.id]
  )
  if (!result.affectedRows) return res.status(404).json({ message: 'Employee not found.' })
  res.json(req.employee)
})

app.delete('/api/employees/:id', async (req, res) => {
  const [result] = await db.execute('DELETE FROM employees WHERE employee_id = ?', [req.params.id])
  if (!result.affectedRows) return res.status(404).json({ message: 'Employee not found.' })
  res.sendStatus(204)
})

app.use((error, req, res, next) => {
  if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Employee ID already exists.' })
  if (error.status === 400) return res.status(400).json({ message: 'Invalid request.' })
  console.error(error.code || error.message)
  res.status(500).json({ message: 'Server error. Check the database connection.' })
})

try {
  await db.execute('SELECT employee_id FROM employees LIMIT 1')
  app.listen(Number(process.env.PORT), '127.0.0.1', () => console.log('Employee API running on port', process.env.PORT))
} catch (error) {
  console.error('Check .env and import database.sql before starting the API.', error.code)
  process.exit(1)
}
