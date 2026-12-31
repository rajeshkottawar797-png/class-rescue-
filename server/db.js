import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'classrescue.db');

export const db = new DatabaseSync(dbPath);

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const keyBuffer = Buffer.from(key, 'hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedKey.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedKey);
}

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'faculty', 'coordinator')),
      division TEXT,
      subjects_json TEXT DEFAULT '[]',
      avatar_initials TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS timetable_slots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slot_order INTEGER NOT NULL,
      time_label TEXT NOT NULL,
      is_break INTEGER DEFAULT 0,
      break_label TEXT,
      division TEXT NOT NULL,
      subject TEXT,
      faculty_id INTEGER,
      faculty_name TEXT,
      room TEXT,
      is_updated INTEGER DEFAULT 0,
      previous_faculty_name TEXT,
      previous_room TEXT,
      updated_reason TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS leave_notices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      faculty_id INTEGER NOT NULL,
      faculty_name TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'rescued', 'dismissed')),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS rescue_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      prompt TEXT NOT NULL,
      disruption_type TEXT NOT NULL,
      affected_slot_id INTEGER,
      division TEXT,
      time_label TEXT,
      subject TEXT,
      before_faculty TEXT,
      before_room TEXT,
      after_faculty TEXT,
      after_room TEXT,
      reason TEXT,
      applied_by TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

export function seedTimetableData() {
  const getFacultyId = (name) => {
    const row = db.prepare('SELECT id FROM users WHERE name = ?').get(name);
    return row ? row.id : null;
  };

  db.exec('DELETE FROM timetable_slots');
  db.exec('DELETE FROM rescue_logs');

  const insertSlot = db.prepare(`
    INSERT INTO timetable_slots (
      slot_order, time_label, is_break, break_label, division,
      subject, faculty_id, faculty_name, room, is_updated
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
  `);

  const schedule = [
    // Slot 1: 9:00-10:00
    { order: 1, time: '9:00–10:00', div: 'A', subject: 'Data Structures & Algorithms (DSA)', faculty: 'Prof. Neha Bhosale', room: 'Room 201' },
    { order: 1, time: '9:00–10:00', div: 'B', subject: 'Operating System', faculty: 'Prof. Suresh Patil', room: 'Room 203' },
    { order: 1, time: '9:00–10:00', div: 'C', subject: 'Computer Network', faculty: 'Prof. Kavita Rao', room: 'Room 108' },

    // Slot 2: 10:00-11:00
    { order: 2, time: '10:00–11:00', div: 'A', subject: 'Operating System', faculty: 'Prof. Suresh Patil', room: 'Room 202' },
    { order: 2, time: '10:00–11:00', div: 'B', subject: 'Computer Network', faculty: 'Prof. Kavita Rao', room: 'Room 204' },
    { order: 2, time: '10:00–11:00', div: 'C', subject: 'Web Development', faculty: 'Prof. Ajay Kulkarni', room: 'Room 108' },

    // Break 1: 11:00 AM-11:15 AM
    { order: 3, time: '11:00–11:15', isBreak: 1, breakLabel: '11:00 AM–11:15 AM Break', div: 'ALL' },

    // Slot 4: 11:15-12:15
    { order: 4, time: '11:15–12:15', div: 'A', subject: 'Computer Network', faculty: 'Prof. Kavita Rao', room: 'Room 201' },
    { order: 4, time: '11:15–12:15', div: 'B', subject: 'Web Development', faculty: 'Prof. Ajay Kulkarni', room: 'Room 205' },
    { order: 4, time: '11:15–12:15', div: 'C', subject: 'FLAT', faculty: 'Prof. Meera Joshi', room: 'Room 108' },

    // Slot 5: 12:15-1:15
    { order: 5, time: '12:15–1:15', div: 'A', subject: 'Web Development', faculty: 'Prof. Ajay Kulkarni', room: 'Room 202' },
    { order: 5, time: '12:15–1:15', div: 'B', subject: 'FLAT', faculty: 'Prof. Meera Joshi', room: 'Room 204' },
    { order: 5, time: '12:15–1:15', div: 'C', subject: 'UHV', faculty: 'Prof. Rohan Deshmukh', room: 'Room 108' },

    // Break 2: 1:15 PM-2:00 PM
    { order: 6, time: '1:15–2:00', isBreak: 1, breakLabel: '1:15 PM–2:00 PM Lunch Break', div: 'ALL' },

    // Slot 7: 2:00-3:00
    { order: 7, time: '2:00–3:00', div: 'A', subject: 'FLAT', faculty: 'Prof. Meera Joshi', room: 'Room 201' },
    { order: 7, time: '2:00–3:00', div: 'B', subject: 'UHV', faculty: 'Prof. Rohan Deshmukh', room: 'Room 205' },
    { order: 7, time: '2:00–3:00', div: 'C', subject: 'Data Structures & Algorithms (DSA)', faculty: 'Prof. Neha Bhosale', room: 'Room 108' },

    // Slot 8: 3:00-4:00
    { order: 8, time: '3:00–4:00', div: 'A', subject: 'UHV', faculty: 'Prof. Rohan Deshmukh', room: 'Room 202' },
    { order: 8, time: '3:00–4:00', div: 'B', subject: 'Data Structures & Algorithms (DSA)', faculty: 'Prof. Neha Bhosale', room: 'Room 204' },
    { order: 8, time: '3:00–4:00', div: 'C', subject: 'Operating System', faculty: 'Prof. Suresh Patil', room: 'Room 108' },
  ];

  for (const s of schedule) {
    if (s.isBreak) {
      insertSlot.run(s.order, s.time, 1, s.breakLabel, s.div, null, null, null, null);
    } else {
      insertSlot.run(
        s.order,
        s.time,
        0,
        null,
        s.div,
        s.subject,
        getFacultyId(s.faculty),
        s.faculty,
        s.room
      );
    }
  }
}

