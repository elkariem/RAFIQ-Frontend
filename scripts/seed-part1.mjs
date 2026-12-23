import fs from 'node:fs/promises';
import path from 'node:path';

const BASE = 'https://employee-masses-cube.ngrok-free.dev/api/v1';
const H = { 'ngrok-skip-browser-warning': 'true' };
const root = path.resolve('D:/AZM Squad/Intern/Graduation Project/RAFIQ-frontend');

async function login(email, password) {
  const r = await fetch(`${BASE}/Account/login`, {
    method: 'POST',
    headers: { ...H, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`login ${email} failed ${r.status}: ${t}`);
  return JSON.parse(t);
}

async function apiForm(pathUrl, token, form) {
  const r = await fetch(`${BASE}${pathUrl}`, {
    method: 'POST',
    headers: { ...H, Authorization: `Bearer ${token}` },
    body: form,
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${pathUrl} failed ${r.status}: ${t}`);
  try { return JSON.parse(t); } catch { return t; }
}

async function apiJson(pathUrl, token, body, method='POST') {
  const r = await fetch(`${BASE}${pathUrl}`, {
    method,
    headers: { ...H, 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${pathUrl} failed ${r.status}: ${t}`);
  try { return JSON.parse(t); } catch { return t; }
}

const fileFrom = async (rel, name, type) => {
  const buf = await fs.readFile(path.join(root, rel));
  return new File([buf], name, { type });
};

const main = async () => {
  const karim = await login('karim.student@rafiq.test', 'Pass@12345');
  const sara = await login('sara.instructor@rafiq.test', 'Pass@12345');
  const omar = await login('omar.instructor@rafiq.test', 'Pass@12345');
  const mona = await login('mona.student@rafiq.test', 'Pass@12345');
  console.log('logged in all users');

  // 1) Only one profile with photo (Karim)
  const photo = await fileFrom('src/assets/images/profile.jpeg', 'profile.jpeg', 'image/jpeg');
  const profileForm = new FormData();
  profileForm.append('Headline', 'Aspiring Software Engineer');
  profileForm.append('City', 'Cairo');
  profileForm.append('Bio', 'Student on RAFIQ learning web development and software fundamentals.');
  profileForm.append('ProfilePicture', photo);
  const prof = await apiForm('/Profile/update-profile', karim.token, profileForm);
  console.log('karim profile updated:', JSON.stringify(prof).slice(0,120));

  // 2) Instructor applications (same PDF for every application)
  const resume = await fileFrom('src/assets/pdfs/Karim Walid Hamed Mustafa.pdf', 'Karim-Walid-Resume.pdf', 'application/pdf');
  for (const [name, user, jobRoleId, pref] of [
    ['sara', sara, 2, 'Remote'], // Frontend Developer
    ['omar', omar, 1, 'Onsite'], // Backend Developer
  ]) {
    const form = new FormData();
    form.append('Resume', resume);
    form.append('WorkPreference', pref);
    form.append('JobRoleId', String(jobRoleId));
    const res = await apiForm('/InstructorApplication/apply', user.token, form);
    console.log(`${name} application:`, res);
  }

  console.log('PART1_DONE');
};

main().catch((e) => { console.error(e); process.exit(1); });
