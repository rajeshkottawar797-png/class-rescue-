import type {
  LeaveNotice,
  RescueAnalysis,
  RescueLog,
  RescueSuggestion,
  TimetableSlot,
  User,
  UserRole,
} from './types';

interface DemoAccount extends User {
  password: string;
  subjects: string[];
}

const STORAGE_KEYS = {
  slots: 'classrescue_demo_slots_v1',
  notices: 'classrescue_demo_notices_v1',
  logs: 'classrescue_demo_logs_v1',
};

const ALL_ROOMS = [
  'Room 108',
  'Room 201',
  'Room 202',
  'Room 203',
  'Room 204',
  'Room 205',
  'Room 301',
  'Room 302',
];

const DEMO_USERS: DemoAccount[] = [
  {
    id: 1,
    name: 'Ananya Kulkarni',
    email: 'ananya.kulkarni@rscoe.edu.in',
    password: 'Rescue@2026',
    role: 'coordinator',
    division: null,
    subjects: [],
    avatar_initials: 'AK',
  },
  {
    id: 2,
    name: 'Prof. Suresh Patil',
    email: 'suresh.patil@rscoe.edu.in',
    password: 'Faculty@2026',
    role: 'faculty',
    division: null,
    subjects: ['Operating System', 'Computer Network'],
    avatar_initials: 'SP',
  },
  {
    id: 3,
    name: 'Prof. Neha Bhosale',
    email: 'neha.bhosale@rscoe.edu.in',
    password: 'Faculty@2026',
    role: 'faculty',
    division: null,
    subjects: ['Data Structures & Algorithms (DSA)', 'FLAT'],
    avatar_initials: 'NB',
  },
  {
    id: 4,
    name: 'Prof. Kavita Rao',
    email: 'kavita.rao@rscoe.edu.in',
    password: 'Faculty@2026',
    role: 'faculty',
    division: null,
    subjects: ['Computer Network', 'Operating System'],
    avatar_initials: 'KR',
  },
  {
    id: 5,
    name: 'Prof. Ajay Kulkarni',
    email: 'ajay.kulkarni@rscoe.edu.in',
    password: 'Faculty@2026',
    role: 'faculty',
    division: null,
    subjects: ['Web Development', 'Data Structures & Algorithms (DSA)'],
    avatar_initials: 'AJ',
  },
  {
    id: 6,
    name: 'Prof. Meera Joshi',
    email: 'meera.joshi@rscoe.edu.in',
    password: 'Faculty@2026',
    role: 'faculty',
    division: null,
    subjects: ['FLAT', 'UHV'],
    avatar_initials: 'MJ',
  },
  {
    id: 7,
    name: 'Prof. Rohan Deshmukh',
    email: 'rohan.deshmukh@rscoe.edu.in',
    password: 'Faculty@2026',
    role: 'faculty',
    division: null,
    subjects: ['UHV', 'Web Development'],
    avatar_initials: 'RD',
  },
  {
    id: 8,
    name: 'Prof. Arjun Deshmukh',
    email: 'arjun.deshmukh@rscoe.edu.in',
    password: 'Faculty@2026',
    role: 'faculty',
    division: null,
    subjects: [
      'Operating System',
      'Data Structures & Algorithms (DSA)',
      'Computer Network',
      'FLAT',
      'Web Development',
      'UHV',
    ],
    avatar_initials: 'AD',
  },
  {
    id: 9,
    name: 'Aditya Kadam',
    email: 'aditya.kadam@rscoe.edu.in',
    password: 'Student@2026',
    role: 'student',
    division: 'A',
    subjects: [],
    avatar_initials: 'AK',
  },
  {
    id: 10,
    name: 'Priya Sharma',
    email: 'priya.sharma@rscoe.edu.in',
    password: 'Student@2026',
    role: 'student',
    division: 'B',
    subjects: [],
    avatar_initials: 'PS',
  },
  {
    id: 11,
    name: 'Rohan Verma',
    email: 'rohan.verma@rscoe.edu.in',
    password: 'Student@2026',
    role: 'student',
    division: 'C',
    subjects: [],
    avatar_initials: 'RV',
  },
];

