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
async function apiForm(pathUrl, token, form, method='POST') {
  const r = await fetch(`${BASE}${pathUrl}`, { method, headers: { ...H, Authorization: `Bearer ${token}` }, body: form });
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
const fileFrom = async (rel, name, type) => new File([await fs.readFile(path.join(root, rel))], name, { type });

const main = async () => {
  const admin = await login('rafiq@gmail.com', 'Rafiq@123');
  console.log('admin logged in');

  const apps = await apiGet('/InstructorApplication/applications', admin.token);
  console.log('applications:', JSON.stringify(apps));
  for (const app of apps) {
    if (app.applicationStauts === 'Pending') {
      const form = new FormData();
      form.append('Id', String(app.id));
      form.append('ApplicationStauts', 'Approved');
      const res = await apiForm('/InstructorApplication/acceptance', admin.token, form);
      console.log(`approved app ${app.id}:`, res);
    } else {
      console.log(`app ${app.id} already ${app.applicationStauts}`);
    }
  }

  // Re-login instructors after approval
  const sara = await login('sara.instructor@rafiq.test', 'Pass@12345');
  const omar = await login('omar.instructor@rafiq.test', 'Pass@12345');
  const karim = await login('karim.student@rafiq.test', 'Pass@12345');
  console.log('relogged users');

  const cats = await apiGet('/CourseCategory/categories', admin.token);
  const instructors = await apiGet('/Profile/all-instructors', admin.token);
  console.log('instructors:', JSON.stringify(instructors));
  const saraId = instructors.find(i => (i.name||'').toLowerCase().includes('sara'))?.id;
  const omarId = instructors.find(i => (i.name||'').toLowerCase().includes('omar'))?.id;
  console.log('saraId', saraId, 'omarId', omarId);
  if (!saraId || !omarId) throw new Error('Could not find instructor IDs');

  const cat = (namePart) => cats.find(c => c.name.toLowerCase().includes(namePart.toLowerCase()))?.id || cats[0].id;
  const courseImg = async () => await fileFrom('src/assets/images/course.jpeg', 'course.jpeg', 'image/jpeg');

  const makeCourse = async (token, title, description, price, categoryId) => {
    const form = new FormData();
    form.append('Title', title);
    form.append('Description', description);
    form.append('OnlineCoursePrice', String(price));
    form.append('CourseCategoryId', String(categoryId));
    form.append('Thumbnail', await courseImg());
    return await apiForm('/OnlineCourse/course', token, form);
  };

  const makeSection = async (token, courseId, title, isBonus=false) => {
    return await apiJson('/OnlineCourse/section', token, { title, isBonus, courseId });
  };

  const created = [];

  // Sara courses
  const saraCourses = [
    { title: 'Modern React Fundamentals', desc: 'Learn React from scratch with components, hooks, state, and real UI building.', price: 499, cat: cat('Web') },
    { title: 'TypeScript for Web Developers', desc: 'Master TypeScript types, interfaces, generics, and safer frontend development.', price: 399, cat: cat('Web') },
    { title: 'UI/UX Design Essentials', desc: 'Learn practical UI/UX principles, wireframing, and design systems for real products.', price: 299, cat: cat('UI/UX') },
  ];
  for (const c of saraCourses) {
    const res = await makeCourse(sara.token, c.title, c.desc, c.price, c.cat);
    console.log('sara course created:', JSON.stringify(res).slice(0,200));
    created.push({ owner: 'sara', token: sara.token, ...c, res });
  }

  // Omar courses
  const omarCourses = [
    { title: 'ASP.NET Core API Masterclass', desc: 'Build secure, scalable REST APIs with ASP.NET Core and clean architecture.', price: 599, cat: cat('Programming') },
    { title: 'Database Design with SQL Server', desc: 'Design relational databases, write SQL queries, and optimize performance.', price: 349, cat: cat('Databases') },
    { title: 'DevOps Foundations', desc: 'Understand CI/CD, deployment basics, and cloud workflows for modern teams.', price: 449, cat: cat('DevOps') },
  ];
  for (const c of omarCourses) {
    const res = await makeCourse(omar.token, c.title, c.desc, c.price, c.cat);
    console.log('omar course created:', JSON.stringify(res).slice(0,200));
    created.push({ owner: 'omar', token: omar.token, ...c, res });
  }

  // fetch course IDs from list
  const listRes = await apiGet('/OnlineCourse/courses?pageIndex=1&pageSize=50', admin.token);
  const list = listRes.data || [];
  console.log('total courses:', list.length);
  for (const c of list) console.log(`COURSE ${c.id}: ${c.title} (instructor=${c.instructorId})`);

  // map titles to IDs
  const byTitle = new Map(list.map(c => [c.title, c]));
  // helper to get token by instructorId
  const tokenForCourse = (course) => course.instructorId === saraId ? sara.token : omar.token;

  // Create sections for ALL courses (empty of lessons)
  const sectionMap = {};
  for (const c of list) {
    const token = tokenForCourse(c);
    const s1 = await makeSection(token, c.id, 'Introduction');
    const s2 = await makeSection(token, c.id, 'Core Concepts');
    console.log(`sections created for course ${c.id}:`, JSON.stringify(s1).slice(0,120), '|', JSON.stringify(s2).slice(0,120));
    sectionMap[c.id] = [s1, s2];
  }

  // Add ONE lesson to ONE course only (Modern React Fundamentals)
  const target = byTitle.get('Modern React Fundamentals');
  if (!target) throw new Error('Target course not found');
  const targetSections = sectionMap[target.id];
  // extract section id
  const firstSection = targetSections[0];
  const sectionId = firstSection?.id ?? firstSection?.sectionId ?? firstSection?.data?.id;
  console.log('target course:', target.id, target.title, 'sectionId:', sectionId, 'raw:', JSON.stringify(firstSection));

  if (!sectionId) throw new Error('Could not determine section id for lesson. Raw: ' + JSON.stringify(firstSection));

  const video = await fileFrom('src/assets/Videos/Part 08 Abstraction Guidline.mp4', 'Part 08 Abstraction Guidline.mp4', 'video/mp4');
  const lessonForm = new FormData();
  lessonForm.append('Title', 'Welcome & Abstraction Guideline');
  lessonForm.append('Description', 'Introduction lesson: abstraction guideline and how to think about clean React components.');
  lessonForm.append('SectionId', String(sectionId));
  lessonForm.append('Video', video);
  const lessonRes = await apiForm('/OnlineCourse/lesson', tokenForCourse(target), lessonForm);
  console.log('lesson created:', JSON.stringify(lessonRes).slice(0,200));

  // Enroll Karim in the target course (the one with lesson)
  // create order then initiate payment? Or just create order. "enroll in it" - order creation is the enrollment flow.
  // We'll create order; payment initiation needs a real payment method flow but we can at least create order.
  const orderRes = await apiJson(`/OnlineCourse/${target.id}/online-order`, karim.token, {});
  console.log('karim order created:', JSON.stringify(orderRes));

  // Try to initiate payment (Card) - may return checkout url; fine
  try {
    const payRes = await apiJson('/Payment/initiate', karim.token, { orderId: orderRes.id, paymentMethod: 'Card' });
    console.log('payment initiated:', JSON.stringify(payRes).slice(0,300));
  } catch (e) {
    console.log('payment initiation skipped/failed:', e.message);
  }

  // Create batches (admin) - many
  const batchImg = await fileFrom('src/assets/images/course.jpeg', 'course.jpeg', 'image/jpeg');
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
    { courseTitle:'ASP.NET Core Weekend Batch', description:'Weekend offline batch for building APIs with ASP.NET Core.', round:1, startDate:'2026-05-10T10:00:00Z', endDate:'2026-07-10T13:00:00Z', locationName:'RAFIQ Center - Dokki', googleMapsURL:'https://maps.google.com/?q=Dokki+Giza', price:3000, batchStatus:'Available', capacity:0, maxCapacity:20, courseCategoryId:cat('Programming'), instructorId:omarId },
    { courseTitle:'UI/UX Practical Workshop', description:'Hands-on UI/UX workshop with real design exercises and feedback.', round:2, startDate:'2026-06-01T09:00:00Z', endDate:'2026-06-20T14:00:00Z', locationName:'RAFIQ Studio - Maadi', googleMapsURL:'https://maps.google.com/?q=Maadi+Cairo', price:1800, batchStatus:'Available', capacity:0, maxCapacity:15, courseCategoryId:cat('UI/UX'), instructorId:saraId },
  ];

  const createdBatches = [];
  for (const b of batches) {
    const res = await makeBatch(b);
    console.log('batch created:', JSON.stringify(res).slice(0,200));
    createdBatches.push(res);
  }

  // Add schedules for created batches (if IDs returned)
  const batchList = await apiGet('/Batch/batches?pageIndex=1&pageSize=50', admin.token);
  const blist = batchList.data || [];
  console.log('total batches:', blist.length);
  for (const b of blist) console.log(`BATCH ${b.id}: ${b.courseTitle}`);

  for (const b of blist.slice(0,3)) {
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
        console.log(`schedule failed batch ${b.id}:`, e.message);
      }
    }
  }

  console.log('--- SUMMARY ---');
  console.log('TARGET_COURSE_WITH_LESSON=', target.id, target.title);
  console.log('KARIM_ENROLLED_IN=', target.id);
  console.log('DONE');
};

main().catch((e) => { console.error(e); process.exit(1); });
