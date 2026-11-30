import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Map,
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
import { api, LearningDayItem, LearningWeekItem, CurriculumProgressData } from '../services/api';
import { DailyLessonModal } from '../components/DailyLessonModal';
import { WeeklyAssessmentModal } from '../components/WeeklyAssessmentModal';

export const LearningPathPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [weeks, setWeeks] = useState<LearningWeekItem[]>([]);
  const [days, setDays] = useState<LearningDayItem[]>([]);
  const [progress, setProgress] = useState<CurriculumProgressData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [dbError, setDbError] = useState<string | null>(null);

  const [expandedWeek, setExpandedWeek] = useState<number | null>(1);
  const [filter, setFilter] = useState<'all' | 'completed' | 'in_progress' | 'not_started'>('all');

  // Active Daily Lesson Modal
  const [selectedDayNumber, setSelectedDayNumber] = useState<number | null>(null);

  // Active Weekly Assessment Modal
  const [selectedAssessmentWeek, setSelectedAssessmentWeek] = useState<number | null>(null);

  // Load curriculum from Supabase PostgreSQL engine
  const loadCurriculum = useCallback(async () => {
    setIsLoading(true);
    setDbError(null);
    try {
      const data = await api.getCurriculum();
      setWeeks(data.weeks);
      setDays(data.days);
      setProgress(data.progress);

      // Default expand active week
      if (data.progress?.currentWeekNumber) {
        setExpandedWeek(data.progress.currentWeekNumber);
      }
    } catch (err: any) {
      setDbError(err.message || 'Error connecting to curriculum database.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurriculum();
  }, [loadCurriculum]);

  // Handle URL query parameter `?day=X`
  useEffect(() => {
    const dayParam = searchParams.get('day');
    if (dayParam && !isNaN(Number(dayParam))) {
      const num = Number(dayParam);
      if (num >= 1 && num <= 72) {
        setSelectedDayNumber(num);
      }
    }
  }, [searchParams]);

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
    <div className="space-y-8">
      {/* ========================================================================= */}
      {/* 1. HEADER SECTION */}
      {/* ========================================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E5E5]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Map size={16} className="text-[#111111]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#737373]">
              Cloud & DevOps Engineering Roadmap
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            12-Week Learning Path (72 Days)
          </h1>
          <p className="text-sm text-[#737373] mt-1 max-w-2xl">
            MCA Computer Science Cloud Engineering syllabus covering Linux, AWS, Docker, Kubernetes, Ansible, Terraform and Capstone.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {progress && (
            <Button
              variant="primary"
              size="sm"
              icon={<RotateCcw size={14} />}
              onClick={() => openDayLesson(progress.currentGlobalDayNumber)}
            >
              {progress.completedDays === 0 ? 'Start Day 01' : `Continue Day ${progress.currentGlobalDayNumber}`}
            </Button>
          )}
        </div>
      </div>

      {progress && progress.completedDays === 0 && (
        <div className="p-4 bg-[#FAFAFA] border border-[#111111] rounded-[6px] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#111111] shrink-0" />
            <div>
              <p className="text-sm font-semibold text-[#111111]">
                Your learning journey starts here.
              </p>
              <p className="text-xs text-[#737373]">
                Begin with Day 01 to record authentic daily lesson progress and practical verification.
              </p>
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => openDayLesson(1)}
            className="shrink-0"
          >
            Start Day 01
          </Button>
        </div>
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
                Calculated live from persistent database records.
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

      {isLoading && (
        <div className="p-12 text-center select-none">
          <div className="w-7 h-7 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-mono uppercase text-[#737373]">
            Loading 72-Day Curriculum from Database...
          </p>
        </div>
      )}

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
                    <div className="w-10 h-10 rounded-[6px] bg-[#111111] text-[#FFFFFF] flex items-center justify-center font-mono font-bold text-sm shrink-0">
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
                        {isCompleted && (
                          <Badge variant="subtle" size="sm">
                            COMPLETED
                          </Badge>
                        )}
                        {week.status === 'Not Started' && (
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
                      {week.weekly_project_title && (
                        <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[11px] font-mono uppercase font-semibold text-[#111111] flex items-center gap-1.5">
                                <Layers size={13} />
                                Weekly Project Deliverable
                              </span>
                              <Badge variant="code" size="sm">CAPSTONE</Badge>
                            </div>
                            <p className="text-xs font-semibold text-[#111111]">
                              {week.weekly_project_title}
                            </p>
                            {week.weekly_project_desc && (
                              <p className="text-[11px] text-[#737373] mt-1 leading-normal">
                                {week.weekly_project_desc}
                              </p>
                            )}
                          </div>
                        </div>
                      )}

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
                        <span className="text-[11px] font-mono uppercase text-[#737373]">
                          Six Learning Days (Click to Open 16-Element Lesson View)
                        </span>
                        <span className="text-xs font-mono text-[#737373]">
                          {week.daysCompleted} / 6 Days Completed
                        </span>
                      </div>

                      <div className="border border-[#E5E5E5] rounded-[6px] divide-y divide-[#E5E5E5] overflow-hidden">
                        {weekDays.map((d) => (
                          <div
                            key={d.id}
                            onClick={() => openDayLesson(d.global_day_number)}
                            className={`p-3 text-xs flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                              d.status === 'In Progress'
                                ? 'bg-[#FAFAFA] hover:bg-[#F0F0F0]'
                                : d.status === 'Completed'
                                ? 'bg-[#FFFFFF] hover:bg-[#FAFAFA]'
                                : 'bg-[#FFFFFF] hover:bg-[#FAFAFA]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              {d.status === 'Completed' ? (
                                <CheckCircle2 size={16} className="text-[#111111] shrink-0" />
                              ) : d.status === 'In Progress' ? (
                                <Clock size={16} className="text-[#111111] shrink-0 animate-pulse" />
                              ) : (
                                <Circle size={16} className="text-[#A3A3A3] shrink-0" />
                              )}
                              <div>
                                <span className="font-mono text-[#737373] mr-2">
                                  Day {d.global_day_number.toString().padStart(2, '0')}:
                                </span>
                                <span
                                  className={`font-medium ${
                                    d.status === 'In Progress'
                                      ? 'text-[#111111] font-semibold'
                                      : 'text-[#262626]'
                                  }`}
                                >
                                  {d.title}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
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
                              <ArrowRight size={13} className="text-[#A3A3A3]" />
                            </div>
                          </div>
                        ))}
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
    </div>
  );
};
