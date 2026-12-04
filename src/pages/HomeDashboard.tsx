import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Layers,
  AlertCircle,
  FolderGit2,
  Compass
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/ui/PageHeader';
import { LoadingState } from '../components/ui/LoadingState';
import { LearningCategoriesSection } from '../components/dashboard/LearningCategoriesSection';
import { api, ProgressSummaryResponse } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useAutoSync } from '../hooks/useAutoSync';

export const HomeDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';

  const [summary, setSummary] = useState<ProgressSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadDashboard = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    setLoadError(null);
    try {
      const data = await api.getProgressSummary();
      setSummary(data);
    } catch (err: any) {
      if (!silent) {
        setLoadError(err.message || 'Unable to load learning summary.');
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useAutoSync(() => {
    loadDashboard(true);
  });

  if (isLoading && !summary) {
    return <LoadingState message="Loading your learning workspace..." />;
  }

  const progress = summary?.progress;
  const weeks = summary?.weeks || [];
  const currentWeekNumber = progress?.currentWeekNumber || 1;
  const currentWeek = weeks.find((w) => w.week_number === currentWeekNumber) || weeks[0];
  const currentDayNum = progress?.currentGlobalDayNumber || 1;
  const todayLesson = progress?.todayLesson;

  const daysCompleted = summary?.daysCompleted || 0;

  const submissions = summary?.submissions || [];
  const projects = summary?.projects || [];
  const phaseProjects = summary?.phaseProjects || [];
  const currentPhaseProject = phaseProjects.find((p) => p.week_id === currentWeek?.id);
  const completedProjects = summary?.projectStats?.completed || 0;

  // Derive clear next recommended action directly from DB state
  const hasStartedLearning = daysCompleted > 0 || (summary?.daysInProgress || 0) > 0;
  const nextRecommendation = !hasStartedLearning
    ? {
        title: `Begin Day 01: ${progress?.todayTopic || 'Linux Kernel & Filesystem'}`,
        description: 'Open your first daily lesson, complete the practical exercise, and mark Day 01 complete.',
        cta: 'Start Learning',
        to: `/learning-path?day=${currentDayNum}`,
      }
    : todayLesson?.status === 'In Progress'
    ? {
        title: `Complete Day ${currentDayNum}: ${todayLesson.title}`,
        description: 'Finish the checklist or submit practical evidence to mark this lesson complete.',
        cta: 'Continue Learning',
        to: `/learning-path?day=${currentDayNum}`,
      }
    : submissions.length === 0
    ? {
        title: 'Submit your first practical lab artifact',
        description: 'Upload verification screenshots or a GitHub repository link in Practical Labs.',
        cta: 'Open Practical Labs',
        to: '/practical-labs',
      }
    : {
        title: `Proceed to Day ${currentDayNum}: ${progress?.todayTopic || 'Next Lesson'}`,
        description: 'Stay on pace with your 12-week Cloud & DevOps roadmap.',
        cta: 'Continue Learning',
        to: `/learning-path?day=${currentDayNum}`,
      };

  const phaseProjectTitle = currentWeek?.weekly_project_title || 'Phase Capstone Deliverable';
  const phaseProjectDesc = currentWeek?.weekly_project_desc;
  const phaseProjectStatus = currentPhaseProject
    ? currentPhaseProject.status
    : projects.length === 0
    ? 'Not Started'
    : completedProjects > 0
    ? `${completedProjects} of ${projects.length} completed`
    : `${projects.length} in progress`;

  const streak = progress?.currentStreak || 0;

  const hasScheduledToday = Boolean(todayLesson) && daysCompleted < (summary?.daysTotal || 72);
  const learningTodayStatus: 'Completed' | 'In Progress' =
    todayLesson?.status === 'Completed' ? 'Completed' : 'In Progress';

  return (
    <div className="space-y-5">
      {/* Inline Streak Indicator */}
      <div className="text-xs font-mono text-[#525252] flex items-center gap-1.5">
        <span aria-hidden="true">🔥</span>
        <span className="font-semibold text-[#111111]">{streak}-Day Streak</span>
      </div>

      {/* 1. Welcome Section */}
      <PageHeader
        title={isOwner ? 'Welcome back, Gopi.' : 'Student Learning Overview'}
        description="See what you have completed, what you are learning now, and what to do next."
        actions={
          <div className="px-3 py-1.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] text-xs font-mono text-[#111111] flex items-center gap-2">
            <Compass size={13} />
            <span>{currentWeek?.title || 'Linux System Administration'}</span>
          </div>
        }
      />

      {loadError && (
        <div className="p-3 bg-[#F5F5F5] border border-[#111111] rounded-[6px] text-xs text-[#111111] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={14} />
            <span>{loadError}</span>
          </div>
          <button type="button" onClick={() => loadDashboard()} className="underline font-mono">
            Retry
          </button>
        </div>
      )}

      {/* 3. Learning Today & Next Recommended Action */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Learning Today Card (2 cols) */}
        <div
          role={hasScheduledToday ? 'button' : undefined}
          tabIndex={hasScheduledToday ? 0 : undefined}
          onClick={
            hasScheduledToday
              ? () => navigate(`/learning-path?focusDay=${currentDayNum}`)
              : undefined
          }
          onKeyDown={
            hasScheduledToday
              ? (e: React.KeyboardEvent) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/learning-path?focusDay=${currentDayNum}`);
                  }
                }
              : undefined
          }
          className={`lg:col-span-2 ${hasScheduledToday ? 'cursor-pointer' : ''}`}
        >
        <Card
          className={`h-full border-[#111111] flex flex-col justify-between transition-colors ${
            hasScheduledToday ? 'hover:bg-[#FAFAFA]' : ''
          }`}
        >
          {hasScheduledToday && todayLesson ? (
            <>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#E5E5E5]">
                  <div className="flex items-center gap-2">
                    <Badge variant="solid" size="sm">LEARNING TODAY</Badge>
                    <Badge variant="code" size="sm">Week {currentWeekNumber}</Badge>
                    <Badge variant={learningTodayStatus === 'Completed' ? 'subtle' : 'outline'} size="sm">
                      {learningTodayStatus}
                    </Badge>
                  </div>
                  {todayLesson.estimated_minutes && (
                    <span className="text-xs font-mono text-[#525252] flex items-center gap-1">
                      <Clock size={13} />
                      <span>{todayLesson.estimated_minutes} mins</span>
                    </span>
                  )}
                </div>

                <h2 className="text-xl font-bold tracking-tight text-[#111111] mb-3">
                  {todayLesson.title}
                </h2>

                <div className="space-y-3 mb-5">
                  <div className="p-3.5 rounded-[6px] bg-[#F5F5F5] border border-[#E5E5E5]">
                    <div className="text-[11px] font-mono uppercase text-[#525252] font-semibold mb-1">
                      Scheduled Activity
                    </div>
                    <p className="text-xs sm:text-sm text-[#111111] leading-relaxed">
                      {todayLesson.practical_exercise || todayLesson.learning_objective}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E5E5] flex items-center justify-between gap-3 text-xs font-medium text-[#111111]">
                <span>Open topic in Learning Path</span>
                <ArrowRight size={15} />
              </div>
            </>
          ) : (
            <div className="py-8 text-center">
              <Badge variant="subtle" size="sm" className="mb-3">LEARNING TODAY</Badge>
              <p className="text-sm font-medium text-[#525252]">
                No learning activity scheduled today
              </p>
            </div>
          )}
        </Card>
        </div>

        {/* Next Recommended Action + Current Phase Final Project (1 col) */}
        <div className="space-y-4">
          <Card variant="subtle" className="border-[#111111]">
            <div className="text-[11px] font-mono uppercase text-[#525252] font-semibold mb-1.5">
              Next Recommended Action
            </div>
            <h3 className="text-sm font-bold text-[#111111] mb-1">
              {nextRecommendation.title}
            </h3>
            <p className="text-xs text-[#525252] leading-relaxed mb-4">
              {nextRecommendation.description}
            </p>
            <Button
              variant="outline"
              size="sm"
              icon={<ArrowRight size={13} />}
              onClick={() => navigate(nextRecommendation.to)}
              className="w-full justify-center bg-[#FFFFFF]"
            >
              {nextRecommendation.cta}
            </Button>
          </Card>

          <Card>
            <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#525252] mb-1.5">
              <span className="flex items-center gap-1.5">
                <Layers size={13} className="text-[#111111]" />
                Phase Final Project
              </span>
              <Badge variant="outline" size="sm">{phaseProjectStatus}</Badge>
            </div>
            <h3 className="text-sm font-bold text-[#111111] mb-1">
              {phaseProjectTitle}
            </h3>
            {phaseProjectDesc && (
              <p className="text-xs text-[#525252] line-clamp-2 mb-3">
                {phaseProjectDesc}
              </p>
            )}
            <button
              type="button"
              onClick={() => navigate('/projects')}
              className="text-xs font-mono text-[#111111] underline hover:opacity-80 inline-flex items-center gap-1"
            >
              <FolderGit2 size={12} />
              <span>View Projects</span>
            </button>
          </Card>
        </div>
      </section>

      {/* 4. Five Learning Categories (Completed & In Progress, Zero Counts) */}
      <LearningCategoriesSection summary={summary} />
    </div>
  );
};
