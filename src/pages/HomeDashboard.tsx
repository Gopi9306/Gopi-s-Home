import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  ArrowRight,
  Clock,
  Layers,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  AlertCircle,
  Activity,
  FolderGit2,
  Compass
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Input } from '../components/ui/Input';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { api, DailyTask, ProgressSummaryResponse } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const HomeDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';

  const [summary, setSummary] = useState<ProgressSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Daily Tasks State
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState<boolean>(true);
  const [newTaskTitle, setNewTaskTitle] = useState<string>('');
  const [isAddingTask, setIsAddingTask] = useState<boolean>(false);
  const [taskError, setTaskError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await api.getProgressSummary();
      setSummary(data);
    } catch (err: any) {
      setLoadError(err.message || 'Unable to load learning summary.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadTasks = useCallback(async () => {
    setIsLoadingTasks(true);
    try {
      const data = await api.getTasks();
      setTasks(data);
    } catch (err: any) {
      setTaskError(err.message || 'Unable to load checklist.');
    } finally {
      setIsLoadingTasks(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    loadTasks();
  }, [loadDashboard, loadTasks]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    setIsAddingTask(true);
    setTaskError(null);
    try {
      const res = await api.createTask({
        title: newTaskTitle.trim(),
        priority: 'high',
      });
      if (res.success && res.task) {
        setTasks((prev) => [res.task, ...prev]);
        setNewTaskTitle('');
      }
    } catch (err: any) {
      setTaskError(err.message || 'Could not add task.');
    } finally {
      setIsAddingTask(false);
    }
  };

  const handleToggleTask = async (task: DailyTask) => {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const res = await api.updateTaskStatus(task.id, nextStatus);
      if (res.success && res.task) {
        setTasks((prev) => prev.map((t) => (t.id === task.id ? res.task : t)));
      }
    } catch (err: any) {
      setTaskError(err.message || 'Failed to update task.');
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await api.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err: any) {
      setTaskError(err.message || 'Failed to delete task.');
    }
  };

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
  const daysTotal = summary?.daysTotal || 72;
  const completionPct = progress?.completionPercentage || 0;

  const submissions = summary?.submissions || [];
  const approvedExercises = submissions.filter((s) => s.status === 'approved').length;

  const skills = summary?.skills || [];
  const completedSkillsCount = skills.filter(
    (s) => s.learning_status === 'Mastered' || s.proficiency_percentage >= 80
  ).length;
  const assessedSkillsCount = skills.filter((s) => s.proficiency_percentage > 0).length;

  const projects = summary?.projects || [];
  const phaseProjects = summary?.phaseProjects || [];
  const currentPhaseProject = phaseProjects.find((p) => p.week_id === currentWeek?.id);
  const completedProjects = summary?.projectStats?.completed || 0;
  const githubReposCount =
    summary?.separatedMetrics?.githubSubmissions ??
    (phaseProjects.filter((pp) => pp.status === 'Submitted to GitHub' && Boolean(pp.github_url)).length +
      projects.filter((p) => Boolean(p.github_url)).length);

  const activities = summary?.activities || [];

  // Derive clear next recommended action directly from DB state
  const hasStartedLearning = daysCompleted > 0 || (summary?.daysInProgress || 0) > 0;
  const primaryActionLabel = hasStartedLearning ? 'Continue Learning' : 'Start Learning';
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

  return (
    <div className="space-y-6">
      {/* 1. Welcome Section */}
      <PageHeader
        title={isOwner ? 'Welcome back, Gopi.' : 'Student Learning Overview'}
        description="See where you are, what is complete, and what to work on next."
        actions={
          <div className="px-3 py-1.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] text-xs font-mono text-[#111111] flex items-center gap-2">
            <Calendar size={13} />
            <span>
              Week {currentWeekNumber} of 12 • Day {currentDayNum} of {daysTotal}
            </span>
          </div>
        }
      />

      {loadError && (
        <div className="p-3 bg-[#F5F5F5] border border-[#111111] rounded-[6px] text-xs text-[#111111] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={14} />
            <span>{loadError}</span>
          </div>
          <button type="button" onClick={loadDashboard} className="underline font-mono">
            Retry
          </button>
        </div>
      )}

      {/* 2. Overall Learning Progress & Current Learning Phase */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#525252] mb-1.5">
              <span>Overall Learning Progress</span>
              <span>{daysCompleted} / {daysTotal} Days</span>
            </div>
            <div className="text-3xl font-bold font-mono text-[#111111] mb-3">
              {completionPct}%
            </div>
          </div>
          <ProgressBar value={completionPct} showPercent={false} size="md" />
        </Card>

        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[#525252] mb-1.5">
              <span className="flex items-center gap-1.5">
                <Compass size={13} className="text-[#111111]" />
                Current Learning Phase
              </span>
              <span>Week {currentWeekNumber} / 12</span>
            </div>
            <div className="text-lg font-bold text-[#111111] leading-snug mb-1">
              {currentWeek?.title || 'Linux System Administration'}
            </div>
            <p className="text-xs text-[#525252] mb-3">
              {currentWeek?.theme || 'Core Cloud & Systems Foundation'}
            </p>
          </div>
          <div>
            <div className="flex justify-between text-[11px] font-mono text-[#525252] mb-1">
              <span>Phase Progress</span>
              <span>
                {currentWeek?.daysCompleted || 0} / {currentWeek?.daysTotal || 6} days ({currentWeek?.completionPercent || 0}%)
              </span>
            </div>
            <ProgressBar value={currentWeek?.completionPercent || 0} showPercent={false} size="sm" />
          </div>
        </Card>
      </section>

      {/* 3. Today's Learning Task & Next Recommended Action */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Learning Task (2 cols) */}
        <Card className="lg:col-span-2 border-[#111111] flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#E5E5E5]">
              <div className="flex items-center gap-2">
                <Badge variant="solid" size="sm">TODAY&apos;S TASK</Badge>
                <Badge variant="code" size="sm">DAY {currentDayNum}</Badge>
                <Badge variant="outline" size="sm">
                  {(todayLesson?.status || 'Not Started').toUpperCase()}
                </Badge>
              </div>
              {todayLesson?.estimated_minutes && (
                <span className="text-xs font-mono text-[#525252] flex items-center gap-1">
                  <Clock size={13} />
                  <span>{todayLesson.estimated_minutes} mins</span>
                </span>
              )}
            </div>

            <h2 className="text-xl font-bold tracking-tight text-[#111111] mb-3">
              {todayLesson?.title || progress?.todayTopic || 'Linux Kernel, Shell Hierarchy & POSIX Filesystem Navigation'}
            </h2>

            <div className="space-y-3 mb-5">
              <div className="p-3.5 rounded-[6px] bg-[#F5F5F5] border border-[#E5E5E5]">
                <div className="text-[11px] font-mono uppercase text-[#525252] font-semibold mb-1">
                  Learning Objective
                </div>
                <p className="text-xs sm:text-sm text-[#111111] leading-relaxed">
                  {todayLesson?.learning_objective || progress?.todayObjective || 'Complete today’s scheduled lesson and practical exercise.'}
                </p>
              </div>

              {todayLesson?.practical_exercise && (
                <div className="p-3.5 rounded-[6px] bg-[#FFFFFF] border border-[#E5E5E5]">
                  <div className="text-[11px] font-mono uppercase text-[#525252] font-semibold mb-1">
                    Practical Exercise
                  </div>
                  <p className="text-xs sm:text-sm text-[#525252] leading-relaxed">
                    {todayLesson.practical_exercise}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5E5E5] flex items-center justify-between gap-3">
            <Button
              variant="primary"
              size="md"
              icon={<ArrowRight size={15} />}
              onClick={() => navigate(`/learning-path?day=${currentDayNum}`)}
              className="w-full sm:w-auto font-semibold"
            >
              {primaryActionLabel}
            </Button>
          </div>
        </Card>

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

      {/* 4. Progress Breakdown (Real Database Metrics, Zero Duplication) */}
      <section className="space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#111111]">
          Progress Summary
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <Card padding="sm">
            <div className="text-[11px] font-mono text-[#525252]">Lessons</div>
            <div className="text-lg font-bold font-mono text-[#111111] mt-1">
              {daysCompleted} / {daysTotal}
            </div>
            <div className="text-[11px] text-[#737373]">Completed</div>
          </Card>

          <Card padding="sm">
            <div className="text-[11px] font-mono text-[#525252]">Exercises</div>
            <div className="text-lg font-bold font-mono text-[#111111] mt-1">
              {approvedExercises} / {submissions.length}
            </div>
            <div className="text-[11px] text-[#737373]">Approved / Submitted</div>
          </Card>

          <Card padding="sm">
            <div className="text-[11px] font-mono text-[#525252]">Skills</div>
            <div className="text-lg font-bold font-mono text-[#111111] mt-1">
              {completedSkillsCount} / {skills.length}
            </div>
            <div className="text-[11px] text-[#737373]">
              {assessedSkillsCount === 0 ? 'Not started' : `${assessedSkillsCount} assessed`}
            </div>
          </Card>

          <Card padding="sm">
            <div className="text-[11px] font-mono text-[#525252]">Phase Progress</div>
            <div className="text-lg font-bold font-mono text-[#111111] mt-1">
              {currentWeek?.completionPercent || 0}%
            </div>
            <div className="text-[11px] text-[#737373]">Week {currentWeekNumber}</div>
          </Card>

          <Card padding="sm">
            <div className="text-[11px] font-mono text-[#525252]">Final Project</div>
            <div className="text-sm font-bold font-mono text-[#111111] mt-1.5 truncate">
              {phaseProjectStatus}
            </div>
            <div className="text-[11px] text-[#737373]">Current phase</div>
          </Card>

          <Card padding="sm">
            <div className="text-[11px] font-mono text-[#525252]">GitHub</div>
            <div className="text-sm font-bold font-mono text-[#111111] mt-1.5">
              {githubReposCount === 0 ? 'Not submitted' : `${githubReposCount} linked`}
            </div>
            <div className="text-[11px] text-[#737373]">Submissions</div>
          </Card>
        </div>
      </section>

      {/* 5. Recent Activity & Personal Checklist */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#111111] flex items-center gap-1.5">
              <Activity size={14} />
              <span>Recent Activity</span>
            </h2>
          </div>

          <Card padding="none" className="overflow-hidden divide-y divide-[#E5E5E5] max-h-72 overflow-y-auto">
            {activities.length > 0 ? (
              activities.slice(0, 8).map((act) => (
                <div key={act.id} className="p-3.5 hover:bg-[#FAFAFA] transition-colors">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#525252] mb-0.5">
                    <span className="font-semibold text-[#111111] flex items-center gap-1.5">
                      <CheckCircle2 size={12} />
                      {act.title}
                    </span>
                    <span className="text-[10px]">
                      {new Date(act.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {act.description && (
                    <p className="text-xs text-[#525252] leading-relaxed">
                      {act.description}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <EmptyState
                variant="compact"
                className="border-0"
                icon={<Activity size={20} />}
                title="No activity yet"
                description="Complete a lesson or submit a lab to see your learning history."
              />
            )}
          </Card>
        </div>

        {/* Daily Checklist */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#111111] flex items-center gap-1.5">
              <CheckSquare size={14} />
              <span>Daily Checklist</span>
            </h2>
            <span className="text-xs font-mono text-[#525252]">
              {tasks.filter((t) => t.status === 'completed').length} / {tasks.length} done
            </span>
          </div>

          {taskError && (
            <div className="p-2.5 bg-[#F5F5F5] border border-[#111111] text-xs text-[#111111] rounded-[6px] flex items-center justify-between">
              <span>{taskError}</span>
              <button type="button" onClick={loadTasks} className="underline text-[11px] font-mono">
                Retry
              </button>
            </div>
          )}

          <Card>
            {isOwner && (
              <form onSubmit={handleCreateTask} className="flex gap-2 mb-4 pb-4 border-b border-[#E5E5E5]">
                <Input
                  placeholder="Add a task for today..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  disabled={isAddingTask}
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  icon={<Plus size={14} />}
                  disabled={isAddingTask || !newTaskTitle.trim()}
                >
                  Add
                </Button>
              </form>
            )}

            {isLoadingTasks ? (
              <LoadingState compact message="Loading checklist..." className="border-0 bg-transparent" />
            ) : tasks.length === 0 ? (
              <EmptyState
                variant="compact"
                className="border-0"
                title="No tasks added yet."
                description={isOwner ? 'Add a checklist item above to track daily goals.' : undefined}
              />
            ) : (
              <div className="divide-y divide-[#E5E5E5]">
                {tasks.map((task) => (
                  <div key={task.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={task.status === 'completed'}
                      disabled={!isOwner}
                      onClick={() => isOwner && handleToggleTask(task)}
                      className={`flex items-center gap-2.5 text-left select-none flex-1 disabled:cursor-default ${
                        task.status === 'completed' ? 'text-[#737373] line-through' : 'text-[#111111]'
                      }`}
                    >
                      {task.status === 'completed' ? (
                        <CheckSquare size={16} className="text-[#111111] shrink-0" />
                      ) : (
                        <Square size={16} className="text-[#737373] hover:text-[#111111] shrink-0" />
                      )}
                      <span className="font-medium">{task.title}</span>
                    </button>

                    {isOwner && (
                      <button
                        type="button"
                        aria-label={`Delete task ${task.title}`}
                        onClick={() => handleDeleteTask(task.id)}
                        className="text-[#737373] hover:text-[#111111] p-1 transition-colors shrink-0"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </section>
    </div>
  );
};
