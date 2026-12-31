import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  Sparkles,
  RotateCcw,
  Clock,
  MapPin,
  User as UserIcon,
  Coffee,
  Layers,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { TimetableSlot, RescueLog } from '../types';
import { JSPMLogo } from '../components/JSPMLogo';

const SUBJECT_ACCENTS: Record<string, string> = {
  'Data Structures & Algorithms (DSA)': 'border-l-[#6246EA]',
  'Operating System': 'border-l-[#00B8D9]',
  'Computer Network': 'border-l-[#20C997]',
  'Web Development': 'border-l-[#FF6B35]',
  FLAT: 'border-l-[#6246EA]',
  UHV: 'border-l-[#00B8D9]',
};

export function TimetableDashboard({
  addToast,
}: {
  addToast: (type: 'success' | 'error', text: string) => void;
}) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [logs, setLogs] = useState<RescueLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);
  const [search, setSearch] = useState('');
  const [divisionFilter, setDivisionFilter] = useState<'ALL' | 'A' | 'B' | 'C'>('ALL');

  const fetchTimetable = async () => {
    try {
      const data = await apiFetch<{ slots: TimetableSlot[]; logs: RescueLog[] }>('/timetable');
      setSlots(data.slots);
      setLogs(data.logs);
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to load timetable');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetable();
  }, []);

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      const res = await apiFetch<{ message: string; slots: TimetableSlot[] }>('/timetable/reset', {
        method: 'POST',
      });
      setSlots(res.slots);
      setLogs([]);
      addToast('success', res.message);
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Could not reset timetable');
    } finally {
      setResetting(false);
    }
  };

  // Group slots by slot_order
  const rows = useMemo(() => {
    const map = new Map<number, TimetableSlot[]>();
    for (const s of slots) {
      if (!map.has(s.slot_order)) map.set(s.slot_order, []);
      map.get(s.slot_order)!.push(s);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [slots]);

  const rescuedCount = useMemo(
    () => slots.filter((s) => s.is_break === 0 && s.is_updated === 1).length,
    [slots]
  );

  const visibleDivisions: ('A' | 'B' | 'C')[] =
    divisionFilter === 'ALL' ? ['A', 'B', 'C'] : [divisionFilter];

  const matchesSearch = (slot: TimetableSlot) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (slot.subject || '').toLowerCase().includes(q) ||
      (slot.faculty_name || '').toLowerCase().includes(q) ||
      (slot.room || '').toLowerCase().includes(q)
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Hero Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <JSPMLogo size="md" className="mt-1" />
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#EAF4FF] border border-[#00B8D9]/25 px-3 py-1 text-xs font-semibold text-[#111827] mb-2">
              <Layers className="h-3.5 w-3.5 text-[#6246EA]" />
              <span>Live Master Schedule · Divisions A, B & C</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
              College Timetable
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Real-time synchronized schedule for Rajarshi Shahu College of Engineering, Pune.
            </p>
          </div>
        </div>

        {user?.role === 'coordinator' && (
          <div className="flex flex-wrap items-center gap-2.5">
            {rescuedCount > 0 && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleResetDemo}
                disabled={resetting}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#111827] hover:bg-[#EAF4FF] transition-colors shadow-xs cursor-pointer"
              >
                <RotateCcw className={`h-3.5 w-3.5 ${resetting ? 'animate-spin' : ''}`} />
                Reset Demo Schedule
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/rescue')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6246EA] to-[#00B8D9] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#6246EA]/25 hover:shadow-xl transition-all cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              AI Rescue Assistant
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </div>
        )}
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Daily Lectures
            </p>
            <p className="font-display text-2xl font-extrabold text-[#111827] mt-1">18 Slots</p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-[#EAF4FF] flex items-center justify-center text-[#6246EA]">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              AI Rescued Lectures
            </p>
            <p className="font-display text-2xl font-extrabold text-[#111827] mt-1">
              {rescuedCount}{' '}
              <span className="text-xs font-semibold text-[#20C997]">
                {rescuedCount > 0 ? 'Updated Live' : 'All Nominal'}
              </span>
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-[#20C997]/15 flex items-center justify-center text-[#20C997]">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-[#111827] text-white p-4 shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Your View
            </p>
            <p className="font-display text-lg font-bold mt-1">
              {user?.role === 'student'
                ? `Division ${user.division} Highlighted`
                : user?.role === 'faculty'
                ? 'Your Lectures Highlighted'
                : 'Coordinator Full Control'}
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-white/10 flex items-center justify-center text-[#00B8D9]">
            <Sparkles className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200/80 p-3.5 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by subject, professor, or room..."
            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-10 pr-4 py-2 text-sm text-[#111827] focus:border-[#6246EA] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 rounded-xl bg-[#EAF4FF] p-1">
          {(['ALL', 'A', 'B', 'C'] as const).map((div) => (
            <button
              key={div}
              onClick={() => setDivisionFilter(div)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                divisionFilter === div
                  ? 'bg-[#111827] text-white shadow-sm'
                  : 'text-[#111827]/70 hover:text-[#111827]'
              }`}
            >
              {div === 'ALL' ? 'All Divisions' : `Division ${div}`}
            </button>
          ))}
        </div>
      </div>

      {/* Timetable Grid */}
      {loading ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-12 flex flex-col items-center justify-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-[#6246EA] border-t-transparent" />
          <p className="text-sm font-medium text-slate-500">Loading live college timetable...</p>
        </div>
      ) : (
        <div className="rounded-3xl bg-white border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-[#111827] text-white">
                  <th className="py-4 px-5 text-left text-xs font-bold uppercase tracking-wider w-36">
                    Time
                  </th>
                  {visibleDivisions.map((div) => (
                    <th
                      key={div}
                      className="py-4 px-5 text-left text-xs font-bold uppercase tracking-wider"
                    >
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#00B8D9]" />
                        Division {div}
                        {user?.role === 'student' && user.division === div && (
                          <span className="rounded-full bg-[#20C997]/20 border border-[#20C997]/40 px-2 py-0.5 text-[10px] font-bold text-[#20C997]">
                            Your Class
                          </span>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map(([order, group]) => {
                  const first = group[0];
                  if (first.is_break === 1) {
                    return (
                      <tr key={order} className="bg-[#EAF4FF]/80">
                        <td
                          colSpan={visibleDivisions.length + 1}
                          className="py-3 px-5 text-center"
                        >
                          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#6246EA]">
                            <Coffee className="h-4 w-4 text-[#FF6B35]" />
                            <span>{first.break_label}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={order} className="hover:bg-[#F8FAFC]/80 transition-colors">
                      <td className="py-4 px-5 align-top">
                        <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAF4FF] px-2.5 py-1.5 text-xs font-bold text-[#111827]">
                          <Clock className="h-3.5 w-3.5 text-[#6246EA]" />
                          {first.time_label}
                        </div>
                      </td>

                      {visibleDivisions.map((div) => {
                        const slot = group.find((s) => s.division === div);
                        if (!slot) return <td key={div} className="p-3" />;

                        const matched = matchesSearch(slot);
                        const isUpdated = slot.is_updated === 1;
                        const isMyClass =
                          (user?.role === 'student' && user.division === div) ||
                          (user?.role === 'faculty' && slot.faculty_id === user.id);

                        const accentBorder =
                          SUBJECT_ACCENTS[slot.subject || ''] || 'border-l-[#6246EA]';

                        return (
                          <td key={div} className="p-3 align-top">
                            <motion.div
                              layout
                              initial={isUpdated ? { scale: 0.97 } : false}
                              animate={{ scale: 1, opacity: matched ? 1 : 0.3 }}
                              transition={{ duration: 0.25 }}
                              className={`relative rounded-2xl border border-l-4 p-3.5 transition-all ${accentBorder} ${
                                isUpdated
                                  ? 'bg-[#EAF4FF] border-[#00B8D9]/50 shadow-md shadow-[#00B8D9]/10'
                                  : isMyClass
                                  ? 'bg-white border-[#6246EA]/40 shadow-sm'
                                  : 'bg-[#F8FAFC] border-slate-200/80 hover:bg-white hover:shadow-sm'
                              }`}
                            >
                              {isUpdated && (
                                <div className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#20C997] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-xs">
                                  <Sparkles className="h-2.5 w-2.5" />
                                  Updated · AI Rescued
                                </div>
                              )}

                              <h3 className="font-display text-sm font-bold text-[#111827] leading-snug">
                                {slot.subject}
                              </h3>

                              <div className="mt-2 space-y-1 text-xs">
                                {isUpdated && slot.previous_faculty_name && (
                                  <p className="text-[11px] text-slate-400 line-through">
                                    {slot.previous_faculty_name}
                                  </p>
                                )}
                                <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                                  <UserIcon
                                    className={`h-3.5 w-3.5 shrink-0 ${
                                      isUpdated ? 'text-[#FF6B35]' : 'text-[#6246EA]'
                                    }`}
                                  />
                                  <span className={isUpdated ? 'text-[#FF6B35] font-bold' : ''}>
                                    {slot.faculty_name}
                                  </span>
                                </div>

                                <div className="flex items-center gap-1.5 text-slate-500">
                                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#00B8D9]" />
                                  <span>
                                    {isUpdated &&
                                      slot.previous_room &&
                                      slot.previous_room !== slot.room && (
                                        <span className="line-through mr-1.5 text-slate-400">
                                          {slot.previous_room}
                                        </span>
                                      )}
                                    {slot.room}
                                  </span>
                                </div>
                              </div>
                            </motion.div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Student Notices & Recent Rescue Activity */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <JSPMLogo size="sm" />
            <div>
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#111827]">
                Student Notices & Live Schedule Updates
              </h2>
              <p className="text-xs text-slate-500">
                Official RSCOE lecture coverage announcements
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#EAF4FF] px-2.5 py-1 text-[11px] font-bold text-[#6246EA]">
            {logs.length > 0 ? `${logs.length} Update${logs.length > 1 ? 's' : ''}` : 'All Classes On Schedule'}
          </span>
        </div>
        {logs.length === 0 ? (
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/70 px-4 py-3 text-xs text-slate-600 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#20C997] shrink-0" />
            <span>All Divisions A, B & C lectures are running on their regular schedule today.</span>
          </div>
        ) : (
          <div className="space-y-2.5">
            {logs.slice(0, 4).map((log) => (
              <div
                key={log.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl bg-[#F8FAFC] border border-slate-200/70 px-4 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="rounded-lg bg-[#6246EA]/10 px-2 py-1 font-bold text-[#6246EA]">
                    Div {log.division} · {log.time_label}
                  </span>
                  <span className="font-semibold text-[#111827]">{log.subject}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="line-through text-slate-400">
                    {log.before_faculty} ({log.before_room})
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#20C997]" />
                  <span className="font-bold text-[#111827]">
                    {log.after_faculty} ({log.after_room})
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
