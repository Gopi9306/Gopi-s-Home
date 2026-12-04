import React, { useState } from 'react';
import {
  X,
  FolderGit2,
  CheckCircle2,
  Square,
  CheckSquare,
  Github,
  ExternalLink,
  AlertCircle,
  Clock
} from 'lucide-react';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Textarea } from './ui/FormControls';
import { api, LearningWeekItem, LearningDayItem, PhaseProjectItem } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface PhaseFinalProjectModalProps {
  week: LearningWeekItem;
  weekDays: LearningDayItem[];
  phaseProject?: PhaseProjectItem | null;
  onClose: () => void;
  onSaved: () => void;
}

const GITHUB_REPO_REGEX = /^https:\/\/(www\.)?github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/i;

const DEFAULT_CHECKLIST = [
  'All 6 phase topics integrated into one working solution locally',
  'All services/commands tested and verified with expected output',
  'Created a dedicated GitHub repository for this phase project',
  'Uploaded project files and wrote a clear README.md with screenshots/docs',
];

export const PhaseFinalProjectModal: React.FC<PhaseFinalProjectModalProps> = ({
  week,
  weekDays,
  phaseProject,
  onClose,
  onSaved,
}) => {
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';

  const parseChecklist = (): boolean[] => {
    try {
      const parsed = JSON.parse(phaseProject?.checklist_json || '[]');
      if (Array.isArray(parsed) && parsed.length === DEFAULT_CHECKLIST.length) {
        return parsed.map(Boolean);
      }
    } catch {}
    return DEFAULT_CHECKLIST.map(() => false);
  };

  const [status, setStatus] = useState<PhaseProjectItem['status']>(
    phaseProject?.status || 'Not Started'
  );
  const [githubUrl, setGithubUrl] = useState<string>(phaseProject?.github_url || '');
  const [notes, setNotes] = useState<string>(phaseProject?.notes || '');
  const [checklist, setChecklist] = useState<boolean[]>(parseChecklist);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const skillsDemonstrated = Array.from(
    new Set(weekDays.map((d) => d.focus_area).filter(Boolean))
  );

  const toggleChecklistItem = (idx: number) => {
    if (!isOwner) return;
    setChecklist((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const handleSave = async (targetStatus?: PhaseProjectItem['status']) => {
    if (!isOwner) return;
    const nextStatus = targetStatus || status;
    const trimmedUrl = githubUrl.trim();

    if (trimmedUrl && !GITHUB_REPO_REGEX.test(trimmedUrl)) {
      setError('Please enter a valid GitHub repository URL (e.g. https://github.com/username/repository).');
      return;
    }

    if (nextStatus === 'Submitted to GitHub') {
      if (status !== 'Completed' && status !== 'Submitted to GitHub' && !checklist[0]) {
        // Allow explicit submission if URL is valid, or require Completed status first
      }
      if (!trimmedUrl) {
        setError('Enter a valid GitHub repository URL before submitting to GitHub.');
        return;
      }
    }

    setError(null);
    setSuccess(null);
    setIsSaving(true);

    try {
      await api.updatePhaseProject(week.id, {
        title: week.weekly_project_title || `Week ${week.week_number} Final Project`,
        status: nextStatus,
        github_url: trimmedUrl,
        checklist_json: checklist,
        notes: notes.trim(),
      });
      setStatus(nextStatus);
      setSuccess(
        nextStatus === 'Submitted to GitHub'
          ? 'Final project submitted to GitHub and saved.'
          : `Final project saved (${nextStatus}).`
      );
      onSaved();
    } catch (err: any) {
      setError(err.message || 'Failed to save final project.');
    } finally {
      setIsSaving(false);
    }
  };

  const canSubmitToGithub = status === 'Completed' || status === 'Submitted to GitHub';

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Top Bar */}
        <div className="p-4 border-b border-[#E5E5E5] bg-[#FAFAFA] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <FolderGit2 size={17} className="text-[#111111] shrink-0" />
            <span className="font-mono text-xs font-bold uppercase text-[#111111] truncate">
              Phase {week.week_number} Final Project
            </span>
            <Badge
              variant={
                status === 'Submitted to GitHub' || status === 'Completed'
                  ? 'solid'
                  : status === 'In Progress'
                  ? 'subtle'
                  : 'outline'
              }
              size="sm"
            >
              {status}
            </Badge>
          </div>
          <button
            type="button"
            aria-label="Close final project modal"
            onClick={onClose}
            className="p-1 rounded-[4px] text-[#525252] hover:text-[#111111] hover:bg-[#E5E5E5]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-[#111111]">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#111111]">
              {week.weekly_project_title || `Week ${week.week_number}: ${week.title}`}
            </h2>
            <p className="text-xs sm:text-sm text-[#525252] mt-1.5 leading-relaxed">
              {week.weekly_project_desc || week.summary}
            </p>
          </div>

          {error && (
            <div role="alert" className="p-3 bg-[#F5F5F5] border border-[#111111] rounded-[6px] text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-[#111111] text-[#FFFFFF] rounded-[6px] text-xs font-mono flex items-center gap-2">
              <CheckCircle2 size={14} className="shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* Skills & Required Tools */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px]">
              <div className="text-[11px] font-mono uppercase font-semibold text-[#525252] mb-2">
                Skills Demonstrated
              </div>
              <div className="flex flex-wrap gap-1.5">
                {skillsDemonstrated.map((skill, idx) => (
                  <Badge key={idx} variant="outline" size="sm" className="bg-[#FFFFFF]">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="p-3.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px]">
              <div className="text-[11px] font-mono uppercase font-semibold text-[#525252] mb-2">
                Required Tools &amp; Technologies
              </div>
              <p className="text-xs text-[#111111] font-medium">{week.theme}</p>
              <p className="text-[11px] text-[#525252] mt-1">
                Covers Days {(week.week_number - 1) * 6 + 1}–{week.week_number * 6}
              </p>
            </div>
          </div>

          {/* Requirements & Implementation Steps */}
          <div className="p-4 border border-[#E5E5E5] rounded-[6px] space-y-3">
            <div className="text-[11px] font-mono uppercase font-semibold text-[#111111]">
              Project Requirements &amp; Implementation Steps
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#404040]">
              {weekDays.map((d) => (
                <li key={d.id}>
                  <span className="font-semibold text-[#111111]">Day {d.global_day_number}:</span>{' '}
                  {d.mini_project || d.practical_exercise || d.title}
                </li>
              ))}
            </ol>
            <div className="pt-2 border-t border-[#E5E5E5] text-xs text-[#525252]">
              <span className="font-semibold text-[#111111]">Expected Output: </span>
              A reproducible, tested solution combining all {weekDays.length} phase components, documented in a clear <code className="font-mono text-[#111111]">README.md</code> with verification screenshots.
            </div>
          </div>

          {/* Completion Checklist */}
          <div className="p-4 border border-[#E5E5E5] rounded-[6px] space-y-2.5">
            <div className="text-[11px] font-mono uppercase font-semibold text-[#111111]">
              Completion Checklist
            </div>
            <div className="space-y-2">
              {DEFAULT_CHECKLIST.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="checkbox"
                  aria-checked={checklist[idx]}
                  disabled={!isOwner}
                  onClick={() => toggleChecklistItem(idx)}
                  className="w-full flex items-center gap-2.5 text-left text-xs text-[#111111] disabled:cursor-default"
                >
                  {checklist[idx] ? (
                    <CheckSquare size={16} className="text-[#111111] shrink-0" />
                  ) : (
                    <Square size={16} className="text-[#737373] shrink-0" />
                  )}
                  <span className={checklist[idx] ? 'line-through text-[#737373]' : ''}>{item}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Project Status & GitHub Submission Workflow */}
          <div className="p-4 bg-[#FAFAFA] border border-[#111111] rounded-[6px] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold uppercase text-[#111111]">
                Project Status &amp; GitHub Submission
              </span>
              {phaseProject?.id && (
                <span className="text-[11px] font-mono text-[#525252]">
                  ID: {phaseProject.id} • Phase: {week.id}
                </span>
              )}
            </div>

            {isOwner ? (
              <>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-[#525252] mb-1.5">
                    1. Update Project Status
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(['Not Started', 'In Progress', 'Completed', 'Submitted to GitHub'] as const).map((st) => {
                      const disabledOption = st === 'Submitted to GitHub' && !canSubmitToGithub;
                      return (
                        <button
                          key={st}
                          type="button"
                          disabled={disabledOption || isSaving}
                          onClick={() => setStatus(st)}
                          className={`px-2.5 py-2 rounded-[6px] text-xs font-medium border transition-colors ${
                            status === st
                              ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                              : disabledOption
                              ? 'bg-[#F5F5F5] text-[#A3A3A3] border-[#E5E5E5] cursor-not-allowed'
                              : 'bg-[#FFFFFF] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                  {!canSubmitToGithub && (
                    <p className="text-[11px] text-[#525252] mt-1.5">
                      Mark the project as <strong>Completed</strong> first, then upload to GitHub and submit your repository URL below.
                    </p>
                  )}
                </div>

                {/* GitHub Submission Steps & URL Field */}
                <div className="pt-3 border-t border-[#E5E5E5] space-y-3">
                  <div className="text-xs text-[#525252] space-y-1">
                    <p className="font-semibold text-[#111111]">GitHub Submission Steps (After Completing):</p>
                    <p>1. Create a GitHub repository · 2. Upload project files · 3. Write README.md · 4. Add screenshots/docs · 5. Submit URL below.</p>
                  </div>

                  <Input
                    label="GitHub Repository URL"
                    placeholder="https://github.com/username/phase-final-project"
                    value={githubUrl}
                    disabled={!canSubmitToGithub || isSaving}
                    onChange={(e) => {
                      setGithubUrl(e.target.value);
                      if (error) setError(null);
                    }}
                  />

                  <Textarea
                    label="Implementation Notes (Optional)"
                    rows={2}
                    placeholder="Summary of architecture, testing results, or README highlights..."
                    value={notes}
                    disabled={isSaving}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </>
            ) : (
              <div className="space-y-2 text-xs">
                <p className="text-[#525252]">
                  <span className="font-semibold text-[#111111]">Current Status: </span>
                  {status}
                </p>
                {githubUrl ? (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#111111] text-[#FFFFFF] rounded-[6px] font-mono text-xs"
                  >
                    <Github size={13} />
                    <span>{githubUrl}</span>
                    <ExternalLink size={11} />
                  </a>
                ) : (
                  <p className="text-[#737373] font-mono">Not submitted to GitHub yet.</p>
                )}
              </div>
            )}

            {/* Submission Tracking Timestamps */}
            {(phaseProject?.submitted_at || phaseProject?.updated_at) && (
              <div className="pt-2 border-t border-[#E5E5E5] flex flex-wrap gap-4 text-[11px] font-mono text-[#525252]">
                {phaseProject.submitted_at && (
                  <span className="flex items-center gap-1">
                    <Github size={12} />
                    Submitted: {new Date(phaseProject.submitted_at).toLocaleString()}
                  </span>
                )}
                {phaseProject.updated_at && (
                  <span className="flex items-center gap-1">
                    <Clock size={12} />
                    Updated: {new Date(phaseProject.updated_at).toLocaleString()}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[#E5E5E5] bg-[#FAFAFA] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            {isOwner && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isSaving}
                  onClick={() => handleSave()}
                >
                  {isSaving ? 'Saving...' : 'Save Progress'}
                </Button>
                {canSubmitToGithub && (
                  <Button
                    variant="primary"
                    size="sm"
                    icon={<Github size={14} />}
                    disabled={isSaving}
                    onClick={() => handleSave('Submitted to GitHub')}
                  >
                    Submit to GitHub
                  </Button>
                )}
              </>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