function findFacultyId(name: string): number | null {
  return DEMO_USERS.find((u) => u.name === name)?.id ?? null;
}

function createInitialSlots(): TimetableSlot[] {
  const raw: Array<{
    order: number;
    time: string;
    div: 'A' | 'B' | 'C' | 'ALL';
    isBreak?: boolean;
    breakLabel?: string;
    subject?: string;
    faculty?: string;
    room?: string;
  }> = [
    { order: 1, time: '9:00–10:00', div: 'A', subject: 'Data Structures & Algorithms (DSA)', faculty: 'Prof. Neha Bhosale', room: 'Room 201' },
    { order: 1, time: '9:00–10:00', div: 'B', subject: 'Operating System', faculty: 'Prof. Suresh Patil', room: 'Room 203' },
    { order: 1, time: '9:00–10:00', div: 'C', subject: 'Computer Network', faculty: 'Prof. Kavita Rao', room: 'Room 108' },

    { order: 2, time: '10:00–11:00', div: 'A', subject: 'Operating System', faculty: 'Prof. Suresh Patil', room: 'Room 202' },
    { order: 2, time: '10:00–11:00', div: 'B', subject: 'Computer Network', faculty: 'Prof. Kavita Rao', room: 'Room 204' },
    { order: 2, time: '10:00–11:00', div: 'C', subject: 'Web Development', faculty: 'Prof. Ajay Kulkarni', room: 'Room 108' },

    { order: 3, time: '11:00–11:15', div: 'ALL', isBreak: true, breakLabel: '11:00 AM–11:15 AM Break' },

    { order: 4, time: '11:15–12:15', div: 'A', subject: 'Computer Network', faculty: 'Prof. Kavita Rao', room: 'Room 201' },
    { order: 4, time: '11:15–12:15', div: 'B', subject: 'Web Development', faculty: 'Prof. Ajay Kulkarni', room: 'Room 205' },
    { order: 4, time: '11:15–12:15', div: 'C', subject: 'FLAT', faculty: 'Prof. Meera Joshi', room: 'Room 108' },

    { order: 5, time: '12:15–1:15', div: 'A', subject: 'Web Development', faculty: 'Prof. Ajay Kulkarni', room: 'Room 202' },
    { order: 5, time: '12:15–1:15', div: 'B', subject: 'FLAT', faculty: 'Prof. Meera Joshi', room: 'Room 204' },
    { order: 5, time: '12:15–1:15', div: 'C', subject: 'UHV', faculty: 'Prof. Rohan Deshmukh', room: 'Room 108' },

    { order: 6, time: '1:15–2:00', div: 'ALL', isBreak: true, breakLabel: '1:15 PM–2:00 PM Lunch Break' },

    { order: 7, time: '2:00–3:00', div: 'A', subject: 'FLAT', faculty: 'Prof. Meera Joshi', room: 'Room 201' },
    { order: 7, time: '2:00–3:00', div: 'B', subject: 'UHV', faculty: 'Prof. Rohan Deshmukh', room: 'Room 205' },
    { order: 7, time: '2:00–3:00', div: 'C', subject: 'Data Structures & Algorithms (DSA)', faculty: 'Prof. Neha Bhosale', room: 'Room 108' },

    { order: 8, time: '3:00–4:00', div: 'A', subject: 'UHV', faculty: 'Prof. Rohan Deshmukh', room: 'Room 202' },
    { order: 8, time: '3:00–4:00', div: 'B', subject: 'Data Structures & Algorithms (DSA)', faculty: 'Prof. Neha Bhosale', room: 'Room 204' },
    { order: 8, time: '3:00–4:00', div: 'C', subject: 'Operating System', faculty: 'Prof. Suresh Patil', room: 'Room 108' },
  ];

  return raw.map((s, idx) => ({
    id: idx + 1,
    slot_order: s.order,
    time_label: s.time,
    is_break: s.isBreak ? 1 : 0,
    break_label: s.breakLabel ?? null,
    division: s.div,
    subject: s.subject ?? null,
    faculty_id: s.faculty ? findFacultyId(s.faculty) : null,
    faculty_name: s.faculty ?? null,
    room: s.room ?? null,
    is_updated: 0,
    previous_faculty_name: null,
    previous_room: null,
    updated_reason: null,
    updated_at: null,
  }));
}

