import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Terminal,
  FolderGit2,
  Award,
  FileText,
  RefreshCw,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { PageHeader } from '../components/ui/PageHeader';
import { OwnerModeSettingsCard } from '../components/settings/OwnerModeSettingsCard';
import { api, CurriculumProgressData } from '../services/api';

export const OwnerDashboard: React.FC = () => {
  const navigate = useNavigate();

  const [progress, setProgress] = useState<CurriculumProgressData | null>(null);
  const [notesCount, setNotesCount] = useState<number>(0);
  const [tasksCount, setTasksCount] = useState<number>(0);
  const [submissionsCount, setSubmissionsCount] = useState<number>(0);
  const [projectsCount, setProjectsCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWorkspaceOverview = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [currProgress, notes, tasks, labsData, projects] = await Promise.all([
        api.getCurriculumProgress(),
        api.getNotes(),
        api.getTasks(),
        api.getLabsAndSubmissions(),
        api.getProjects(),
      ]);
      setProgress(currProgress);
      setNotesCount(notes.length);
      setTasksCount(tasks.length);
      setSubmissionsCount(labsData.submissions.length);
      setProjectsCount(projects.length);
    } catch (err: any) {
      setError(err.message || 'Unable to load workspace overview.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkspaceOverview();
  }, [loadWorkspaceOverview]);

  const currentDay = progress?.currentGlobalDayNumber || 1;
  const completedDays = progress?.completedDays || 0;
  const completionPercent = progress?.completionPercentage || 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workspace Overview"
        description="Your personal learning summary and next recommended step."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={loadWorkspaceOverview}
              disabled={isLoading}
              icon={<RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<ArrowRight size={14} />}
              onClick={() => navigate(`/learning-path?day=${currentDay}`)}
            >
              {completedDays === 0 ? 'Start Day 01' : `Continue Day ${currentDay}`}
            </Button>
          </>
        }
      />

      {error && (
        <div className="p-3 bg-[#F5F5F5] border border-[#111111] rounded-[6px] text-xs text-[#111111] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
          <button type="button" onClick={loadWorkspaceOverview} className="underline font-mono">
            Retry
          </button>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-mono uppercase text-[#737373] mb-1">
              Curriculum Progress
            </div>
            <div className="text-2xl font-bold text-[#111111] font-mono">
              {isLoading ? '—' : `${completedDays} / 72`}
            </div>
          </div>
          <div className="mt-3">
            <ProgressBar value={completionPercent} showPercent={false} size="sm" />
            <span className="text-[11px] font-mono text-[#737373] mt-1.5 block">
              {completionPercent}% completed
            </span>
          </div>
        </Card>

        <Card className="flex flex-col justify-between">
          <div className="text-[11px] font-mono uppercase text-[#737373] mb-1">
            Lab Submissions
          </div>
          <div className="text-2xl font-bold text-[#111111] font-mono">
            {isLoading ? '—' : submissionsCount}
          </div>
          <span className="text-xs text-[#737373] mt-2">Practical artifacts submitted</span>
        </Card>

        <Card className="flex flex-col justify-between">
          <div className="text-[11px] font-mono uppercase text-[#737373] mb-1">
            Portfolio Projects
          </div>
          <div className="text-2xl font-bold text-[#111111] font-mono">
            {isLoading ? '—' : projectsCount}
          </div>
          <span className="text-xs text-[#737373] mt-2">Documented builds</span>
        </Card>

        <Card className="flex flex-col justify-between">
          <div className="text-[11px] font-mono uppercase text-[#737373] mb-1">
            Notes &amp; Tasks
          </div>
          <div className="text-2xl font-bold text-[#111111] font-mono">
            {isLoading ? '—' : `${notesCount} / ${tasksCount}`}
          </div>
          <span className="text-xs text-[#737373] mt-2">Saved notes / active tasks</span>
        </Card>
      </div>

      {/* Primary Next Step */}
      <Card className="border-[#111111]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge variant="solid" size="sm">NEXT STEP</Badge>
              <span className="text-xs font-mono text-[#737373]">
                Week {progress?.currentWeekNumber || 1} • Day {currentDay} of 72
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#111111]">
              {progress?.todayTopic || 'Linux Kernel, Shell Hierarchy & POSIX Filesystem Navigation'}
            </h2>
            <p className="text-xs text-[#525252] max-w-2xl leading-relaxed">
              {progress?.todayObjective || 'Start your first daily lesson to build momentum across the 12-week Cloud & DevOps roadmap.'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="primary"
              size="md"
              icon={<CheckCircle2 size={15} />}
              onClick={() => navigate(`/learning-path?day=${currentDay}`)}
            >
              Open Lesson
            </Button>
          </div>
        </div>
      </Card>

      {/* Quick Sections */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/home" className="block group">
          <Card variant="interactive" className="h-full flex flex-col justify-between">
            <div>
              <BookOpen size={18} className="text-[#111111] mb-3" />
              <h3 className="font-bold text-sm text-[#111111]">Daily Home</h3>
              <p className="text-xs text-[#737373] mt-1">
                Today&apos;s focus, upcoming lesson, and personal checklist.
              </p>
            </div>
            <span className="text-xs font-mono text-[#111111] mt-4 inline-flex items-center gap-1 group-hover:underline">
              Open Home <ArrowRight size={12} />
            </span>
          </Card>
        </Link>

        <Link to="/practical-labs" className="block group">
          <Card variant="interactive" className="h-full flex flex-col justify-between">
            <div>
              <Terminal size={18} className="text-[#111111] mb-3" />
              <h3 className="font-bold text-sm text-[#111111]">Practical Labs</h3>
              <p className="text-xs text-[#737373] mt-1">
                12 hands-on labs with evidence &amp; screenshot uploads.
              </p>
            </div>
            <span className="text-xs font-mono text-[#111111] mt-4 inline-flex items-center gap-1 group-hover:underline">
              View Labs <ArrowRight size={12} />
            </span>
          </Card>
        </Link>

        <Link to="/projects" className="block group">
          <Card variant="interactive" className="h-full flex flex-col justify-between">
            <div>
              <FolderGit2 size={18} className="text-[#111111] mb-3" />
              <h3 className="font-bold text-sm text-[#111111]">Projects</h3>
              <p className="text-xs text-[#737373] mt-1">
                Document architecture, repositories, and live demos.
              </p>
            </div>
            <span className="text-xs font-mono text-[#111111] mt-4 inline-flex items-center gap-1 group-hover:underline">
              Manage Projects <ArrowRight size={12} />
            </span>
          </Card>
        </Link>

        <Link to="/my-skills" className="block group">
          <Card variant="interactive" className="h-full flex flex-col justify-between">
            <div>
              <Award size={18} className="text-[#111111] mb-3" />
              <h3 className="font-bold text-sm text-[#111111]">Skills &amp; Notes</h3>
              <p className="text-xs text-[#737373] mt-1">
                Update competency levels and record engineering notes.
              </p>
            </div>
            <span className="text-xs font-mono text-[#111111] mt-4 inline-flex items-center gap-1 group-hover:underline">
              Open Matrix <ArrowRight size={12} />
            </span>
          </Card>
        </Link>
      </div>

      {/* Direct link to Progress & Notes */}
      <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[#737373]">
        <Link to="/my-notes" className="inline-flex items-center gap-1.5 hover:text-[#111111] underline">
          <FileText size={13} />
          <span>Open Notes, Doubts &amp; Reflections</span>
        </Link>
        <Link to="/progress" className="inline-flex items-center gap-1.5 hover:text-[#111111] underline">
          <span>View Detailed Progress Analytics</span>
        </Link>
      </div>

      {/* Owner-Only Application Mode Settings */}
      <OwnerModeSettingsCard />
    </div>
  );
};
