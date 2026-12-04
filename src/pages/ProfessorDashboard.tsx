import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, Clock, ArrowRight, Calendar, X } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { LoadingState } from '../components/ui/LoadingState';
import { LearningCategoriesSection } from '../components/dashboard/LearningCategoriesSection';
import { api, ProgressSummaryResponse, LabSubmission, LearningDayItem } from '../services/api';
import { useAutoSync } from '../hooks/useAutoSync';

function formatShortDate(iso?: string | null): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const ProfessorDashboard: React.FC = () => {
  const [data, setData] = useState<ProgressSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  // Professor Feedback Submission State on a Lab
  const [feedbackSubmission, setFeedbackSubmission] = useState<LabSubmission | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackStatus, setFeedbackStatus] = useState<'approved' | 'rejected'>('approved');
  const [isSavingFeedback, setIsSavingFeedback] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const loadDashboardData = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    setDbError(null);

    try {
      const summary = await api.getProgressSummary();
      setData(summary);
    } catch (err: any) {
      if (!silent) {
        setDbError(err.message || 'Failed to load student progress records.');
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  useAutoSync(() => loadDashboardData(true));

  const handleOpenFeedback = (sub: LabSubmission) => {
    setFeedbackSubmission(sub);
    setFeedbackText(sub.professor_feedback || '');
    setFeedbackStatus(sub.status === 'rejected' ? 'rejected' : 'approved');
  };

  const handleSaveFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackSubmission) return;

    setIsSavingFeedback(true);
    try {
      await api.reviewLabSubmission(feedbackSubmission.id, {
        status: feedbackStatus,
        professor_feedback: feedbackText.trim() || 'Reviewed and validated by faculty mentor.',
      });
      setFeedbackMsg('Academic evaluation recorded.');
      setFeedbackSubmission(null);
      await loadDashboardData(true);
      setTimeout(() => setFeedbackMsg(null), 3000);
    } catch (err: any) {
      setDbError(err.message || 'Failed to record evaluation.');
    } finally {
      setIsSavingFeedback(false);
    }
  };

  if (isLoading && !data) {
    return <LoadingState message="Loading student academic oversight records..." />;
  }

  const progress = data?.progress;
  const streak = progress?.currentStreak || 0;
  const weeks = data?.weeks || [];
  const completedLessons = data?.completedLessons || [];
  const inProgressLessons = data?.inProgressLessons || [];
  const pendingLessons = data?.pendingLessons || [];

  // 1. Learning Days Completed (strictly genuinely completed days)
  const completedDaysCount = completedLessons.length;

  // 2. Currently Learning (most recently updated In Progress lesson)
  const currentLearningLesson: LearningDayItem | undefined = [...inProgressLessons].sort((a, b) => {
    const ta = a.updated_at ? new Date(a.updated_at).getTime() : 0;
    const tb = b.updated_at ? new Date(b.updated_at).getTime() : 0;
    if (tb !== ta) return tb - ta;
    return b.global_day_number - a.global_day_number;
  })[0];
  const currentLearningWeek = currentLearningLesson
    ? weeks.find((w) => w.id === currentLearningLesson.week_id)
    : undefined;
  const currentStartDate = currentLearningLesson
    ? formatShortDate(currentLearningLesson.updated_at)
    : null;

  // 3. Next Learning Topic (from existing Learning Path sequence)
  const nextLearningLesson: LearningDayItem | undefined = currentLearningLesson
    ? pendingLessons.find((d) => d.global_day_number > currentLearningLesson.global_day_number) ||
      pendingLessons[0]
    : pendingLessons[0];
  const nextLearningWeek = nextLearningLesson
    ? weeks.find((w) => w.id === nextLearningLesson.week_id)
    : undefined;

  // 4. Recently Completed (most recently completed lesson using actual stored completed_at)
  const recentlyCompletedLesson: LearningDayItem | undefined = [...completedLessons].sort((a, b) => {
    const ta = a.completed_at ? new Date(a.completed_at).getTime() : 0;
    const tb = b.completed_at ? new Date(b.completed_at).getTime() : 0;
    if (tb !== ta) return tb - ta;
    return b.global_day_number - a.global_day_number;
  })[0];
  const recentlyCompletedWeek = recentlyCompletedLesson
    ? weeks.find((w) => w.id === recentlyCompletedLesson.week_id)
    : undefined;
  const recentCompletedDate = recentlyCompletedLesson
    ? formatShortDate(recentlyCompletedLesson.completed_at)
    : null;

  return (
    <div className="space-y-5">
      {/* Inline Streak Indicator */}
      <div className="text-xs font-mono text-[#525252] flex items-center gap-1.5">
        <span aria-hidden="true">🔥</span>
        <span className="font-semibold text-[#111111]">{streak}-Day Streak</span>
      </div>

      <PageHeader
        title="Student Progress & Review"
        description="Read-only academic overview of Gopinath's Cloud & DevOps track (G2R2)."
      />

      {feedbackMsg && (
        <div className="p-3.5 bg-[#FFFFFF] border border-[#111111] rounded-[6px] text-xs font-mono text-[#111111] flex items-center gap-2">
          <CheckCircle2 size={14} />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {dbError && (
        <div className="p-3.5 bg-[#FFFFFF] border border-[#111111] rounded-[6px] text-xs text-[#111111]">
          {dbError}
        </div>
      )}

      {/* 1. Compact Learning Days Completed Card */}
      <Card padding="sm" className="border-[#111111] flex items-center justify-between gap-3">
        <span className="text-xs font-mono uppercase tracking-wider text-[#525252]">
          Learning Days Completed
        </span>
        <span className="text-sm sm:text-base font-bold font-mono text-[#111111]">
          {completedDaysCount} / 72 Days Completed
        </span>
      </Card>

      {/* 2, 3, 4: Currently Learning, Next Learning Topic, Recently Completed */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 2. Currently Learning */}
        <Card className="border-[#E5E5E5] flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#525252] flex items-center gap-1.5">
                <Clock size={13} className="text-[#111111]" />
                <span>Currently Learning</span>
              </span>
              {currentLearningLesson && (
                <Badge variant="solid" size="sm">In Progress</Badge>
              )}
            </div>

            {currentLearningLesson ? (
              <>
                <div className="text-[11px] font-mono text-[#737373]">
                  Week {currentLearningWeek?.week_number || 1}
                </div>
                <h3 className="text-sm font-bold text-[#111111] leading-snug">
                  {currentLearningLesson.title}
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed line-clamp-3">
                  {currentLearningLesson.practical_exercise || currentLearningLesson.learning_objective}
                </p>
              </>
            ) : (
              <p className="text-xs text-[#737373] py-2">
                No topic currently marked in progress.
              </p>
            )}
          </div>

          {currentStartDate && (
            <div className="pt-2 border-t border-[#E5E5E5] text-[11px] font-mono text-[#737373] flex items-center gap-1.5">
              <Calendar size={12} />
              <span>Started: {currentStartDate}</span>
            </div>
          )}
        </Card>

        {/* 3. Next Learning Topic */}
        <Card className="border-[#E5E5E5] flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#525252] flex items-center gap-1.5">
                <ArrowRight size={13} className="text-[#111111]" />
                <span>Next Learning Topic</span>
              </span>
            </div>

            {nextLearningLesson ? (
              <>
                <div className="text-[11px] font-mono text-[#737373]">
                  Week {nextLearningWeek?.week_number || 1}
                </div>
                <h3 className="text-sm font-bold text-[#111111] leading-snug">
                  {nextLearningLesson.title}
                </h3>
                <p className="text-xs text-[#525252] leading-relaxed line-clamp-3">
                  {nextLearningLesson.practical_exercise || nextLearningLesson.learning_objective}
                </p>
              </>
            ) : (
              <p className="text-xs text-[#737373] py-2">
                All scheduled topics have been completed.
              </p>
            )}
          </div>
        </Card>

        {/* 4. Recently Completed */}
        <Card className="border-[#E5E5E5] flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#525252] flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-[#111111]" />
                <span>Recently Completed</span>
              </span>
            </div>

            {recentlyCompletedLesson ? (
              <>
                <div className="text-[11px] font-mono text-[#737373]">
                  Week {recentlyCompletedWeek?.week_number || 1} · Day {recentlyCompletedLesson.global_day_number}
                </div>
                <h3 className="text-sm font-bold text-[#111111] leading-snug">
                  {recentlyCompletedLesson.title}
                </h3>
              </>
            ) : (
              <p className="text-xs text-[#737373] py-2">
                No topics completed yet.
              </p>
            )}
          </div>

          {recentCompletedDate && (
            <div className="pt-2 border-t border-[#E5E5E5] text-[11px] font-mono text-[#737373]">
              Completed: {recentCompletedDate}
            </div>
          )}
        </Card>
      </div>

      {/* Five Learning Categories: Completed & In Progress (Zero Counts) */}
      <LearningCategoriesSection summary={data} onReviewSubmission={handleOpenFeedback} />

      {/* Professor Evaluation Modal */}
      {feedbackSubmission && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <h3 className="font-bold text-base text-[#111111]">
                Academic Lab Evaluation
              </h3>
              <button
                type="button"
                aria-label="Close evaluation modal"
                onClick={() => setFeedbackSubmission(null)}
                className="text-[#737373] hover:text-[#111111]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveFeedback} className="space-y-4">
              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  Evaluation Verdict
                </label>
                <select
                  value={feedbackStatus}
                  onChange={(e) => setFeedbackStatus(e.target.value as any)}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] px-3 py-2 text-xs font-mono text-[#111111]"
                >
                  <option value="approved">Approved — Quality Meets MCA Standards</option>
                  <option value="rejected">Revision Required — Practical Deficit</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  Professor Feedback Notes
                </label>
                <textarea
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  rows={4}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-3 text-xs text-[#111111] font-mono"
                  placeholder="Record constructive mentorship feedback..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E5E5E5]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setFeedbackSubmission(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSavingFeedback}
                  className="bg-[#111111] text-[#FFFFFF]"
                >
                  {isSavingFeedback ? 'Saving...' : 'Submit Evaluation'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
