import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Flame,
  Award,
  FolderGit2,
  Clock,
  RefreshCw,
  ExternalLink,
  Github,
  ArrowUpRight
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Button } from '../components/ui/Button';
import { api, ProgressSummaryResponse } from '../services/api';

export const ProgressPage: React.FC = () => {
  const [data, setData] = useState<ProgressSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string>('Just now');

  const loadProgressData = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    setDbError(null);

    try {
      const summary = await api.getProgressSummary();
      setData(summary);
      setLastRefreshedAt(new Date().toLocaleTimeString());
    } catch (err: any) {
      setDbError(err.message || 'Failed to load progress summary.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Initial load + Real-time auto-refresh polling every 8 seconds
  useEffect(() => {
    loadProgressData();

    const interval = setInterval(() => {
      loadProgressData(true);
    }, 8000);

    return () => clearInterval(interval);
  }, [loadProgressData]);

  if (isLoading && !data) {
    return (
      <div className="p-16 text-center border border-[#E5E5E5] rounded-[6px] bg-[#F5F5F5]">
        <div className="w-6 h-6 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-xs font-mono uppercase text-[#737373]">Calculating real database progress metrics...</p>
      </div>
    );
  }

  const progress = data?.progress;
  const weeks = data?.weeks || [];
  const daysTotal = data?.daysTotal || 72;
  const daysCompleted = data?.daysCompleted || 0;
  const completionPercent = progress?.completionPercentage || 0;
  const streak = progress?.currentStreak || 0;
  const projects = data?.projects || [];
  const skills = data?.skills || [];
  const assessments = data?.assessments || [];
  const history = data?.history || [];
  const activities = data?.activities || [];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E5E5]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 size={16} className="text-[#111111]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#737373]">
              Database Velocity & Milestones
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Curriculum Progress & Engineering Outcomes
          </h1>
          <p className="text-sm text-[#737373] mt-1 max-w-2xl">
            Live metrics calculated from PostgreSQL database records tracking 72-day syllabus coverage, practical labs, and architecture projects.
          </p>
        </div>

        {/* Sync Controls */}
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] text-right shrink-0">
            <div className="text-[11px] font-mono uppercase text-[#737373]">Sync Status</div>
            <div className="text-xs font-bold text-[#111111] font-mono flex items-center justify-end gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111] animate-pulse"></span>
              <span>Live DB ({lastRefreshedAt})</span>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => loadProgressData(true)}
            disabled={isRefreshing}
            className="h-11 border-[#E5E5E5] hover:border-[#111111] text-xs font-mono shrink-0"
          >
            <RefreshCw size={13} className={isRefreshing ? 'animate-spin mr-1.5' : 'mr-1.5'} />
            <span>Sync</span>
          </Button>
        </div>
      </div>

      {dbError && (
        <div className="p-3.5 bg-[#FFFFFF] border border-[#111111] rounded-[6px] text-xs text-[#111111]">
          {dbError}
        </div>
      )}

      {daysCompleted === 0 && (
        <div className="p-4 bg-[#FAFAFA] border border-[#111111] rounded-[6px] flex items-center gap-3">
          <BarChart3 size={18} className="text-[#111111] shrink-0" />
          <div className="text-xs text-[#404040]">
            <p className="font-semibold text-[#111111]">
              Your progress will appear here as you learn.
            </p>
            <p className="text-[#737373]">
              0 of 72 days completed (0%). Complete lessons on the Learning Path to generate syllabus velocity analytics and competency metrics.
            </p>
          </div>
        </div>
      )}

      {/* Primary 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Overall Syllabus Completion */}
        <Card>
          <div className="flex items-center justify-between text-xs text-[#737373] mb-2 font-mono">
            <span>Overall Progress</span>
            <span>Week {progress?.currentWeekNumber || 1}/12</span>
          </div>
          <div className="text-3xl font-bold text-[#111111] font-mono mb-2">
            {completionPercent}%
          </div>
          <ProgressBar value={completionPercent} showPercent={false} size="sm" />
          <span className="text-[11px] font-mono text-[#737373] mt-2 block">
            {daysCompleted} of {daysTotal} days completed
          </span>
        </Card>

        {/* Metric 2: Learning Streak */}
        <Card>
          <div className="flex items-center justify-between text-xs text-[#737373] mb-2 font-mono">
            <span>Learning Streak</span>
            <Flame size={14} className="text-[#111111]" />
          </div>
          <div className="text-3xl font-bold text-[#111111] font-mono mb-2">
            {streak} <span className="text-sm font-normal text-[#737373]">Days Active</span>
          </div>
          <div className="h-2 bg-[#F5F5F5] rounded-full overflow-hidden flex gap-1">
            {[...Array(9)].map((_, i) => (
              <div
                key={i}
                className={`flex-1 rounded-full ${i < streak ? 'bg-[#111111]' : 'bg-[#E5E5E5]'}`}
              />
            ))}
          </div>
          <span className="text-[11px] font-mono text-[#737373] mt-2 block">
            Active daily engineering momentum
          </span>
        </Card>

        {/* Metric 3: Portfolio Projects */}
        <Card>
          <div className="flex items-center justify-between text-xs text-[#737373] mb-2 font-mono">
            <span>Portfolio Projects</span>
            <FolderGit2 size={14} className="text-[#111111]" />
          </div>
          <div className="text-3xl font-bold text-[#111111] font-mono mb-2">
            {data?.projectStats.completed || 0}{' '}
            <span className="text-sm font-normal text-[#737373]">/ {projects.length} Completed</span>
          </div>
          <ProgressBar
            value={projects.length > 0 ? Math.round(((data?.projectStats.completed || 0) / projects.length) * 100) : 0}
            showPercent={false}
            size="sm"
          />
          <span className="text-[11px] font-mono text-[#737373] mt-2 block">
            {data?.projectStats.inProgress || 0} active, {data?.projectStats.planned || 0} planned
          </span>
        </Card>

        {/* Metric 4: Skills Competency */}
        <Card>
          <div className="flex items-center justify-between text-xs text-[#737373] mb-2 font-mono">
            <span>Avg Competency</span>
            <Award size={14} className="text-[#111111]" />
          </div>
          <div className="text-3xl font-bold text-[#111111] font-mono mb-2">
            {data?.skillStats.avgProficiency || 0}%
          </div>
          <ProgressBar value={data?.skillStats.avgProficiency || 0} showPercent={false} size="sm" />
          <span className="text-[11px] font-mono text-[#737373] mt-2 block">
            {skills.length} technical domains verified
          </span>
        </Card>
      </div>

      {/* =========================================================================
          SIMPLE BLACK-AND-WHITE CHARTS
          ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Minimalist Weekly Completion Bar Chart */}
        <Card className="border-[#E5E5E5]">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5] mb-4">
            <div>
              <h3 className="font-bold text-sm text-[#111111]">
                Weekly Syllabus Completion
              </h3>
              <p className="text-[11px] font-mono text-[#737373]">
                Completed days per week (Target: 6 days/week)
              </p>
            </div>
            <span className="text-xs font-mono text-[#111111] font-semibold">
              12-Week Curve
            </span>
          </div>

          <div className="pt-2">
            {/* SVG Monochrome Bar Chart */}
            <div className="h-44 w-full flex items-end justify-between gap-2 px-2 border-b border-[#111111]">
              {weeks.map((w) => {
                const heightPercent = Math.max((w.daysCompleted / 6) * 100, 6);
                return (
                  <div key={w.id} className="flex-1 flex flex-col items-center h-full justify-end group">
                    <span className="text-[10px] font-mono text-[#737373] mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {w.daysCompleted}/6
                    </span>
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full max-w-[24px] rounded-t-[2px] transition-all ${
                        w.daysCompleted === 6
                          ? 'bg-[#111111]'
                          : w.daysCompleted > 0
                          ? 'bg-[#555555]'
                          : 'bg-[#E5E5E5]'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            {/* X-Axis Labels */}
            <div className="flex justify-between items-center text-[10px] font-mono text-[#737373] pt-2 px-1">
              {weeks.map((w) => (
                <span key={w.id} className="flex-1 text-center font-medium">
                  W{w.week_number}
                </span>
              ))}
            </div>
          </div>
        </Card>

        {/* Chart 2: 72-Day Micro Milestones Grid */}
        <Card className="border-[#E5E5E5]">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5] mb-4">
            <div>
              <h3 className="font-bold text-sm text-[#111111]">
                72-Day Curriculum Matrix
              </h3>
              <p className="text-[11px] font-mono text-[#737373]">
                Daily completion index (12 Weeks × 6 Days)
              </p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-mono text-[#737373]">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-[#111111] rounded-[2px]"></span> Done
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 border border-[#111111] rounded-[2px]"></span> Active
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[2px]"></span> Pending
              </span>
            </div>
          </div>

          {/* Matrix Grid */}
          <div className="grid grid-cols-12 gap-1.5 pt-2">
            {weeks.map((w) => (
              <div key={w.id} className="space-y-1.5 flex flex-col items-center">
                <span className="text-[10px] font-mono text-[#737373]">
                  W{w.week_number}
                </span>
                {[1, 2, 3, 4, 5, 6].map((dayNum) => {
                  const isDone = dayNum <= w.daysCompleted;
                  const isActive = !isDone && w.status === 'In Progress' && dayNum === w.daysCompleted + 1;

                  return (
                    <div
                      key={dayNum}
                      title={`Week ${w.week_number}, Day ${dayNum}`}
                      className={`w-full aspect-square rounded-[2px] transition-all ${
                        isDone
                          ? 'bg-[#111111]'
                          : isActive
                          ? 'border border-[#111111] bg-[#FFFFFF]'
                          : 'bg-[#F5F5F5] border border-[#E5E5E5]'
                      }`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* =========================================================================
          SECTION 2: WEEKLY COMPLETION BREAKDOWN (12 WEEKS)
          ========================================================================= */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
          <div>
            <h2 className="text-lg font-bold text-[#111111]">
              Weekly Curriculum Coverage
            </h2>
            <p className="text-xs text-[#737373]">
              All 12 learning weeks with real-time day counts, outcomes, and assessment status
            </p>
          </div>
          <span className="text-xs font-mono text-[#737373]">
            {weeks.filter((w) => w.status === 'Completed').length} of 12 Completed
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {weeks.map((week) => (
            <Card key={week.id} className="border-[#E5E5E5] hover:border-[#111111] transition-all space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono uppercase text-[#737373]">
                    Week {week.week_number.toString().padStart(2, '0')}
                  </span>
                  <h3 className="font-bold text-sm text-[#111111] mt-0.5">
                    {week.title}
                  </h3>
                </div>
                <Badge
                  variant={
                    week.status === 'Completed'
                      ? 'solid'
                      : week.status === 'In Progress'
                      ? 'subtle'
                      : 'code'
                  }
                  size="sm"
                >
                  {week.status}
                </Badge>
              </div>

              <p className="text-xs text-[#525252] leading-relaxed line-clamp-2">
                {week.theme} — {week.summary}
              </p>

              <div>
                <div className="flex justify-between items-center text-xs font-mono text-[#737373] mb-1">
                  <span>Days Completed</span>
                  <span className="font-bold text-[#111111]">{week.daysCompleted} / 6</span>
                </div>
                <ProgressBar value={week.completionPercent} showPercent={false} size="sm" />
              </div>

              {week.weekly_project_title && (
                <div className="pt-2 border-t border-[#E5E5E5] text-[11px] font-mono text-[#737373] truncate">
                  <span className="text-[#111111] font-semibold">Project:</span> {week.weekly_project_title}
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>

      {/* =========================================================================
          SECTION 3: CURRENT SKILLS & PRACTICAL PROJECTS
          ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Current Skills Summary */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
            <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2">
              <Award size={17} />
              <span>Skills Competency Summary</span>
            </h2>
            <span className="text-xs font-mono text-[#737373]">
              12 Tracked Domains
            </span>
          </div>

          <div className="space-y-3">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="p-3.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] space-y-2 hover:border-[#111111] transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-[#111111]">{skill.name}</span>
                    <Badge variant="subtle" size="sm" className="text-[10px]">
                      {skill.category}
                    </Badge>
                  </div>
                  <Badge variant="solid" size="sm" className="text-[10px]">
                    {skill.proficiency_level}
                  </Badge>
                </div>

                {skill.practical_evidence && (
                  <p className="text-[11px] text-[#555555] font-mono line-clamp-1">
                    {skill.practical_evidence}
                  </p>
                )}

                <div>
                  <div className="flex justify-between text-[10px] font-mono text-[#737373] mb-1">
                    <span>Proficiency</span>
                    <span>{skill.proficiency_percentage}%</span>
                  </div>
                  <ProgressBar value={skill.proficiency_percentage} showPercent={false} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Practical Projects Summary */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
            <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2">
              <FolderGit2 size={17} />
              <span>Portfolio Projects</span>
            </h2>
            <span className="text-xs font-mono text-[#737373]">
              {projects.length} Deliverables
            </span>
          </div>

          <div className="space-y-3">
            {projects.length === 0 ? (
              <div className="p-8 text-center border border-[#E5E5E5] rounded-[6px] text-xs font-mono text-[#737373]">
                No projects added yet.
              </div>
            ) : (
              projects.map((proj) => (
              <div
                key={proj.id}
                className="p-3.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] space-y-2.5 hover:border-[#111111] transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-xs text-[#111111]">{proj.title}</h3>
                    <span className="text-[10px] font-mono text-[#737373]">{proj.category}</span>
                  </div>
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
                </div>

                <p className="text-xs text-[#525252] line-clamp-2">
                  {proj.description}
                </p>

                <div>
                  <div className="flex justify-between text-[10px] font-mono text-[#737373] mb-1">
                    <span>Deliverable Completion</span>
                    <span>{proj.completion_percentage}%</span>
                  </div>
                  <ProgressBar value={proj.completion_percentage} showPercent={false} size="sm" />
                </div>

                <div className="flex items-center gap-2 pt-1 border-t border-[#E5E5E5]">
                  {proj.github_url && (
                    <a
                      href={proj.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-mono text-[#111111] inline-flex items-center gap-1 hover:underline"
                    >
                      <Github size={11} />
                      <span>Code Repo</span>
                      <ArrowUpRight size={10} />
                    </a>
                  )}
                  {proj.live_demo_url && (
                    <a
                      href={proj.live_demo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-mono text-[#737373] inline-flex items-center gap-1 hover:text-[#111111] ml-2"
                    >
                      <ExternalLink size={11} />
                      <span>Live Demo</span>
                    </a>
                  )}
                </div>
              </div>
            )))}
          </div>
        </div>
      </div>

      {/* =========================================================================
          SECTION 4: WEEKLY PRACTICAL ASSESSMENT RESULTS
          ========================================================================= */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
          <div>
            <h2 className="text-lg font-bold text-[#111111]">
              Weekly Practical Assessment Results
            </h2>
            <p className="text-xs text-[#737373]">
              Weighted academic scoring: Concepts (15%), Practical (50%), Troubleshooting (20%), Documentation (15%)
            </p>
          </div>
          <span className="text-xs font-mono text-[#737373]">
            {assessments.filter((a) => a.result).length} Evaluated
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assessments.map((assess) => {
            const result = assess.result;
            return (
              <Card key={assess.id} className="border-[#E5E5E5] space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono uppercase text-[#737373]">
                      {assess.week_id ? assess.week_id.replace('_', ' ').toUpperCase() : 'ASSESSMENT'}
                    </span>
                    <h3 className="font-bold text-sm text-[#111111] mt-0.5">
                      {assess.title}
                    </h3>
                  </div>
                  {result ? (
                    <Badge variant="solid" size="sm">
                      Grade {result.grade} ({result.score}%)
                    </Badge>
                  ) : (
                    <Badge variant="code" size="sm">
                      Pending
                    </Badge>
                  )}
                </div>

                {result ? (
                  <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] space-y-1.5 text-xs font-mono">
                    <div className="flex justify-between text-[#444444]">
                      <span>Concepts (15%):</span>
                      <span className="font-bold text-[#111111]">{result.concepts_score}%</span>
                    </div>
                    <div className="flex justify-between text-[#444444]">
                      <span>Practical (50%):</span>
                      <span className="font-bold text-[#111111]">{result.practical_score}%</span>
                    </div>
                    <div className="flex justify-between text-[#444444]">
                      <span>Troubleshooting (20%):</span>
                      <span className="font-bold text-[#111111]">{result.troubleshooting_score}%</span>
                    </div>
                    <div className="flex justify-between text-[#444444]">
                      <span>Documentation (15%):</span>
                      <span className="font-bold text-[#111111]">{result.documentation_score}%</span>
                    </div>
                    {result.professor_feedback && (
                      <div className="pt-2 mt-2 border-t border-[#E5E5E5] text-[11px] text-[#222222]">
                        <span className="text-[#737373]">Mentor Feedback:</span> {result.professor_feedback}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 text-center border border-dashed border-[#E5E5E5] rounded-[6px] text-xs font-mono text-[#737373]">
                    Assessment scheduled for completion at conclusion of week.
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          SECTION 5: LEARNING HISTORY & RECENT ACTIVITIES
          ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chronological Learning History */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
            <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2">
              <Clock size={17} />
              <span>Learning History</span>
            </h2>
            <span className="text-xs font-mono text-[#737373]">
              Chronological Audit Log
            </span>
          </div>

          {history.length === 0 ? (
            <div className="p-8 text-center border border-[#E5E5E5] rounded-[6px] text-xs font-mono text-[#737373]">
              No activity yet
            </div>
          ) : (
            <div className="relative pl-6 space-y-4 border-l border-[#111111]">
              {history.slice(0, 10).map((item, idx) => (
                <div key={idx} className="relative group">
                  {/* Dot */}
                  <span className="absolute -left-[31px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#111111] border-2 border-[#FFFFFF]" />
                  <div>
                    <span className="text-[10px] font-mono text-[#737373]">
                      {new Date(item.timestamp).toLocaleString()}
                    </span>
                    <h4 className="font-bold text-xs text-[#111111] mt-0.5">
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-[#555555] font-mono mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recently Completed Activities */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E5]">
            <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2">
              <CheckCircle2 size={17} />
              <span>Recently Completed Activities</span>
            </h2>
            <span className="text-xs font-mono text-[#737373]">
              Real-time Database Events
            </span>
          </div>

          {activities.length === 0 ? (
            <div className="p-8 text-center border border-[#E5E5E5] rounded-[6px] text-xs font-mono text-[#737373]">
              No activity yet
            </div>
          ) : (
            <div className="space-y-2.5">
              {activities.slice(0, 8).map((act) => (
                <div
                  key={act.id}
                  className="p-3 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] flex items-start justify-between gap-3 hover:border-[#111111] transition-all"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="code" size="sm" className="text-[10px]">
                        {act.activity_type}
                      </Badge>
                      <h4 className="font-bold text-xs text-[#111111]">{act.title}</h4>
                    </div>
                    {act.description && (
                      <p className="text-[11px] text-[#555555] leading-relaxed">
                        {act.description}
                      </p>
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-[#737373] shrink-0">
                    {new Date(act.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
