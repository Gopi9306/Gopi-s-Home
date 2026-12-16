import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
  Circle,
  ArrowRight,
  RotateCcw,
  Layers,
  Award
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { api, LearningDayItem, LearningWeekItem, CurriculumProgressData, PhaseProjectItem } from '../services/api';
import { DailyLessonModal } from '../components/DailyLessonModal';
import { WeeklyAssessmentModal } from '../components/WeeklyAssessmentModal';
import { PhaseFinalProjectModal } from '../components/PhaseFinalProjectModal';

export const LearningPathPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [weeks, setWeeks] = useState<LearningWeekItem[]>([]);
  const [days, setDays] = useState<LearningDayItem[]>([]);
  const [phaseProjects, setPhaseProjects] = useState<PhaseProjectItem[]>([]);
  const [progress, setProgress] = useState<CurriculumProgressData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [dbError, setDbError] = useState<string | null>(null);

  const [expandedWeek, setExpandedWeek] = useState<number | null>(null);
  const [highlightedDayNumber, setHighlightedDayNumber] = useState<number | null>(null);
  const [filter, setFilter] = useState<'all' | 'completed' | 'in_progress' | 'not_started'>('all');

  // Active Daily Lesson Modal
  const [selectedDayNumber, setSelectedDayNumber] = useState<number | null>(null);

  // Active Weekly Assessment Modal
  const [selectedAssessmentWeek, setSelectedAssessmentWeek] = useState<number | null>(null);

  // Active Phase Final Project Modal
  const [selectedProjectWeek, setSelectedProjectWeek] = useState<number | null>(null);

  // Load curriculum from database
  const loadCurriculum = useCallback(async () => {
    setIsLoading(true);
    setDbError(null);
    try {
      const [data, fetchedPhaseProjects] = await Promise.all([
        api.getCurriculum(),
        api.getPhaseProjects().catch(() => [] as PhaseProjectItem[]),
      ]);
      setWeeks(data.weeks);
      setDays(data.days);
      setProgress(data.progress);
      setPhaseProjects(fetchedPhaseProjects);
    } catch (err: any) {
      setDbError(err.message || 'Error connecting to curriculum database.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurriculum();
  }, [loadCurriculum]);

  // Handle URL query parameter `?day=X` or `?focusDay=X`
  useEffect(() => {
    const dayParam = searchParams.get('day');
    if (dayParam && !isNaN(Number(dayParam))) {
      const num = Number(dayParam);
      if (num >= 1 && num <= 72) {
        setSelectedDayNumber(num);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    const focusParam = searchParams.get('focusDay');
    if (!focusParam || isNaN(Number(focusParam)) || days.length === 0 || weeks.length === 0) {
      return;
    }

    const num = Number(focusParam);
    if (num < 1 || num > 72) return;

    const targetDay = days.find((d) => d.global_day_number === num);
    if (!targetDay) return;

    const targetWeek = weeks.find((w) => w.id === targetDay.week_id);
    if (!targetWeek) return;

    setFilter('all');
    setExpandedWeek(targetWeek.week_number);
    setHighlightedDayNumber(num);

    const scrollTimer = window.setTimeout(() => {
      const el = document.getElementById(`learning-day-${num}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);

    const highlightTimer = window.setTimeout(() => {
      setHighlightedDayNumber(null);
    }, 3500);

    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(highlightTimer);
    };
  }, [searchParams, days, weeks]);

  const toggleWeek = (weekNum: number) => {
    setExpandedWeek((prev) => (prev === weekNum ? null : weekNum));
  };

  const openDayLesson = (globalDayNum: number) => {
    setSelectedDayNumber(globalDayNum);
    setSearchParams({ day: globalDayNum.toString() });
  };

  const closeDayLesson = () => {
    setSelectedDayNumber(null);
    setSearchParams({});
  };

  const navigateDay = (targetDayNumber: number) => {
    if (targetDayNumber >= 1 && targetDayNumber <= 72) {
      setSelectedDayNumber(targetDayNumber);
      setSearchParams({ day: targetDayNumber.toString() });
      const targetDay = days.find((d) => d.global_day_number === targetDayNumber);
      if (targetDay) {
        const targetWeek = weeks.find((w) => w.id === targetDay.week_id);
        if (targetWeek) setExpandedWeek(targetWeek.week_number);
      }
    }
  };

  // Filter logic
  const filteredWeeks = weeks.filter((w) => {
    if (filter === 'all') return true;
    if (filter === 'completed') return w.status === 'Completed';
    if (filter === 'in_progress') return w.status === 'In Progress';
    if (filter === 'not_started') return w.status === 'Not Started';
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Learning Path"
        description="12 structured phases (72 daily lessons) covering Linux, Networking, AWS, Containers, IaC, and CI/CD."
        actions={
          progress && progress.completedDays > 0 ? (
            <Button
              variant="primary"
              size="sm"
              icon={<RotateCcw size={14} />}
              onClick={() => openDayLesson(progress.currentGlobalDayNumber)}
            >
              Continue Day {progress.currentGlobalDayNumber}
            </Button>
          ) : undefined
        }
      />

      {progress && progress.completedDays === 0 && (
        <EmptyState
          variant="highlight"
          icon={<span className="w-2.5 h-2.5 rounded-full bg-[#111111] inline-block" />}
          title="Your learning journey starts here."
          description="Begin with Day 01 to record daily lesson progress and practical verification."
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => openDayLesson(1)}
            >
              Start Day 01
            </Button>
          }
        />
      )}

      {dbError && (
        <div className="p-3 bg-[#F5F5F5] border border-[#111111] rounded-[6px] text-xs text-[#111111] flex items-center justify-between">
          <span>Database Error: {dbError}</span>
          <button onClick={loadCurriculum} className="underline font-mono text-[11px]">Retry</button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. OVERALL STATS & PROGRESS SUMMARY */}
      {/* ========================================================================= */}
      {progress && (
        <Card className="bg-[#FAFAFA] border-[#E5E5E5]">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-[#737373]">
                  Overall 72-Day Completion
                </span>
                <span className="text-xs font-mono font-bold text-[#111111]">
                  {progress.completedDays} / {progress.totalDays} Days ({progress.completionPercentage}%)
                </span>
              </div>
              <ProgressBar value={progress.completionPercentage} showPercent={false} size="md" />
              <p className="text-[11px] text-[#737373]">
                {progress.notStartedDays} days remaining in curriculum.
              </p>
            </div>

            <div className="p-3 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px]">
              <div className="text-[11px] font-mono uppercase text-[#737373]">Current Milestone</div>
              <div className="text-base font-bold text-[#111111] mt-0.5 font-mono truncate">
                Day {progress.currentGlobalDayNumber.toString().padStart(2, '0')}: W{progress.currentWeekNumber}D{progress.currentDayNumberInWeek}
              </div>
              <div className="text-[11px] text-[#737373] truncate mt-0.5">
                {progress.todayTopic}
              </div>
            </div>

            <div className="p-3 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px]">
              <div className="text-[11px] font-mono uppercase text-[#737373]">Active Streak</div>
              <div className="text-base font-bold text-[#111111] mt-0.5 font-mono">
                {progress.currentStreak} Days Consecutive
              </div>
              <div className="text-[11px] text-[#737373] mt-0.5">
                {progress.inProgressDays} In Progress • {progress.notStartedDays} Not Started
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* ========================================================================= */}
      {/* 3. FILTER CONTROLS */}
      {/* ========================================================================= */}
      <div className="flex items-center justify-between gap-4 overflow-x-auto pb-1">
        <div className="flex items-center gap-2">
          {(['all', 'in_progress', 'completed', 'not_started'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setFilter(mode)}
              className={`px-3 py-1.5 rounded-[6px] text-xs font-medium whitespace-nowrap transition-colors border ${
                filter === mode
                  ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                  : 'bg-[#FFFFFF] text-[#737373] border-[#E5E5E5] hover:text-[#111111] hover:border-[#111111]'
              }`}
            >
              {mode === 'all'
                ? 'All 12 Weeks'
                : mode === 'in_progress'
                ? 'In Progress'
                : mode === 'completed'
                ? 'Completed'
                : 'Not Started'}
            </button>
          ))}
        </div>

        <div className="text-xs font-mono text-[#737373] shrink-0">
          Showing {filteredWeeks.length} of 12 Weeks
        </div>
      </div>

      {isLoading && <LoadingState message="Loading 72-Day Curriculum..." />}

      {/* ========================================================================= */}
      {/* 4. 12-WEEK ROADMAP LIST */}
      {/* ========================================================================= */}
      {!isLoading && (
        <div className="space-y-4">
          {filteredWeeks.map((week) => {
            const isExpanded = expandedWeek === week.week_number;
            const weekDays = days.filter((d) => d.week_id === week.id);
            const isCompleted = week.daysCompleted === 6;
            const isCurrent = progress?.currentWeekNumber === week.week_number;

            return (
              <Card
                key={week.id}
                className={`transition-all ${
                  isCurrent ? 'border-[#111111] ring-1 ring-[#111111]' : 'hover:border-[#111111]'
                }`}
              >
                {/* Week Header */}
                <div
                  className="flex items-center justify-between cursor-pointer select-none"
                  onClick={() => toggleWeek(week.week_number)}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-[6px] flex items-center justify-center font-mono font-bold text-sm shrink-0 ${
                        isCurrent
                          ? 'bg-[#111111] text-[#FFFFFF]'
                          : 'bg-[#F5F5F5] text-[#111111] border border-[#E5E5E5]'
                      }`}
                    >
                      W{week.week_number.toString().padStart(2, '0')}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-base text-[#111111]">
                          Week {week.week_number}: {week.title}
                        </h3>
                        {isCurrent && (
                          <Badge variant="solid" size="sm">
                            IN PROGRESS
                          </Badge>
                        )}
                        {!isCurrent && isCompleted && (
                          <Badge variant="subtle" size="sm">
                            COMPLETED
                          </Badge>
                        )}
                        {!isCurrent && !isCompleted && week.status === 'In Progress' && (
                          <Badge variant="outline" size="sm">
                            IN PROGRESS
                          </Badge>
                        )}
                        {!isCurrent && !isCompleted && week.status === 'Not Started' && (
                          <Badge variant="outline" size="sm">
                            NOT STARTED
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-[#737373] mt-0.5">
                        Theme: {week.theme} • {week.daysCompleted} / {week.daysTotal} days completed
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="hidden sm:block w-32">
                      <ProgressBar
                        value={Math.round((week.daysCompleted / week.daysTotal) * 100)}
                        showPercent={false}
                        size="sm"
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label="Toggle week details"
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </Button>
                  </div>
                </div>

                {/* Collapsed summary snippet */}
                {!isExpanded && (
                  <div className="mt-3 border-t border-[#E5E5E5] pt-2.5 flex items-center justify-between text-xs text-[#525252]">
                    <p className="truncate pr-4">{week.summary}</p>
                    <span className="font-mono text-[11px] text-[#737373] shrink-0">
                      {week.daysCompleted} / 6 Days
                    </span>
                  </div>
                )}

                {/* Expanded details */}
                {isExpanded && (
                  <div className="mt-5 pt-5 border-t border-[#E5E5E5] space-y-5">
                    <p className="text-sm text-[#404040] leading-relaxed">
                      {week.summary}
                    </p>

                    {/* Weekly Project & Weekly Practical Assessment Badges */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {week.weekly_project_title && (() => {
                        const fp = phaseProjects.find((p) => p.week_id === week.id);
                        const fpStatus = fp?.status || 'Not Started';
                        return (
                          <div className="p-3.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] flex flex-col justify-between">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-mono uppercase font-semibold text-[#111111] flex items-center gap-1.5">
                                  <Layers size={13} />
                                  Final Phase Project
                                </span>
                                <Badge variant={fpStatus === 'Submitted to GitHub' || fpStatus === 'Completed' ? 'solid' : 'outline'} size="sm">
                                  {fpStatus}
                                </Badge>
                              </div>
                              <p className="text-xs font-bold text-[#111111]">
                                {week.weekly_project_title}
                              </p>
                              {week.weekly_project_desc && (
                                <p className="text-[11px] text-[#525252] leading-normal">
                                  {week.weekly_project_desc}
                                </p>
                              )}
                              {fp?.github_url && (
                                <p className="text-[11px] font-mono text-[#111111] truncate">
                                  GitHub: {fp.github_url}
                                </p>
                              )}
                            </div>

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedProjectWeek(week.week_number);
                              }}
                              className="mt-3 w-full text-[11px] font-mono bg-[#FFFFFF]"
                            >
                              Open Final Project &amp; GitHub Workflow
                            </Button>
                          </div>
                        );
                      })()}

                      {week.weekly_assessment_title && (
                        <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[11px] font-mono uppercase font-semibold text-[#111111] flex items-center gap-1.5">
                                <Award size={13} />
                                Weekly Practical Assessment
                              </span>
                              <Badge variant={week.weekly_assessment_status === 'Completed' ? 'solid' : 'outline'} size="sm">
                                {week.weekly_assessment_status || 'Not Started'}
                              </Badge>
                            </div>
                            <p className="text-xs font-semibold text-[#111111]">
                              {week.weekly_assessment_title}
                            </p>
                            <p className="text-[11px] text-[#737373] mt-1">
                              Weighted: 15% Concepts, 50% Practical, 20% Troubleshooting, 15% Docs.
                            </p>
                          </div>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedAssessmentWeek(week.week_number);
                            }}
                            className="mt-3 w-full text-[11px] font-mono"
                          >
                            Open Practical Assessment Workspace
                          </Button>
                        </div>
                      )}
                    </div>

                    {/* Six learning days list */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-mono uppercase text-[#525252]">
                          Daily Lessons &amp; Practical Exercises
                        </span>
                        <span className="text-xs font-mono text-[#525252]">
                          {week.daysCompleted} / 6 Days Completed
                        </span>
                      </div>

                      <div className="border border-[#E5E5E5] rounded-[6px] divide-y divide-[#E5E5E5] overflow-hidden">
                        {weekDays.map((d) => {
                          const isNextLesson = d.global_day_number === (progress?.currentGlobalDayNumber || 1) && d.status !== 'Completed';
                          const isHighlighted = highlightedDayNumber === d.global_day_number;
                          return (
                            <button
                              type="button"
                              id={`learning-day-${d.global_day_number}`}
                              key={d.id}
                              onClick={() => openDayLesson(d.global_day_number)}
                              className={`w-full text-left p-3 text-xs flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                                isHighlighted
                                  ? 'bg-[#F0F0F0] ring-2 ring-inset ring-[#111111]'
                                  : isNextLesson
                                  ? 'bg-[#FAFAFA] hover:bg-[#F0F0F0]'
                                  : 'bg-[#FFFFFF] hover:bg-[#FAFAFA]'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                {d.status === 'Completed' ? (
                                  <CheckCircle2 size={16} className="text-[#111111] shrink-0" />
                                ) : d.status === 'In Progress' ? (
                                  <Clock size={16} className="text-[#111111] shrink-0" />
                                ) : (
                                  <Circle size={16} className="text-[#A3A3A3] shrink-0" />
                                )}
                                <div className="min-w-0 truncate">
                                  <span className="font-mono text-[#525252] mr-2">
                                    Day {d.global_day_number.toString().padStart(2, '0')}:
                                  </span>
                                  <span
                                    className={`font-medium ${
                                      isNextLesson || d.status === 'In Progress'
                                        ? 'text-[#111111] font-semibold'
                                        : 'text-[#262626]'
                                    }`}
                                  >
                                    {d.title}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                {isNextLesson && (
                                  <Badge variant="solid" size="sm">NEXT</Badge>
                                )}
                                <span className="text-[11px] font-mono text-[#737373] hidden md:inline">
                                  {d.focus_area}
                                </span>
                                <Badge
                                  variant={
                                    d.status === 'Completed'
                                      ? 'subtle'
                                      : d.status === 'In Progress'
                                      ? 'solid'
                                      : 'outline'
                                  }
                                  size="sm"
                                >
                                  {d.status}
                                </Badge>
                                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#111111] font-medium">
                                  <span className="hidden sm:inline">Explore</span>
                                  <ArrowRight size={13} className="text-[#737373]" />
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. ACTIVE DAILY LESSON MODAL (16 ELEMENTS) */}
      {/* ========================================================================= */}
      {selectedDayNumber !== null && (
        <DailyLessonModal
          dayIdOrNumber={selectedDayNumber}
          onClose={closeDayLesson}
          onNavigateDay={navigateDay}
          onStatusUpdated={loadCurriculum}
          currentGlobalDayNumber={progress?.currentGlobalDayNumber || 1}
        />
      )}

      {/* ========================================================================= */}
      {/* 6. WEEKLY PRACTICAL ASSESSMENT WORKSPACE (15%/50%/20%/15%) */}
      {/* ========================================================================= */}
      {selectedAssessmentWeek !== null && (
        <WeeklyAssessmentModal
          weekNumber={selectedAssessmentWeek}
          onClose={() => setSelectedAssessmentWeek(null)}
          onSaved={loadCurriculum}
        />
      )}

      {selectedProjectWeek !== null && (() => {
        const targetWeek = weeks.find((w) => w.week_number === selectedProjectWeek);
        if (!targetWeek) return null;
        const targetWeekDays = days.filter((d) => d.week_id === targetWeek.id);
        const targetPhaseProj = phaseProjects.find((p) => p.week_id === targetWeek.id) || null;
        return (
          <PhaseFinalProjectModal
            week={targetWeek}
            weekDays={targetWeekDays}
            phaseProject={targetPhaseProj}
            onClose={() => setSelectedProjectWeek(null)}
            onSaved={loadCurriculum}
          />
        );
      })()}
    </div>
  );
};
