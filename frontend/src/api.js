export async function request(path = '', method = 'GET', employee) {
  const response = await fetch('/api/employees' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(employee)
  })
  if (response.status === 204) return
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) throw new Error(data?.message || 'Unable to reach the employee API.')
  return data
}
