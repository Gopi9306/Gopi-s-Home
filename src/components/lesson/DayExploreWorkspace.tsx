import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  Lock,
  RotateCcw,
  ShieldCheck,
  Terminal,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import {
  api,
  LearningDayItem,
  LearningWeekItem,
  LabSubmission,
  ReflectionItem,
} from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { ArchitectureDiagram } from './ArchitectureDiagram';

export interface DayExploreWorkspaceProps {
  dayIdOrNumber: number;
  onClose: () => void;
  onNavigateDay: (dayNumber: number) => void;
  onStatusUpdated?: () => void;
  currentGlobalDayNumber?: number;
  layoutMode?: 'modal' | 'page';
}

type WorkspaceTab = 'explore' | 'practice';
type PracticeSubTab = 'checklist' | 'evidence' | 'reflections';

const renderBoldInline = (text: string) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-semibold text-[#111111]">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
};

export const DayExploreWorkspace: React.FC<DayExploreWorkspaceProps> = ({
  dayIdOrNumber,
  onClose,
  onNavigateDay,
  onStatusUpdated,
  currentGlobalDayNumber = 1,
  layoutMode = 'modal',
}) => {
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [day, setDay] = useState<LearningDayItem | null>(null);
  const [week, setWeek] = useState<LearningWeekItem | null>(null);
  const [prevDay, setPrevDay] = useState<{ id: string; global_day_number: number; title: string; status: string } | null>(null);
  const [nextDay, setNextDay] = useState<{ id: string; global_day_number: number; title: string; status: string } | null>(null);
  const [submissions, setSubmissions] = useState<LabSubmission[]>([]);
  const [reflections, setReflections] = useState<ReflectionItem[]>([]);

  // Workspace navigation state (keeps layout compact with minimal scrolling)
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('explore');
  const [activeSection, setActiveSection] = useState<number>(0); // 0..3
  const [practiceSubTab, setPracticeSubTab] = useState<PracticeSubTab>('checklist');

  // Practical problem-solving hidden-answer state (local inspection state for both roles)
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  // Copy feedback
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedOutput, setCopiedOutput] = useState(false);

  // Interactive Completion Checklist (Student editable, Professor read-only)
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  // Local Exercise Notes & Proof State (Student only)
  const [implNotes, setImplNotes] = useState('');
  const [resultDesc, setResultDesc] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmittingEvidence, setIsSubmittingEvidence] = useState(false);
  const [evidenceError, setEvidenceError] = useState<string | null>(null);

  // Reflection Form State (Student only)
  const [reflectionTitle, setReflectionTitle] = useState('');
  const [keyLearnings, setKeyLearnings] = useState('');
  const [blockers, setBlockers] = useState('');
  const [mitigation, setMitigation] = useState('');
  const [isSavingReflection, setIsSavingReflection] = useState(false);
  const [reflectionError, setReflectionError] = useState<string | null>(null);

  // Status update (Student only)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Load detailed day payload and reset transient UI state on day change
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);
    setActiveSection(0);
    setRevealedAnswers({});
    setImplNotes('');
    setResultDesc('');
    setSelectedFile(null);
    setEvidenceError(null);
    setReflectionTitle('');
    setKeyLearnings('');
    setBlockers('');
    setMitigation('');
    setReflectionError(null);

    api
      .getDayDetail(dayIdOrNumber)
      .then((res) => {
        if (!isMounted) return;
        setDay(res.day);
        setWeek(res.week);
        setPrevDay(res.prevDay);
        setNextDay(res.nextDay);
        setSubmissions(res.submissions || []);
        setReflections(res.reflections || []);

        try {
          const list = JSON.parse(res.day.completion_checklist_json || '[]');
          const initial: Record<number, boolean> = {};
          if (Array.isArray(list)) {
            list.forEach((_, idx) => {
              initial[idx] = res.day.status === 'Completed';
            });
          }
          setCheckedItems(initial);
        } catch {
          setCheckedItems({});
        }

        setLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.message || 'Error loading day lesson.');
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [dayIdOrNumber]);

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard?.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleCopyOutput = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedOutput(true);
    setTimeout(() => setCopiedOutput(false), 2000);
  };

  const toggleAnswer = (key: string) => {
    setRevealedAnswers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmitEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!day || !isOwner) return;

    if (!implNotes.trim() && !resultDesc.trim() && !selectedFile) {
      setEvidenceError('Please provide implementation notes, observed output, or a local screenshot.');
      return;
    }

    setEvidenceError(null);
    setIsSubmittingEvidence(true);

    try {
      let uploadedScreenshotUrl = '';
      if (selectedFile) {
        const uploadRes = await api.uploadEvidenceScreenshot(selectedFile);
        if (uploadRes.success) {
          uploadedScreenshotUrl = uploadRes.url;
        }
      }

      const res = await api.submitDayEvidence(day.global_day_number, {
        repository_url: '',
        code_link: '',
        implementation_notes: implNotes.trim(),
        result_description: resultDesc.trim(),
        evidence_screenshot_url: uploadedScreenshotUrl,
      });

      if (res.success && res.submission) {
        setSubmissions((prev) => [res.submission, ...prev]);
        setImplNotes('');
        setResultDesc('');
        setSelectedFile(null);
        setSuccessMessage('Local exercise notes saved.');
        setTimeout(() => setSuccessMessage(null), 3500);
        if (onStatusUpdated) onStatusUpdated();
      }
    } catch (err: any) {
      setEvidenceError(err.message || 'Error saving exercise notes.');
    } finally {
      setIsSubmittingEvidence(false);
    }
  };

  const handleSaveReflection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!day || !isOwner) return;

    if (!reflectionTitle.trim() || !keyLearnings.trim()) {
      setReflectionError('Title and key learnings are required.');
      return;
    }

    setReflectionError(null);
    setIsSavingReflection(true);

    try {
      const res = await api.saveReflection({
        day_id: day.id,
        week_id: day.week_id,
        title: reflectionTitle.trim(),
        key_learnings: keyLearnings.trim(),
        blockers_encountered: blockers.trim(),
        mitigation_strategy: mitigation.trim(),
      });

      if (res.success && res.reflection) {
        setReflections((prev) => [res.reflection, ...prev]);
        setReflectionTitle('');
        setKeyLearnings('');
        setBlockers('');
        setMitigation('');
        setSuccessMessage('Personal reflection saved to database.');
        setTimeout(() => setSuccessMessage(null), 3500);
      }
    } catch (err: any) {
      setReflectionError(err.message || 'Error saving reflection.');
    } finally {
      setIsSavingReflection(false);
    }
  };

  const handleUpdateStatus = async (newStatus: 'Not Started' | 'In Progress' | 'Completed') => {
    if (!day || !isOwner) return;

    setIsUpdatingStatus(true);
    try {
      const res = await api.updateDayStatus(day.global_day_number, newStatus);
      if (res.success && res.day) {
        setDay(res.day);
        setSuccessMessage(`Day ${res.day.global_day_number} updated to ${res.day.status}.`);
        setTimeout(() => setSuccessMessage(null), 3000);
        if (onStatusUpdated) onStatusUpdated();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update day status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const safeParse = (jsonStr?: string, fallback: any = []) => {
    try {
      return JSON.parse(jsonStr || JSON.stringify(fallback));
    } catch {
      return fallback;
    }
  };

  const wrapperClass =
    layoutMode === 'modal'
      ? 'fixed inset-0 z-50 bg-[#000000]/60 flex items-center justify-center p-2 sm:p-4'
      : 'w-full max-w-4xl mx-auto';

  const cardShellClass =
    layoutMode === 'modal'
      ? 'bg-[#FFFFFF] border border-[#111111] rounded-[8px] max-w-4xl w-full max-h-[94dvh] flex flex-col shadow-2xl overflow-hidden my-auto'
      : 'bg-[#FFFFFF] border border-[#111111] rounded-[8px] w-full flex flex-col overflow-hidden';

  if (loading) {
    return (
      <div className={wrapperClass}>
        <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] p-8 max-w-md w-full mx-auto text-center">
          <div className="w-7 h-7 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-mono uppercase tracking-wider text-[#737373]">
            Loading Explore Workspace...
          </p>
        </div>
      </div>
    );
  }

  if (error || !day) {
    return (
      <div className={wrapperClass}>
        <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] p-6 max-w-md w-full mx-auto">
          <div className="flex items-center gap-2 text-[#111111] mb-2 font-bold text-sm">
            <AlertTriangle size={16} />
            <span>Failed to Load Lesson</span>
          </div>
          <p className="text-xs text-[#737373] mb-4">{error || 'Lesson record not found.'}</p>
          <Button variant="outline" size="sm" onClick={onClose} className="w-full">
            Close
          </Button>
        </div>
      </div>
    );
  }

  const concepts: string[] = safeParse(day.concepts_json, []);
  const tools: string[] = safeParse(day.required_tools_json, []);
  const practicalSteps: string[] = safeParse(day.practical_steps_json, []);
  const keyCmds: string[] = safeParse(day.key_commands, []);
  const resources: Array<{ title: string; type: string; url: string }> = safeParse(day.resources_json, []);
  const troubleshootingList: Array<{ issue: string; cause: string; resolution: string }> = safeParse(
    day.troubleshooting_exercises_json,
    []
  );
  const checklist: string[] = safeParse(day.completion_checklist_json, []);

  const totalChecklistItems = checklist.length;
  const completedChecklistCount = Object.values(checkedItems).filter(Boolean).length;
  const isCompletionSatisfied =
    (totalChecklistItems > 0 && completedChecklistCount >= Math.ceil(totalChecklistItems * 0.7)) ||
    submissions.length > 0;

  const weekNum = week?.week_number || 1;
  const archTitle = weekNum === 1 ? 'Linux Architecture' : 'System Architecture';

  const sections = [
    { key: 'architecture', shortLabel: `1. ${archTitle}`, icon: Layers },
    { key: 'concepts', shortLabel: '2. Core Concepts', icon: BookOpen },
    { key: 'security', shortLabel: '3. Security & Reliability', icon: ShieldCheck },
    { key: 'reference', shortLabel: '4. Quick Reference', icon: Terminal },
  ];

  // Build problem-solving challenge list (hidden answers by default)
  const problemChallenges = [
    ...(day.practical_exercise
      ? [
          {
            id: 'practical-check',
            label: 'Practical Verification',
            question: day.practical_exercise,
            cause: `Target objective: ${day.learning_objective || day.focus_area}`,
            answer:
              keyCmds.length > 0
                ? `Run: ${keyCmds.slice(0, 2).join(' && ')}`
                : day.expected_output || 'Verify command exit code ($? == 0).',
          },
        ]
      : []),
    ...troubleshootingList.map((item, idx) => ({
      id: `trouble-${idx}`,
      label: `Scenario ${idx + 1}`,
      question: item.issue,
      cause: item.cause,
      answer: item.resolution,
    })),
  ];

  const allProblemsRevealed =
    problemChallenges.length > 0 && problemChallenges.every((p) => Boolean(revealedAnswers[p.id]));

  const toggleAllAnswers = () => {
    const nextVal = !allProblemsRevealed;
    const updated: Record<string, boolean> = {};
    problemChallenges.forEach((p) => {
      updated[p.id] = nextVal;
    });
    setRevealedAnswers(updated);
  };

  return (
    <div className={wrapperClass}>
      <div className={cardShellClass}>
        {/* ===================================================================== */}
        {/* COMPACT TOP BAR: DAY NAVIGATION & WORKSPACE CLOSE */}
        {/* ===================================================================== */}
        <div className="px-3 py-2.5 sm:px-4 border-b border-[#E5E5E5] flex items-center justify-between gap-2 bg-[#FAFAFA] shrink-0">
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              icon={<ArrowLeft size={12} />}
              onClick={() => prevDay && onNavigateDay(prevDay.global_day_number)}
              disabled={!prevDay || isUpdatingStatus}
              className="font-mono text-[11px] px-2 py-1"
            >
              <span className="hidden xs:inline sm:inline">Prev Day</span>
              <span className="sm:hidden">Prev</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<ArrowRight size={12} />}
              onClick={() => nextDay && onNavigateDay(nextDay.global_day_number)}
              disabled={!nextDay || isUpdatingStatus}
              className="font-mono text-[11px] px-2 py-1"
            >
              <span className="hidden xs:inline sm:inline">Next Day</span>
              <span className="sm:hidden">Next</span>
            </Button>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              icon={<RotateCcw size={12} />}
              onClick={() => onNavigateDay(currentGlobalDayNumber)}
              className="hidden sm:flex font-mono text-[11px]"
            >
              Current Day
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="font-mono text-[11px] px-2.5 py-1"
            >
              Roadmap
            </Button>
            {layoutMode === 'modal' && (
              <button
                type="button"
                onClick={onClose}
                className="p-1 hover:bg-[#E5E5E5] rounded-[4px] text-[#737373]"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* ===================================================================== */}
        {/* SCROLLABLE WORKSPACE BODY (INCLUDES COMPACT HEADER ON MOBILE) */}
        {/* ===================================================================== */}
        <div className="overflow-y-auto flex-1 min-h-0">
          {/* COMPACT LESSON HEADER + EXPLORE / PRACTICE MODE SWITCHER */}
          <div className="px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-[#E5E5E5] bg-[#FFFFFF] space-y-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Badge variant="code" size="sm">
                DAY {day.global_day_number.toString().padStart(2, '0')} OF 72
              </Badge>
              <span className="text-[11px] font-mono text-[#737373] truncate max-w-[180px] sm:max-w-none">
                Week {weekNum}: {week?.title}
              </span>
              <Badge
                variant={
                  day.status === 'Completed'
                    ? 'subtle'
                    : day.status === 'In Progress'
                    ? 'solid'
                    : 'outline'
                }
                size="sm"
              >
                {day.status.toUpperCase()}
              </Badge>
              {!isOwner && (
                <Badge variant="outline" size="sm" className="ml-auto">
                  <Lock size={10} className="mr-1" />
                  READ-ONLY
                </Badge>
              )}
              {isOwner && (
                <span className="text-[11px] font-mono text-[#737373] hidden md:inline ml-auto">
                  {day.focus_area}
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#111111] leading-snug">
                  {day.title}
                </h1>
                <p className="text-xs text-[#525252] mt-0.5 line-clamp-2">
                  {day.learning_objective}
                </p>
              </div>

              {/* Primary Workspace Mode Tabs */}
              <div
                role="tablist"
                aria-label="Lesson workspace view"
                className="inline-flex p-0.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] shrink-0 self-start sm:self-center"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={workspaceTab === 'explore'}
                  onClick={() => setWorkspaceTab('explore')}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-[4px] text-xs font-mono font-medium transition-colors flex items-center gap-1.5 ${
                    workspaceTab === 'explore'
                      ? 'bg-[#111111] text-[#FFFFFF]'
                      : 'text-[#525252] hover:text-[#111111]'
                  }`}
                >
                  <BookOpen size={12} />
                  <span>Explore</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={workspaceTab === 'practice'}
                  onClick={() => setWorkspaceTab('practice')}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-[4px] text-xs font-mono font-medium transition-colors flex items-center gap-1.5 ${
                    workspaceTab === 'practice'
                      ? 'bg-[#111111] text-[#FFFFFF]'
                      : 'text-[#525252] hover:text-[#111111]'
                  }`}
                >
                  <ClipboardCheck size={12} />
                  <span>Practice &amp; Evidence</span>
                  {submissions.length > 0 && (
                    <span className="text-[10px] opacity-80">({submissions.length})</span>
                  )}
                </button>
              </div>
            </div>

            {/* 4 Compact Section Selector Pills (shown in Explore view) */}
            {workspaceTab === 'explore' && (
              <div
                role="tablist"
                aria-label="Explore learning sections"
                className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-0.5"
              >
                {sections.map((sec, idx) => {
                  const Icon = sec.icon;
                  const isActive = activeSection === idx;
                  return (
                    <button
                      key={sec.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveSection(idx)}
                      className={`px-2 py-1.5 rounded-[6px] border text-left text-[10px] sm:text-[11px] font-mono leading-tight transition-colors flex items-center gap-1.5 min-w-0 ${
                        isActive
                          ? 'bg-[#111111] text-[#FFFFFF] border-[#111111] font-semibold'
                          : 'bg-[#FAFAFA] text-[#404040] border-[#E5E5E5] hover:border-[#111111] hover:text-[#111111]'
                      }`}
                    >
                      <Icon size={12} className="shrink-0" />
                      <span>{sec.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="p-3.5 sm:p-5 space-y-4 text-[#111111]">
          {successMessage && (
            <div className="p-2.5 bg-[#111111] text-[#FFFFFF] rounded-[6px] text-xs font-mono flex items-center gap-2">
              <CheckCircle2 size={14} className="shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* ------------------------------------------------------------------- */}
          {/* EXPLORE VIEW: 4 COMPACT SECTIONS WITH STEP NAVIGATION */}
          {/* ------------------------------------------------------------------- */}
          {workspaceTab === 'explore' && (
            <div className="space-y-4">
              {/* SECTION 1: LINUX / SYSTEM ARCHITECTURE */}
              {activeSection === 0 && (
                <div className="space-y-3">
                  <ArchitectureDiagram
                    weekNumber={weekNum}
                    globalDayNumber={day.global_day_number}
                    title={day.title}
                    focusArea={day.focus_area}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-2 p-3 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] space-y-1.5">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111] block">
                        Architectural Breakdown
                      </span>
                      <p className="text-xs text-[#404040] leading-relaxed whitespace-pre-line">
                        {renderBoldInline(day.technical_explanation || day.learning_objective || '')}
                      </p>
                    </div>

                    <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] space-y-2.5 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111] block">
                          Runtime Environment
                        </span>
                        <p className="text-[11px] font-mono text-[#262626] leading-relaxed">
                          {day.env_setup || 'Standard Linux terminal workspace.'}
                        </p>
                      </div>

                      {day.global_day_number === 1 && (
                        <div className="pt-2 border-t border-[#E5E5E5] space-y-1">
                          <span className="text-[10px] font-mono uppercase text-[#737373] block">
                            Virtual Filesystems
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {['/proc (PID/Kernel)', '/sys (Devices)', '/dev (Nodes)'].map((vfs) => (
                              <span
                                key={vfs}
                                className="px-1.5 py-0.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[4px] text-[10px] font-mono text-[#111111]"
                              >
                                {vfs}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 2: CORE CONCEPTS */}
              {activeSection === 1 && (
                <div className="space-y-3">
                  {concepts.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                        <Layers size={13} />
                        Core Concepts ({concepts.length})
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {concepts.map((concept, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[6px] flex items-start gap-2"
                          >
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-[4px] bg-[#111111] text-[#FFFFFF] shrink-0">
                              {(idx + 1).toString().padStart(2, '0')}
                            </span>
                            <span className="text-xs text-[#262626] leading-snug">{concept}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {practicalSteps.length > 0 && (
                    <div className="p-3 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] space-y-2">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                        <CheckCircle2 size={13} />
                        Guided Execution Sequence
                      </span>
                      <div className="space-y-1.5">
                        {practicalSteps.map((step, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-xs">
                            <span className="w-4 h-4 rounded-full bg-[#F5F5F5] border border-[#D4D4D4] text-[#111111] text-[10px] font-mono flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span className="text-[#333333] leading-snug">{step}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {day.real_world_application && (
                    <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] space-y-1">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111] block">
                        Production Context
                      </span>
                      <p className="text-xs text-[#404040] leading-relaxed">
                        {day.real_world_application}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* SECTION 3: SECURITY & RELIABILITY + PRACTICAL PROBLEM-SOLVING (HIDDEN ANSWERS) */}
              {activeSection === 2 && (
                <div className="space-y-3">
                  {/* Compact Security & Reliability Invariants */}
                  <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] space-y-2">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                      <ShieldCheck size={13} />
                      Security &amp; Reliability Guardrails
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                      <div className="p-2 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[4px]">
                        <span className="font-mono font-semibold text-[#111111] block mb-0.5">
                          Least Privilege
                        </span>
                        <span className="text-[#525252]">
                          Respect Ring 0/3 &amp; POSIX boundaries; avoid blanket 777 or unnecessary root shells.
                        </span>
                      </div>
                      <div className="p-2 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[4px]">
                        <span className="font-mono font-semibold text-[#111111] block mb-0.5">
                          Deterministic State
                        </span>
                        <span className="text-[#525252]">
                          Verify exit codes ($? == 0) and inspect kernel/service state before mutation.
                        </span>
                      </div>
                      <div className="p-2 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[4px]">
                        <span className="font-mono font-semibold text-[#111111] block mb-0.5">
                          Fault Containment
                        </span>
                        <span className="text-[#525252]">
                          Validate socket, permission, and config invariants to prevent cascading outages.
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Practical Problem-Solving with Hidden-Answer Toggle */}
                  <div className="border border-[#111111] rounded-[6px] overflow-hidden bg-[#FFFFFF]">
                    <div className="px-3 py-2 bg-[#FAFAFA] border-b border-[#E5E5E5] flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                        <HelpCircle size={13} />
                        Practical Problem-Solving ({problemChallenges.length})
                      </span>
                      <button
                        type="button"
                        onClick={toggleAllAnswers}
                        className="text-[11px] font-mono px-2 py-0.5 rounded-[4px] border border-[#E5E5E5] bg-[#FFFFFF] hover:border-[#111111] text-[#111111] flex items-center gap-1"
                      >
                        {allProblemsRevealed ? <EyeOff size={11} /> : <Eye size={11} />}
                        <span>{allProblemsRevealed ? 'Hide All' : 'Reveal All'}</span>
                      </button>
                    </div>

                    <div className="divide-y divide-[#E5E5E5]">
                      {problemChallenges.map((prob) => {
                        const isRevealed = Boolean(revealedAnswers[prob.id]);
                        return (
                          <div key={prob.id} className="p-3 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-0.5 min-w-0">
                                <span className="text-[10px] font-mono uppercase text-[#737373] block">
                                  {prob.label}
                                </span>
                                <p className="text-xs font-semibold text-[#111111] leading-snug">
                                  {prob.question}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleAnswer(prob.id)}
                                aria-expanded={isRevealed}
                                className="shrink-0 px-2.5 py-1 rounded-[4px] border border-[#111111] text-[11px] font-mono flex items-center gap-1 transition-colors bg-[#FFFFFF] text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]"
                              >
                                {isRevealed ? <EyeOff size={11} /> : <Eye size={11} />}
                                <span>{isRevealed ? 'Hide Answer' : 'Show Answer'}</span>
                              </button>
                            </div>

                            {isRevealed && (
                              <div className="p-2.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[4px] text-xs space-y-1.5">
                                <p className="text-[#404040] text-[11px]">
                                  <span className="font-semibold text-[#111111]">Analysis: </span>
                                  {prob.cause}
                                </p>
                                <div className="p-2 bg-[#111111] text-[#FFFFFF] rounded-[4px] font-mono text-[11px] overflow-x-auto">
                                  <span className="text-[#A3A3A3] mr-1">Solution:</span>
                                  {prob.answer}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 4: QUICK REFERENCE */}
              {activeSection === 3 && (
                <div className="space-y-3">
                  {keyCmds.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                        <Code2 size={13} />
                        Verified Terminal Commands
                      </span>
                      <div className="bg-[#111111] text-[#FFFFFF] p-2.5 rounded-[6px] font-mono text-xs space-y-1.5">
                        {keyCmds.map((cmd, idx) => (
                          <div key={idx} className="flex items-center justify-between gap-2 min-w-0">
                            <div className="flex items-center gap-2 min-w-0 overflow-x-auto">
                              <span className="text-[#737373] shrink-0">$</span>
                              <span className="whitespace-nowrap">{cmd}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopy(cmd, idx)}
                              className="text-[#A3A3A3] hover:text-[#FFFFFF] transition-colors p-1 shrink-0"
                              title="Copy command"
                            >
                              {copiedIndex === idx ? (
                                <CheckCircle2 size={13} className="text-[#FFFFFF]" />
                              ) : (
                                <Copy size={13} />
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {day.expected_output && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                          <Terminal size={13} />
                          Expected Output (stdout)
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyOutput(day.expected_output || '')}
                          className="text-[10px] font-mono text-[#525252] hover:text-[#111111] flex items-center gap-1"
                        >
                          {copiedOutput ? <CheckCircle2 size={11} /> : <Copy size={11} />}
                          <span>{copiedOutput ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <pre className="p-2.5 bg-[#111111] text-[#D4D4D4] rounded-[6px] font-mono text-[11px] overflow-x-auto max-h-32 overflow-y-auto whitespace-pre-wrap">
                        {day.expected_output}
                      </pre>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {tools.length > 0 && (
                      <div className="p-3 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[6px] space-y-1.5">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                          <Wrench size={12} />
                          Required Tools
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {tools.map((tool, idx) => (
                            <Badge key={idx} variant="code" size="sm">
                              {tool}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {resources.length > 0 && (
                      <div className="p-3 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[6px] space-y-1.5">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                          <ExternalLink size={12} />
                          Official Documentation
                        </span>
                        <div className="space-y-1.5">
                          {resources.map((res, idx) => (
                            <a
                              key={idx}
                              href={res.url}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1.5 border border-[#E5E5E5] rounded-[4px] text-[11px] flex items-center justify-between hover:border-[#111111] transition-colors bg-[#FFFFFF]"
                            >
                              <span className="font-medium text-[#111111] truncate">{res.title}</span>
                              <Badge variant="outline" size="sm" className="shrink-0 ml-2">
                                {res.type}
                              </Badge>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP NAVIGATION FOOTER INSIDE EXPLORE */}
              <div className="pt-2 border-t border-[#E5E5E5] flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={<ArrowLeft size={12} />}
                  disabled={activeSection === 0}
                  onClick={() => setActiveSection((prev) => Math.max(0, prev - 1))}
                  className="font-mono text-[11px]"
                >
                  Previous Step
                </Button>

                <span className="text-[11px] font-mono text-[#737373]">
                  Step {activeSection + 1} of {sections.length}
                </span>

                {activeSection < sections.length - 1 ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    icon={<ArrowRight size={12} />}
                    onClick={() => setActiveSection((prev) => Math.min(sections.length - 1, prev + 1))}
                    className="font-mono text-[11px]"
                  >
                    Next Step
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    icon={<ClipboardCheck size={12} />}
                    onClick={() => setWorkspaceTab('practice')}
                    className="font-mono text-[11px]"
                  >
                    Practice &amp; Evidence
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* ------------------------------------------------------------------- */}
          {/* PRACTICE & EVIDENCE VIEW (SHARED LAYOUT, ROLE-GATED MUTATIONS) */}
          {/* ------------------------------------------------------------------- */}
          {workspaceTab === 'practice' && (
            <div className="space-y-3">
              {/* Practical Assignment */}
              <div className="p-3 border border-[#111111] rounded-[6px] space-y-1 bg-[#FFFFFF]">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <FileCheck size={13} />
                  Practical Assignment &amp; Deliverable
                </span>
                <p className="text-xs text-[#262626] leading-relaxed">
                  {day.practical_assignment ||
                    day.mini_project ||
                    'Execute hands-on implementation and stage proof for evidence submission.'}
                </p>
              </div>

              {/* Sub-tab Switcher inside Practice & Evidence */}
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setPracticeSubTab('checklist')}
                  className={`px-2 py-1.5 rounded-[6px] border text-[11px] font-mono text-center transition-colors ${
                    practiceSubTab === 'checklist'
                      ? 'bg-[#111111] text-[#FFFFFF] border-[#111111] font-semibold'
                      : 'bg-[#FAFAFA] text-[#404040] border-[#E5E5E5] hover:border-[#111111]'
                  }`}
                >
                  Checklist ({completedChecklistCount}/{totalChecklistItems})
                </button>
                <button
                  type="button"
                  onClick={() => setPracticeSubTab('evidence')}
                  className={`px-2 py-1.5 rounded-[6px] border text-[11px] font-mono text-center transition-colors ${
                    practiceSubTab === 'evidence'
                      ? 'bg-[#111111] text-[#FFFFFF] border-[#111111] font-semibold'
                      : 'bg-[#FAFAFA] text-[#404040] border-[#E5E5E5] hover:border-[#111111]'
                  }`}
                >
                  Notes &amp; Proof ({submissions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setPracticeSubTab('reflections')}
                  className={`px-2 py-1.5 rounded-[6px] border text-[11px] font-mono text-center transition-colors ${
                    practiceSubTab === 'reflections'
                      ? 'bg-[#111111] text-[#FFFFFF] border-[#111111] font-semibold'
                      : 'bg-[#FAFAFA] text-[#404040] border-[#E5E5E5] hover:border-[#111111]'
                  }`}
                >
                  Reflections ({reflections.length})
                </button>
              </div>

              {/* SUB-TAB 1: COMPLETION CHECKLIST */}
              {practiceSubTab === 'checklist' && (
                <div className="p-3 border border-[#E5E5E5] rounded-[6px] space-y-2.5 bg-[#FAFAFA]">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                      <CheckCircle2 size={13} />
                      Completion Checklist ({completedChecklistCount}/{totalChecklistItems})
                    </span>
                    <Badge variant={isCompletionSatisfied ? 'solid' : 'outline'} size="sm">
                      {isCompletionSatisfied ? 'CONDITIONS SATISFIED' : 'GATE PENDING'}
                    </Badge>
                  </div>

                  {checklist.length > 0 ? (
                    <div className="space-y-1.5 text-xs">
                      {checklist.map((item, idx) => (
                        <label
                          key={idx}
                          className={`flex items-start gap-2 ${isOwner ? 'cursor-pointer' : 'cursor-default'}`}
                        >
                          <input
                            type="checkbox"
                            checked={!!checkedItems[idx]}
                            onChange={(e) =>
                              isOwner &&
                              setCheckedItems((prev) => ({ ...prev, [idx]: e.target.checked }))
                            }
                            disabled={!isOwner}
                            className="mt-0.5 accent-[#111111]"
                          />
                          <span className={checkedItems[idx] ? 'text-[#111111]' : 'text-[#525252]'}>
                            {item}
                          </span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#737373]">No checklist items configured.</p>
                  )}

                  {!isOwner && (
                    <p className="text-[11px] text-[#737373] italic pt-1 border-t border-[#E5E5E5]">
                      Professor observer view: Checklist progress is read-only.
                    </p>
                  )}
                </div>
              )}

              {/* SUB-TAB 2: LOCAL EXERCISE NOTES & PROOF (NO GITHUB REQUIRED) */}
              {practiceSubTab === 'evidence' && (
                <div className="p-3 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] space-y-3">
                  <p className="text-[11px] text-[#525252] bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] p-2">
                    Complete daily exercises locally on your computer. No GitHub upload is required for daily lessons—only final phase projects are uploaded to GitHub.
                  </p>

                  {submissions.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[11px] font-mono uppercase text-[#737373] block">
                        Saved Local Practice Records
                      </span>
                      {submissions.map((sub) => (
                        <div
                          key={sub.id}
                          className="p-2.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[4px] text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] text-[#737373]">
                              Saved: {new Date(sub.submitted_at).toLocaleDateString()}
                            </span>
                            <Badge variant={sub.status === 'approved' ? 'solid' : 'outline'} size="sm">
                              {sub.status.toUpperCase()}
                            </Badge>
                          </div>
                          {sub.implementation_notes && (
                            <p className="text-[11px] text-[#404040]">
                              <span className="font-semibold">Notes: </span>
                              {sub.implementation_notes}
                            </p>
                          )}
                          {sub.result_description && (
                            <p className="text-[11px] text-[#404040]">
                              <span className="font-semibold">Result: </span>
                              {sub.result_description}
                            </p>
                          )}
                          {sub.evidence_screenshot_url && (
                            <div className="flex items-center gap-1.5 pt-0.5">
                              <ImageIcon size={12} />
                              <a
                                href={sub.evidence_screenshot_url}
                                target="_blank"
                                rel="noreferrer"
                                className="underline font-mono text-[11px]"
                              >
                                View Local Screenshot
                              </a>
                            </div>
                          )}
                          {sub.professor_feedback && (
                            <div className="pt-1.5 border-t border-[#E5E5E5] text-[11px]">
                              <span className="font-semibold text-[#111111]">Professor Review: </span>
                              <span className="text-[#333333]">&quot;{sub.professor_feedback}&quot;</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {isOwner ? (
                    <form onSubmit={handleSubmitEvidence} className="space-y-2.5 pt-2 border-t border-[#E5E5E5]">
                      <span className="text-xs font-mono uppercase font-semibold text-[#111111] block">
                        Save Local Exercise Notes (Optional)
                      </span>

                      {evidenceError && (
                        <div className="p-2 bg-[#F5F5F5] border border-[#111111] text-xs text-[#111111] rounded-[4px]">
                          {evidenceError}
                        </div>
                      )}

                      <div>
                        <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                          What I Implemented Locally
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Commands run, configuration tested, or key observations..."
                          value={implNotes}
                          onChange={(e) => setImplNotes(e.target.value)}
                          className="w-full p-2 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] text-xs font-sans text-[#111111] focus:outline-none focus:border-[#111111]"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                            Observed Output / Result
                          </label>
                          <Input
                            placeholder="e.g. Service running, all checks passed..."
                            value={resultDesc}
                            onChange={(e) => setResultDesc(e.target.value)}
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                            Optional Terminal Screenshot
                          </label>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                            className="w-full text-[11px] file:mr-2 file:py-1.5 file:px-2.5 file:rounded-[4px] file:border file:border-[#111111] file:text-[11px] file:bg-[#111111] file:text-[#FFFFFF] cursor-pointer"
                          />
                        </div>
                      </div>

                      <Button
                        type="submit"
                        variant="outline"
                        size="sm"
                        icon={<Upload size={12} />}
                        disabled={isSubmittingEvidence}
                      >
                        {isSubmittingEvidence ? 'Saving...' : 'Save Local Notes'}
                      </Button>
                    </form>
                  ) : (
                    <p className="text-xs text-[#737373] italic">
                      Professor observer view: Submissions are read-only.
                    </p>
                  )}
                </div>
              )}

              {/* SUB-TAB 3: PERSONAL REFLECTIONS */}
              {practiceSubTab === 'reflections' && (
                <div className="p-3 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] space-y-3">
                  {reflections.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[11px] font-mono uppercase text-[#737373] block">
                        Saved Reflections
                      </span>
                      {reflections.map((ref) => (
                        <div
                          key={ref.id}
                          className="p-2.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[4px] text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between font-semibold text-[#111111]">
                            <span>{ref.title}</span>
                            <span className="font-mono text-[10px] text-[#737373]">
                              {new Date(ref.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-[#333333] text-[11px]">
                            <span className="font-medium">Key Learnings: </span>
                            {ref.key_learnings}
                          </p>
                          {ref.blockers_encountered && (
                            <p className="text-[#525252] text-[11px]">
                              <span className="font-medium">Blockers: </span>
                              {ref.blockers_encountered}
                            </p>
                          )}
                          {ref.mitigation_strategy && (
                            <p className="text-[#525252] text-[11px]">
                              <span className="font-medium">Mitigation: </span>
                              {ref.mitigation_strategy}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {isOwner ? (
                    <form onSubmit={handleSaveReflection} className="space-y-2.5 pt-2 border-t border-[#E5E5E5]">
                      <span className="text-xs font-mono uppercase font-semibold text-[#111111] block">
                        Record Today&apos;s Engineering Reflection
                      </span>

                      {reflectionError && (
                        <div className="p-2 bg-[#F5F5F5] border border-[#111111] text-xs text-[#111111] rounded-[4px]">
                          {reflectionError}
                        </div>
                      )}

                      <div>
                        <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                          Reflection Title
                        </label>
                        <Input
                          placeholder="e.g. Mastered POSIX filesystem & /proc telemetry"
                          value={reflectionTitle}
                          onChange={(e) => setReflectionTitle(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                          Key Learnings
                        </label>
                        <textarea
                          rows={2}
                          placeholder="What architectural or systems principles clicked today?"
                          value={keyLearnings}
                          onChange={(e) => setKeyLearnings(e.target.value)}
                          className="w-full p-2 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] text-xs font-sans text-[#111111] focus:outline-none focus:border-[#111111]"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                            Blockers (Optional)
                          </label>
                          <Input
                            placeholder="Socket timeout, permissions..."
                            value={blockers}
                            onChange={(e) => setBlockers(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                            Mitigation (Optional)
                          </label>
                          <Input
                            placeholder="Applied sysctl / chmod..."
                            value={mitigation}
                            onChange={(e) => setMitigation(e.target.value)}
                          />
                        </div>
                      </div>

                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        icon={<FileText size={12} />}
                        disabled={isSavingReflection}
                      >
                        {isSavingReflection ? 'Saving...' : 'Save Reflection to Database'}
                      </Button>
                    </form>
                  ) : (
                    <p className="text-xs text-[#737373] italic">
                      Professor observer view: Reflections are read-only.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
          </div>
        </div>

        {/* ===================================================================== */}
        {/* COMPACT BOTTOM ACTION BAR */}
        {/* ===================================================================== */}
        <div className="px-3 py-2 sm:px-4 sm:py-2.5 border-t border-[#E5E5E5] flex flex-wrap items-center justify-between gap-1.5 bg-[#FAFAFA] shrink-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            {isOwner ? (
              <>
                <Button
                  variant={day.status === 'Completed' ? 'outline' : 'primary'}
                  size="sm"
                  icon={<CheckCircle2 size={13} />}
                  onClick={() => handleUpdateStatus('Completed')}
                  disabled={isUpdatingStatus}
                  className="text-[11px] px-2.5 py-1.5"
                >
                  {day.status === 'Completed' ? 'Marked Completed' : 'Complete Day Lesson'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleUpdateStatus('In Progress')}
                  disabled={isUpdatingStatus || day.status === 'In Progress'}
                  className="text-[11px] px-2 py-1.5 hidden sm:inline-flex"
                >
                  Set In Progress
                </Button>
                {day.status !== 'Not Started' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleUpdateStatus('Not Started')}
                    disabled={isUpdatingStatus}
                    className="text-[#737373] text-[11px] px-2 py-1.5"
                  >
                    Reset
                  </Button>
                )}
              </>
            ) : (
              <span className="text-[11px] text-[#737373] italic font-mono flex items-center gap-1.5">
                <Lock size={12} />
                Faculty Observer View (Read-Only)
              </span>
            )}
          </div>

          <Button variant="outline" size="sm" onClick={onClose} className="text-[11px] px-2.5 py-1.5">
            Return to Roadmap
          </Button>
        </div>
      </div>
    </div>
  );
};
