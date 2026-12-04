import React, { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Github,
  BookOpen,
  Award,
  FolderGit2,
  Calendar,
  Layers,
  Terminal,
  RefreshCw,
  Image as ImageIcon,
  X,
  FileCheck,
  TrendingUp,
  FileText,
  ShieldCheck
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { api, ProgressSummaryResponse, LabSubmission } from '../services/api';

export const ProfessorDashboard: React.FC = () => {
  const [data, setData] = useState<ProgressSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [lastSyncedTime, setLastSyncedTime] = useState<string>('Just now');

  // Active section tab for clean executive overview
  const [activeSection, setActiveSection] = useState<
    'timeline' | 'curriculum' | 'labs' | 'projects' | 'skills' | 'assessments'
  >('timeline');

  // Screenshot Preview Modal State
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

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
  const daysTotal = data?.daysTotal || 72;
  const daysCompleted = data?.daysCompleted || 0;
  const completedLessons = data?.completedLessons || [];
  const inProgressLessons = data?.inProgressLessons || [];
  const pendingLessons = data?.pendingLessons || [];
  const submissions = data?.submissions || [];
  const projects = data?.projects || [];
  const weeks = data?.weeks || [];
  const phaseProjects = data?.phaseProjects || [];
  const skills = data?.skills || [];
  const assessments = data?.assessments || [];
  const reflections = data?.reflections || [];
  const history = data?.history || [];
  const lastUpdatedFormatted = data?.lastUpdated
    ? new Date(data.lastUpdated).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Live';

  // Extract student GitHub links ONLY from Final Phase Projects and Portfolio Projects (never daily exercises)
  const githubEvidenceList = [
    ...phaseProjects
      .filter((pp) => pp.status === 'Submitted to GitHub' && pp.github_url)
      .map((pp) => ({
        title: `Final Project: ${pp.title}`,
        category: pp.week_id.toUpperCase(),
        url: pp.github_url as string,
        status: pp.status,
      })),
    ...projects
      .filter((p) => p.github_url)
      .map((p) => ({
        title: `Project: ${p.title}`,
        category: p.category,
        url: p.github_url as string,
        status: p.status,
      })),
  ];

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

      {/* 2. EXECUTIVE METRIC SUMMARY TILES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Current Active Week & Day */}
        <Card className="border-[#E5E5E5]">
          <div className="text-[11px] font-mono uppercase text-[#737373] mb-1 flex items-center justify-between">
            <span>Curriculum Position</span>
            <Calendar size={13} />
          </div>
          <div className="text-2xl font-bold font-mono text-[#111111]">
            Week {progress?.currentWeekNumber || 1}
          </div>
          <p className="text-xs font-mono text-[#444444] mt-1 truncate">
            Day {progress?.currentGlobalDayNumber || 1}: {progress?.todayTopic || 'Linux Administration'}
          </p>
          <span className="text-[11px] text-[#737373] mt-2 line-clamp-2">
            {progress?.todayObjective}
          </span>
        </Card>

        {/* Overall Completion Rate */}
        <Card className="border-[#E5E5E5]">
          <div className="text-[11px] font-mono uppercase text-[#737373] mb-1 flex items-center justify-between">
            <span>Overall Completion</span>
            <TrendingUp size={13} />
          </div>
          <div className="text-2xl font-bold font-mono text-[#111111]">
            {progress?.completionPercentage || 0}%
          </div>
          <ProgressBar value={progress?.completionPercentage || 0} showPercent={false} size="sm" className="mt-2" />
          <span className="text-[10px] font-mono text-[#737373] mt-2 block">
            {daysCompleted} of {daysTotal} lessons completed
          </span>
        </Card>

        {/* Deliverables Verified */}
        <Card className="border-[#E5E5E5]">
          <div className="text-[11px] font-mono uppercase text-[#737373] mb-1 flex items-center justify-between">
            <span>Verified Deliverables</span>
            <FileCheck size={13} />
          </div>
          <div className="text-2xl font-bold font-mono text-[#111111]">
            {submissions.length}{' '}
            <span className="text-sm font-normal text-[#737373]">Lab Artifacts</span>
          </div>
          <div className="text-xs font-mono text-[#444444] mt-1">
            {data?.projectStats.completed || 0} Projects Completed
          </div>
          <span className="text-[10px] font-mono text-[#737373] mt-2 block">
            {githubEvidenceList.length} Repositories Submitted
          </span>
        </Card>

        {/* Skills & Evaluated Grade */}
        <Card className="border-[#E5E5E5]">
          <div className="text-[11px] font-mono uppercase text-[#737373] mb-1 flex items-center justify-between">
            <span>Competency Index</span>
            <Award size={13} />
          </div>
          <div className="text-2xl font-bold font-mono text-[#111111]">
            {data?.skillStats.avgProficiency || 0}%
          </div>
          <div className="text-xs font-mono text-[#444444] mt-1">
            {data?.skillStats.levels['Advanced'] || 0} Adv, {data?.skillStats.levels['Intermediate'] || 0} Inter
          </div>
          <span className="text-[10px] font-mono text-[#737373] mt-2 block">
            12 Engineering Domains Tracked
          </span>
        </Card>
      </div>

      {/* 3. SECTION NAVIGATION PILLS */}
      <div className="border-b border-[#E5E5E5] flex items-center gap-2 overflow-x-auto pb-3">
        {[
          { key: 'timeline', label: `Timeline (${history.length})` },
          { key: 'curriculum', label: `Lessons (${daysCompleted}/${daysTotal})` },
          { key: 'labs', label: `Lab Reviews (${submissions.length})` },
          { key: 'projects', label: `Projects (${projects.length})` },
          { key: 'skills', label: `Skills (${skills.length})` },
          { key: 'assessments', label: `Assessments & Reflections` },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveSection(tab.key as any)}
            className={`px-3 py-1.5 rounded-[6px] text-xs font-medium whitespace-nowrap transition-colors border ${
              activeSection === tab.key
                ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                : 'bg-[#FFFFFF] text-[#737373] border-[#E5E5E5] hover:text-[#111111] hover:border-[#111111]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* =========================================================================
          SECTION 1: CHRONOLOGICAL ACTIVITY TIMELINE
          ========================================================================= */}
      {activeSection === 'timeline' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
            <div>
              <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                <Clock size={17} />
                <span>Chronological Student Learning Timeline</span>
              </h2>
              <p className="text-xs text-[#737373]">
                Full event stream of student progress, submissions, evaluations, and reflections
              </p>
            </div>
            <span className="text-xs font-mono text-[#737373]">
              {history.length} Events Logged
            </span>
          </div>

          {history.length === 0 ? (
            <EmptyState title="No activity yet" />
          ) : (
            <div className="relative pl-6 space-y-5 border-l-2 border-[#111111]">
              {history.map((event, idx) => (
                <div key={idx} className="relative group">
                  {/* Dot */}
                  <span className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-[#111111] border-2 border-[#FFFFFF]" />

                  <Card className="border-[#E5E5E5] hover:border-[#111111] transition-all p-4 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="code" size="sm" className="text-[10px]">
                          {event.type.replace('_', ' ').toUpperCase()}
                        </Badge>
                        <h4 className="font-bold text-sm text-[#111111]">
                          {event.title}
                        </h4>
                      </div>
                      <span className="text-[11px] font-mono text-[#737373] shrink-0">
                        {new Date(event.timestamp).toLocaleString()}
                      </span>
                    </div>

                    <p className="text-xs text-[#444444] font-mono">
                      {event.subtitle}
                    </p>

                    {/* Event metadata links */}
                    {event.metadata?.repo && (
                      <a
                        href={event.metadata.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-[#111111] underline hover:text-[#555555] pt-1"
                      >
                        <Github size={11} />
                        <span>Inspect Repository Artifact</span>
                        <ExternalLink size={10} />
                      </a>
                    )}
                  </Card>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          SECTION 2: DAILY STATUS (COMPLETED, IN-PROGRESS, PENDING)
          ========================================================================= */}
      {activeSection === 'curriculum' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Column 1: Completed Lessons */}
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#111111]">
                <h3 className="font-bold text-xs uppercase font-mono text-[#111111] flex items-center gap-1.5">
                  <CheckCircle2 size={14} />
                  <span>Completed Lessons ({completedLessons.length})</span>
                </h3>
              </div>

              {completedLessons.length === 0 ? (
                <div className="p-6 text-center border border-dashed border-[#E5E5E5] rounded-[6px] text-xs font-mono text-[#737373]">
                  No completed lessons yet.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                  {completedLessons.map((day) => (
                    <div key={day.id} className="p-3 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-[#111111]">Day {day.global_day_number}</span>
                        <Badge variant="subtle" size="sm" className="text-[10px]">Completed</Badge>
                      </div>
                      <h4 className="text-xs font-bold text-[#111111]">{day.title}</h4>
                      <p className="text-[11px] text-[#666666] line-clamp-1">{day.focus_area}</p>
                      {day.completed_at && (
                        <span className="text-[10px] font-mono text-[#737373] block pt-1">
                          Done: {new Date(day.completed_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Column 2: In-Progress Lessons */}
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#111111]">
                <h3 className="font-bold text-xs uppercase font-mono text-[#111111] flex items-center gap-1.5">
                  <TrendingUp size={14} />
                  <span>In-Progress Lessons ({inProgressLessons.length})</span>
                </h3>
              </div>

              {inProgressLessons.length === 0 ? (
                <div className="p-6 text-center border border-dashed border-[#E5E5E5] rounded-[6px] text-xs font-mono text-[#737373]">
                  No lessons currently marked in progress.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                  {inProgressLessons.map((day) => (
                    <div key={day.id} className="p-3 bg-[#F5F5F5] border border-[#111111] rounded-[6px] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-[#111111]">Day {day.global_day_number}</span>
                        <Badge variant="solid" size="sm" className="text-[10px]">In Progress</Badge>
                      </div>
                      <h4 className="text-xs font-bold text-[#111111]">{day.title}</h4>
                      <p className="text-[11px] text-[#333333]">{day.focus_area}</p>
                      {day.learning_objective && (
                        <p className="text-[10px] font-mono text-[#666666] pt-1">
                          Goal: {day.learning_objective}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Column 3: Pending Learning Activities */}
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
                <h3 className="font-bold text-xs uppercase font-mono text-[#737373] flex items-center gap-1.5">
                  <Clock size={14} />
                  <span>Pending Activities ({pendingLessons.length})</span>
                </h3>
              </div>

              <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                {pendingLessons.slice(0, 15).map((day) => (
                  <div key={day.id} className="p-3 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] space-y-1 opacity-70">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-[#737373]">Day {day.global_day_number}</span>
                      <Badge variant="code" size="sm" className="text-[10px]">Not Started</Badge>
                    </div>
                    <h4 className="text-xs font-medium text-[#111111]">{day.title}</h4>
                    <p className="text-[11px] text-[#737373] truncate">{day.focus_area}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 3: PRACTICAL LAB SUBMISSIONS & SCREENSHOT VIEWER
          ========================================================================= */}
      {activeSection === 'labs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
            <div>
              <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                <FileCheck size={17} />
                <span>Practical Lab Artifact Submissions</span>
              </h2>
              <p className="text-xs text-[#737373]">
                Click screenshots to inspect full-resolution artifacts and review execution logs
              </p>
            </div>
            <span className="text-xs font-mono text-[#737373]">
              {submissions.length} Submissions Total
            </span>
          </div>

          {submissions.length === 0 ? (
            <EmptyState title="No lab submissions yet." />
          ) : (
            <div className="space-y-5">
              {submissions.map((sub) => (
                <Card key={sub.id} className="border-[#E5E5E5] hover:border-[#111111] transition-all space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E5E5E5]">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="solid" size="sm">
                          {sub.lab_code || 'LAB'}
                        </Badge>
                        <Badge
                          variant={
                            sub.status === 'approved'
                              ? 'subtle'
                              : sub.status === 'rejected'
                              ? 'outline'
                              : 'code'
                          }
                          size="sm"
                        >
                          {sub.status.toUpperCase()}
                        </Badge>
                      </div>
                      <h3 className="font-bold text-base text-[#111111]">
                        {sub.lab_title || 'Practical Engineering Lab'}
                      </h3>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-[#737373]">
                        {new Date(sub.submitted_at).toLocaleString()}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenFeedback(sub)}
                        className="h-8 text-xs border-[#E5E5E5] text-[#111111] hover:border-[#111111]"
                      >
                        Evaluate
                      </Button>
                    </div>
                  </div>

                  {/* Submission Details */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Implementation Notes & Results */}
                    <div className="space-y-3">
                      {sub.implementation_notes && (
                        <div>
                          <span className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                            Implementation Notes
                          </span>
                          <p className="text-xs text-[#222222] bg-[#F5F5F5] p-3 rounded-[6px] leading-relaxed">
                            {sub.implementation_notes}
                          </p>
                        </div>
                      )}

                      {sub.result_description && (
                        <div>
                          <span className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                            Verification Results
                          </span>
                          <p className="text-xs text-[#222222] bg-[#F5F5F5] p-3 rounded-[6px] leading-relaxed">
                            {sub.result_description}
                          </p>
                        </div>
                      )}

                      {/* Links */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        {sub.repository_url && (
                          <a
                            href={sub.repository_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#111111] text-[#FFFFFF] text-xs font-mono rounded-[6px] hover:bg-[#333333]"
                          >
                            <Github size={12} />
                            <span>GitHub Repository</span>
                            <ExternalLink size={11} />
                          </a>
                        )}
                        {sub.code_link && (
                          <a
                            href={sub.code_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FFFFFF] border border-[#111111] text-[#111111] text-xs font-mono rounded-[6px] hover:bg-[#F5F5F5]"
                          >
                            <FileText size={12} />
                            <span>Code Link</span>
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Screenshot Thumbnail & CLI Execution Log */}
                    <div className="space-y-3">
                      {sub.evidence_screenshot_url && (
                        <div>
                          <span className="text-[11px] font-mono uppercase text-[#737373] block mb-1 flex items-center gap-1">
                            <ImageIcon size={12} />
                            <span>Practical Evidence Screenshot</span>
                          </span>
                          <button
                            type="button"
                            aria-label={`Expand ${sub.lab_title || 'Lab'} screenshot`}
                            onClick={() =>
                              setPreviewImage({
                                url: sub.evidence_screenshot_url as string,
                                title: `${sub.lab_title || 'Lab'} Verification Screenshot`,
                              })
                            }
                            className="w-full cursor-pointer border border-[#E5E5E5] rounded-[6px] overflow-hidden group relative bg-[#F5F5F5] aspect-video flex items-center justify-center max-h-48"
                          >
                            <img
                              src={sub.evidence_screenshot_url}
                              alt="Lab Screenshot"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-mono text-[#FFFFFF] gap-1.5">
                              <ExternalLink size={14} />
                              <span>Click to Expand</span>
                            </div>
                          </button>
                        </div>
                      )}

                      {sub.cli_execution_log && (
                        <div>
                          <span className="text-[11px] font-mono uppercase text-[#737373] block mb-1 flex items-center gap-1">
                            <Terminal size={12} />
                            <span>CLI Terminal Log</span>
                          </span>
                          <pre className="p-3 bg-[#111111] text-[#FFFFFF] rounded-[6px] text-[11px] font-mono overflow-x-auto max-h-36">
                            <code>{sub.cli_execution_log}</code>
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Feedback */}
                  {sub.professor_feedback && (
                    <div className="p-3 bg-[#F5F5F5] border-l-2 border-[#111111] rounded-r-[6px] text-xs">
                      <span className="text-[11px] font-mono uppercase text-[#737373] block mb-0.5">
                        Mentor Evaluation & Feedback
                      </span>
                      <p className="text-[#111111] font-mono">{sub.professor_feedback}</p>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          SECTION 4: PROJECTS & GITHUB EVIDENCE INDEX
          ========================================================================= */}
      {activeSection === 'projects' && (
        <div className="space-y-8">
          {/* Final Phase Projects (Read-Only Oversight) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
              <div>
                <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                  <Layers size={17} />
                  <span>Final Phase Projects (12 Phases)</span>
                </h2>
                <p className="text-xs text-[#737373]">
                  Phase completion, final project status, and submitted GitHub repository links
                </p>
              </div>
              <span className="text-xs font-mono text-[#737373]">
                {phaseProjects.filter((p) => p.status === 'Submitted to GitHub').length} / {weeks.length || 12} Submitted
              </span>
            </div>

            {/* Mobile Cards (< md) */}
            <div className="md:hidden space-y-2.5">
              {weeks.map((wk) => {
                const fp = phaseProjects.find((p) => p.week_id === wk.id);
                const fpStatus = fp?.status || 'Not Started';
                return (
                  <Card key={wk.id} padding="sm" className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#111111]">
                        Phase {wk.week_number.toString().padStart(2, '0')} • {wk.daysCompleted}/{wk.daysTotal} days
                      </span>
                      <Badge variant={fpStatus === 'Submitted to GitHub' || fpStatus === 'Completed' ? 'solid' : 'outline'} size="sm">
                        {fpStatus}
                      </Badge>
                    </div>
                    <p className="text-xs font-semibold text-[#111111]">
                      {wk.weekly_project_title || wk.title}
                    </p>
                    {fp?.github_url ? (
                      <a
                        href={fp.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono text-[#111111] underline inline-flex items-center gap-1 break-all"
                      >
                        <span>{fp.github_url}</span>
                        <ExternalLink size={10} className="shrink-0" />
                      </a>
                    ) : (
                      <p className="text-[11px] font-mono text-[#737373]">Not submitted</p>
                    )}
                  </Card>
                );
              })}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden md:block overflow-x-auto border border-[#E5E5E5] rounded-[6px]">
              <table className="w-full text-xs font-mono">
                <thead className="bg-[#F5F5F5] border-b border-[#E5E5E5] text-[#525252] text-[11px] uppercase">
                  <tr>
                    <th className="py-2.5 px-4 text-left">Phase</th>
                    <th className="py-2.5 px-4 text-left">Phase Progress</th>
                    <th className="py-2.5 px-4 text-left">Final Project</th>
                    <th className="py-2.5 px-4 text-left">Status</th>
                    <th className="py-2.5 px-4 text-left">GitHub Repository</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {weeks.map((wk) => {
                    const fp = phaseProjects.find((p) => p.week_id === wk.id);
                    const fpStatus = fp?.status || 'Not Started';
                    return (
                      <tr key={wk.id} className="hover:bg-[#FAFAFA]">
                        <td className="py-2.5 px-4 font-bold text-[#111111]">W{wk.week_number.toString().padStart(2, '0')}</td>
                        <td className="py-2.5 px-4 text-[#525252]">{wk.daysCompleted}/{wk.daysTotal} days</td>
                        <td className="py-2.5 px-4 text-[#111111]">{wk.weekly_project_title || wk.title}</td>
                        <td className="py-2.5 px-4">
                          <Badge variant={fpStatus === 'Submitted to GitHub' || fpStatus === 'Completed' ? 'solid' : 'outline'} size="sm">
                            {fpStatus}
                          </Badge>
                        </td>
                        <td className="py-2.5 px-4">
                          {fp?.github_url ? (
                            <a
                              href={fp.github_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#111111] underline inline-flex items-center gap-1"
                            >
                              <span>{fp.github_url}</span>
                              <ExternalLink size={10} />
                            </a>
                          ) : (
                            <span className="text-[#737373]">Not submitted</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Portfolio Projects Cards */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
              <div>
                <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                  <FolderGit2 size={17} />
                  <span>Portfolio Architecture Projects</span>
                </h2>
                <p className="text-xs text-[#737373]">
                  Production systems built for technical portfolio demonstration
                </p>
              </div>
              <span className="text-xs font-mono text-[#737373]">
                {projects.length} Projects Total
              </span>
            </div>

            <div className="space-y-4">
              {projects.length === 0 ? (
                <EmptyState title="No projects added yet." />
              ) : (
                projects.map((proj) => (
                  <Card key={proj.id} className="border-[#E5E5E5] space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#E5E5E5]">
                      <div className="flex items-center gap-2">
                        <Badge variant="solid" size="sm">
                          {proj.category}
                        </Badge>
                        <Badge
                          variant={
                            proj.status === 'Completed'
                              ? 'subtle'
                              : proj.status === 'In Progress'
                              ? 'outline'
                              : 'code'
                          }
                          size="sm"
                        >
                          {proj.status}
                        </Badge>
                        <h3 className="font-bold text-sm text-[#111111]">{proj.title}</h3>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-[#737373]">
                          {proj.completion_percentage}% Completed
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-[#525252] leading-relaxed">
                      {proj.description}
                    </p>

                    {/* Links Row */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E5E5E5]">
                      {proj.github_url && (
                        <a
                          href={proj.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#111111] text-[#FFFFFF] text-xs font-mono rounded-[6px] hover:bg-[#333333]"
                        >
                          <Github size={12} />
                          <span>GitHub Repository</span>
                          <ExternalLink size={10} />
                        </a>
                      )}
                      {proj.live_demo_url && (
                        <a
                          href={proj.live_demo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FFFFFF] border border-[#111111] text-[#111111] text-xs font-mono rounded-[6px] hover:bg-[#F5F5F5]"
                        >
                          <ExternalLink size={12} />
                          <span>Live Deployment</span>
                        </a>
                      )}
                      {proj.architecture_diagram_url && (
                        <a
                          href={proj.architecture_diagram_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F5F5F5] border border-[#E5E5E5] text-[#111111] text-xs font-mono rounded-[6px]"
                        >
                          <Layers size={12} />
                          <span>Architecture Diagram</span>
                        </a>
                      )}
                      {proj.readme_url && (
                        <a
                          href={proj.readme_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F5F5F5] border border-[#E5E5E5] text-[#737373] text-xs font-mono rounded-[6px] hover:text-[#111111]"
                        >
                          <FileText size={12} />
                          <span>README</span>
                        </a>
                      )}
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>

          {/* GitHub Evidence Index Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
              <h3 className="font-bold text-sm text-[#111111] flex items-center gap-1.5">
                <Github size={15} />
                <span>Consolidated Student GitHub Repositories Index</span>
              </h3>
              <span className="text-xs font-mono text-[#737373]">
                {githubEvidenceList.length} Repositories
              </span>
            </div>

            {/* Mobile Cards (< md) */}
            <div className="md:hidden space-y-2.5">
              {githubEvidenceList.length === 0 ? (
                <div className="p-6 text-center border border-[#E5E5E5] rounded-[6px] text-xs font-mono text-[#737373]">
                  No repository evidence submitted yet.
                </div>
              ) : (
                githubEvidenceList.map((item, i) => (
                  <Card key={i} padding="sm" className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#111111]">{item.title}</span>
                      <Badge variant="subtle" size="sm">{item.status}</Badge>
                    </div>
                    <div className="text-[11px] font-mono text-[#525252]">{item.category}</div>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono text-[#111111] underline inline-flex items-center gap-1 break-all"
                    >
                      <span>{item.url}</span>
                      <ExternalLink size={10} className="shrink-0" />
                    </a>
                  </Card>
                ))
              )}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden md:block overflow-x-auto border border-[#E5E5E5] rounded-[6px]">
              <table className="w-full text-xs font-mono">
                <thead className="bg-[#F5F5F5] border-b border-[#E5E5E5] text-[#737373] text-[11px] uppercase">
                  <tr>
                    <th className="py-2.5 px-4 text-left">Artifact Deliverable</th>
                    <th className="py-2.5 px-4 text-left">Domain</th>
                    <th className="py-2.5 px-4 text-left">Status</th>
                    <th className="py-2.5 px-4 text-left">Repository URL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5]">
                  {githubEvidenceList.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 px-4 text-center text-[#737373]">
                        No repository evidence submitted yet.
                      </td>
                    </tr>
                  ) : (
                    githubEvidenceList.map((item, i) => (
                      <tr key={i} className="hover:bg-[#FAFAFA]">
                        <td className="py-2.5 px-4 font-bold text-[#111111]">{item.title}</td>
                        <td className="py-2.5 px-4 text-[#555555]">{item.category}</td>
                        <td className="py-2.5 px-4">
                          <Badge variant="subtle" size="sm">{item.status}</Badge>
                        </td>
                        <td className="py-2.5 px-4">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#111111] underline hover:text-[#555555] inline-flex items-center gap-1"
                          >
                            <span>{item.url}</span>
                            <ExternalLink size={10} />
                          </a>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 5: SKILL MATRIX (12 DOMAINS)
          ========================================================================= */}
      {activeSection === 'skills' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
            <div>
              <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                <Award size={17} />
                <span>Technical Skills Matrix (12 Engineering Domains)</span>
              </h2>
              <p className="text-xs text-[#737373]">
                Proficiency verified through practical laboratory benchmarks and code deliverables
              </p>
            </div>
            <span className="text-xs font-mono text-[#737373]">
              Avg: {data?.skillStats.avgProficiency || 0}%
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {skills.map((skill) => (
              <Card key={skill.id} className="border-[#E5E5E5] space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <Badge variant="subtle" size="sm" className="mb-1">
                      {skill.category}
                    </Badge>
                    <h3 className="font-bold text-sm text-[#111111]">{skill.name}</h3>
                  </div>
                  <Badge variant={skill.proficiency_percentage === 0 ? 'outline' : 'solid'} size="sm">
                    {skill.proficiency_percentage === 0 ? 'Not started' : skill.proficiency_level}
                  </Badge>
                </div>

                {skill.description && (
                  <p className="text-xs text-[#525252] leading-relaxed">
                    {skill.description}
                  </p>
                )}

                {skill.related_days && (
                  <div className="text-[11px] font-mono text-[#737373]">
                    <span className="font-medium text-[#111111]">Curriculum:</span> {skill.related_days}
                  </div>
                )}

                {skill.practical_evidence && (
                  <div className="p-2.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] text-xs font-mono text-[#333333]">
                    <span className="font-bold text-[#111111] block mb-0.5">Verified Practical Evidence:</span>
                    {skill.practical_evidence}
                  </div>
                )}

                <div>
                  <div className="flex justify-between text-[11px] font-mono text-[#737373] mb-1">
                    <span>Proficiency Score</span>
                    <span className="font-bold text-[#111111]">{skill.proficiency_percentage}%</span>
                  </div>
                  <ProgressBar value={skill.proficiency_percentage} showPercent={false} size="sm" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 6: ASSESSMENTS & LEARNING REFLECTIONS
          ========================================================================= */}
      {activeSection === 'assessments' && (
        <div className="space-y-8">
          {/* Weekly Assessments */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
              <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                <ShieldCheck size={17} />
                <span>Weekly Practical Assessments</span>
              </h2>
              <span className="text-xs font-mono text-[#737373]">
                {assessments.filter((a) => a.result).length} Evaluated
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {assessments.map((a) => {
                const res = a.result;
                return (
                  <Card key={a.id} className="border-[#E5E5E5] space-y-2.5">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-mono uppercase text-[#737373]">
                          {a.week_id ? a.week_id.replace('_', ' ').toUpperCase() : 'ASSESSMENT'}
                        </span>
                        <h4 className="font-bold text-xs text-[#111111] mt-0.5">{a.title}</h4>
                      </div>
                      {res ? (
                        <Badge variant="solid" size="sm">
                          Grade {res.grade} ({res.score}%)
                        </Badge>
                      ) : (
                        <Badge variant="code" size="sm">Pending</Badge>
                      )}
                    </div>

                    {res ? (
                      <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] space-y-1 text-xs font-mono">
                        <div className="flex justify-between">
                          <span>Concepts (15%):</span>
                          <span className="font-bold text-[#111111]">{res.concepts_score}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Practical (50%):</span>
                          <span className="font-bold text-[#111111]">{res.practical_score}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Troubleshooting (20%):</span>
                          <span className="font-bold text-[#111111]">{res.troubleshooting_score}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Documentation (15%):</span>
                          <span className="font-bold text-[#111111]">{res.documentation_score}%</span>
                        </div>
                        {res.professor_feedback && (
                          <div className="pt-1.5 mt-1.5 border-t border-[#E5E5E5] text-[10px] text-[#444444]">
                            Note: {res.professor_feedback}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-3 text-center border border-dashed border-[#E5E5E5] rounded-[6px] text-[11px] font-mono text-[#737373]">
                        Pending evaluation
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Student Reflections */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
              <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                <BookOpen size={17} />
                <span>Student Daily Reflections</span>
              </h2>
              <span className="text-xs font-mono text-[#737373]">
                {reflections.length} Entries
              </span>
            </div>

            <div className="space-y-4">
              {reflections.length === 0 ? (
                <EmptyState variant="compact" title="No reflections recorded yet." />
              ) : (
                reflections.map((ref) => (
                  <Card key={ref.id} className="border-[#E5E5E5] space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
                      <div className="flex items-center gap-2">
                        <Badge variant="solid" size="sm">
                          {ref.day_id ? ref.day_id.toUpperCase() : 'DAY REFLECTION'}
                        </Badge>
                        <h4 className="font-bold text-sm text-[#111111]">{ref.title}</h4>
                      </div>
                      <span className="text-[11px] font-mono text-[#737373]">
                        {new Date(ref.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="p-2.5 bg-[#F5F5F5] rounded-[6px]">
                        <span className="font-bold text-[#111111] block mb-0.5">1. What Was Learned:</span>
                        <p className="text-[#333333] leading-relaxed">{ref.key_learnings}</p>
                      </div>
                      <div className="p-2.5 bg-[#F5F5F5] rounded-[6px]">
                        <span className="font-bold text-[#111111] block mb-0.5">2. What Was Implemented:</span>
                        <p className="text-[#333333] leading-relaxed">{ref.what_i_implemented || 'Hands-on practical configuration.'}</p>
                      </div>
                      <div className="p-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px]">
                        <span className="font-bold text-[#111111] block mb-0.5">3. Problems Faced:</span>
                        <p className="text-[#555555] leading-relaxed">{ref.blockers_encountered || 'None noted.'}</p>
                      </div>
                      <div className="p-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px]">
                        <span className="font-bold text-[#111111] block mb-0.5">4. How It Was Solved:</span>
                        <p className="text-[#555555] leading-relaxed">{ref.mitigation_strategy || 'Standard triage methodology.'}</p>
                      </div>
                    </div>

                    {ref.what_to_revise && (
                      <div className="p-2 bg-[#F5F5F5] border-l-2 border-[#111111] rounded-r-[6px] text-xs">
                        <span className="font-bold text-[#111111]">5. Revision Focus: </span>
                        <span className="text-[#333333]">{ref.what_to_revise}</span>
                      </div>
                    )}
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SCREENSHOT PREVIEW MODAL
          ========================================================================= */}
      {previewImage && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] max-w-4xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-4 border-b border-[#E5E5E5]">
              <h3 className="font-bold text-sm text-[#111111]">{previewImage.title}</h3>
              <button
                type="button"
                aria-label="Close image preview"
                onClick={() => setPreviewImage(null)}
                className="text-[#737373] hover:text-[#111111] p-1"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-4 bg-[#111111] flex items-center justify-center overflow-auto flex-1">
              <img
                src={previewImage.url}
                alt={previewImage.title}
                className="max-h-[70vh] object-contain rounded-[4px]"
              />
            </div>
            <div className="p-3 border-t border-[#E5E5E5] bg-[#FFFFFF] flex justify-end">
              <Button variant="outline" size="sm" onClick={() => setPreviewImage(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          PROFESSOR EVALUATION MODAL
          ========================================================================= */}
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
