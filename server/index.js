import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db, seedDatabase, seedTimetableData, verifyPassword } from './db.js';
import { authenticate, requireRole, signToken } from './auth.js';
import { analyzeDisruption } from './rescueEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;

seedDatabase();

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ClassRescue API' });
});

// Auth: Login
app.post('/api/auth/login', (req, res) => {
  const { email, password, role } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(email.trim());
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid college email or password.' });
  }

  if (role && user.role !== role) {
    return res.status(403).json({
      error: `This account is registered as "${user.role}", not "${role}". Please switch role tab.`,
    });
  }

  const token = signToken(user);
  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      division: user.division,
      avatar_initials: user.avatar_initials,
    },
  });
});

// Auth: Current user
app.get('/api/auth/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

// Auth: Forgot Password simulation (verified against real DB email)
app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body || {};
  if (!email) {
    return res.status(400).json({ error: 'Please provide your college email address.' });
  }
  const user = db.prepare('SELECT id, name, email FROM users WHERE LOWER(email) = LOWER(?)').get(email.trim());
  if (!user) {
    return res.status(404).json({ error: 'No ClassRescue account found with that college email.' });
  }
  res.json({
    message: `Password reset instructions have been dispatched to ${user.email}. For hackathon demo, use the seeded credentials card.`,
  });
});

// Timetable: Get full timetable (all divisions A, B, C)
app.get('/api/timetable', authenticate, (_req, res) => {
  const slots = db.prepare('SELECT * FROM timetable_slots ORDER BY slot_order ASC, division ASC').all();
  const logs = db.prepare('SELECT * FROM rescue_logs ORDER BY id DESC LIMIT 15').all();
  res.json({ slots, logs });
});

// Timetable: Reset demo schedule (Coordinator only)
app.post('/api/timetable/reset', authenticate, requireRole('coordinator'), (_req, res) => {
  seedTimetableData();
  db.prepare("UPDATE leave_notices SET status = 'pending' WHERE status = 'rescued'").run();
  const slots = db.prepare('SELECT * FROM timetable_slots ORDER BY slot_order ASC, division ASC').all();
  res.json({ message: 'Timetable restored to original schedule.', slots });
});

// Faculty: Get my timetable + my leave notices
app.get('/api/faculty/me', authenticate, requireRole('faculty', 'coordinator'), (req, res) => {
  const facultyId = req.query.facultyId ? Number(req.query.facultyId) : req.user.id;
  const slots = db
    .prepare('SELECT * FROM timetable_slots WHERE is_break = 0 AND faculty_id = ? ORDER BY slot_order ASC')
    .all(facultyId);

  const coveredSlots = db
    .prepare('SELECT * FROM timetable_slots WHERE is_break = 0 AND is_updated = 1 AND previous_faculty_name = ? ORDER BY slot_order ASC')
    .all(req.user.name);

  const notices = db
    .prepare('SELECT * FROM leave_notices WHERE faculty_id = ? ORDER BY id DESC')
    .all(facultyId);

  res.json({ slots, coveredSlots, notices });
});

// Faculty: Submit leave notice to coordinator
app.post('/api/leave-notices', authenticate, requireRole('faculty', 'coordinator'), (req, res) => {
  const { message } = req.body || {};
  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Please enter a leave message for the coordinator.' });
  }

  const info = db
    .prepare('INSERT INTO leave_notices (faculty_id, faculty_name, message, status) VALUES (?, ?, ?, ?)')
    .run(req.user.id, req.user.name, message.trim(), 'pending');

  const created = db.prepare('SELECT * FROM leave_notices WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ notice: created, message: 'Leave notice sent to Coordinator Ananya Kulkarni.' });
});

// Coordinator: List all leave notices
app.get('/api/leave-notices', authenticate, requireRole('coordinator'), (_req, res) => {
  const notices = db.prepare('SELECT * FROM leave_notices ORDER BY id DESC').all();
  res.json({ notices });
});

// Coordinator: AI Rescue analyze disruption
app.post('/api/rescue/analyze', authenticate, requireRole('coordinator'), (req, res) => {
  const { prompt } = req.body || {};
  const analysis = analyzeDisruption(prompt);
  if (analysis.error) {
    return res.status(400).json({ error: analysis.error });
  }
  res.json(analysis);
});

// Coordinator: Apply AI Rescue suggestions to database
app.post('/api/rescue/apply', authenticate, requireRole('coordinator'), (req, res) => {
  const { prompt, disruptionType, suggestions, leaveNoticeId } = req.body || {};
  if (!Array.isArray(suggestions) || suggestions.length === 0) {
    return res.status(400).json({ error: 'No rescue suggestions provided to apply.' });
  }

  const updateSlot = db.prepare(`
    UPDATE timetable_slots
    SET faculty_id = ?,
        faculty_name = ?,
        room = ?,
        is_updated = 1,
        previous_faculty_name = ?,
        previous_room = ?,
        updated_reason = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  const insertLog = db.prepare(`
    INSERT INTO rescue_logs (
      prompt, disruption_type, affected_slot_id, division, time_label, subject,
      before_faculty, before_room, after_faculty, after_room, reason, applied_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const updatedSlots = [];
  for (const s of suggestions) {
    const existing = db.prepare('SELECT * FROM timetable_slots WHERE id = ?').get(s.slotId);
    if (!existing) continue;

    updateSlot.run(
      s.suggestedFacultyId,
      s.suggestedFaculty,
      s.suggestedRoom,
      existing.faculty_name,
      existing.room,
      s.reason,
      existing.id
    );

    insertLog.run(
      prompt || 'Coordinator AI Rescue',
      disruptionType || 'faculty_leave',
      existing.id,
      existing.division,
      existing.time_label,
      existing.subject,
      existing.faculty_name,
      existing.room,
      s.suggestedFaculty,
      s.suggestedRoom,
      s.reason,
      req.user.name
    );

    updatedSlots.push(db.prepare('SELECT * FROM timetable_slots WHERE id = ?').get(existing.id));
  }

  if (leaveNoticeId) {
    db.prepare("UPDATE leave_notices SET status = 'rescued' WHERE id = ?").run(leaveNoticeId);
  }

  res.json({
    message: `Successfully rescued ${updatedSlots.length} lecture${updatedSlots.length > 1 ? 's' : ''}!`,
    updatedSlots,
  });
});

// Serve built frontend in production if dist exists
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`ClassRescue backend running on http://localhost:${PORT}`);
});
