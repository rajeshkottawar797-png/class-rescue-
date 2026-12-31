import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Send,
  Clock,
  MapPin,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { LeaveNotice, TimetableSlot } from '../types';
import { JSPMLogo } from '../components/JSPMLogo';

export function FacultyPortal({
  addToast,
}: {
  addToast: (type: 'success' | 'error', text: string) => void;
}) {
  const { user } = useAuth();

  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [coveredSlots, setCoveredSlots] = useState<TimetableSlot[]>([]);
  const [notices, setNotices] = useState<LeaveNotice[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const loadFacultyData = async () => {
    try {
      const res = await apiFetch<{
        slots: TimetableSlot[];
        coveredSlots: TimetableSlot[];
        notices: LeaveNotice[];
      }>('/faculty/me');
      setSlots(res.slots);
      setCoveredSlots(res.coveredSlots);
      setNotices(res.notices);
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to load faculty portal');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFacultyData();
  }, []);

  const handleSendNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);
    try {
      const res = await apiFetch<{ notice: LeaveNotice; message: string }>('/leave-notices', {
        method: 'POST',
        body: JSON.stringify({ message }),
      });
      setNotices((prev) => [res.notice, ...prev]);
      setMessage('');
      addToast('success', res.message);
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to send leave notice');
    } finally {
      setSending(false);
    }
  };

  const allDisplaySlots = [...slots, ...coveredSlots].sort(
    (a, b) => a.slot_order - b.slot_order
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Greeting */}
      <div className="flex items-start gap-3.5">
        <JSPMLogo size="md" className="mt-1" />
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EAF4FF] border border-[#00B8D9]/25 px-3 py-1 text-xs font-bold text-[#00B8D9] mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Faculty Portal</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
            Good morning, {user?.name}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Rajarshi Shahu College of Engineering, Pune · Friday, 14 August 2026
          </p>
        </div>
      </div>

      {/* My Timetable */}
      <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#111827]">My Timetable</h2>
          <span className="rounded-full bg-[#EAF4FF] px-3 py-1 text-xs font-bold text-[#6246EA]">
            {allDisplaySlots.length} Scheduled Lectures
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading your lectures...</div>
        ) : allDisplaySlots.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No lectures assigned to you today.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#111827] text-white text-xs uppercase tracking-wider">
                  <th className="py-3.5 px-6 font-bold">Time</th>
                  <th className="py-3.5 px-6 font-bold">Class</th>
                  <th className="py-3.5 px-6 font-bold">Subject</th>
                  <th className="py-3.5 px-6 font-bold">Room</th>
                  <th className="py-3.5 px-6 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {allDisplaySlots.map((slot) => {
                  const isCovered = slot.is_updated === 1 && slot.previous_faculty_name === user?.name;
                  return (
                    <tr key={slot.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-4 px-6 font-semibold text-[#111827]">
                        <div className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-[#6246EA]" />
                          {slot.time_label}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="rounded-lg bg-[#EAF4FF] px-2.5 py-1 text-xs font-bold text-[#111827]">
                          Division {slot.division}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-semibold text-[#111827]">
                        <div className="inline-flex items-center gap-1.5">
                          <BookOpen className="h-3.5 w-3.5 text-[#00B8D9]" />
                          {slot.subject}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-slate-600">
                        <div className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#FF6B35]" />
                          {slot.room}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {isCovered ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#20C997]/15 px-2.5 py-1 text-xs font-bold text-[#111827]">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#20C997]" />
                            Covered by {slot.faculty_name}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                            Scheduled
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Request Leave */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#111827]">Request Leave</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Your note will be sent directly to <span className="font-semibold text-[#111827]">Ananya Kulkarni, Coordinator</span>.
            </p>
          </div>

          <form onSubmit={handleSendNotice} className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Message to coordinator
            </label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="For example, I need leave after 11:00 AM today due to a department meeting."
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-sm text-[#111827] focus:border-[#6246EA] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#6246EA]/15 transition-all"
            />
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B35] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#FF6B35]/25 hover:bg-[#e85b28] disabled:opacity-60 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              {sending ? 'Sending...' : 'Send Leave Notice'}
            </motion.button>
          </form>
        </div>

        {/* My Leave History */}
        <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4">
          <h2 className="font-display text-base font-bold text-[#111827]">My Leave Notices</h2>
          {notices.length === 0 ? (
            <p className="text-xs text-slate-500">You haven't submitted any leave notices yet.</p>
          ) : (
            <div className="space-y-2.5">
              {notices.map((n) => (
                <div
                  key={n.id}
                  className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        n.status === 'rescued'
                          ? 'bg-[#20C997]/15 text-[#20C997]'
                          : 'bg-[#FF6B35]/15 text-[#FF6B35]'
                      }`}
                    >
                      {n.status === 'rescued' ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <AlertCircle className="h-3 w-3" />
                      )}
                      {n.status === 'rescued' ? 'AI Rescued' : 'Pending Review'}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#111827]">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