function createInitialNotices(): LeaveNotice[] {
  return [
    {
      id: 1,
      faculty_id: 2,
      faculty_name: 'Prof. Suresh Patil',
      message: 'I need to take leave today after 11:00 AM for an urgent medical appointment.',
      status: 'pending',
      created_at: new Date().toISOString(),
    },
  ];
}

function loadSlots(): TimetableSlot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.slots);
    if (raw) return JSON.parse(raw) as TimetableSlot[];
  } catch {
    // ignore
  }
  const initial = createInitialSlots();
  localStorage.setItem(STORAGE_KEYS.slots, JSON.stringify(initial));
  return initial;
}

function saveSlots(slots: TimetableSlot[]) {
  localStorage.setItem(STORAGE_KEYS.slots, JSON.stringify(slots));
}

function loadNotices(): LeaveNotice[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.notices);
    if (raw) return JSON.parse(raw) as LeaveNotice[];
  } catch {
    // ignore
  }
  const initial = createInitialNotices();
  localStorage.setItem(STORAGE_KEYS.notices, JSON.stringify(initial));
  return initial;
}

function saveNotices(notices: LeaveNotice[]) {
  localStorage.setItem(STORAGE_KEYS.notices, JSON.stringify(notices));
}

function loadLogs(): RescueLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.logs);
    if (raw) return JSON.parse(raw) as RescueLog[];
  } catch {
    // ignore
  }
  return [];
}

function saveLogs(logs: RescueLog[]) {
  localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(logs));
}

function encodeDemoToken(user: User): string {
  const payload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    division: user.division,
    avatar_initials: user.avatar_initials,
  };
  return `demo.${btoa(unescape(encodeURIComponent(JSON.stringify(payload))))}.token`;
}

function decodeDemoToken(token: string | null): User | null {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3 || parts[0] !== 'demo') return null;
    const json = decodeURIComponent(escape(atob(parts[1])));
    return JSON.parse(json) as User;
  } catch {
    return null;
  }
}

function normalizeTimeHint(message: string): number[] | null {
  const lower = message.toLowerCase();
  if (lower.includes('after 11') || lower.includes('11:00') || lower.includes('11 am')) {
    return [4, 5, 7, 8];
  }
  if (lower.includes('after 12') || lower.includes('12:00') || lower.includes('12 pm')) {
    return [5, 7, 8];
  }
  if (lower.includes('afternoon') || lower.includes('after lunch') || lower.includes('after 2')) {
    return [7, 8];
  }
  if (lower.includes('morning')) return [1, 2, 4, 5];
  if (lower.includes('9:00') || lower.includes('9 to 10') || lower.includes('9 am')) return [1];
  if (lower.includes('10:00') || lower.includes('10 to 11') || lower.includes('10 am')) return [2];
  if (lower.includes('11:15')) return [4];
  if (lower.includes('12:15')) return [5];
  if (lower.includes('2:00') || lower.includes('2 to 3') || lower.includes('2 pm')) return [7];
  if (lower.includes('3:00') || lower.includes('3 to 4') || lower.includes('3 pm')) return [8];
  return null;
}

