import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Flame,
  CheckCircle2,
  ArrowRight,
  Clock,
  BookOpen,
  Layers,
  Sparkles,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  AlertCircle,
  Activity,
  Compass
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Input } from '../components/ui/Input';
import { api, DailyTask, CurriculumProgressData, ActivityLogItem } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const HomeDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Database Progress & Curriculum State
  const [progress, setProgress] = useState<CurriculumProgressData | null>(null);

  // Daily Tasks State
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState<boolean>(true);
  const [newTaskTitle, setNewTaskTitle] = useState<string>('');
  const [isAddingTask, setIsAddingTask] = useState<boolean>(false);
  const [taskSuccess, setTaskSuccess] = useState<string | null>(null);
  const [taskError, setTaskError] = useState<string | null>(null);

  // Recent Activity State
  const [activities, setActivities] = useState<ActivityLogItem[]>([]);

  // Load Curriculum & Progress directly from database
  const loadCurriculumProgress = useCallback(async () => {
    try {
      const data = await api.getCurriculumProgress();
      setProgress(data);
    } catch (err: any) {
      console.warn('Could not load curriculum progress:', err);
    }
  }, []);

  // Load Tasks directly from database
  const loadTasks = useCallback(async () => {
    setIsLoadingTasks(true);
    try {
      const data = await api.getTasks();
      setTasks(data);
    } catch (err: any) {
      setTaskError(err.message || 'Error loading tasks from database.');
    } finally {
      setIsLoadingTasks(false);
    }
  }, []);

  // Load Activities from database
  const loadActivities = useCallback(async () => {
    try {
      const data = await api.getActivities();
      setActivities(data);
    } catch (err: any) {
      console.warn('Could not load activity logs:', err);
    }
  }, []);

  useEffect(() => {
    loadCurriculumProgress();
    loadTasks();
    loadActivities();
  }, [loadCurriculumProgress, loadTasks, loadActivities]);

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
        setTaskSuccess('Task persisted permanently in PostgreSQL database.');
        setTimeout(() => setTaskSuccess(null), 3000);
      }
    } catch (err: any) {
      setTaskError(err.message || 'Database error creating task.');
    } finally {
      setIsAddingTask(false);
    }
  };

  const handleToggleTask = async (task: DailyTask) => {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const res = await api.updateTaskStatus(task.id, nextStatus);
      if (res.success && res.task) {
        setTasks((prev) =>
          prev.map((t) => (t.id === task.id ? res.task : t))
        );
      }
    } catch (err: any) {
      setTaskError(err.message || 'Failed to update task.');
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await api.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      setTaskSuccess('Task deleted from database.');
      setTimeout(() => setTaskSuccess(null), 2500);
    } catch (err: any) {
      setTaskError(err.message || 'Failed to delete task.');
    }
  };

  const completedTasksCount = tasks.filter((t) => t.status === 'completed').length;
  const currentDayNum = progress?.currentGlobalDayNumber || 1;

  return (
    <div className="space-y-8">
      {/* 1. Header Greeting & Current Schedule */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5E5E5]">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-[#111111]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#737373]">
              Cloud Engineer Candidate • MCA Track
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
            Welcome back, Gopi.
          </h1>
          <p className="text-sm text-[#737373] mt-1 max-w-2xl leading-relaxed">
            Personal Cloud Engineering Workspace. Learn, build, and track your daily progress across 72 engineering milestones.
          </p>
        </div>

        {/* Current Week and Day Pill */}
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] text-right">
            <div className="text-[11px] font-mono uppercase text-[#737373]">Current Learning Schedule</div>
            <div className="text-sm font-bold text-[#111111] flex items-center gap-1.5 justify-end mt-0.5">
              <Calendar size={14} className="text-[#111111]" />
              <span>
                Week {progress?.currentWeekNumber || 1} • Day {progress?.currentDayNumberInWeek || 1} of 6
              </span>
            </div>
            <div className="text-[11px] font-mono text-[#737373]">
              Global Day {currentDayNum} of 72
            </div>
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Strip (Overall Completion out of 72 days, Streak, Sprint) */}
      <section>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Overall completion out of 72 days */}
          <Card className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#737373] mb-2">
                <span className="font-semibold text-[#111111] font-mono uppercase text-[11px]">
                  Overall Completion
                </span>
                <span className="font-mono text-[11px] text-[#737373]">
                  72 Days Total
                </span>
              </div>
              <div className="text-3xl font-bold tracking-tight text-[#111111] mb-2 font-mono">
                {progress?.completedDays || 0} <span className="text-base font-normal text-[#737373]">/ 72 Days</span>
              </div>
            </div>
            <div>
              <ProgressBar
                value={progress?.completionPercentage || 0}
                showPercent={false}
                size="sm"
              />
              <div className="flex justify-between items-center text-[11px] font-mono text-[#737373] mt-2">
                <span>{progress?.completionPercentage || 0}% Completed</span>
                <span>{progress?.notStartedDays || 72} Days Remaining</span>
              </div>
            </div>
          </Card>

          {/* Current learning streak */}
          <Card className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#737373] mb-2">
                <span className="font-semibold text-[#111111] font-mono uppercase text-[11px]">
                  Current Learning Streak
                </span>
                <Flame size={16} className="text-[#111111]" />
              </div>
              <div className="text-3xl font-bold tracking-tight text-[#111111] mb-2 font-mono">
                {progress?.currentStreak || 0} <span className="text-base font-normal text-[#737373]">Days Streak</span>
              </div>
            </div>
            <div className="pt-2 border-t border-[#E5E5E5] flex items-center justify-between text-[11px] font-mono text-[#737373]">
              <span>Active Daily Habit</span>
              <span className="text-[#111111] font-semibold">
                {progress?.completedDays ? 'On Track' : 'Start Day 1'}
              </span>
            </div>
          </Card>

          {/* Current Sprint & Week */}
          <Card className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#737373] mb-2">
                <span className="font-semibold text-[#111111] font-mono uppercase text-[11px]">
                  Current Sprint
                </span>
                <Compass size={16} className="text-[#111111]" />
              </div>
              <div className="text-2xl font-bold tracking-tight text-[#111111] mb-1 font-mono truncate">
                Week {progress?.currentWeekNumber || 1}
              </div>
              <p className="text-xs text-[#737373] truncate">
                {progress?.currentWeekTitle || 'Linux System Administration'}
              </p>
            </div>
            <div className="pt-2 border-t border-[#E5E5E5] flex items-center justify-between text-[11px] font-mono text-[#737373]">
              <span>Curriculum Block</span>
              <span className="text-[#111111] font-semibold">12 Weeks Roadmap</span>
            </div>
          </Card>
        </div>
      </section>

      {/* 3. HERO: Today's Learning Task (Main Focus) */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[#111111]" />
            <h2 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#111111]">
              Primary Learning Focus — Today's Task
            </h2>
          </div>
          <span className="text-xs font-mono text-[#737373]">
            Estimated: 90 Minutes
          </span>
        </div>

        <Card className="border-[#111111] ring-1 ring-[#111111] shadow-xs relative overflow-hidden">
          {/* Top metadata strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-[#E5E5E5]">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="solid" size="sm">
                TODAY'S TOPIC
              </Badge>
              <Badge variant="subtle" size="sm">
                Week {progress?.currentWeekNumber || 1} • Day {progress?.currentDayNumberInWeek || 1}
              </Badge>
              <Badge variant="code" size="sm">
                DAY {currentDayNum} OF 72
              </Badge>
              <Badge variant="outline" size="sm">
                {(progress?.todayLesson?.status || 'Not Started').toUpperCase()}
              </Badge>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[#737373] font-mono">
              <Clock size={13} />
              <span>90 Minutes Hands-On Allocation</span>
            </div>
          </div>

          {/* Today's Topic & Title */}
          <div className="mb-6">
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111111] mb-2.5">
              {progress?.todayTopic || 'Linux Kernel, Shell Hierarchy & POSIX Filesystem Navigation'}
            </h3>
            <p className="text-sm text-[#525252] leading-relaxed">
              Focus Domain: {progress?.todayLesson?.focus_area || 'OS Architecture & Virtual Filesystems'}.
            </p>
          </div>

          {/* Today's Learning Objective */}
          <div className="p-4 rounded-[6px] bg-[#F5F5F5] border border-[#E5E5E5] mb-6 space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#111111] flex items-center gap-1.5">
              <CheckCircle2 size={14} />
              <span>Today's Learning Objective</span>
            </h4>
            <p className="text-xs sm:text-sm text-[#404040] leading-relaxed">
              {progress?.todayObjective || 'Understand Linux kernel boot phases, ring 0/3 privilege separation, and navigation of virtual filesystems (/proc, /sys, /dev).'}
            </p>
          </div>

          {/* Practical Exercise Preview */}
          {progress?.todayLesson?.practical_exercise && (
            <div className="mb-6 text-xs text-[#737373] flex items-start gap-2">
              <span className="font-semibold text-[#111111] shrink-0 font-mono uppercase text-[11px]">Practical Lab:</span>
              <span className="text-[#525252]">{progress.todayLesson.practical_exercise}</span>
            </div>
          )}

          {/* Action CTAs: Continue Learning Button */}
          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E5E5E5]">
            <Button
              variant="primary"
              size="lg"
              icon={<ArrowRight size={16} />}
              onClick={() => navigate(`/learning-path?day=${currentDayNum}`)}
              className="w-full sm:w-auto font-semibold"
            >
              Continue Learning
            </Button>
            <Button
              variant="outline"
              size="lg"
              icon={<BookOpen size={16} />}
              onClick={() => navigate('/learning-path')}
              className="w-full sm:w-auto"
            >
              View 12-Week Roadmap
            </Button>
            <Button
              variant="ghost"
              size="lg"
              icon={<Layers size={16} />}
              onClick={() => navigate('/practical-labs')}
              className="w-full sm:w-auto"
            >
              Practical Labs
            </Button>
          </div>
        </Card>
      </section>

      {/* 4. Split Section: Next Upcoming Lesson & Recent Activities */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Next Upcoming Lesson */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#111111]">
              Next Upcoming Lesson
            </h3>
            <Badge variant="outline" size="sm">
              Sequence +1
            </Badge>
          </div>

          <Card className="h-full flex flex-col justify-between">
            {progress?.upcomingLesson ? (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="code" size="sm">
                    DAY {progress.upcomingLesson.global_day_number} OF 72
                  </Badge>
                  <Badge variant="subtle" size="sm">
                    {progress.upcomingLesson.status}
                  </Badge>
                  <span className="text-xs font-mono text-[#737373] ml-auto">
                    90 mins
                  </span>
                </div>

                <h4 className="text-base font-bold text-[#111111] mb-2">
                  {progress.upcomingLesson.title}
                </h4>
                <p className="text-xs text-[#525252] leading-relaxed mb-4">
                  Focus Area: {progress.upcomingLesson.focus_area}
                </p>

                <div className="bg-[#F5F5F5] border border-[#E5E5E5] rounded-[4px] p-3 mb-4">
                  <div className="text-[11px] font-mono uppercase text-[#737373] mb-1.5 font-semibold">
                    Target Objective
                  </div>
                  <p className="text-xs text-[#404040]">
                    {progress.upcomingLesson.learning_objective || 'Scheduled in sequence.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-[#737373]">
                <CheckCircle2 size={24} className="mx-auto text-[#111111] mb-2" />
                <p className="font-semibold text-[#111111]">All 72 Days Scheduled</p>
                <p>You have reached the final milestone of the 12-week curriculum.</p>
              </div>
            )}

            <div className="pt-3 border-t border-[#E5E5E5] flex items-center justify-between">
              <span className="text-xs text-[#737373] font-mono">
                {progress?.upcomingLesson ? `Day ${progress.upcomingLesson.global_day_number} Preview` : 'Full Course Available'}
              </span>
              <Button
                variant="outline"
                size="sm"
                icon={<ArrowRight size={12} />}
                onClick={() =>
                  progress?.upcomingLesson
                    ? navigate(`/learning-path?day=${progress.upcomingLesson.global_day_number}`)
                    : navigate('/learning-path')
                }
              >
                Inspect Lesson
              </Button>
            </div>
          </Card>
        </div>

        {/* Recent Activities */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#111111]">
              Recent Activities
            </h3>
            <span className="text-xs font-mono text-[#737373]">Audit Trail</span>
          </div>

          <Card className="p-0 overflow-hidden divide-y divide-[#E5E5E5] max-h-80 overflow-y-auto">
            {activities.length > 0 ? (
              activities.map((act) => (
                <div key={act.id} className="p-3.5 hover:bg-[#F5F5F5] transition-colors">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#737373] mb-1">
                    <span className="font-semibold text-[#111111] flex items-center gap-1.5">
                      <Activity size={12} />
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
              <div className="p-8 text-center text-xs text-[#737373]">
                <Activity size={20} className="mx-auto text-[#A3A3A3] mb-2 stroke-[1.5]" />
                <p className="font-semibold text-[#111111] mb-0.5">No Activity Logged Yet</p>
                <p>Start today's lesson to log authentic learning activity records.</p>
              </div>
            )}
          </Card>
        </div>
      </section>

      {/* 5. Minimal Daily Action Checkpoints (PostgreSQL Persisted) */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <CheckSquare size={16} className="text-[#111111]" />
            <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#111111]">
              Daily Action Tasks & Checkpoints
            </h3>
          </div>
          <span className="text-xs font-mono text-[#737373]">
            {completedTasksCount} / {tasks.length} Completed
          </span>
        </div>

        {taskSuccess && (
          <div className="mb-3 p-2.5 bg-[#111111] text-[#FFFFFF] rounded-[6px] text-xs font-mono flex items-center gap-2">
            <CheckCircle2 size={14} />
            <span>{taskSuccess}</span>
          </div>
        )}

        {taskError && (
          <div className="mb-3 p-2.5 bg-[#F5F5F5] border border-[#111111] text-xs text-[#111111] rounded-[6px] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle size={14} />
              <span>{taskError}</span>
            </div>
            <button onClick={loadTasks} className="underline text-[11px] font-mono">
              Retry
            </button>
          </div>
        )}

        <Card>
          {user?.role === 'owner' && (
            <form onSubmit={handleCreateTask} className="flex gap-2 mb-4 pb-4 border-b border-[#E5E5E5]">
              <Input
                placeholder="Add daily task (e.g. Verify Linux /proc filesystem parameters)..."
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
                Add Task
              </Button>
            </form>
          )}

          {isLoadingTasks ? (
            <div className="py-6 text-center select-none">
              <div className="w-5 h-5 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-xs font-mono text-[#737373]">Loading daily tasks...</p>
            </div>
          ) : tasks.length === 0 ? (
            <div className="py-6 text-center text-xs text-[#737373]">
              <p className="font-semibold text-[#111111] mb-0.5">No Extra Tasks Logged</p>
              <p>Add supplementary engineering checkpoints above to persist them in database.</p>
            </div>
          ) : (
            <div className="divide-y divide-[#E5E5E5]">
              {tasks.map((task) => (
                <div key={task.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div
                    onClick={() => user?.role === 'owner' && handleToggleTask(task)}
                    className={`flex items-center gap-2.5 cursor-pointer select-none flex-1 ${
                      task.status === 'completed' ? 'text-[#737373] line-through' : 'text-[#111111]'
                    }`}
                  >
                    {task.status === 'completed' ? (
                      <CheckSquare size={16} className="text-[#111111] shrink-0" />
                    ) : (
                      <Square size={16} className="text-[#737373] hover:text-[#111111] shrink-0" />
                    )}
                    <span className="font-medium">{task.title}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={task.status === 'completed' ? 'subtle' : 'outline'} size="sm">
                      {task.status.toUpperCase()}
                    </Badge>
                    {user?.role === 'owner' && (
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="text-[#A3A3A3] hover:text-[#111111] p-1 transition-colors"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>
    </div>
  );
};
