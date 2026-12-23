import fs from 'node:fs/promises'
import path from 'node:path'

const BASE = 'https://employee-masses-cube.ngrok-free.dev/api/v1'
const HEADERS = { 'ngrok-skip-browser-warning': 'true' }
const ROOT = process.cwd()

async function login(email, password) {
  const r = await fetch(`${BASE}/Account/login`, {
    method: 'POST',
    headers: { ...HEADERS, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const text = await r.text()
  if (!r.ok) throw new Error(`login failed ${r.status}: ${text}`)
  return JSON.parse(text)
}

async function getJson(pathUrl, token) {
  const r = await fetch(`${BASE}${pathUrl}`, {
    headers: { ...HEADERS, Authorization: `Bearer ${token}` },
  })
  const text = await r.text()
  if (!r.ok) throw new Error(`GET ${pathUrl} failed ${r.status}: ${text}`)
  try { return JSON.parse(text) } catch { return text }
}

const main = async () => {
  const admin = await login('rafiq@gmail.com', 'Rafiq@123')
  console.log('admin login ok')

  const [categories, instructors] = await Promise.all([
    getJson('/CourseCategory/categories', admin.token),
    getJson('/Profile/all-instructors', admin.token),
  ])
  console.log('categories:', categories.length, 'instructors:', instructors.map((i) => `${i.id}:${i.name}`).join(', '))

  const categoryId = categories.find((c) => c.name.includes('Web'))?.id ?? categories[0]?.id
  const instructorId = instructors.find((i) => (i.name || '').toLowerCase().includes('sara'))?.id ?? instructors[0]?.id
  console.log('using categoryId', categoryId, 'instructorId', instructorId)

  const thumb = await fs.readFile(path.join(ROOT, 'src/assets/images/course.jpeg'))

  const query = new URLSearchParams({
    CourseTitle: 'Frontend Bootcamp - Winter 2027',
    Description: 'In-person frontend bootcamp covering HTML, CSS, JavaScript, React, and practical projects.',
    Round: '1',
    StartDate: '2027-01-10T09:00:00Z',
    EndDate: '2027-02-20T14:00:00Z',
    'LocationSnapShot.LocationName': 'RAFIQ Center - Nasr City',
    'LocationSnapShot.GoogleMapsURL': 'https://maps.google.com/?q=Nasr+City+Cairo',
    Price: '2500',
    BatchStatus: 'Available',
    MaxCapacity: '25',
    CourseCategoryId: String(categoryId),
    InstructorId: instructorId,
  })

  const form = new FormData()
  form.append('ThumbnailSnapshot', new File([thumb], 'course.jpeg', { type: 'image/jpeg' }))

  const r = await fetch(`${BASE}/Batch/batch?${query.toString()}`, {
    method: 'POST',
    headers: { ...HEADERS, Authorization: `Bearer ${admin.token}` },
    body: form,
  })
  const text = await r.text()
  console.log('POST /Batch/batch status:', r.status)
  console.log('POST /Batch/batch body:', text.slice(0, 1200))

  try {
    const list = await getJson('/Batch/batches?pageIndex=1&pageSize=20', admin.token)
    console.log('GET /Batch/batches:', JSON.stringify(list).slice(0, 1200))
  } catch (e) {
    console.log('GET /Batch/batches failed:', e.message.slice(0, 400))
  }
}

main().catch((e) => { console.error(e.message); process.exit(1) })
