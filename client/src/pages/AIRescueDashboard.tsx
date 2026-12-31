import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Send,
  Bot,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Clock,
  ShieldCheck,
  CalendarDays,
  MessageSquareWarning,
} from 'lucide-react';
import { apiFetch } from '../api';
import { LeaveNotice, RescueAnalysis, TimetableSlot } from '../types';
import { JSPMLogo } from '../components/JSPMLogo';

const QUICK_PROMPTS = [
  'Patil sir is on leave after 11 AM.',
  'Prof. Suresh Patil is on leave today',
  'Prof. Kavita Rao is unavailable after 11:00 AM',
  'Room 204 is under maintenance today',
];

export function AIRescueDashboard({
  addToast,
  onNoticesUpdated,
}: {
  addToast: (type: 'success' | 'error', text: string) => void;
  onNoticesUpdated: () => void;
}) {
  const navigate = useNavigate();

  const [notices, setNotices] = useState<LeaveNotice[]>([]);
  const [activeNoticeId, setActiveNoticeId] = useState<number | null>(null);
  const [prompt, setPrompt] = useState('Prof. Suresh Patil is unavailable today.');
  const [analyzing, setAnalyzing] = useState(false);
  const [applying, setApplying] = useState(false);
  const [analysis, setAnalysis] = useState<RescueAnalysis | null>(null);
  const [appliedSlots, setAppliedSlots] = useState<TimetableSlot[]>([]);

  const loadNotices = async () => {
    try {
      const res = await apiFetch<{ notices: LeaveNotice[] }>('/leave-notices');
      setNotices(res.notices);
      onNoticesUpdated();
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to load leave notices');
    }
  };

  useEffect(() => {
    loadNotices();
  }, []);

  const runAnalysis = async (customPrompt?: string, noticeId?: number) => {
    const query = (customPrompt ?? prompt).trim();
    if (!query) return;

    if (customPrompt) setPrompt(customPrompt);
    setActiveNoticeId(noticeId ?? null);
    setAnalyzing(true);
    setAnalysis(null);
    setAppliedSlots([]);

    try {
      // Brief intentional delay for AI thinking state visibility
      const [res] = await Promise.all([
        apiFetch<RescueAnalysis>('/rescue/analyze', {
          method: 'POST',
          body: JSON.stringify({ prompt: query }),
        }),
        new Promise((r) => setTimeout(r, 650)),
      ]);
      setAnalysis(res);
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'AI Rescue analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runAnalysis();
  };

  const handleApplyRescue = async () => {
    if (!analysis || analysis.suggestions.length === 0) return;
    setApplying(true);
    try {
      const res = await apiFetch<{ message: string; updatedSlots: TimetableSlot[] }>(
        '/rescue/apply',
        {
          method: 'POST',
          body: JSON.stringify({
            prompt,
            disruptionType: analysis.disruptionType,
            suggestions: analysis.suggestions,
            leaveNoticeId: activeNoticeId,
          }),
        }
      );
      setAppliedSlots(res.updatedSlots);
      addToast('success', res.message);
      await loadNotices();
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to apply rescue plan');
    } finally {
      setApplying(false);
    }
  };

  const pendingNotices = notices.filter((n) => n.status === 'pending');

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <JSPMLogo size="md" className="mt-1" />
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#6246EA]/10 border border-[#6246EA]/25 px-3 py-1 text-xs font-bold text-[#6246EA] mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI Conflict-Free Coverage Engine</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
              AI Rescue
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Review faculty leave notices or report disruptions below to automatically resolve timetable conflicts.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/timetable')}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#111827] hover:bg-[#EAF4FF] transition-colors shadow-xs cursor-pointer self-start"
        >
          <CalendarDays className="h-4 w-4 text-[#6246EA]" />
          View Live Timetable
        </button>
      </div>

      {/* Incoming Faculty Leave Notices */}
      <div className="rounded-3xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#FF6B35]/15 flex items-center justify-center text-[#FF6B35]">
              <MessageSquareWarning className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#111827]">
                Faculty Leave Notices
              </h2>
              <p className="text-xs text-slate-500">
                Real-time requests submitted from the Faculty Portal
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#EAF4FF] px-3 py-1 text-xs font-bold text-[#6246EA]">
            {pendingNotices.length} Pending
          </span>
        </div>

        {pendingNotices.length === 0 ? (
          <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/70 p-4 text-xs font-medium text-slate-500 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#20C997]" />
            All faculty leave notices have been resolved! You can still test any scenario in the AI chatbot below.
          </div>
        ) : (
          <div className="space-y-2.5">
            {pendingNotices.map((n) => (
              <div
                key={n.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#EAF4FF]/60 border border-[#00B8D9]/25 p-4"
              >
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#111827] shadow-2xs">
                    <span className="h-2 w-2 rounded-full bg-[#FF6B35]" />
                    {n.faculty_name}
                  </div>
                  <p className="text-sm font-medium text-[#111827]">{n.message}</p>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() =>
                    runAnalysis(`${n.faculty_name}: ${n.message}`, n.id)
                  }
                  className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#FF6B35] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#FF6B35]/25 hover:bg-[#e85b28] transition-colors cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Review Coverage
                </motion.button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI Rescue Chatbot Input */}
      <div className="rounded-3xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#6246EA] to-[#00B8D9] flex items-center justify-center text-white shadow-sm">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#111827]">
              Disruption Chatbot
            </h2>
            <p className="text-xs text-slate-500">
              Describe a faculty absence or room issue in plain English
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Prof. Suresh Patil is unavailable today."
            className="flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#111827] focus:border-[#6246EA] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#6246EA]/15 transition-all"
          />
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={analyzing}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6246EA] to-[#00B8D9] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#6246EA]/25 disabled:opacity-60 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            Analyze & Rescue
          </motion.button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Try scenario:
          </span>
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => runAnalysis(q)}
              className="rounded-full border border-slate-200 bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-slate-600 hover:border-[#6246EA] hover:text-[#6246EA] hover:bg-[#EAF4FF]/50 transition-all cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* AI Thinking Animation */}
      <AnimatePresence>
        {analyzing && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="rounded-3xl bg-[#111827] text-white p-6 shadow-xl border border-[#6246EA]/30"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-[#6246EA] to-[#00B8D9] flex items-center justify-center animate-pulse">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="font-display text-sm font-bold">ClassRescue AI is analyzing...</p>
                <p className="text-xs text-slate-400">
                  Scanning Divisions A, B & C for zero-conflict faculty and room availability
                </p>
              </div>
            </div>
            <div className="space-y-2">
              {[
                'Detecting affected lecture slots...',
                'Matching subject qualifications across free faculty...',
                'Verifying zero double-bookings and room availability...',
              ].map((step, i) => (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.16 }}
                  className="flex items-center gap-2 text-xs text-[#00B8D9]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#20C997] animate-ping" />
                  <span>{step}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Suggested Coverage Results */}
      <AnimatePresence>
        {analysis && !analyzing && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-3xl bg-white border border-slate-200/90 p-6 shadow-sm space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#111827]">
                  Suggested Coverage
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{analysis.summary}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4FF] border border-[#00B8D9]/30 px-3 py-1 text-xs font-bold text-[#6246EA] self-start">
                <AlertTriangle className="h-3.5 w-3.5 text-[#FF6B35]" />
                {analysis.suggestions.length} affected lecture
                {analysis.suggestions.length === 1 ? '' : 's'}
              </span>
            </div>

            {analysis.suggestions.length > 0 ? (
              <>
                <div className="space-y-3.5">
                  {analysis.suggestions.map((s, idx) => (
                    <motion.div
                      key={s.slotId}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.08 }}
                      className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg bg-[#6246EA] px-2.5 py-1 text-xs font-bold text-white">
                            Division {s.division}
                          </span>
                          <span className="font-display text-sm font-bold text-[#111827]">
                            {s.subject}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">
                            <Clock className="h-3.5 w-3.5 text-[#00B8D9]" />
                            {s.timeLabel}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#20C997]/15 px-2.5 py-1 text-xs font-bold text-[#111827]">
                            <ShieldCheck className="h-3.5 w-3.5 text-[#20C997]" />
                            {s.confidence}% Match
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="rounded-xl bg-white border border-slate-200/80 p-3">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            Detected
                          </p>
                          <p className="font-semibold text-[#111827] mt-0.5">
                            {analysis.detected}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white border border-slate-200/80 p-3">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            Suggested Replacement
                          </p>
                          <p className="font-bold text-[#6246EA] mt-0.5">
                            {s.suggestedFaculty} · {s.suggestedRoom}
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        <span className="font-bold text-[#111827]">AI Reason: </span>
                        {s.reason}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#EAF4FF] px-3.5 py-2 text-xs">
                        <span className="line-through text-slate-500">
                          {s.beforeFaculty} — {s.beforeRoom}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#6246EA]" />
                        <span className="font-bold text-[#111827]">
                          {s.suggestedFaculty} — {s.suggestedRoom}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {appliedSlots.length === 0 ? (
                  <div className="flex justify-end pt-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleApplyRescue}
                      disabled={applying}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#20C997] to-[#00B8D9] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#20C997]/25 hover:shadow-xl disabled:opacity-60 cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {applying ? 'Applying Changes...' : 'Approve & Update Live Timetable'}
                    </motion.button>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="rounded-2xl bg-[#111827] text-white p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-[#20C997]" />
                        <h3 className="font-display text-base font-bold">
                          Updated Slot{appliedSlots.length > 1 ? 's' : ''} Saved
                        </h3>
                      </div>
                      <button
                        onClick={() => navigate('/timetable')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#6246EA] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#5235d8] cursor-pointer"
                      >
                        See in College Timetable
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="space-y-2">
                      {appliedSlots.map((slot) => (
                        <div
                          key={slot.id}
                          className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-xl bg-white/5 border border-white/10 p-3 text-xs"
                        >
                          <div>
                            <span className="text-slate-400">Time & Division: </span>
                            <span className="font-bold">
                              {slot.time_label} · Div {slot.division}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400">Before: </span>
                            <span className="line-through text-slate-400">
                              {slot.previous_faculty_name} — {slot.previous_room}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400">Now assigned: </span>
                            <span className="font-bold text-[#20C997]">
                              {slot.faculty_name} — {slot.room}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </>
            ) : (
              <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 text-xs text-slate-600">
                No conflicting lectures were found for this query. Try another faculty name or room number.
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
