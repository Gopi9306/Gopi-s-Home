import React, { useState, useEffect } from 'react';
import {
  X,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Award,
  Layers,
  Terminal,
  HelpCircle
} from 'lucide-react';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { api, AssessmentItem, AssessmentResult, LearningWeekItem } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface WeeklyAssessmentModalProps {
  weekNumber: number;
  onClose: () => void;
  onSaved?: () => void;
}

export const WeeklyAssessmentModal: React.FC<WeeklyAssessmentModalProps> = ({
  weekNumber,
  onClose,
  onSaved,
}) => {
  const { user } = useAuth();
  const isProfessor = user?.role === 'professor';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [assessment, setAssessment] = useState<AssessmentItem | null>(null);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [week, setWeek] = useState<LearningWeekItem | null>(null);

  // Form State for 4 Weighted Sections
  const [conceptsScore, setConceptsScore] = useState<number>(85);
  const [practicalScore, setPracticalScore] = useState<number>(90);
  const [troubleshootingScore, setTroubleshootingScore] = useState<number>(80);
  const [documentationScore, setDocumentationScore] = useState<number>(85);

  const [repoUrl, setRepoUrl] = useState<string>('');
  const [evidenceUrl, setEvidenceUrl] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [professorFeedback, setProfessorFeedback] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    api.getAssessmentByWeek(weekNumber)
      .then((res) => {
        if (!isMounted) return;
        setAssessment(res.assessment);
        setResult(res.result);
        setWeek(res.week);

        if (res.result) {
          setConceptsScore(res.result.concepts_score || 85);
          setPracticalScore(res.result.practical_score || 90);
          setTroubleshootingScore(res.result.troubleshooting_score || 80);
          setDocumentationScore(res.result.documentation_score || 85);
          setRepoUrl(res.result.repo_url || '');
          setEvidenceUrl(res.result.evidence_url || '');
          setNotes(res.result.notes || '');
          setProfessorFeedback(res.result.professor_feedback || '');
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.message || 'Error loading assessment.');
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [weekNumber]);

  // Real-time weighted score calculation
  const weightedTotal = Math.round(
    (Number(conceptsScore) * 0.15) +
    (Number(practicalScore) * 0.50) +
    (Number(troubleshootingScore) * 0.20) +
    (Number(documentationScore) * 0.15)
  );

  let currentGrade = 'F';
  if (weightedTotal >= 90) currentGrade = 'S (Outstanding)';
  else if (weightedTotal >= 80) currentGrade = 'A (Excellent)';
  else if (weightedTotal >= 70) currentGrade = 'B (Good)';
  else if (weightedTotal >= 60) currentGrade = 'C (Satisfactory)';
  else currentGrade = 'F (Needs Improvement)';

  // Parse Rubric
  const rubric = (() => {
    try {
      return JSON.parse(assessment?.evaluation_rubric || '{}');
    } catch {
      return {};
    }
  })();

  const handleSubmitEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assessment) return;

    setIsSubmitting(true);
    setError(null);

    try {
      let finalEvidenceUrl = evidenceUrl.trim();
      if (selectedFile) {
        const uploadRes = await api.uploadEvidenceScreenshot(selectedFile);
        if (uploadRes.success) {
          finalEvidenceUrl = uploadRes.url;
        }
      }

      const res = await api.evaluateAssessment(assessment.id, {
        concepts_score: Number(conceptsScore),
        practical_score: Number(practicalScore),
        troubleshooting_score: Number(troubleshootingScore),
        documentation_score: Number(documentationScore),
        repo_url: repoUrl.trim(),
        evidence_url: finalEvidenceUrl,
        notes: notes.trim(),
        professor_feedback: professorFeedback.trim(),
      });

      if (res.success && res.result) {
        setResult(res.result);
        setSuccessMessage(`Assessment evaluated successfully! Score: ${res.result.score}/100 (Grade ${res.result.grade})`);
        setTimeout(() => setSuccessMessage(null), 4000);
        if (onSaved) onSaved();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit assessment evaluation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-[#000000]/60 flex items-center justify-center p-4">
        <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] p-8 max-w-md w-full text-center">
          <div className="w-8 h-8 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-mono uppercase tracking-wider text-[#737373]">
            Loading Assessment Rubric...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#000000]/60 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        
        {/* Header Bar */}
        <div className="p-4 border-b border-[#E5E5E5] flex items-center justify-between bg-[#FAFAFA] shrink-0">
          <div className="flex items-center gap-2">
            <Badge variant="code" size="sm">
              WEEK {weekNumber} ASSESSMENT
            </Badge>
            <span className="text-xs font-bold text-[#111111]">
              Practical Engineering Exam
            </span>
            {result && (
              <Badge variant="solid" size="sm">
                GRADE {result.grade} ({result.score}%)
              </Badge>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-[#E5E5E5] rounded-[4px] text-[#737373]"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 text-[#111111]">
          <div>
            <span className="text-xs font-mono text-[#737373] uppercase">
              {week?.title}
            </span>
            <h2 className="text-xl font-bold tracking-tight text-[#111111]">
              {assessment?.title || `Week ${weekNumber} Practical Assessment`}
            </h2>
          </div>

          {successMessage && (
            <div className="p-3 bg-[#111111] text-[#FFFFFF] rounded-[6px] text-xs font-mono flex items-center gap-2">
              <CheckCircle2 size={15} />
              <span>{successMessage}</span>
            </div>
          )}

          {error && (
            <div className="p-3 bg-[#F5F5F5] border border-[#111111] rounded-[6px] text-xs font-mono text-[#111111] flex items-center gap-2">
              <AlertTriangle size={15} />
              <span>{error}</span>
            </div>
          )}

          {/* Assessment Weighting Overview Card */}
          <div className="p-4 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] space-y-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
              <Award size={14} />
              Required Assessment Weighting Breakdown
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="p-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[4px]">
                <div className="text-[11px] font-mono text-[#737373] uppercase">Concepts</div>
                <div className="text-base font-bold text-[#111111] font-mono">15%</div>
              </div>
              <div className="p-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[4px]">
                <div className="text-[11px] font-mono text-[#737373] uppercase">Practical</div>
                <div className="text-base font-bold text-[#111111] font-mono">50%</div>
              </div>
              <div className="p-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[4px]">
                <div className="text-[11px] font-mono text-[#737373] uppercase">Troubleshooting</div>
                <div className="text-base font-bold text-[#111111] font-mono">20%</div>
              </div>
              <div className="p-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[4px]">
                <div className="text-[11px] font-mono text-[#737373] uppercase">Documentation</div>
                <div className="text-base font-bold text-[#111111] font-mono">15%</div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmitEvaluation} className="space-y-6">

            {/* 1. Concepts (15%) */}
            <div className="p-4 border border-[#E5E5E5] rounded-[6px] space-y-3 bg-[#FFFFFF]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <Layers size={14} />
                  1. Conceptual Understanding (Weight: 15%)
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-mono text-[#737373]">Score / 100:</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={conceptsScore}
                    onChange={(e) => setConceptsScore(Number(e.target.value))}
                    className="w-16 p-1 border border-[#111111] rounded-[4px] font-mono text-xs text-center"
                  />
                </div>
              </div>

              {rubric.conceptsQuestions && (
                <div className="space-y-2 pt-1">
                  {rubric.conceptsQuestions.map((q: string, idx: number) => (
                    <div key={idx} className="p-2.5 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[4px] text-xs">
                      <span className="font-mono text-[#737373] mr-2">Q{idx + 1}:</span>
                      <span className="text-[#262626] font-medium">{q}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 2. Practical Implementation (50%) */}
            <div className="p-4 border-2 border-[#111111] rounded-[6px] space-y-3 bg-[#FAFAFA]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <Terminal size={14} />
                  2. Practical Implementation (Weight: 50%)
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-mono text-[#737373]">Score / 100:</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={practicalScore}
                    onChange={(e) => setPracticalScore(Number(e.target.value))}
                    className="w-16 p-1 border border-[#111111] rounded-[4px] font-mono text-xs text-center font-bold"
                  />
                </div>
              </div>

              {rubric.practicalScenario && (
                <div className="p-3 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[4px] text-xs text-[#333333] leading-relaxed">
                  <span className="font-semibold block mb-1">Scenario Brief:</span>
                  {rubric.practicalScenario}
                </div>
              )}

              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  GitHub Deliverable Repository URL
                </label>
                <Input
                  placeholder="https://github.com/..."
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                />
              </div>
            </div>

            {/* 3. Troubleshooting (20%) */}
            <div className="p-4 border border-[#E5E5E5] rounded-[6px] space-y-3 bg-[#FFFFFF]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <HelpCircle size={14} />
                  3. Troubleshooting Scenario (Weight: 20%)
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-mono text-[#737373]">Score / 100:</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={troubleshootingScore}
                    onChange={(e) => setTroubleshootingScore(Number(e.target.value))}
                    className="w-16 p-1 border border-[#111111] rounded-[4px] font-mono text-xs text-center"
                  />
                </div>
              </div>

              {rubric.troubleshootingScenario && (
                <div className="p-3 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[4px] text-xs text-[#333333] leading-relaxed">
                  <span className="font-semibold block mb-1">Incident Scenario:</span>
                  {rubric.troubleshootingScenario}
                </div>
              )}
            </div>

            {/* 4. Documentation & Reflection (15%) */}
            <div className="p-4 border border-[#E5E5E5] rounded-[6px] space-y-3 bg-[#FFFFFF]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                  <FileText size={14} />
                  4. Documentation & Reflection (Weight: 15%)
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-mono text-[#737373]">Score / 100:</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={documentationScore}
                    onChange={(e) => setDocumentationScore(Number(e.target.value))}
                    className="w-16 p-1 border border-[#111111] rounded-[4px] font-mono text-xs text-center"
                  />
                </div>
              </div>

              {rubric.documentationRequirements && (
                <ul className="space-y-1 text-xs text-[#404040] list-disc list-inside">
                  {rubric.documentationRequirements.map((req: string, idx: number) => (
                    <li key={idx}>{req}</li>
                  ))}
                </ul>
              )}

              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  Documentation & Implementation Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Summary of architectural invariants, trade-offs, and runbook details..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] text-xs font-sans text-[#111111] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                    Evidence Screenshot URL
                  </label>
                  <Input
                    placeholder="/api/storage/files/evidence_... or URL"
                    value={evidenceUrl}
                    onChange={(e) => setEvidenceUrl(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                    Or Upload Screenshot File
                  </label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="text-xs file:mr-2 file:py-1.5 file:px-2.5 file:rounded-[4px] file:border file:border-[#111111] file:text-[11px] file:bg-[#111111] file:text-[#FFFFFF] cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Professor Feedback Section */}
            {(isProfessor || result?.professor_feedback) && (
              <div className="p-4 bg-[#F5F5F5] border border-[#111111] rounded-[6px] space-y-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111] block">
                  Faculty Review & Evaluation Notes
                </span>
                {isProfessor ? (
                  <textarea
                    rows={2}
                    placeholder="Enter formal academic evaluation, feedback on terminal execution, and assessment remarks..."
                    value={professorFeedback}
                    onChange={(e) => setProfessorFeedback(e.target.value)}
                    className="w-full p-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] text-xs font-sans text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                ) : (
                  <p className="text-xs text-[#262626] italic bg-[#FFFFFF] p-3 rounded-[4px] border border-[#E5E5E5]">
                    "{result?.professor_feedback || 'Pending faculty review.'}"
                  </p>
                )}
              </div>
            )}

            {/* Live Calculation Footer Banner */}
            <div className="p-4 bg-[#111111] text-[#FFFFFF] rounded-[6px] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-[#A3A3A3] uppercase">
                  Weighted Score: (15% C + 50% P + 20% T + 15% D)
                </div>
                <div className="text-xl font-bold font-mono">
                  {weightedTotal} / 100 • Grade {currentGrade}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  icon={<CheckCircle2 size={15} />}
                  disabled={isSubmitting}
                  className="bg-[#FFFFFF] text-[#111111] hover:bg-[#F5F5F5]"
                >
                  {isSubmitting ? 'Recording Grade...' : 'Save Evaluation Permanently'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={onClose}
                  className="border-[#FFFFFF] text-[#FFFFFF] hover:bg-[#262626]"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
