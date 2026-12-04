import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, RefreshCw, X } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { LoadingState } from '../components/ui/LoadingState';
import { LearningCategoriesSection } from '../components/dashboard/LearningCategoriesSection';
import { api, ProgressSummaryResponse, LabSubmission } from '../services/api';

export const ProfessorDashboard: React.FC = () => {
  const [data, setData] = useState<ProgressSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [lastSyncedTime, setLastSyncedTime] = useState<string>('Just now');

  // Professor Feedback Submission State on a Lab
  const [feedbackSubmission, setFeedbackSubmission] = useState<LabSubmission | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackStatus, setFeedbackStatus] = useState<'approved' | 'rejected'>('approved');
  const [isSavingFeedback, setIsSavingFeedback] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const loadDashboardData = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    setDbError(null);

    try {
      const summary = await api.getProgressSummary();
      setData(summary);
      setLastSyncedTime(new Date().toLocaleTimeString());
    } catch (err: any) {
      setDbError(err.message || 'Failed to load student progress records.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Initial load + Real-time auto-refresh polling every 8 seconds
  useEffect(() => {
    loadDashboardData();

    const interval = setInterval(() => {
      loadDashboardData(true);
    }, 8000);

    return () => clearInterval(interval);
  }, [loadDashboardData]);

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
  const lastUpdatedFormatted = data?.lastUpdated
    ? new Date(data.lastUpdated).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Live';

  const streak = progress?.currentStreak || 0;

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
        actions={
          <>
            <div className="px-3 py-1.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] text-xs font-mono text-[#525252]">
              <span>Updated: {lastUpdatedFormatted === 'Live' ? lastSyncedTime : lastUpdatedFormatted}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadDashboardData(true)}
              disabled={isRefreshing}
              className="h-9 border-[#E5E5E5] hover:border-[#111111] text-xs font-mono"
              aria-label="Refresh student data"
              icon={<RefreshCw size={13} className={isRefreshing ? 'animate-spin' : ''} />}
            >
              Refresh
            </Button>
          </>
        }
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
