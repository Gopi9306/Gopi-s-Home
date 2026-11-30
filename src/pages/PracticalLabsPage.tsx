import React, { useState, useEffect, useCallback } from 'react';
import {
  Terminal,
  Clock,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  X,
  Image as ImageIcon,
  Copy,
  Layers,
  Wrench,
  HelpCircle,
  Check,
  AlertTriangle
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { api, PracticalLabItem, LabSubmission } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const PracticalLabsPage: React.FC = () => {
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';
  const isProfessor = user?.role === 'professor';

  const [labs, setLabs] = useState<PracticalLabItem[]>([]);
  const [submissions, setSubmissions] = useState<LabSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLabId, setSelectedLabId] = useState<string | null>(null);

  // Submit Evidence Modal State
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [submittingLab, setSubmittingLab] = useState<PracticalLabItem | null>(null);
  const [repoUrl, setRepoUrl] = useState('');
  const [codeLink, setCodeLink] = useState('');
  const [implNotes, setImplNotes] = useState('');
  const [resultDesc, setResultDesc] = useState('');
  const [cliLog, setCliLog] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Professor Review State
  const [reviewingSubId, setReviewingSubId] = useState<string | null>(null);
  const [reviewFeedback, setReviewFeedback] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);

  // Copy command indicator
  const [copiedCmdIdx, setCopiedCmdIdx] = useState<number | null>(null);

  const categories = ['All', 'Linux', 'AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Terraform'];

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setDbError(null);
    try {
      const data = await api.getLabsAndSubmissions();
      setLabs(data.labs);
      setSubmissions(data.submissions);
      if (data.labs.length > 0 && !selectedLabId) {
        setSelectedLabId(data.labs[0].id);
      }
    } catch (err: any) {
      setDbError(err.message || 'Error loading labs data.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedLabId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOpenSubmit = (lab: PracticalLabItem) => {
    setSubmittingLab(lab);
    setRepoUrl('');
    setCodeLink('');
    setImplNotes('');
    setResultDesc('');
    setCliLog('');
    setSelectedFile(null);
    setFormError('');
    setIsSubmitModalOpen(true);
  };

  const handleSubmitEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submittingLab) return;

    if (!repoUrl.trim() && !codeLink.trim() && !implNotes.trim() && !resultDesc.trim() && !cliLog.trim() && !selectedFile) {
      setFormError('Please provide at least a GitHub link, code link, implementation notes, or upload a screenshot.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    try {
      let uploadedScreenshotUrl = '';
      if (selectedFile) {
        const uploadRes = await api.uploadEvidenceScreenshot(selectedFile);
        if (uploadRes.success) {
          uploadedScreenshotUrl = uploadRes.url;
        }
      }

      const res = await api.submitLab(submittingLab.id, {
        repository_url: repoUrl.trim(),
        code_link: codeLink.trim(),
        implementation_notes: implNotes.trim(),
        result_description: resultDesc.trim(),
        cli_execution_log: cliLog.trim(),
        evidence_screenshot_url: uploadedScreenshotUrl,
      });

      if (res.success && res.submission) {
        setSubmissions((prev) => [res.submission, ...prev]);
        setIsSubmitModalOpen(false);
        setSaveSuccess(`Lab artifact for ${submittingLab.lab_code} saved permanently in Supabase.`);
        setTimeout(() => setSaveSuccess(null), 3500);
      }
    } catch (err: any) {
      setFormError(err.message || 'Error submitting lab evidence.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReviewSubmission = async (subId: string, status: 'approved' | 'rejected') => {
    if (!reviewFeedback.trim()) {
      alert('Please provide feedback notes before saving review.');
      return;
    }

    setIsReviewing(true);
    try {
      const res = await api.reviewLabSubmission(subId, {
        status,
        professor_feedback: reviewFeedback.trim(),
      });

      if (res.success && res.submission) {
        setSubmissions((prev) =>
          prev.map((s) => (s.id === subId ? res.submission : s))
        );
        setReviewingSubId(null);
        setReviewFeedback('');
        setSaveSuccess('Professor review saved permanently.');
        setTimeout(() => setSaveSuccess(null), 3000);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to submit review.');
    } finally {
      setIsReviewing(false);
    }
  };

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedCmdIdx(idx);
    setTimeout(() => setCopiedCmdIdx(null), 2000);
  };

  const filteredLabs = labs.filter((lab) => {
    if (selectedCategory === 'All') return true;
    return lab.category === selectedCategory;
  });

  const activeLab = labs.find((l) => l.id === selectedLabId) || labs[0];
  const activeSubmissions = submissions.filter((s) => s.lab_id === activeLab?.id);
  const activeSubmission = activeSubmissions[0];

  // Helper safe parse
  const safeParse = (jsonStr?: string, fallback: any = []) => {
    try {
      return JSON.parse(jsonStr || JSON.stringify(fallback));
    } catch {
      return fallback;
    }
  };

  const implementationSteps: string[] = safeParse(activeLab?.implementation_steps_json, []);
  const commandsList: string[] = safeParse(activeLab?.commands_json, []);
  const commonErrors: Array<{ error: string; fix: string }> = safeParse(activeLab?.common_errors_json, []);
  const troubleshootingList: string[] = safeParse(activeLab?.troubleshooting_json, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E5E5]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Terminal size={16} className="text-[#111111]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#737373]">
              Cloud DevOps Engineering Sandbox
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Dedicated Practical Labs Workspace
          </h1>
          <p className="text-sm text-[#737373] mt-1 max-w-2xl">
            Production-grade lab sandboxes validating infrastructure code with multi-channel Supabase evidence submission and faculty review.
          </p>
        </div>

        <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] text-right shrink-0">
          <div className="text-[11px] font-mono uppercase text-[#737373]">Approved Submissions</div>
          <div className="text-lg font-bold text-[#111111] font-mono">
            {submissions.filter((s) => s.status === 'approved').length} / {labs.length}
          </div>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-[#111111] text-[#FFFFFF] rounded-[6px] text-xs font-mono flex items-center gap-2">
          <CheckCircle2 size={15} />
          <span>{saveSuccess}</span>
        </div>
      )}

      {dbError && (
        <div className="p-3 bg-[#F5F5F5] border border-[#111111] rounded-[6px] text-xs text-[#111111] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={15} />
            <span>Database Connection Error: {dbError}</span>
          </div>
          <button onClick={loadData} className="underline font-mono text-[11px]">Retry</button>
        </div>
      )}

      {/* Category Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-[6px] text-xs font-medium whitespace-nowrap transition-colors border ${
              selectedCategory === cat
                ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                : 'bg-[#FFFFFF] text-[#737373] border-[#E5E5E5] hover:text-[#111111] hover:border-[#111111]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="p-12 text-center select-none">
          <div className="w-7 h-7 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-mono uppercase text-[#737373]">
            Retrieving labs and submissions from database...
          </p>
        </div>
      )}

      {/* ===================================================================== */}
      {/* DEDICATED LAB WORKSPACE (ALL 10 SPECIFICATIONS) */}
      {/* ===================================================================== */}
      {!isLoading && activeLab && (
        <div className="border-2 border-[#111111] rounded-[8px] bg-[#FFFFFF] shadow-sm overflow-hidden space-y-0">
          
          {/* Workspace Title & Category Header */}
          <div className="p-4 sm:p-5 bg-[#FAFAFA] border-b border-[#E5E5E5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-2.5 py-1 bg-[#111111] text-[#FFFFFF] font-mono text-xs font-bold rounded-[4px]">
                {activeLab.lab_code}
              </span>
              <Badge variant="outline" size="sm">
                {activeLab.category}
              </Badge>
              <Badge variant="subtle" size="sm">
                {activeLab.difficulty}
              </Badge>
              <span className="text-xs font-mono text-[#737373] flex items-center gap-1">
                <Clock size={13} /> {activeLab.duration_minutes} Mins
              </span>
            </div>

            <div className="flex items-center gap-2">
              {isOwner ? (
                <Button
                  variant="primary"
                  size="sm"
                  icon={<Upload size={13} />}
                  onClick={() => handleOpenSubmit(activeLab)}
                >
                  {activeSubmission ? 'Submit New Evidence' : 'Submit Lab Artifact'}
                </Button>
              ) : (
                <Badge variant="outline" size="sm">
                  Professor Review Mode
                </Badge>
              )}
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111111]">
                {activeLab.title}
              </h2>
            </div>

            {/* 1. Problem Statement */}
            <div className="p-4 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] space-y-1.5">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                <Layers size={14} />
                1. Problem Statement
              </span>
              <p className="text-xs text-[#262626] leading-relaxed">
                {activeLab.problem_statement || activeLab.description}
              </p>
            </div>

            {/* 2 & 3. Required Environment & Prerequisites */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] space-y-1">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <Wrench size={13} />
                  2. Required Environment
                </span>
                <p className="text-xs text-[#525252]">
                  {activeLab.required_environment || 'Linux / Cloud terminal with administrator credentials.'}
                </p>
              </div>

              <div className="p-3.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] space-y-1">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <CheckCircle2 size={13} />
                  3. Prerequisites
                </span>
                <p className="text-xs text-[#525252]">
                  {activeLab.prerequisites || 'Familiarity with foundational CLI concepts and cloud architecture.'}
                </p>
              </div>
            </div>

            {/* 4. Implementation Steps */}
            {implementationSteps.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <Terminal size={14} />
                  4. Implementation Steps
                </span>
                <div className="space-y-2 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[6px] p-3 text-xs">
                  {implementationSteps.map((step, idx) => (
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

            {/* 5. Commands (with quick-copy) */}
            {commandsList.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <Terminal size={14} />
                  5. Verified Execution Commands
                </span>
                <div className="bg-[#111111] text-[#FFFFFF] p-3 rounded-[6px] font-mono text-xs space-y-2">
                  {commandsList.map((cmd, idx) => (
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
                        {copiedCmdIdx === idx ? (
                          <Check size={13} className="text-[#FFFFFF]" />
                        ) : (
                          <Copy size={13} />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6 & 7. Expected Result & Validation Instructions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] space-y-1">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111]">
                  6. Expected Result
                </span>
                <p className="text-xs text-[#525252] leading-relaxed">
                  {activeLab.expected_result || activeLab.verification_spec}
                </p>
              </div>

              <div className="p-3.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] space-y-1">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111]">
                  7. Validation Instructions
                </span>
                <p className="text-xs text-[#525252] leading-relaxed">
                  {activeLab.validation_instructions || activeLab.verification_spec}
                </p>
              </div>
            </div>

            {/* 8. Common Errors */}
            {commonErrors.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <AlertTriangle size={14} />
                  8. Common Errors & Root Causes
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {commonErrors.map((err, idx) => (
                    <div key={idx} className="p-3 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[4px] text-xs space-y-1">
                      <div className="font-semibold text-[#111111] flex items-center gap-1.5">
                        <AlertCircle size={13} />
                        <span>Error: {err.error}</span>
                      </div>
                      <p className="text-[#525252] font-mono text-[11px] bg-[#FFFFFF] p-2 border border-[#E5E5E5] rounded-[4px]">
                        <span className="text-[#737373]">Fix: </span>
                        {err.fix}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 9. Troubleshooting */}
            {troubleshootingList.length > 0 && (
              <div className="p-3.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] space-y-1.5">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <HelpCircle size={14} />
                  9. Troubleshooting Workflow
                </span>
                <ul className="space-y-1 text-xs text-[#404040] list-disc list-inside">
                  {troubleshootingList.map((t, idx) => (
                    <li key={idx} className="font-mono">{t}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* 10. Submission Requirements */}
            <div className="p-4 border-2 border-[#111111] rounded-[6px] space-y-1.5 bg-[#FFFFFF]">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                <FileCheck size={14} />
                10. Submission Requirements
              </span>
              <p className="text-xs text-[#262626] leading-relaxed">
                {activeLab.submission_requirements || 'Upload terminal screenshot proof, submit GitHub repository link, and document CLI output.'}
              </p>
            </div>

            {/* Submissions History & Professor Feedback for Active Lab */}
            <div className="space-y-3 pt-3 border-t border-[#E5E5E5]">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                <FileCheck size={14} />
                Saved Evidence Submissions ({activeSubmissions.length})
              </span>

              {activeSubmissions.length === 0 ? (
                <div className="p-4 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[6px] text-xs font-mono text-[#737373] text-center">
                  No lab submissions yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {activeSubmissions.map((sub) => (
                    <div key={sub.id} className="p-4 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[#737373]">
                          Submitted: {new Date(sub.submitted_at).toLocaleString()}
                        </span>
                        <Badge variant={sub.status === 'approved' ? 'solid' : 'outline'} size="sm">
                          {sub.status.toUpperCase()}
                        </Badge>
                      </div>

                      {sub.repository_url && (
                        <div className="text-xs">
                          <span className="font-semibold text-[#111111]">GitHub Repository: </span>
                          <a href={sub.repository_url} target="_blank" rel="noreferrer" className="underline font-mono">
                            {sub.repository_url}
                          </a>
                        </div>
                      )}

                      {sub.code_link && (
                        <div className="text-xs">
                          <span className="font-semibold text-[#111111]">Code / Gist Link: </span>
                          <a href={sub.code_link} target="_blank" rel="noreferrer" className="underline font-mono">
                            {sub.code_link}
                          </a>
                        </div>
                      )}

                      {sub.implementation_notes && (
                        <p className="text-xs text-[#404040]">
                          <span className="font-semibold text-[#111111]">Notes: </span>
                          {sub.implementation_notes}
                        </p>
                      )}

                      {sub.result_description && (
                        <p className="text-xs text-[#404040]">
                          <span className="font-semibold text-[#111111]">Results: </span>
                          {sub.result_description}
                        </p>
                      )}

                      {sub.evidence_screenshot_url && (
                        <div className="flex items-center gap-1.5 pt-1">
                          <ImageIcon size={14} />
                          <a href={sub.evidence_screenshot_url} target="_blank" rel="noreferrer" className="underline font-mono text-[11px]">
                            View Evidence Screenshot (Supabase Storage)
                          </a>
                        </div>
                      )}

                      {sub.professor_feedback && (
                        <div className="pt-2 border-t border-[#E5E5E5]">
                          <span className="font-semibold text-[#111111] block mb-0.5">Professor Feedback:</span>
                          <p className="text-[#333333] italic">"{sub.professor_feedback}"</p>
                        </div>
                      )}

                      {/* Professor Review Action */}
                      {isProfessor && reviewingSubId !== sub.id && (
                        <div className="pt-2 border-t border-[#E5E5E5]">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setReviewingSubId(sub.id);
                              setReviewFeedback(sub.professor_feedback || '');
                            }}
                          >
                            Review & Grade Submission
                          </Button>
                        </div>
                      )}

                      {isProfessor && reviewingSubId === sub.id && (
                        <div className="p-3 bg-[#FFFFFF] border border-[#111111] rounded-[6px] space-y-2 mt-2">
                          <span className="font-mono text-xs font-bold uppercase text-[#111111] block">
                            Faculty Evaluation
                          </span>
                          <textarea
                            rows={2}
                            placeholder="Provide formal feedback..."
                            value={reviewFeedback}
                            onChange={(e) => setReviewFeedback(e.target.value)}
                            className="w-full p-2 border border-[#E5E5E5] rounded-[4px] text-xs font-sans text-[#111111]"
                          />
                          <div className="flex items-center gap-2">
                            <Button
                              variant="primary"
                              size="sm"
                              disabled={isReviewing}
                              onClick={() => handleReviewSubmission(sub.id, 'approved')}
                            >
                              Approve Artifact
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={isReviewing}
                              onClick={() => handleReviewSubmission(sub.id, 'rejected')}
                            >
                              Reject & Request Revision
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setReviewingSubId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Grid of Labs Catalog */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#111111]">
          Available Lab Catalog ({filteredLabs.length})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLabs.map((lab) => {
            const isSelected = selectedLabId === lab.id;
            const sub = submissions.find((s) => s.lab_id === lab.id);

            return (
              <Card
                key={lab.id}
                onClick={() => setSelectedLabId(lab.id)}
                className={`cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected ? 'border-[#111111] ring-1 ring-[#111111] shadow-xs' : 'hover:border-[#111111]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-mono text-[#737373]">{lab.lab_code}</span>
                    <Badge variant="code" size="sm">
                      {lab.category}
                    </Badge>
                  </div>

                  <h4 className="font-bold text-sm text-[#111111] mb-2 line-clamp-2">
                    {lab.title}
                  </h4>

                  <p className="text-xs text-[#525252] line-clamp-2 mb-3">
                    {lab.problem_statement || lab.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5E5E5] flex items-center justify-between text-[11px] font-mono text-[#737373]">
                  <span className="flex items-center gap-1">
                    <Clock size={12} />
                    {lab.duration_minutes}m
                  </span>
                  <Badge variant={sub?.status === 'approved' ? 'solid' : sub ? 'subtle' : 'outline'} size="sm">
                    {sub ? sub.status.toUpperCase() : 'NOT SUBMITTED'}
                  </Badge>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Multi-Channel Evidence Submission Modal (Owner Only) */}
      {isSubmitModalOpen && submittingLab && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] max-w-lg w-full p-6 shadow-xl relative my-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E5E5E5]">
              <div className="flex items-center gap-2">
                <FileCheck size={18} className="text-[#111111]" />
                <h3 className="font-bold text-base text-[#111111]">
                  Submit Evidence: {submittingLab.lab_code}
                </h3>
              </div>
              <button
                onClick={() => setIsSubmitModalOpen(false)}
                className="text-[#737373] hover:text-[#111111]"
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-2.5 bg-[#F5F5F5] border border-[#111111] text-xs text-[#111111] rounded-[4px] flex items-center gap-2">
                <AlertCircle size={14} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitEvidence} className="space-y-4">
              <div>
                <Input
                  label="GitHub Repository URL"
                  placeholder="https://github.com/..."
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <Input
                  label="Code Link / Gist / Artifact"
                  placeholder="https://gist.github.com/..."
                  value={codeLink}
                  onChange={(e) => setCodeLink(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#111111] mb-1.5 uppercase font-mono">
                  Implementation Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Architectural choices, configuration flags..."
                  value={implNotes}
                  onChange={(e) => setImplNotes(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <Input
                  label="Result Description"
                  placeholder="Verified terminal stdout, exit 0, latency < 10ms..."
                  value={resultDesc}
                  onChange={(e) => setResultDesc(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#111111] mb-1.5 uppercase font-mono">
                  Upload Evidence Screenshot (Supabase Storage)
                </label>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  disabled={isSubmitting}
                  className="w-full text-xs text-[#525252] file:mr-3 file:py-1.5 file:px-3 file:rounded-[4px] file:border file:border-[#111111] file:text-xs file:font-semibold file:bg-[#111111] file:text-[#FFFFFF]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#111111] mb-1.5 uppercase font-mono">
                  CLI Execution Log / Test Output
                </label>
                <textarea
                  rows={3}
                  placeholder="Paste stdout from terminal command execution..."
                  value={cliLog}
                  onChange={(e) => setCliLog(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-2.5 text-xs font-mono text-[#111111] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E5E5E5]">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setIsSubmitModalOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Uploading to Supabase...' : 'Submit Evidence'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