function analyzeDisruptionDemo(message: string): RescueAnalysis {
  const text = (message || '').trim();
  if (!text) {
    throw new Error('Please enter a disruption description or leave message.');
  }

  const lower = text.toLowerCase();
  const slotOrdersFilter = normalizeTimeHint(text);
  const roomMatch = text.match(/room\s*(\d{3})/i);

  const allFaculty = DEMO_USERS.filter((u) => u.role === 'faculty');
  const allSlots = loadSlots().filter((s) => s.is_break === 0);

  let matchedFaculty: DemoAccount | null = null;
  for (const f of allFaculty) {
    const cleanName = f.name.replace(/^Prof\.\s+/i, '').toLowerCase();
    const parts = cleanName.split(/\s+/);
    if (lower.includes(cleanName) || parts.some((p) => p.length > 3 && lower.includes(p))) {
      matchedFaculty = f;
      break;
    }
  }

  // Room disruption
  if (
    roomMatch &&
    (!matchedFaculty ||
      lower.includes('maintenance') ||
      lower.includes('projector') ||
      lower.includes('unavailable'))
  ) {
    const targetRoom = `Room ${roomMatch[1]}`;
    let affected = allSlots.filter(
      (s) => (s.room || '').toLowerCase() === targetRoom.toLowerCase()
    );
    if (slotOrdersFilter) {
      affected = affected.filter((s) => slotOrdersFilter.includes(s.slot_order));
    }

    if (affected.length === 0) {
      return {
        detected: `${targetRoom} disruption reported`,
        disruptionType: 'room_unavailable',
        suggestions: [],
        summary: `No scheduled lectures are currently assigned to ${targetRoom} in the specified window.`,
      };
    }

    const suggestions: RescueSuggestion[] = affected.map((slot) => {
      const busyRooms = new Set(
        allSlots.filter((s) => s.slot_order === slot.slot_order).map((s) => s.room)
      );
      const freeRoom =
        ALL_ROOMS.find((r) => !busyRooms.has(r) && r !== targetRoom) || 'Room 301';

      return {
        slotId: slot.id,
        slotOrder: slot.slot_order,
        timeLabel: slot.time_label,
        division: slot.division,
        subject: slot.subject || '',
        beforeFaculty: slot.faculty_name || '',
        beforeRoom: slot.room || '',
        suggestedFacultyId: slot.faculty_id,
        suggestedFaculty: slot.faculty_name || '',
        suggestedRoom: freeRoom,
        reason: `${targetRoom} is unavailable. ${freeRoom} is vacant during ${slot.time_label} and has full AV/projector support. Faculty remains ${slot.faculty_name}.`,
        confidence: 98,
      };
    });

    return {
      detected: `${targetRoom} unavailable${slotOrdersFilter ? ' during selected hours' : ' today'}`,
      disruptionType: 'room_unavailable',
      suggestions,
      summary: `Demo AI Rescue found ${suggestions.length} affected lecture${suggestions.length > 1 ? 's' : ''} in ${targetRoom} and identified conflict-free room reallocations.`,
    };
  }

  // Faculty disruption
  if (matchedFaculty) {
    let affected = allSlots.filter((s) => s.faculty_id === matchedFaculty!.id);
    if (slotOrdersFilter) {
      affected = affected.filter((s) => slotOrdersFilter.includes(s.slot_order));
    }

    if (affected.length === 0) {
      return {
        detected: `${matchedFaculty.name} unavailable`,
        disruptionType: 'faculty_leave',
        suggestions: [],
        summary: `${matchedFaculty.name} has no remaining scheduled lectures in the selected time window.`,
      };
    }

    const suggestions: RescueSuggestion[] = affected.map((slot) => {
      const busyFacultyIds = new Set(
        allSlots.filter((s) => s.slot_order === slot.slot_order).map((s) => s.faculty_id)
      );
      const freeCandidates = allFaculty.filter(
        (f) => f.id !== matchedFaculty!.id && !busyFacultyIds.has(f.id)
      );

      const qualified = freeCandidates.filter((f) =>
        f.subjects.some(
          (sub) =>
            sub.toLowerCase() === (slot.subject || '').toLowerCase() ||
            (slot.subject || '').toLowerCase().includes(sub.toLowerCase()) ||
            sub.toLowerCase().includes((slot.subject || '').toLowerCase())
        )
      );

      const chosen =
        qualified.find((f) => f.name.includes('Arjun')) ||
        qualified[0] ||
        freeCandidates[0];

      if (!chosen) {
        return {
          slotId: slot.id,
          slotOrder: slot.slot_order,
          timeLabel: slot.time_label,
          division: slot.division,
          subject: slot.subject || '',
          beforeFaculty: slot.faculty_name || '',
          beforeRoom: slot.room || '',
          suggestedFacultyId: null,
          suggestedFaculty: 'Self-Study / Lab Proctor',
          suggestedRoom: slot.room || '',
          reason: `All faculty are occupied at ${slot.time_label}. Recommended supervised study session in ${slot.room}.`,
          confidence: 75,
        };
      }

      const isQualified = qualified.some((q) => q.id === chosen.id);
      return {
        slotId: slot.id,
        slotOrder: slot.slot_order,
        timeLabel: slot.time_label,
        division: slot.division,
        subject: slot.subject || '',
        beforeFaculty: slot.faculty_name || '',
        beforeRoom: slot.room || '',
        suggestedFacultyId: chosen.id,
        suggestedFaculty: chosen.name,
        suggestedRoom: slot.room || '',
        reason: isQualified
          ? `Qualified for ${slot.subject}, free for the full ${slot.time_label} lecture, room remains unchanged (${slot.room}).`
          : `Free during ${slot.time_label} with zero division conflicts; assigned to cover ${slot.subject} in ${slot.room}.`,
        confidence: isQualified ? 99 : 88,
      };
    });

    return {
      detected: `${matchedFaculty.name} unavailable${slotOrdersFilter ? ' for selected hours' : ' today'}`,
      disruptionType: 'faculty_leave',
      facultyId: matchedFaculty.id,
      facultyName: matchedFaculty.name,
      suggestions,
      summary: `Demo AI Rescue analyzed ${affected.length} affected lecture${affected.length > 1 ? 's' : ''} and found zero-conflict coverage.`,
    };
  }

  return {
    detected: 'Could not identify a specific faculty member or room',
    disruptionType: 'unknown',
    suggestions: [],
    summary:
      'Try mentioning a faculty name (e.g., "Patil sir is on leave after 11 AM") or a room (e.g., "Room 204 is under maintenance").',
  };
}

