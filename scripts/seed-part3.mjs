import fs from 'node:fs/promises';
import path from 'node:path';

const BASE = 'https://employee-masses-cube.ngrok-free.dev/api/v1';
const H = { 'ngrok-skip-browser-warning': 'true' };
const root = path.resolve('D:/AZM Squad/Intern/Graduation Project/RAFIQ-frontend');

async function login(email, password) {
  const r = await fetch(`${BASE}/Account/login`, { method: 'POST', headers: { ...H, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  const t = await r.text();
  if (!r.ok) throw new Error(`login ${email} failed ${r.status}: ${t}`);
  return JSON.parse(t);
}
async function apiJson(pathUrl, token, body, method='POST') {
  const r = await fetch(`${BASE}${pathUrl}`, { method, headers: { ...H, 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${pathUrl} failed ${r.status}: ${t}`);
  try { return JSON.parse(t); } catch { return t; }
}
async function apiGet(pathUrl, token) {
  const r = await fetch(`${BASE}${pathUrl}`, { headers: { ...H, Authorization: `Bearer ${token}` } });
  const t = await r.text();
  if (!r.ok) throw new Error(`GET ${pathUrl} failed ${r.status}: ${t}`);
  try { return JSON.parse(t); } catch { return t; }
}
async function apiForm(pathUrl, token, form, method='POST') {
  const r = await fetch(`${BASE}${pathUrl}`, { method, headers: { ...H, Authorization: `Bearer ${token}` }, body: form });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${pathUrl} failed ${r.status}: ${t}`);
  try { return JSON.parse(t); } catch { return t; }
}

const main = async () => {
  const admin = await login('rafiq@gmail.com', 'Rafiq@123');
  const karim = await login('karim.student@rafiq.test', 'Pass@12345');
  const cats = await apiGet('/CourseCategory/categories', admin.token);
  const instructors = await apiGet('/Profile/all-instructors', admin.token);
  const saraId = instructors.find(i => (i.name||'').toLowerCase().includes('sara'))?.id;
  const omarId = instructors.find(i => (i.name||'').toLowerCase().includes('omar'))?.id;
  const cat = (namePart) => cats.find(c => c.name.toLowerCase().includes(namePart.toLowerCase()))?.id || cats[0].id;

  // Enroll Karim in course 1 (Modern React Fundamentals)
  try {
    const orderRes = await apiJson(`/OnlineCourse/1/online-order`, karim.token, {});
    console.log('karim order created:', JSON.stringify(orderRes));
    try {
      const payRes = await apiJson('/Payment/initiate', karim.token, { orderId: orderRes.id, paymentMethod: 'Card' });
      console.log('payment initiated:', JSON.stringify(payRes).slice(0,400));
    } catch (e) {
      console.log('payment initiation failed:', e.message.slice(0,300));
    }
  } catch (e) {
    console.log('order failed:', e.message.slice(0,300));
  }

  // Create batches
  const batchImg = new File([await fs.readFile(path.resolve(root, 'src/assets/images/course.jpeg'))], 'course.jpeg', { type: 'image/jpeg' });
  const makeBatch = async (payload) => {
    const form = new FormData();
    form.append('Thumbnail', batchImg);
    const params = new URLSearchParams();
    for (const [k,v] of Object.entries(payload)) if (v !== undefined && v !== null) params.set(k, String(v));
    const r = await fetch(`${BASE}/Batch/batch?${params.toString()}`, { method:'POST', headers: { ...H, Authorization: `Bearer ${admin.token}` }, body: form });
    const t = await r.text();
    if (!r.ok) throw new Error(`batch create failed ${r.status}: ${t}`);
    try { return JSON.parse(t); } catch { return t; }
  };

  const batches = [
    { courseTitle:'Frontend Bootcamp - Round 1', description:'In-person frontend bootcamp covering HTML, CSS, JS, and React basics.', round:1, startDate:'2026-05-01T09:00:00Z', endDate:'2026-06-15T12:00:00Z', locationName:'RAFIQ Center - Nasr City', googleMapsURL:'https://maps.google.com/?q=Nasr+City+Cairo', price:2500, batchStatus:'Available', capacity:0, maxCapacity:25, courseCategoryId:cat('Web'), instructorId:saraId },
    { courseTitle:'ASP.NET Core Weekend Batch', description:'Weekend offline batch for building APIs with ASP.NET Core and clean architecture.', round:1, startDate:'2026-05-10T10:00:00Z', endDate:'2026-07-10T13:00:00Z', locationName:'RAFIQ Center - Dokki', googleMapsURL:'https://maps.google.com/?q=Dokki+Giza', price:3000, batchStatus:'Available', capacity:0, maxCapacity:20, courseCategoryId:cat('Programming'), instructorId:omarId },
    { courseTitle:'UI/UX Practical Workshop', description:'Hands-on UI/UX workshop with real design exercises and feedback sessions.', round:2, startDate:'2026-06-01T09:00:00Z', endDate:'2026-06-20T14:00:00Z', locationName:'RAFIQ Studio - Maadi', googleMapsURL:'https://maps.google.com/?q=Maadi+Cairo', price:1800, batchStatus:'Available', capacity:0, maxCapacity:15, courseCategoryId:cat('UI/UX'), instructorId:saraId },
    { courseTitle:'Data & SQL Evening Batch', description:'Evening batch focused on SQL, data modeling, and practical database skills.', round:1, startDate:'2026-05-20T16:00:00Z', endDate:'2026-07-01T19:00:00Z', locationName:'RAFIQ Center - Alexandria', googleMapsURL:'https://maps.google.com/?q=Alexandria+Egypt', price:2200, batchStatus:'Available', capacity:0, maxCapacity:20, courseCategoryId:cat('Databases'), instructorId:omarId },
  ];

  for (const b of batches) {
    try {
      const res = await makeBatch(b);
      console.log('batch created:', JSON.stringify(res).slice(0,220));
    } catch (e) {
      console.log('batch failed:', b.courseTitle, e.message.slice(0,300));
    }
  }

  const batchList = await apiGet('/Batch/batches?pageIndex=1&pageSize=50', admin.token);
  const blist = batchList.data || [];
  console.log('total batches:', blist.length);
  for (const b of blist) console.log(`BATCH ${b.id}: ${b.courseTitle}`);

  for (const b of blist) {
    for (const sched of [
      { Day:'Monday', StartTime:'09:00:00', EndTime:'11:00:00', BatchId:String(b.id) },
      { Day:'Wednesday', StartTime:'09:00:00', EndTime:'11:00:00', BatchId:String(b.id) },
    ]) {
      const form = new FormData();
      for (const [k,v] of Object.entries(sched)) form.append(k,v);
      try {
        const r = await apiForm('/Batch/batch-schedule', admin.token, form);
        console.log(`schedule added batch ${b.id}:`, JSON.stringify(r).slice(0,120));
      } catch (e) {
        console.log(`schedule failed batch ${b.id}:`, e.message.slice(0,220));
      }
    }
  }

  console.log('DONE PART3');
};

main().catch((e) => { console.error(e); process.exit(1); });
