import React, { useState } from 'react';
import {
  BookOpen,
  Terminal,
  FolderGit2,
  Award,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  Github,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { ProgressSummaryResponse, LabSubmission } from '../../services/api';

type CategoryKey = 'lessons' | 'labs' | 'projects' | 'skills' | 'assessments';

interface CategoryItem {
  id: string;
  title: string;
  subtitle?: string;
  statusLabel: string;
  linkUrl?: string | null;
  action?: React.ReactNode;
}

interface LearningCategoriesSectionProps {
  summary: ProgressSummaryResponse | null;
  onReviewSubmission?: (submission: LabSubmission) => void;
}

const CATEGORIES: { key: CategoryKey; label: string; icon: React.ReactNode }[] = [
  { key: 'lessons', label: 'Lessons', icon: <BookOpen size={14} /> },
  { key: 'labs', label: 'Lab Reviews', icon: <Terminal size={14} /> },
  { key: 'projects', label: 'Projects', icon: <FolderGit2 size={14} /> },
  { key: 'skills', label: 'Skills', icon: <Award size={14} /> },
  { key: 'assessments', label: 'Assessments & Reflections', icon: <ShieldCheck size={14} /> },
];

export const LearningCategoriesSection: React.FC<LearningCategoriesSectionProps> = ({
  summary,
  onReviewSubmission,
}) => {
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('lessons');

  const completedLessons: CategoryItem[] = (summary?.completedLessons || []).map((day) => ({
    id: day.id,
    title: day.title,
    subtitle: day.focus_area,
    statusLabel: 'Completed',
  }));

  const inProgressLessons: CategoryItem[] = (summary?.inProgressLessons || []).map((day) => ({
    id: day.id,
    title: day.title,
    subtitle: day.focus_area,
    statusLabel: 'In Progress',
  }));

  const submissions = summary?.submissions || [];
  const completedLabs: CategoryItem[] = submissions
    .filter((s) => s.status === 'approved')
    .map((sub) => ({
      id: sub.id,
      title: sub.lab_title || sub.lab_code || 'Practical Lab',
      subtitle: sub.professor_feedback || sub.implementation_notes || undefined,
      statusLabel: 'Completed',
      linkUrl: sub.repository_url || sub.code_link || null,
    }));

  const inProgressLabs: CategoryItem[] = submissions
    .filter((s) => s.status !== 'approved')
    .map((sub) => ({
      id: sub.id,
      title: sub.lab_title || sub.lab_code || 'Practical Lab',
      subtitle: sub.implementation_notes || sub.result_description || undefined,
      statusLabel: 'In Progress',
      linkUrl: sub.repository_url || sub.code_link || null,
      action: onReviewSubmission ? (
        <button
          type="button"
          onClick={() => onReviewSubmission(sub)}
          className="text-[11px] font-mono underline text-[#111111] hover:opacity-75 cursor-pointer"
        >
          Review Submission
        </button>
      ) : undefined,
    }));

  const projects = summary?.projects || [];
  const phaseProjects = summary?.phaseProjects || [];

  const completedProjects: CategoryItem[] = [
    ...phaseProjects
      .filter((p) => p.status === 'Completed' || p.status === 'Submitted to GitHub')
      .map((p) => ({
        id: `pp_${p.id}`,
        title: p.title,
        subtitle: p.notes || undefined,
        statusLabel: p.status === 'Submitted to GitHub' ? 'Submitted to GitHub' : 'Completed',
        linkUrl: p.github_url || null,
      })),
    ...projects
      .filter((p) => p.status === 'Completed')
      .map((p) => ({
        id: `proj_${p.id}`,
        title: p.title,
        subtitle: p.description || undefined,
        statusLabel: 'Completed',
        linkUrl: p.github_url || null,
      })),
  ];

  const inProgressProjects: CategoryItem[] = [
    ...phaseProjects
      .filter((p) => p.status === 'In Progress')
      .map((p) => ({
        id: `pp_${p.id}`,
        title: p.title,
        subtitle: p.notes || undefined,
        statusLabel: 'In Progress',
        linkUrl: p.github_url || null,
      })),
    ...projects
      .filter((p) => p.status === 'In Progress')
      .map((p) => ({
        id: `proj_${p.id}`,
        title: p.title,
        subtitle: p.description || undefined,
        statusLabel: 'In Progress',
        linkUrl: p.github_url || null,
      })),
  ];

  const skills = summary?.skills || [];
  const completedSkills: CategoryItem[] = skills
    .filter((s) => s.learning_status === 'Mastered')
    .map((s) => ({
      id: s.id,
      title: s.name,
      subtitle: s.category,
      statusLabel: 'Completed',
    }));

  const inProgressSkills: CategoryItem[] = skills
    .filter(
      (s) =>
        s.learning_status === 'In Progress' ||
        (s.proficiency_percentage > 0 && s.learning_status !== 'Mastered')
    )
    .map((s) => ({
      id: s.id,
      title: s.name,
      subtitle: s.category,
      statusLabel: 'In Progress',
    }));

  const assessments = summary?.assessments || [];
  const reflections = summary?.reflections || [];

  const completedAssessments: CategoryItem[] = [
    ...assessments
      .filter((a) => Boolean(a.result))
      .map((a) => ({
        id: `assess_${a.id}`,
        title: a.title,
        subtitle: a.result?.professor_feedback || a.result?.notes || undefined,
        statusLabel: 'Completed',
      })),
    ...reflections.map((r) => ({
      id: `refl_${r.id}`,
      title: r.title,
      subtitle: r.key_learnings || undefined,
      statusLabel: 'Completed',
    })),
  ];

  const inProgressAssessments: CategoryItem[] = assessments
    .filter((a) => !a.result && a.week?.weekly_assessment_status === 'In Progress')
    .map((a) => ({
      id: `assess_${a.id}`,
      title: a.title,
      subtitle: a.week?.title || undefined,
      statusLabel: 'In Progress',
    }));

  const getCategoryLists = (key: CategoryKey): { completed: CategoryItem[]; inProgress: CategoryItem[] } => {
    switch (key) {
      case 'lessons':
        return { completed: completedLessons, inProgress: inProgressLessons };
      case 'labs':
        return { completed: completedLabs, inProgress: inProgressLabs };
      case 'projects':
        return { completed: completedProjects, inProgress: inProgressProjects };
      case 'skills':
        return { completed: completedSkills, inProgress: inProgressSkills };
      case 'assessments':
        return { completed: completedAssessments, inProgress: inProgressAssessments };
    }
  };

  const { completed, inProgress } = getCategoryLists(activeCategory);

  const renderColumn = (title: string, icon: React.ReactNode, items: CategoryItem[], isInProgress: boolean) => (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5 pb-2 border-b border-[#E5E5E5]">
        {icon}
        <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-[#111111]">
          {title}
        </h3>
      </div>

      {items.length === 0 ? (
        <div className="p-5 text-center border border-dashed border-[#E5E5E5] rounded-[6px] text-xs text-[#737373]">
          No activities yet.
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
          {items.map((item) => (
            <Card
              key={item.id}
              padding="sm"
              className={isInProgress ? 'border-[#111111] bg-[#FAFAFA]' : 'border-[#E5E5E5] bg-[#FFFFFF]'}
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-xs font-semibold text-[#111111] leading-snug">
                  {item.title}
                </h4>
                <Badge variant={isInProgress ? 'solid' : 'subtle'} size="sm" className="shrink-0">
                  {item.statusLabel}
                </Badge>
              </div>
              {item.subtitle && (
                <p className="text-[11px] text-[#525252] mt-1 line-clamp-2">
                  {item.subtitle}
                </p>
              )}
              {(item.linkUrl || item.action) && (
                <div className="mt-2 pt-2 border-t border-[#E5E5E5] flex items-center justify-between gap-2">
                  {item.linkUrl ? (
                    <a
                      href={item.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-[#111111] underline hover:opacity-75"
                    >
                      <Github size={11} />
                      <span>Repository</span>
                      <ExternalLink size={10} />
                    </a>
                  ) : (
                    <span />
                  )}
                  {item.action}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <section className="space-y-4">
      {/* Five Learning Categories */}
      <div className="border-b border-[#E5E5E5] flex items-center gap-2 overflow-x-auto pb-3">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => setActiveCategory(cat.key)}
            className={`px-3 py-1.5 rounded-[6px] text-xs font-medium whitespace-nowrap transition-colors border inline-flex items-center gap-1.5 cursor-pointer ${
              activeCategory === cat.key
                ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                : 'bg-[#FFFFFF] text-[#525252] border-[#E5E5E5] hover:text-[#111111] hover:border-[#111111]'
            }`}
          >
            {cat.icon}
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Strictly Two Sections: Completed & In Progress */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {renderColumn('Completed', <CheckCircle2 size={14} className="text-[#111111]" />, completed, false)}
        {renderColumn('In Progress', <Clock size={14} className="text-[#111111]" />, inProgress, true)}
      </div>
    </section>
  );
};
