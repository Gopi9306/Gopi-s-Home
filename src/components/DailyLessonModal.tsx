import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  ExternalLink,
  FileCheck,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  RotateCcw,
  Terminal,
  Upload,
  Wrench,
  X,
  AlertTriangle
} from 'lucide-react';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import {
  api,
  LearningDayItem,
  LearningWeekItem,
  LabSubmission,
  ReflectionItem,
} from '../services/api';
import { useAuth } from '../context/AuthContext';

interface DailyLessonModalProps {
  dayIdOrNumber: number;
  onClose: () => void;
  onNavigateDay: (dayNumber: number) => void;
  onStatusUpdated?: () => void;
  currentGlobalDayNumber?: number;
}

export const DailyLessonModal: React.FC<DailyLessonModalProps> = ({
  dayIdOrNumber,
  onClose,
  onNavigateDay,
  onStatusUpdated,
  currentGlobalDayNumber = 1,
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

  // Expandable UI Section Toggles
  const [expandTechExplanation, setExpandTechExplanation] = useState(true);
  const [expandTroubleshooting, setExpandTroubleshooting] = useState(false);
  const [expandEvidenceForm, setExpandEvidenceForm] = useState(true);
  const [expandReflectionForm, setExpandReflectionForm] = useState(false);

  // Copy indicator
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Interactive Completion Checklist
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  // Evidence Form State
  const [repoUrl, setRepoUrl] = useState('');
  const [codeLink, setCodeLink] = useState('');
  const [implNotes, setImplNotes] = useState('');
  const [resultDesc, setResultDesc] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmittingEvidence, setIsSubmittingEvidence] = useState(false);
  const [evidenceError, setEvidenceError] = useState<string | null>(null);

  // Reflection Form State
  const [reflectionTitle, setReflectionTitle] = useState('');
  const [keyLearnings, setKeyLearnings] = useState('');
  const [blockers, setBlockers] = useState('');
  const [mitigation, setMitigation] = useState('');
  const [isSavingReflection, setIsSavingReflection] = useState(false);
  const [reflectionError, setReflectionError] = useState<string | null>(null);

  // Status update
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Load detailed day payload
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    api.getDayDetail(dayIdOrNumber)
      .then((res) => {
        if (!isMounted) return;
        setDay(res.day);
        setWeek(res.week);
        setPrevDay(res.prevDay);
        setNextDay(res.nextDay);
        setSubmissions(res.submissions || []);
        setReflections(res.reflections || []);

        // Initialize checklist state: all checked if Completed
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

  // Handle Copy Commands
  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Submit Evidence
  const handleSubmitEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!day) return;

    if (!repoUrl.trim() && !codeLink.trim() && !implNotes.trim() && !resultDesc.trim() && !selectedFile) {
      setEvidenceError('Please provide at least a GitHub link, code link, notes, or screenshot.');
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
        repository_url: repoUrl.trim(),
        code_link: codeLink.trim(),
        implementation_notes: implNotes.trim(),
        result_description: resultDesc.trim(),
        evidence_screenshot_url: uploadedScreenshotUrl,
      });

      if (res.success && res.submission) {
        setSubmissions((prev) => [res.submission, ...prev]);
        setRepoUrl('');
        setCodeLink('');
        setImplNotes('');
        setResultDesc('');
        setSelectedFile(null);
        setSuccessMessage('Practical evidence saved permanently.');
        setTimeout(() => setSuccessMessage(null), 3500);
      }
    } catch (err: any) {
      setEvidenceError(err.message || 'Error saving evidence.');
    } finally {
      setIsSubmittingEvidence(false);
    }
  };

  // Save Reflection
  const handleSaveReflection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!day) return;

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

  // Update Status with Completion Gate
  const handleUpdateStatus = async (newStatus: 'Not Started' | 'In Progress' | 'Completed') => {
    if (!day) return;

    if (newStatus === 'Completed') {
      const checklistArray = (() => {
        try {
          return JSON.parse(day.completion_checklist_json || '[]');
        } catch {
          return [];
        }
      })();

      const totalItems = checklistArray.length || 1;
      const checkedCount = Object.values(checkedItems).filter(Boolean).length;

      // Completion gate: at least 70% of checklist checked OR at least one evidence submission
      if (checkedCount < Math.ceil(totalItems * 0.7) && submissions.length === 0) {
        alert('Completion gate: Please complete the required checklist items or submit practical evidence before marking this day complete.');
        return;
      }
    }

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
      alert(err.message || 'Failed to update day status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Parse JSON helper
  const safeParse = (jsonStr?: string, fallback: any = []) => {
    try {
      return JSON.parse(jsonStr || JSON.stringify(fallback));
    } catch {
      return fallback;
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-[#000000]/60 flex items-center justify-center p-4">
        <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] p-8 max-w-md w-full text-center">
          <div className="w-8 h-8 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-mono uppercase tracking-wider text-[#737373]">
            Loading Day Lesson from Database...
          </p>
        </div>
      </div>
    );
  }

  if (error || !day) {
    return (
      <div className="fixed inset-0 z-50 bg-[#000000]/60 flex items-center justify-center p-4">
        <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] p-6 max-w-md w-full">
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

  // Parse enriched elements
  const concepts: string[] = safeParse(day.concepts_json, []);
  const tools: string[] = safeParse(day.required_tools_json, []);
  const practicalSteps: string[] = safeParse(day.practical_steps_json, []);
  const keyCmds: string[] = safeParse(day.key_commands, []);
  const resources: Array<{ title: string; type: string; url: string }> = safeParse(day.resources_json, []);
  const troubleshootingList: Array<{ issue: string; cause: string; resolution: string }> = safeParse(day.troubleshooting_exercises_json, []);
  const checklist: string[] = safeParse(day.completion_checklist_json, []);

  const totalChecklistItems = checklist.length;
  const completedChecklistCount = Object.values(checkedItems).filter(Boolean).length;
  const isCompletionSatisfied = completedChecklistCount >= Math.ceil(totalChecklistItems * 0.7) || submissions.length > 0;

  return (
    <div className="fixed inset-0 z-50 bg-[#000000]/60 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] max-w-4xl w-full max-h-[94vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        
        {/* ===================================================================== */}
        {/* TOP BAR: NAVIGATION & ACTIONS */}
        {/* ===================================================================== */}
        <div className="p-3 sm:p-4 border-b border-[#E5E5E5] flex items-center justify-between bg-[#FAFAFA] shrink-0">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={<ArrowLeft size={13} />}
              onClick={() => prevDay && onNavigateDay(prevDay.global_day_number)}
              disabled={!prevDay || isUpdatingStatus}
              className="font-mono text-[11px]"
            >
              Prev Day
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<ArrowRight size={13} />}
              onClick={() => nextDay && onNavigateDay(nextDay.global_day_number)}
              disabled={!nextDay || isUpdatingStatus}
              className="font-mono text-[11px]"
            >
              Next Day
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              icon={<RotateCcw size={13} />}
              onClick={() => onNavigateDay(currentGlobalDayNumber)}
              className="hidden sm:flex font-mono text-[11px]"
            >
              Current Day
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="font-mono text-[11px]"
            >
              Roadmap
            </Button>
            <button
              onClick={onClose}
              className="p-1 hover:bg-[#E5E5E5] rounded-[4px] text-[#737373]"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* BODY: 16 COMPREHENSIVE DAILY LESSON ELEMENTS */}
        {/* ===================================================================== */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 text-[#111111]">

          {/* Header Metadata */}
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge variant="code" size="sm">
                DAY {day.global_day_number.toString().padStart(2, '0')} OF 72
              </Badge>
              <span className="text-xs font-mono text-[#737373]">
                Week {week?.week_number}: {week?.title}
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
              <span className="text-xs font-mono text-[#737373] ml-auto">
                Domain: {day.focus_area}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111111]">
              {day.title}
            </h1>
          </div>

          {/* Success Banner */}
          {successMessage && (
            <div className="p-3 bg-[#111111] text-[#FFFFFF] rounded-[6px] text-xs font-mono flex items-center gap-2">
              <CheckCircle2 size={15} />
              <span>{successMessage}</span>
            </div>
          )}

          {/* 1. Learning Objective */}
          <div className="p-4 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#111111]">
              <BookOpen size={14} />
              <span>1. Learning Objective</span>
            </div>
            <p className="text-xs text-[#262626] leading-relaxed">
              {day.learning_objective || 'Master core infrastructure and systems automation principles through hands-on implementation.'}
            </p>
          </div>

          {/* 2. Concepts to Understand */}
          {concepts.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                <Layers size={14} />
                2. Concepts to Understand
              </span>
              <div className="flex flex-wrap gap-2">
                {concepts.map((concept, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[4px] text-xs font-mono text-[#333333]"
                  >
                    • {concept}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 3. Detailed Technical Explanation (Expandable) */}
          {day.technical_explanation && (
            <div className="border border-[#E5E5E5] rounded-[6px] overflow-hidden">
              <button
                onClick={() => setExpandTechExplanation(!expandTechExplanation)}
                className="w-full p-3 bg-[#FAFAFA] flex items-center justify-between text-left hover:bg-[#F0F0F0] transition-colors"
              >
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <FileText size={14} />
                  3. Technical Architecture & In-Depth Explanation
                </span>
                <span className="text-xs text-[#737373]">
                  {expandTechExplanation ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </span>
              </button>
              {expandTechExplanation && (
                <div className="p-4 bg-[#FFFFFF] border-t border-[#E5E5E5] text-xs text-[#404040] leading-relaxed space-y-2">
                  <p className="whitespace-pre-line">{day.technical_explanation}</p>
                </div>
              )}
            </div>
          )}

          {/* 4 & 5. Official Documentation & Recommended Resources */}
          {resources.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                <ExternalLink size={14} />
                4 & 5. Official Documentation & Recommended Resources
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {resources.map((res, idx) => (
                  <a
                    key={idx}
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 border border-[#E5E5E5] rounded-[6px] text-xs flex items-center justify-between hover:border-[#111111] transition-colors bg-[#FFFFFF]"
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

          {/* 6. Required Tools */}
          {tools.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                <Wrench size={14} />
                6. Required Tools & Binaries
              </span>
              <div className="flex flex-wrap gap-2">
                {tools.map((tool, idx) => (
                  <Badge key={idx} variant="code" size="sm">
                    {tool}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* 7. Environment Setup */}
          {day.env_setup && (
            <div className="space-y-1.5">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                <Terminal size={14} />
                7. Environment Setup
              </span>
              <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] text-xs font-mono text-[#262626]">
                {day.env_setup}
              </div>
            </div>
          )}

          {/* 8. Step-by-Step Practical Instructions */}
          {practicalSteps.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                <CheckCircle2 size={14} />
                8. Step-by-Step Practical Instructions
              </span>
              <div className="space-y-2 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[6px] p-3 text-xs">
                {practicalSteps.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#111111] text-[#FFFFFF] text-[10px] font-mono flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="text-[#333333] leading-relaxed">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. Commands & Code Examples */}
          {keyCmds.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                <Code2 size={14} />
                9. Verified Terminal Commands & Snippets
              </span>
              <div className="bg-[#111111] text-[#FFFFFF] p-3 rounded-[6px] font-mono text-xs space-y-2">
                {keyCmds.map((cmd, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 group">
                    <div className="flex items-center gap-2 truncate">
                      <span className="text-[#737373]">$</span>
                      <span className="truncate">{cmd}</span>
                    </div>
                    <button
                      onClick={() => handleCopy(cmd, idx)}
                      className="text-[#737373] hover:text-[#FFFFFF] transition-colors p-1"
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

          {/* 10. Expected Output */}
          {day.expected_output && (
            <div className="space-y-1.5">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                <Terminal size={14} />
                10. Expected Terminal Output (stdout)
              </span>
              <pre className="p-3 bg-[#111111] text-[#A3A3A3] rounded-[6px] font-mono text-[11px] overflow-x-auto whitespace-pre-wrap">
                {day.expected_output}
              </pre>
            </div>
          )}

          {/* 11. Real-World Application */}
          {day.real_world_application && (
            <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] space-y-1">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                <Layers size={14} />
                11. Real-World Production Context
              </span>
              <p className="text-xs text-[#404040] leading-relaxed">
                {day.real_world_application}
              </p>
            </div>
          )}

          {/* 12. Troubleshooting Exercises (Accordion) */}
          {troubleshootingList.length > 0 && (
            <div className="border border-[#E5E5E5] rounded-[6px] overflow-hidden">
              <button
                onClick={() => setExpandTroubleshooting(!expandTroubleshooting)}
                className="w-full p-3 bg-[#FAFAFA] flex items-center justify-between text-left hover:bg-[#F0F0F0] transition-colors"
              >
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <HelpCircle size={14} />
                  12. Troubleshooting Exercises ({troubleshootingList.length} Common Failures)
                </span>
                <span className="text-xs text-[#737373]">
                  {expandTroubleshooting ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </span>
              </button>
              {expandTroubleshooting && (
                <div className="p-4 bg-[#FFFFFF] border-t border-[#E5E5E5] space-y-3">
                  {troubleshootingList.map((item, idx) => (
                    <div key={idx} className="p-3 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[4px] text-xs space-y-1">
                      <div className="font-semibold text-[#111111] flex items-center gap-1.5">
                        <AlertTriangle size={13} />
                        <span>Issue: {item.issue}</span>
                      </div>
                      <p className="text-[#525252]">
                        <span className="font-medium text-[#262626]">Root Cause: </span>
                        {item.cause}
                      </p>
                      <p className="text-[#111111] font-mono text-[11px] bg-[#FFFFFF] p-2 border border-[#E5E5E5] rounded-[4px] mt-1">
                        <span className="text-[#737373]">Fix: </span>
                        {item.resolution}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 13. Practical Assignment */}
          <div className="p-4 border-2 border-[#111111] rounded-[6px] space-y-2 bg-[#FFFFFF]">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
              <FileCheck size={14} />
              13. Practical Assignment & Deliverable
            </span>
            <p className="text-xs text-[#262626] leading-relaxed">
              {day.practical_assignment || day.mini_project || 'Execute hands-on implementation and stage proof for evidence submission.'}
            </p>
          </div>

          {/* 14. Completion Checklist */}
          {checklist.length > 0 && (
            <div className="p-4 border border-[#111111] rounded-[6px] space-y-3 bg-[#FAFAFA]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <CheckCircle2 size={14} />
                  14. Completion Checklist ({completedChecklistCount}/{totalChecklistItems} Checked)
                </span>
                <Badge variant={isCompletionSatisfied ? 'solid' : 'outline'} size="sm">
                  {isCompletionSatisfied ? 'CONDITIONS SATISFIED' : 'GATE PENDING'}
                </Badge>
              </div>

              <div className="space-y-2 text-xs">
                {checklist.map((item, idx) => (
                  <label key={idx} className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!checkedItems[idx]}
                      onChange={(e) => setCheckedItems((prev) => ({ ...prev, [idx]: e.target.checked }))}
                      disabled={!isOwner}
                      className="mt-0.5 accent-[#111111]"
                    />
                    <span className={checkedItems[idx] ? 'text-[#111111]' : 'text-[#525252]'}>
                      {item}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* 15. Evidence Submission */}
          <div className="border border-[#E5E5E5] rounded-[6px] overflow-hidden">
            <button
              onClick={() => setExpandEvidenceForm(!expandEvidenceForm)}
              className="w-full p-3 bg-[#FAFAFA] flex items-center justify-between text-left hover:bg-[#F0F0F0] transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <Upload size={14} />
                  15. Practical Evidence Submission ({submissions.length} Uploaded)
                </span>
                {submissions.length > 0 && (
                  <Badge variant="subtle" size="sm">
                    {submissions[0].status.toUpperCase()}
                  </Badge>
                )}
              </div>
              <span className="text-xs text-[#737373]">
                {expandEvidenceForm ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </span>
            </button>

            {expandEvidenceForm && (
              <div className="p-4 bg-[#FFFFFF] border-t border-[#E5E5E5] space-y-4">
                {/* List of existing submissions */}
                {submissions.length > 0 && (
                  <div className="space-y-2 mb-4">
                    <span className="text-[11px] font-mono uppercase text-[#737373] block">
                      Saved Submissions on File
                    </span>
                    {submissions.map((sub) => (
                      <div key={sub.id} className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[4px] text-xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[#737373]">
                            Submitted: {new Date(sub.submitted_at).toLocaleDateString()}
                          </span>
                          <Badge variant={sub.status === 'approved' ? 'solid' : 'outline'} size="sm">
                            {sub.status.toUpperCase()}
                          </Badge>
                        </div>
                        {sub.repository_url && (
                          <div className="text-[11px]">
                            <span className="font-semibold">GitHub: </span>
                            <a href={sub.repository_url} target="_blank" rel="noreferrer" className="underline font-mono">
                              {sub.repository_url}
                            </a>
                          </div>
                        )}
                        {sub.code_link && (
                          <div className="text-[11px]">
                            <span className="font-semibold">Code Link: </span>
                            <a href={sub.code_link} target="_blank" rel="noreferrer" className="underline font-mono">
                              {sub.code_link}
                            </a>
                          </div>
                        )}
                        {sub.implementation_notes && (
                          <p className="text-[11px] text-[#404040]">
                            <span className="font-semibold">Notes: </span>
                            {sub.implementation_notes}
                          </p>
                        )}
                        {sub.evidence_screenshot_url && (
                          <div className="flex items-center gap-1.5 pt-1">
                            <ImageIcon size={13} />
                            <a href={sub.evidence_screenshot_url} target="_blank" rel="noreferrer" className="underline font-mono text-[11px]">
                              View Evidence Screenshot
                            </a>
                          </div>
                        )}
                        {sub.professor_feedback && (
                          <div className="pt-2 border-t border-[#E5E5E5] text-[11px]">
                            <span className="font-semibold text-[#111111]">Professor Review: </span>
                            <span className="text-[#333333]">"{sub.professor_feedback}"</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Evidence Submission Form (Owner only) */}
                {isOwner ? (
                  <form onSubmit={handleSubmitEvidence} className="space-y-3 pt-2 border-t border-[#E5E5E5]">
                    <span className="text-xs font-mono uppercase font-semibold text-[#111111] block">
                      Submit New Hands-On Evidence
                    </span>

                    {evidenceError && (
                      <div className="p-2 bg-[#F5F5F5] border border-[#111111] text-xs text-[#111111] rounded-[4px]">
                        {evidenceError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                          GitHub Repository URL
                        </label>
                        <Input
                          placeholder="https://github.com/..."
                          value={repoUrl}
                          onChange={(e) => setRepoUrl(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                          Code Link / Gist / Artifact URL
                        </label>
                        <Input
                          placeholder="https://gist.github.com/..."
                          value={codeLink}
                          onChange={(e) => setCodeLink(e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                        Implementation Notes
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Key architectural choices, design patterns, parameters applied..."
                        value={implNotes}
                        onChange={(e) => setImplNotes(e.target.value)}
                        className="w-full p-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] text-xs font-sans text-[#111111] focus:outline-none focus:border-[#111111]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                        Result Description
                      </label>
                      <Input
                        placeholder="Terminal output verified, services healthy on port 80..."
                        value={resultDesc}
                        onChange={(e) => setResultDesc(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                        Screenshot Upload (Supabase Storage)
                      </label>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                        className="text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-[4px] file:border file:border-[#111111] file:text-xs file:bg-[#111111] file:text-[#FFFFFF] cursor-pointer"
                      />
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      icon={<Upload size={13} />}
                      disabled={isSubmittingEvidence}
                    >
                      {isSubmittingEvidence ? 'Uploading Artifact...' : 'Save Evidence to Database'}
                    </Button>
                  </form>
                ) : (
                  <p className="text-xs text-[#737373] italic">
                    Professor observer view: Submissions are read-only.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 16. Personal Reflection */}
          <div className="border border-[#E5E5E5] rounded-[6px] overflow-hidden">
            <button
              onClick={() => setExpandReflectionForm(!expandReflectionForm)}
              className="w-full p-3 bg-[#FAFAFA] flex items-center justify-between text-left hover:bg-[#F0F0F0] transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <FileText size={14} />
                  16. Personal Reflection ({reflections.length} Recorded)
                </span>
              </div>
              <span className="text-xs text-[#737373]">
                {expandReflectionForm ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </span>
            </button>

            {expandReflectionForm && (
              <div className="p-4 bg-[#FFFFFF] border-t border-[#E5E5E5] space-y-4">
                {/* List of existing reflections */}
                {reflections.length > 0 && (
                  <div className="space-y-2 mb-4">
                    <span className="text-[11px] font-mono uppercase text-[#737373] block">
                      Saved Reflections
                    </span>
                    {reflections.map((ref) => (
                      <div key={ref.id} className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[4px] text-xs space-y-1">
                        <div className="flex items-center justify-between font-semibold text-[#111111]">
                          <span>{ref.title}</span>
                          <span className="font-mono text-[10px] text-[#737373]">
                            {new Date(ref.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-[#333333]">
                          <span className="font-medium">Key Learnings: </span>
                          {ref.key_learnings}
                        </p>
                        {ref.blockers_encountered && (
                          <p className="text-[#525252]">
                            <span className="font-medium">Blockers: </span>
                            {ref.blockers_encountered}
                          </p>
                        )}
                        {ref.mitigation_strategy && (
                          <p className="text-[#525252]">
                            <span className="font-medium">Mitigation: </span>
                            {ref.mitigation_strategy}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Reflection Form (Owner only) */}
                {isOwner ? (
                  <form onSubmit={handleSaveReflection} className="space-y-3 pt-2 border-t border-[#E5E5E5]">
                    <span className="text-xs font-mono uppercase font-semibold text-[#111111] block">
                      Record Today's Engineering Reflection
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
                        placeholder="e.g. Mastered POSIX ACL mechanics & SGID delegation"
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
                        className="w-full p-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] text-xs font-sans text-[#111111] focus:outline-none focus:border-[#111111]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                          Blockers Encountered (Optional)
                        </label>
                        <Input
                          placeholder="Socket timeout, permissions collision..."
                          value={blockers}
                          onChange={(e) => setBlockers(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                          Mitigation Strategy (Optional)
                        </label>
                        <Input
                          placeholder="Reconfigured UFW rule, applied chmod 2775..."
                          value={mitigation}
                          onChange={(e) => setMitigation(e.target.value)}
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      icon={<FileText size={13} />}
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
        </div>

        {/* ===================================================================== */}
        {/* BOTTOM ACTION BAR: COMPLETION GATE & STATUS REVIEW */}
        {/* ===================================================================== */}
        <div className="p-3 sm:p-4 border-t border-[#E5E5E5] flex flex-wrap items-center justify-between gap-3 bg-[#FAFAFA] shrink-0">
          <div className="flex items-center gap-2">
            {isOwner ? (
              <>
                <Button
                  variant={day.status === 'Completed' ? 'outline' : 'primary'}
                  size="md"
                  icon={<CheckCircle2 size={15} />}
                  onClick={() => handleUpdateStatus('Completed')}
                  disabled={isUpdatingStatus}
                >
                  {day.status === 'Completed' ? 'Marked Completed' : 'Complete Day Lesson'}
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => handleUpdateStatus('In Progress')}
                  disabled={isUpdatingStatus || day.status === 'In Progress'}
                >
                  Set In Progress
                </Button>
                {day.status !== 'Not Started' && (
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => handleUpdateStatus('Not Started')}
                    disabled={isUpdatingStatus}
                    className="text-[#737373]"
                  >
                    Reset Status
                  </Button>
                )}
              </>
            ) : (
              <span className="text-xs text-[#737373] italic font-mono">
                Faculty Observer View (Read-Only)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="md"
              onClick={onClose}
            >
              Return to Roadmap
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