export function seedDatabase() {
  initSchema();

  const userCount = db.prepare('SELECT COUNT(*) as cnt FROM users').get().cnt;
  if (userCount === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, division, subjects_json, avatar_initials)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const users = [
      // Coordinator
      ['Ananya Kulkarni', 'ananya.kulkarni@rscoe.edu.in', hashPassword('Rescue@2026'), 'coordinator', null, '[]', 'AK'],
      // Faculty
      ['Prof. Suresh Patil', 'suresh.patil@rscoe.edu.in', hashPassword('Faculty@2026'), 'faculty', null, JSON.stringify(['Operating System', 'Computer Network']), 'SP'],
      ['Prof. Neha Bhosale', 'neha.bhosale@rscoe.edu.in', hashPassword('Faculty@2026'), 'faculty', null, JSON.stringify(['Data Structures & Algorithms (DSA)', 'FLAT']), 'NB'],
      ['Prof. Kavita Rao', 'kavita.rao@rscoe.edu.in', hashPassword('Faculty@2026'), 'faculty', null, JSON.stringify(['Computer Network', 'Operating System']), 'KR'],
      ['Prof. Ajay Kulkarni', 'ajay.kulkarni@rscoe.edu.in', hashPassword('Faculty@2026'), 'faculty', null, JSON.stringify(['Web Development', 'Data Structures & Algorithms (DSA)']), 'AJ'],
      ['Prof. Meera Joshi', 'meera.joshi@rscoe.edu.in', hashPassword('Faculty@2026'), 'faculty', null, JSON.stringify(['FLAT', 'UHV']), 'MJ'],
      ['Prof. Rohan Deshmukh', 'rohan.deshmukh@rscoe.edu.in', hashPassword('Faculty@2026'), 'faculty', null, JSON.stringify(['UHV', 'Web Development']), 'RD'],
      ['Prof. Arjun Deshmukh', 'arjun.deshmukh@rscoe.edu.in', hashPassword('Faculty@2026'), 'faculty', null, JSON.stringify(['Operating System', 'Data Structures & Algorithms (DSA)', 'Computer Network', 'FLAT', 'Web Development', 'UHV']), 'AD'],
      // Students
      ['Aditya Kadam', 'aditya.kadam@rscoe.edu.in', hashPassword('Student@2026'), 'student', 'A', '[]', 'AK'],
      ['Priya Sharma', 'priya.sharma@rscoe.edu.in', hashPassword('Student@2026'), 'student', 'B', '[]', 'PS'],
      ['Rohan Verma', 'rohan.verma@rscoe.edu.in', hashPassword('Student@2026'), 'student', 'C', '[]', 'RV'],
    ];

    for (const u of users) {
      insertUser.run(...u);
    }
  }

  const slotCount = db.prepare('SELECT COUNT(*) as cnt FROM timetable_slots').get().cnt;
  if (slotCount === 0) {
    seedTimetableData();
  }

  const leaveCount = db.prepare('SELECT COUNT(*) as cnt FROM leave_notices').get().cnt;
  if (leaveCount === 0) {
    const suresh = db.prepare('SELECT id, name FROM users WHERE email = ?').get('suresh.patil@rscoe.edu.in');
    if (suresh) {
      db.prepare('INSERT INTO leave_notices (faculty_id, faculty_name, message, status) VALUES (?, ?, ?, ?)')
        .run(suresh.id, suresh.name, 'I need to take leave today for an urgent medical appointment.', 'pending');
    }
  }
}
