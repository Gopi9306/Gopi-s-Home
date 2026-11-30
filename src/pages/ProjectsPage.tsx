import React, { useState, useEffect, useCallback } from 'react';
import {
  FolderGit2,
  Github,
  CheckCircle2,
  Layers,
  ArrowUpRight,
  ExternalLink,
  Calendar,
  FileText,
  Plus,
  Edit3,
  Trash2,
  X,
  AlertCircle,
  Network,
  Image as ImageIcon,
  Check
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Input } from '../components/ui/Input';
import { api, ProjectItem } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const ProjectsPage: React.FC = () => {
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'All' | 'Completed' | 'In Progress' | 'Planned'>('All');

  // Modal State for Create / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Cloud Architecture');
  const [status, setStatus] = useState<'Planned' | 'In Progress' | 'Completed'>('Planned');
  const [completionPercentage, setCompletionPercentage] = useState(0);
  const [startDate, setStartDate] = useState('');
  const [completionDate, setCompletionDate] = useState('');
  const [description, setDescription] = useState('');
  const [objectivesText, setObjectivesText] = useState('');
  const [techStackText, setTechStackText] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveDemoUrl, setLiveDemoUrl] = useState('');
  const [archDiagramUrl, setArchDiagramUrl] = useState('');
  const [readmeUrl, setReadmeUrl] = useState('');
  const [screenshotsText, setScreenshotsText] = useState('');
  const [implementationNotes, setImplementationNotes] = useState('');

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    setDbError(null);
    try {
      const data = await api.getProjects();
      setProjects(data);
    } catch (err: any) {
      setDbError(err.message || 'Failed to fetch projects.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const openCreateModal = () => {
    setEditingProject(null);
    setTitle('');
    setCategory('Cloud Architecture');
    setStatus('In Progress');
    setCompletionPercentage(50);
    setStartDate(new Date().toISOString().split('T')[0]);
    setCompletionDate('');
    setDescription('');
    setObjectivesText('');
    setTechStackText('AWS, Docker, Linux, Bash, Terraform');
    setHighlightsText('');
    setGithubUrl('https://github.com/gopis-home/');
    setLiveDemoUrl('');
    setArchDiagramUrl('');
    setReadmeUrl('');
    setScreenshotsText('');
    setImplementationNotes('');
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (proj: ProjectItem) => {
    setEditingProject(proj);
    setTitle(proj.title);
    setCategory(proj.category);
    setStatus(proj.status);
    setCompletionPercentage(proj.completion_percentage || 0);
    setStartDate(proj.start_date || '');
    setCompletionDate(proj.completion_date || '');
    setDescription(proj.description || '');

    // Parse array/JSON strings
    const parseList = (str: string | undefined): string[] => {
      if (!str) return [];
      try {
        const parsed = JSON.parse(str);
        return Array.isArray(parsed) ? parsed : [str];
      } catch {
        return str.split(',').map((s) => s.trim());
      }
    };

    setObjectivesText(parseList(proj.objectives).join('\n'));
    setTechStackText(parseList(proj.tech_stack).join(', '));
    setHighlightsText(parseList(proj.architecture_highlights).join('\n'));
    setGithubUrl(proj.github_url || '');
    setLiveDemoUrl(proj.live_demo_url || '');
    setArchDiagramUrl(proj.architecture_diagram_url || '');
    setReadmeUrl(proj.readme_url || '');
    setScreenshotsText(parseList(proj.screenshots).join(', '));
    setImplementationNotes(proj.implementation_notes || '');
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Project title is required.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    const objectivesArray = objectivesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const techStackArray = techStackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const highlightsArray = highlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const screenshotsArray = screenshotsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      category: category.trim(),
      status,
      completion_percentage: Number(completionPercentage),
      start_date: startDate.trim(),
      completion_date: completionDate.trim(),
      description: description.trim(),
      objectives: objectivesArray,
      tech_stack: techStackArray,
      architecture_highlights: highlightsArray,
      github_url: githubUrl.trim(),
      live_demo_url: liveDemoUrl.trim(),
      architecture_diagram_url: archDiagramUrl.trim(),
      readme_url: readmeUrl.trim(),
      screenshots: screenshotsArray,
      implementation_notes: implementationNotes.trim(),
    };

    try {
      if (editingProject) {
        await api.updateProject(editingProject.id, payload);
        setSuccessMsg(`Project "${title}" updated successfully.`);
      } else {
        await api.createProject(payload);
        setSuccessMsg(`Project "${title}" created and persisted to database.`);
      }
      setIsModalOpen(false);
      await loadProjects();
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      setFormError(err.message || 'Error saving project.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProject = async (id: string, projTitle: string) => {
    if (!window.confirm(`Are you sure you want to delete project "${projTitle}"?`)) {
      return;
    }
    try {
      await api.deleteProject(id);
      setSuccessMsg(`Project "${projTitle}" removed.`);
      await loadProjects();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setDbError(err.message || 'Failed to delete project.');
    }
  };

  // Safe list parser helper for display
  const getArray = (val: string | undefined): string[] => {
    if (!val) return [];
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [val];
    } catch {
      return val.split(',').map((s) => s.trim()).filter(Boolean);
    }
  };

  const filteredProjects = projects.filter((p) => {
    if (activeFilter === 'All') return true;
    return p.status === activeFilter;
  });

  const completedCount = projects.filter((p) => p.status === 'Completed').length;
  const inProgressCount = projects.filter((p) => p.status === 'In Progress').length;
  const plannedCount = projects.filter((p) => p.status === 'Planned').length;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E5E5]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FolderGit2 size={16} className="text-[#111111]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#737373]">
              Portfolio Engineering
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Cloud & DevOps Architecture Projects
          </h1>
          <p className="text-sm text-[#737373] mt-1 max-w-2xl">
            Production-grade systems demonstrating infrastructure as code, containerization, CI/CD automation, and high-availability cloud architecture.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] text-right shrink-0">
            <div className="text-[11px] font-mono uppercase text-[#737373]">Portfolio Status</div>
            <div className="text-lg font-bold text-[#111111] font-mono">
              {projects.length} Projects{' '}
              <span className="text-xs font-normal text-[#737373]">
                ({completedCount} Done, {inProgressCount} Active)
              </span>
            </div>
          </div>

          {isOwner && (
            <Button
              onClick={openCreateModal}
              className="bg-[#111111] text-[#FFFFFF] hover:bg-[#222222] flex items-center gap-2 text-xs font-medium shrink-0 h-11"
            >
              <Plus size={15} />
              <span>New Project</span>
            </Button>
          )}
        </div>
      </div>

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

      {/* Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(['All', 'Completed', 'In Progress', 'Planned'] as const).map((filt) => (
          <button
            key={filt}
            onClick={() => setActiveFilter(filt)}
            className={`px-3 py-1.5 rounded-[6px] text-xs font-medium whitespace-nowrap transition-colors border ${
              activeFilter === filt
                ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                : 'bg-[#FFFFFF] text-[#737373] border-[#E5E5E5] hover:text-[#111111] hover:border-[#111111]'
            }`}
          >
            {filt} {filt === 'All' ? `(${projects.length})` : filt === 'Completed' ? `(${completedCount})` : filt === 'In Progress' ? `(${inProgressCount})` : `(${plannedCount})`}
          </button>
        ))}
      </div>

      {/* Projects List */}
      {isLoading ? (
        <div className="p-12 text-center border border-[#E5E5E5] rounded-[6px] bg-[#F5F5F5]">
          <div className="w-5 h-5 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-mono uppercase text-[#737373]">Loading portfolio architecture projects...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="p-12 text-center border border-[#E5E5E5] rounded-[6px] bg-[#FFFFFF]">
          <FolderGit2 size={28} className="mx-auto text-[#737373] mb-3" />
          <p className="text-sm font-medium text-[#111111]">
            {projects.length === 0 ? 'No projects added yet.' : 'No projects found in this category.'}
          </p>
          {projects.length === 0 && isOwner && (
            <p className="text-xs text-[#737373] mt-1">
              Click &quot;New Project&quot; above to create and document your first cloud architecture deliverable.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {filteredProjects.map((project, idx) => {
            const objectives = getArray(project.objectives);
            const techStack = getArray(project.tech_stack);
            const highlights = getArray(project.architecture_highlights);
            const screenshots = getArray(project.screenshots);

            return (
              <Card key={project.id} className="border-[#E5E5E5] hover:border-[#111111] transition-all">
                <div className="flex flex-col gap-6">
                  {/* Top Bar: Badges, Dates, Progress, Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5E5E5]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono text-[#737373] font-semibold">
                        #0{idx + 1}
                      </span>
                      <Badge variant="solid" size="sm">
                        {project.category}
                      </Badge>
                      <Badge
                        variant={
                          project.status === 'Completed'
                            ? 'subtle'
                            : project.status === 'In Progress'
                            ? 'outline'
                            : 'code'
                        }
                        size="sm"
                      >
                        {project.status}
                      </Badge>
                      {(project.start_date || project.completion_date) && (
                        <span className="text-[11px] font-mono text-[#737373] flex items-center gap-1 ml-1">
                          <Calendar size={11} />
                          <span>
                            {project.start_date || 'Start'} → {project.completion_date || (project.status === 'Completed' ? 'Completed' : 'Present')}
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 self-end sm:self-auto">
                      <div className="w-32 hidden sm:block">
                        <div className="flex justify-between text-[11px] font-mono text-[#737373] mb-1">
                          <span>Progress</span>
                          <span>{project.completion_percentage}%</span>
                        </div>
                        <ProgressBar value={project.completion_percentage} />
                      </div>

                      {isOwner && (
                        <div className="flex items-center gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(project)}
                            className="h-8 px-2.5 text-xs border-[#E5E5E5] text-[#111111] hover:border-[#111111]"
                            title="Edit Project"
                          >
                            <Edit3 size={13} className="mr-1" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteProject(project.id, project.title)}
                            className="h-8 px-2 text-xs border-[#E5E5E5] text-[#737373] hover:text-[#111111] hover:border-[#111111]"
                            title="Delete Project"
                          >
                            <Trash2 size={13} />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="text-xl font-bold text-[#111111]">
                      {project.title}
                    </h3>
                    <p className="text-sm text-[#525252] mt-1.5 leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  {/* Objectives Section */}
                  {objectives.length > 0 && (
                    <div>
                      <h4 className="text-[11px] font-mono uppercase tracking-wider font-semibold text-[#111111] mb-2 flex items-center gap-1.5">
                        <CheckCircle2 size={13} />
                        <span>Project Objectives & Requirements</span>
                      </h4>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] p-3.5">
                        {objectives.map((obj, i) => (
                          <li key={i} className="text-xs text-[#333333] flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#111111] mt-1.5 shrink-0"></span>
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Architectural Deliverables */}
                  {highlights.length > 0 && (
                    <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-4">
                      <h4 className="text-[11px] font-mono uppercase tracking-wider font-semibold text-[#111111] mb-2 flex items-center gap-1.5">
                        <Layers size={13} />
                        <span>Architectural Highlights & Resiliency Controls</span>
                      </h4>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {highlights.map((hl, i) => (
                          <li key={i} className="text-xs text-[#404040] flex items-start gap-2">
                            <CheckCircle2 size={13} className="text-[#111111] mt-0.5 shrink-0" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Tech Stack */}
                  {techStack.length > 0 && (
                    <div>
                      <span className="text-[11px] font-mono uppercase text-[#737373] block mb-2">
                        Technology Stack
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {techStack.map((tech, i) => (
                          <Badge key={i} variant="outline" size="sm" className="font-mono text-[11px]">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Implementation Notes */}
                  {project.implementation_notes && (
                    <div className="p-3 bg-[#F5F5F5] border-l-2 border-[#111111] rounded-r-[6px]">
                      <span className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                        Implementation Notes
                      </span>
                      <p className="text-xs text-[#333333] leading-relaxed">
                        {project.implementation_notes}
                      </p>
                    </div>
                  )}

                  {/* Action Links & Evidence Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E5E5E5]">
                    <div className="flex flex-wrap items-center gap-2">
                      {project.github_url && (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#111111] text-[#FFFFFF] text-xs font-mono rounded-[6px] hover:bg-[#333333] transition-colors"
                        >
                          <Github size={13} />
                          <span>GitHub Repository</span>
                          <ArrowUpRight size={12} />
                        </a>
                      )}

                      {project.live_demo_url && (
                        <a
                          href={project.live_demo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FFFFFF] border border-[#111111] text-[#111111] text-xs font-mono rounded-[6px] hover:bg-[#F5F5F5] transition-colors"
                        >
                          <ExternalLink size={13} />
                          <span>Live Deployment</span>
                        </a>
                      )}

                      {project.architecture_diagram_url && (
                        <a
                          href={project.architecture_diagram_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F5F5F5] border border-[#E5E5E5] text-[#111111] text-xs font-mono rounded-[6px] hover:border-[#111111] transition-colors"
                        >
                          <Network size={13} />
                          <span>Architecture Diagram</span>
                        </a>
                      )}

                      {project.readme_url && (
                        <a
                          href={project.readme_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F5F5F5] border border-[#E5E5E5] text-[#737373] text-xs font-mono rounded-[6px] hover:text-[#111111] hover:border-[#111111] transition-colors"
                        >
                          <FileText size={13} />
                          <span>README</span>
                        </a>
                      )}
                    </div>

                    {/* Screenshot Count */}
                    {screenshots.length > 0 && (
                      <div className="flex items-center gap-1.5 text-xs font-mono text-[#737373]">
                        <ImageIcon size={13} />
                        <span>{screenshots.length} Screenshot{screenshots.length > 1 ? 's' : ''} Attached</span>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* CREATE / EDIT PROJECT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-[#E5E5E5]">
              <div>
                <h3 className="text-lg font-bold text-[#111111]">
                  {editingProject ? 'Edit Architecture Project' : 'Create New Portfolio Project'}
                </h3>
                <p className="text-xs text-[#737373] mt-0.5">
                  Specify MCA cloud engineering objectives, architecture highlights, and evidence links.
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
            <form onSubmit={handleFormSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
              {formError && (
                <div className="p-3 bg-[#FFFFFF] border border-[#111111] rounded-[6px] text-xs text-[#111111] flex items-center gap-2">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                    Project Title *
                  </label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Linux Server Monitor"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                    Category
                  </label>
                  <Input
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Systems & Observability"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] px-3 py-2 text-xs font-mono text-[#111111] focus:outline-none focus:border-[#111111]"
                  >
                    <option value="Planned">Planned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                    Completion Percentage
                  </label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={completionPercentage}
                    onChange={(e) => setCompletionPercentage(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                    Start Date
                  </label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  Project Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-3 text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
                  placeholder="Detailed technical description of this system..."
                />
              </div>

              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  Objectives (one per line)
                </label>
                <textarea
                  value={objectivesText}
                  onChange={(e) => setObjectivesText(e.target.value)}
                  rows={3}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-3 text-xs font-mono text-[#111111] focus:outline-none focus:border-[#111111]"
                  placeholder="Monitor system resources without high daemon overhead&#10;Automate alerting thresholds via webhook integration"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  Architecture Highlights (one per line)
                </label>
                <textarea
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  rows={3}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-3 text-xs font-mono text-[#111111] focus:outline-none focus:border-[#111111]"
                  placeholder="Direct parsing of /proc and /sys kernel structures&#10;Systemd service timer executing every 60 seconds"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  Technology Stack (comma-separated)
                </label>
                <Input
                  value={techStackText}
                  onChange={(e) => setTechStackText(e.target.value)}
                  placeholder="Linux, Bash, Systemd, AWK, Webhook"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                    GitHub Repository URL
                  </label>
                  <Input
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/..."
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                    Live Demo URL
                  </label>
                  <Input
                    value={liveDemoUrl}
                    onChange={(e) => setLiveDemoUrl(e.target.value)}
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                    Architecture Diagram URL
                  </label>
                  <Input
                    value={archDiagramUrl}
                    onChange={(e) => setArchDiagramUrl(e.target.value)}
                    placeholder="/api/storage/files/arch_sample.png"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                    README Link
                  </label>
                  <Input
                    value={readmeUrl}
                    onChange={(e) => setReadmeUrl(e.target.value)}
                    placeholder="https://github.com/.../README.md"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  Implementation Notes
                </label>
                <textarea
                  value={implementationNotes}
                  onChange={(e) => setImplementationNotes(e.target.value)}
                  rows={2}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-3 text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
                  placeholder="Engineered with strict POSIX compliance. Dual-AZ verified..."
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-[#E5E5E5] flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#111111] text-[#FFFFFF] hover:bg-[#222222]"
                >
                  {isSubmitting ? 'Saving...' : editingProject ? 'Save Changes' : 'Create Project'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
