import fs from 'node:fs/promises'
import path from 'node:path'

const BASE = 'https://employee-masses-cube.ngrok-free.dev/api/v1'
const H = { 'ngrok-skip-browser-warning': 'true' }

const login = async (email, password) => {
  const r = await fetch(`${BASE}/Account/login`, {
    method: 'POST',
    headers: { ...H, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const text = await r.text()
  if (!r.ok) throw new Error(`login ${r.status}: ${text}`)
  return JSON.parse(text)
}

const main = async () => {
  const admin = await login('rafiq@gmail.com', 'Rafiq@123')
  const categories = await (await fetch(`${BASE}/CourseCategory/categories`, { headers: { ...H, Authorization: `Bearer ${admin.token}` } })).json()
  const instructors = await (await fetch(`${BASE}/Profile/all-instructors`, { headers: { ...H, Authorization: `Bearer ${admin.token}` } })).json()

  const categoryId = categories.find((c) => c.id === 9)?.id ?? categories[0].id
  const instructorId = instructors.find((i) => (i.name || '').toLowerCase().includes('omar'))?.id ?? instructors[0].id
  console.log('using categoryId', categoryId, 'instructorId', instructorId)

  const thumb = await fs.readFile(path.resolve(process.cwd(), 'src/assets/images/course.jpeg'))
  const query = new URLSearchParams({
    CourseTitle: 'Business Analysis - Winter 2027',
    Description: 'Decision-making and business analysis practical batch.',
    Round: '1',
    StartDate: '2026-12-28T10:00:00',
    EndDate: '2027-01-28T23:59:00',
    'LocationSnapShot.LocationName': 'eldoky',
    Price: '2000',
    BatchStatus: 'Available',
    MaxCapacity: '20',
    CourseCategoryId: String(categoryId),
    InstructorId: instructorId,
  })
  const form = new FormData()
  form.append('ThumbnailSnapshot', new File([thumb], 'course.jpeg', { type: 'image/jpeg' }))

  const r = await fetch(`${BASE}/Batch/batch?${query.toString()}`, {
    method: 'POST',
    headers: { ...H, Authorization: `Bearer ${admin.token}` },
    body: form,
  })
  const text = await r.text()
  console.log('status', r.status)
  console.log('body', text.slice(0, 1200))
}

main().catch((e) => { console.error(e.message); process.exit(1) })
