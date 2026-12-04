import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, CheckCircle2, FolderGit2, Award, AlertCircle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { PageHeader } from '../components/ui/PageHeader';
import { LoadingState } from '../components/ui/LoadingState';
import { api, ProgressSummaryResponse } from '../services/api';

export const ProgressPage: React.FC = () => {
  const [summary, setSummary] = useState<ProgressSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProgress = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getProgressSummary();
      setSummary(data);
    } catch (err: any) {
      setError(err.message || 'Unable to load learning progress.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  if (isLoading && !summary) {
    return <LoadingState message="Loading progress records..." />;
  }

  const weeks = summary?.weeks || [];
  const phaseProjects = summary?.phaseProjects || [];
  const skills = summary?.skills || [];
  const separated = summary?.separatedMetrics;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Progress"
        description="Phase-by-phase curriculum completion, final projects, and domain skill status."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={loadProgress}
            disabled={isLoading}
            icon={<RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />}
          >
            Refresh
          </Button>
        }
      />

      {error && (
        <div className="p-3 bg-[#F5F5F5] border border-[#111111] rounded-[6px] text-xs text-[#111111] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
          <button type="button" onClick={loadProgress} className="underline font-mono">
            Retry
          </button>
        </div>
      )}

      {/* Concise Milestone Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card padding="sm">
          <div className="text-[11px] font-mono text-[#737373]">Lessons Completed</div>
          <div className="text-lg font-bold font-mono text-[#111111] mt-0.5">
            {summary?.daysCompleted || 0} / {summary?.daysTotal || 72}
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-[11px] font-mono text-[#737373]">Phases Completed</div>
          <div className="text-lg font-bold font-mono text-[#111111] mt-0.5">
            {separated?.phasesCompleted ?? weeks.filter((w) => w.completionPercent === 100).length} / {weeks.length || 12}
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-[11px] font-mono text-[#737373]">Final Projects</div>
          <div className="text-lg font-bold font-mono text-[#111111] mt-0.5">
            {separated?.finalProjectsCompleted ?? phaseProjects.filter((p) => p.status === 'Completed' || p.status === 'Submitted to GitHub').length} / {weeks.length || 12}
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-[11px] font-mono text-[#737373]">GitHub Submissions</div>
          <div className="text-lg font-bold font-mono text-[#111111] mt-0.5">
            {separated?.githubSubmissions ?? phaseProjects.filter((p) => p.status === 'Submitted to GitHub' && p.github_url).length}
          </div>
        </Card>
      </div>

      {/* 12-Phase Roadmap Breakdown */}
      <section className="space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#111111] flex items-center gap-1.5">
          <CheckCircle2 size={14} />
          <span>Phase Completion (Weeks 1–12)</span>
        </h2>

        <Card padding="none" className="divide-y divide-[#E5E5E5]">
          {weeks.map((week) => {
            const pp = phaseProjects.find((p) => p.week_id === week.id);
            const pct = week.completionPercent || 0;
            return (
              <div key={week.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-[#737373]">
                      Week {week.week_number}
                    </span>
                    <span className="text-sm font-semibold text-[#111111] truncate">
                      {week.title}
                    </span>
                  </div>
                  <div className="mt-2 max-w-md">
                    <ProgressBar value={pct} showPercent={false} size="sm" />
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-mono text-[#525252]">
                    {week.daysCompleted || 0}/{week.daysTotal || 6} days ({pct}%)
                  </span>
                  <Badge variant={pp?.status === 'Submitted to GitHub' ? 'solid' : 'outline'} size="sm">
                    {pp?.status || 'Not Started'}
                  </Badge>
                </div>
              </div>
            );
          })}
        </Card>
      </section>

      {/* Final Project GitHub Links */}
      {phaseProjects.some((p) => p.github_url) && (
        <section className="space-y-3">
          <h2 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#111111] flex items-center gap-1.5">
            <FolderGit2 size={14} />
            <span>Submitted Phase Repositories</span>
          </h2>
          <Card padding="none" className="divide-y divide-[#E5E5E5]">
            {phaseProjects
              .filter((p) => p.github_url)
              .map((p) => (
                <div key={p.id} className="p-3.5 flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#111111] truncate">{p.title}</span>
                  <a
                    href={p.github_url as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono underline text-[#111111] shrink-0"
                  >
                    View GitHub
                  </a>
                </div>
              ))}
          </Card>
        </section>
      )}

      {/* Domain Skills Summary */}
      <section className="space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#111111] flex items-center gap-1.5">
          <Award size={14} />
          <span>Skill Domains ({skills.length})</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {skills.map((skill) => (
            <Card key={skill.id} padding="sm" className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#111111] truncate">{skill.name}</div>
                <div className="text-[11px] text-[#737373] truncate">{skill.category}</div>
              </div>
              <Badge variant="subtle" size="sm">
                {skill.proficiency_level}
              </Badge>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};