export async function handleDemoRequest<T>(
  path: string,
  options: RequestInit = {},
  token: string | null = null
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(String(options.body)) : {};
  const currentUser = decodeDemoToken(token);

  if (path === '/auth/login' && method === 'POST') {
    const { email, password, role } = body as {
      email?: string;
      password?: string;
      role?: UserRole;
    };
    const found = DEMO_USERS.find(
      (u) => u.email.toLowerCase() === (email || '').trim().toLowerCase()
    );
    if (!found || found.password !== password) {
      throw new Error('Invalid college email or password.');
    }
    if (role && found.role !== role) {
      throw new Error(
        `This account is registered as "${found.role}", not "${role}". Please switch role tab.`
      );
    }
    const user: User = {
      id: found.id,
      name: found.name,
      email: found.email,
      role: found.role,
      division: found.division,
      avatar_initials: found.avatar_initials,
    };
    return { token: encodeDemoToken(user), user } as T;
  }

  if (path === '/auth/me' && method === 'GET') {
    if (!currentUser) throw new Error('Authentication required');
    return { user: currentUser } as T;
  }

  if (path === '/auth/forgot-password' && method === 'POST') {
    const { email } = body as { email?: string };
    const found = DEMO_USERS.find(
      (u) => u.email.toLowerCase() === (email || '').trim().toLowerCase()
    );
    if (!found) {
      throw new Error('No ClassRescue account found with that college email.');
    }
    return {
      message: `Demo Mode: Password reset instructions simulated for ${found.email}. Use the 1-click demo credentials below.`,
    } as T;
  }

  if (path === '/timetable' && method === 'GET') {
    return { slots: loadSlots(), logs: loadLogs() } as T;
  }

  if (path === '/timetable/reset' && method === 'POST') {
    const fresh = createInitialSlots();
    saveSlots(fresh);
    saveLogs([]);
    const notices = loadNotices().map((n) =>
      n.status === 'rescued' ? { ...n, status: 'pending' as const } : n
    );
    saveNotices(notices);
    return { message: 'Demo timetable restored to original schedule.', slots: fresh } as T;
  }

  if (path === '/faculty/me' && method === 'GET') {
    if (!currentUser) throw new Error('Authentication required');
    const all = loadSlots().filter((s) => s.is_break === 0);
    const slots = all.filter((s) => s.faculty_id === currentUser.id);
    const coveredSlots = all.filter(
      (s) => s.is_updated === 1 && s.previous_faculty_name === currentUser.name
    );
    const notices = loadNotices().filter((n) => n.faculty_id === currentUser.id);
    return { slots, coveredSlots, notices } as T;
  }

  if (path === '/leave-notices' && method === 'GET') {
    return { notices: loadNotices() } as T;
  }

  if (path === '/leave-notices' && method === 'POST') {
    if (!currentUser) throw new Error('Authentication required');
    const { message } = body as { message?: string };
    if (!message || !message.trim()) {
      throw new Error('Please enter a leave message for the coordinator.');
    }
    const notices = loadNotices();
    const nextId = notices.reduce((m, n) => Math.max(m, n.id), 0) + 1;
    const created: LeaveNotice = {
      id: nextId,
      faculty_id: currentUser.id,
      faculty_name: currentUser.name,
      message: message.trim(),
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    saveNotices([created, ...notices]);
    return {
      notice: created,
      message: 'Leave notice sent to Coordinator Ananya Kulkarni (Demo Mode).',
    } as T;
  }

  if (path === '/rescue/analyze' && method === 'POST') {
    const { prompt } = body as { prompt?: string };
    return analyzeDisruptionDemo(prompt || '') as T;
  }

  if (path === '/rescue/apply' && method === 'POST') {
    const { prompt, disruptionType, suggestions, leaveNoticeId } = body as {
      prompt?: string;
      disruptionType?: string;
      suggestions?: RescueSuggestion[];
      leaveNoticeId?: number | null;
    };
    if (!Array.isArray(suggestions) || suggestions.length === 0) {
      throw new Error('No rescue suggestions provided to apply.');
    }

    const slots = loadSlots();
    const logs = loadLogs();
    const updatedSlots: TimetableSlot[] = [];
    const newLogs: RescueLog[] = [];
    let nextLogId = logs.reduce((m, l) => Math.max(m, l.id), 0) + 1;

    for (const s of suggestions) {
      const idx = slots.findIndex((item) => item.id === s.slotId);
      if (idx === -1) continue;
      const existing = slots[idx];

      const updated: TimetableSlot = {
        ...existing,
        faculty_id: s.suggestedFacultyId,
        faculty_name: s.suggestedFaculty,
        room: s.suggestedRoom,
        is_updated: 1,
        previous_faculty_name: existing.faculty_name,
        previous_room: existing.room,
        updated_reason: s.reason,
        updated_at: new Date().toISOString(),
      };
      slots[idx] = updated;
      updatedSlots.push(updated);

      newLogs.push({
        id: nextLogId++,
        prompt: prompt || 'Coordinator AI Rescue',
        disruption_type: disruptionType || 'faculty_leave',
        affected_slot_id: existing.id,
        division: existing.division,
        time_label: existing.time_label,
        subject: existing.subject || '',
        before_faculty: existing.faculty_name || '',
        before_room: existing.room || '',
        after_faculty: s.suggestedFaculty,
        after_room: s.suggestedRoom,
        reason: s.reason,
        applied_by: currentUser?.name || 'Ananya Kulkarni',
        created_at: new Date().toISOString(),
      });
    }

    saveSlots(slots);
    saveLogs([...newLogs, ...logs]);

    if (leaveNoticeId) {
      const notices = loadNotices().map((n) =>
        n.id === leaveNoticeId ? { ...n, status: 'rescued' as const } : n
      );
      saveNotices(notices);
    }

    return {
      message: `Successfully rescued ${updatedSlots.length} lecture${updatedSlots.length > 1 ? 's' : ''} and published student notice!`,
      updatedSlots,
    } as T;
  }

  throw new Error(`Demo endpoint not found: ${path}`);
}
