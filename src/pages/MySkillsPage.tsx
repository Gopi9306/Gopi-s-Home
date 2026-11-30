import React, { useState, useEffect, useCallback } from 'react';
import {
  Award,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  Clock,
  X,
  AlertCircle,
  Check,
  Sliders
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { api, SkillItem } from '../services/api';
import { useAuth } from '../context/AuthContext';

const SKILL_CATEGORIES = [
  'All',
  'Linux',
  'Networking',
  'Python',
  'Bash',
  'AWS',
  'Git',
  'CI/CD',
  'Docker',
  'Kubernetes',
  'Ansible',
  'Terraform',
  'Monitoring and Security',
] as const;

export const MySkillsPage: React.FC = () => {
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';

  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  // Modal State for Manual Proficiency Evaluation
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(null);
  const [editLevel, setEditLevel] = useState<'Beginner' | 'Basic' | 'Intermediate' | 'Advanced'>('Basic');
  const [editPercentage, setEditPercentage] = useState(50);
  const [editStatus, setEditStatus] = useState<string>('In Progress');
  const [editEvidence, setEditEvidence] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const loadSkills = useCallback(async () => {
    setIsLoading(true);
    setDbError(null);
    try {
      const data = await api.getSkills();
      setSkills(data);
    } catch (err: any) {
      setDbError(err.message || 'Failed to fetch skills matrix.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  const openEvaluationModal = (skill: SkillItem) => {
    setSelectedSkill(skill);
    const validLevel = (['Beginner', 'Basic', 'Intermediate', 'Advanced'].includes(skill.proficiency_level)
      ? skill.proficiency_level
      : 'Basic') as 'Beginner' | 'Basic' | 'Intermediate' | 'Advanced';

    setEditLevel(validLevel);
    setEditPercentage(skill.proficiency_percentage || 0);
    setEditStatus(skill.learning_status || 'Learning');
    setEditEvidence(skill.practical_evidence || '');
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleUpdateProficiency = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSkill) return;

    setIsSaving(true);
    setModalError(null);

    try {
      await api.updateSkill(selectedSkill.id, {
        proficiency_level: editLevel,
        proficiency_percentage: Number(editPercentage),
        learning_status: editStatus,
        practical_evidence: editEvidence.trim(),
      });

      setSuccessMsg(`Proficiency rating for "${selectedSkill.name}" updated to ${editLevel} (${editPercentage}%).`);
      setIsModalOpen(false);
      await loadSkills();
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      setModalError(err.message || 'Failed to update skill proficiency.');
    } finally {
      setIsSaving(false);
    }
  };

  const parseTools = (toolsJson: string | undefined): string[] => {
    if (!toolsJson) return [];
    try {
      const parsed = JSON.parse(toolsJson);
      return Array.isArray(parsed) ? parsed : [toolsJson];
    } catch {
      return toolsJson.split(',').map((t) => t.trim()).filter(Boolean);
    }
  };

  const filteredSkills = skills.filter((s) => {
    if (activeCategory === 'All') return true;
    return s.category.toLowerCase() === activeCategory.toLowerCase();
  });

  const averageProficiency = skills.length > 0
    ? Math.round(skills.reduce((acc, s) => acc + (s.proficiency_percentage || 0), 0) / skills.length)
    : 0;

  const masteredCount = skills.filter((s) => s.proficiency_level === 'Advanced' || s.learning_status === 'Mastered').length;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E5E5]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Award size={16} className="text-[#111111]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#737373]">
              Verified Competencies & Readiness
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Cloud & DevOps Skills Matrix
          </h1>
          <p className="text-sm text-[#737373] mt-1 max-w-2xl">
            Objective technical capability matrix across 12 engineering domains evaluated through verified lab artifacts, automated test benches, and infrastructure delivery.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] text-right">
            <div className="text-[11px] font-mono uppercase text-[#737373]">Avg Competency</div>
            <div className="text-lg font-bold text-[#111111] font-mono">
              {averageProficiency}%
            </div>
          </div>
          <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] text-right">
            <div className="text-[11px] font-mono uppercase text-[#737373]">Tracked Domains</div>
            <div className="text-lg font-bold text-[#111111] font-mono">
              {skills.length} Domains{' '}
              <span className="text-xs font-normal text-[#737373]">({masteredCount} Adv)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Manual Evaluation Policy Banner */}
      <div className="p-4 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] flex items-start gap-3">
        <ShieldCheck size={18} className="text-[#111111] shrink-0 mt-0.5" />
        <div className="text-xs text-[#404040] space-y-1">
          <p className="font-semibold text-[#111111]">
            Strict Practical Competency Policy:
          </p>
          <p>
            Proficiency levels (<strong>Beginner</strong>, <strong>Basic</strong>, <strong>Intermediate</strong>, <strong>Advanced</strong>) are updated manually by the Owner based on actual practical execution and troubleshooting mastery. Marking a lesson complete does not automatically increase technical proficiency.
          </p>
        </div>
      </div>

      {averageProficiency === 0 && (
        <div className="p-4 bg-[#FAFAFA] border border-[#111111] rounded-[6px] flex items-center gap-3">
          <Award size={18} className="text-[#111111] shrink-0" />
          <div className="text-xs text-[#404040]">
            <p className="font-semibold text-[#111111]">
              Your skills will appear as you complete practical work.
            </p>
            <p className="text-[#737373]">
              All 12 technical domains start unassessed at 0%. Complete practical labs and record verified hands-on execution to evaluate technical proficiency.
            </p>
          </div>
        </div>
      )}

      {/* Notifications */}
      {successMsg && (
        <div className="p-3.5 bg-[#FFFFFF] border border-[#111111] rounded-[6px] text-xs font-mono text-[#111111] flex items-center gap-2 animate-fadeIn">
          <Check size={14} className="text-[#111111]" />
          <span>{successMsg}</span>
        </div>
      )}

      {dbError && (
        <div className="p-3.5 bg-[#FFFFFF] border border-[#111111] rounded-[6px] text-xs text-[#111111] flex items-center gap-2">
          <AlertCircle size={15} className="shrink-0 text-[#111111]" />
          <span>{dbError}</span>
        </div>
      )}

      {/* 12-Category Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {SKILL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-[6px] text-xs font-medium whitespace-nowrap transition-colors border ${
              activeCategory === cat
                ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                : 'bg-[#FFFFFF] text-[#737373] border-[#E5E5E5] hover:text-[#111111] hover:border-[#111111]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Skills Grid */}
      {isLoading ? (
        <div className="p-12 text-center border border-[#E5E5E5] rounded-[6px] bg-[#F5F5F5]">
          <div className="w-5 h-5 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-mono uppercase text-[#737373]">Loading skills matrix from database...</p>
        </div>
      ) : filteredSkills.length === 0 ? (
        <div className="p-12 text-center border border-[#E5E5E5] rounded-[6px] bg-[#FFFFFF]">
          <Award size={28} className="mx-auto text-[#737373] mb-3" />
          <p className="text-sm font-medium text-[#111111]">No skill domains found in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredSkills.map((skill) => {
            const tools = parseTools(skill.primary_tools);
            const updatedTime = skill.updated_at
              ? new Date(skill.updated_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : 'Initial Seed';

            return (
              <Card key={skill.id} className="border-[#E5E5E5] hover:border-[#111111] transition-all flex flex-col justify-between">
                <div className="space-y-4">
                  {/* Top Bar: Category, Name, Level Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="subtle" size="sm">
                          {skill.category}
                        </Badge>
                        {skill.learning_status && (
                          <span className="text-[10px] font-mono uppercase text-[#737373] tracking-wider">
                            [{skill.learning_status}]
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-base text-[#111111]">
                        {skill.name}
                      </h3>
                    </div>

                    <Badge
                      variant={
                        skill.proficiency_percentage === 0
                          ? 'outline'
                          : skill.proficiency_level === 'Advanced'
                          ? 'solid'
                          : skill.proficiency_level === 'Intermediate'
                          ? 'subtle'
                          : 'code'
                      }
                      size="sm"
                    >
                      {skill.proficiency_percentage === 0 ? 'Not started' : skill.proficiency_level}
                    </Badge>
                  </div>

                  {/* Description */}
                  {skill.description && (
                    <p className="text-xs text-[#525252] leading-relaxed">
                      {skill.description}
                    </p>
                  )}

                  {/* Related Learning Days */}
                  {skill.related_days && (
                    <div className="flex items-center gap-1.5 text-xs font-mono text-[#737373]">
                      <Calendar size={12} className="text-[#111111]" />
                      <span className="font-medium text-[#111111]">Related Curriculum:</span>
                      <span>{skill.related_days}</span>
                    </div>
                  )}

                  {/* Practical Evidence Block */}
                  {skill.practical_evidence && (
                    <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px]">
                      <div className="text-[10px] font-mono uppercase text-[#737373] tracking-wider mb-1 flex items-center gap-1">
                        <CheckCircle2 size={11} className="text-[#111111]" />
                        <span>Practical Evidence</span>
                      </div>
                      <p className="text-xs text-[#222222] font-mono leading-relaxed">
                        {skill.practical_evidence}
                      </p>
                    </div>
                  )}

                  {/* Primary Tools Badges */}
                  {tools.length > 0 && (
                    <div>
                      <span className="text-[10px] font-mono uppercase text-[#737373] block mb-1.5">
                        Key Stack & Tools
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {tools.map((tool, idx) => (
                          <Badge key={idx} variant="code" size="sm" className="text-[10px]">
                            {tool}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between items-center text-xs font-mono text-[#737373] mb-1.5">
                      <span>Proficiency Benchmark</span>
                      <span className="font-bold text-[#111111]">{skill.proficiency_percentage}%</span>
                    </div>
                    <ProgressBar value={skill.proficiency_percentage} />
                  </div>
                </div>

                {/* Footer: Last Updated & Owner Edit Button */}
                <div className="pt-4 mt-4 border-t border-[#E5E5E5] flex items-center justify-between text-xs">
                  <span className="text-[11px] font-mono text-[#737373] flex items-center gap-1">
                    <Clock size={11} />
                    <span>Updated: {updatedTime}</span>
                  </span>

                  {isOwner && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEvaluationModal(skill)}
                      className="h-7 text-xs border-[#E5E5E5] text-[#111111] hover:border-[#111111] flex items-center gap-1"
                    >
                      <Sliders size={12} />
                      <span>Update Proficiency</span>
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* OWNER PROFICIENCY UPDATE MODAL */}
      {isModalOpen && selectedSkill && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] max-w-lg w-full shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-[#E5E5E5]">
              <div>
                <h3 className="text-base font-bold text-[#111111]">
                  Manual Proficiency Evaluation
                </h3>
                <p className="text-xs text-[#737373] mt-0.5">
                  Update {selectedSkill.name} ({selectedSkill.category})
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[#737373] hover:text-[#111111] p-1.5 rounded-[4px] hover:bg-[#F5F5F5]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleUpdateProficiency} className="p-6 space-y-4">
              {modalError && (
                <div className="p-3 bg-[#FFFFFF] border border-[#111111] rounded-[6px] text-xs text-[#111111] flex items-center gap-2">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  Proficiency Level *
                </label>
                <select
                  value={editLevel}
                  onChange={(e) => setEditLevel(e.target.value as any)}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] px-3 py-2 text-xs font-mono text-[#111111] focus:outline-none focus:border-[#111111]"
                >
                  <option value="Beginner">Beginner - Foundations understood, supervised execution</option>
                  <option value="Basic">Basic - Standard tasks executed with documentation</option>
                  <option value="Intermediate">Intermediate - Autonomous production configuration & triage</option>
                  <option value="Advanced">Advanced - Deep systems optimization, high-availability architecture</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[11px] font-mono uppercase text-[#737373]">
                    Proficiency Percentage (0 - 100%) *
                  </label>
                  <span className="text-xs font-mono font-bold text-[#111111]">
                    {editPercentage}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={editPercentage}
                  onChange={(e) => setEditPercentage(Number(e.target.value))}
                  className="w-full accent-[#111111] cursor-pointer"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  Learning Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] px-3 py-2 text-xs font-mono text-[#111111] focus:outline-none focus:border-[#111111]"
                >
                  <option value="Not Started">Not Started</option>
                  <option value="Learning">Learning</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Mastered">Mastered</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  Verified Practical Evidence (Labs / Artifacts)
                </label>
                <textarea
                  value={editEvidence}
                  onChange={(e) => setEditEvidence(e.target.value)}
                  rows={3}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-3 text-xs font-mono text-[#111111] focus:outline-none focus:border-[#111111]"
                  placeholder="e.g. Automated hardening script, CIS benchmark pass report, dual-AZ VPC deployment..."
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-[#E5E5E5] flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSaving}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="bg-[#111111] text-[#FFFFFF] hover:bg-[#222222]"
                >
                  {isSaving ? 'Updating...' : 'Save Evaluation'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
