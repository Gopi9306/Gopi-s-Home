import React, { useState, useEffect, useCallback } from 'react';
import {
  FileText,
  Search,
  Clock,
  Copy,
  Check,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  BookOpen,
  X,
  ExternalLink,
  Edit3,
  Terminal,
  RotateCcw
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { api, TechnicalNote, Doubt, ReflectionItem } from '../services/api';
import { useAuth } from '../context/AuthContext';

type ActiveTab = 'notes' | 'doubts' | 'reflections';

export const MyNotesPage: React.FC = () => {
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';

  const [activeTab, setActiveTab] = useState<ActiveTab>('notes');
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Technical Notes State
  const [notes, setNotes] = useState<TechnicalNote[]>([]);
  const [selectedNoteCategory, setSelectedNoteCategory] = useState<string>('All');
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null);

  // 2. Doubts State
  const [doubts, setDoubts] = useState<Doubt[]>([]);
  const [doubtStatusFilter, setDoubtStatusFilter] = useState<'all' | 'open' | 'resolved'>('all');

  // 3. Reflections State
  const [reflections, setReflections] = useState<ReflectionItem[]>([]);

  // Common UI State
  const [isLoading, setIsLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modals State
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<TechnicalNote | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCategory, setNoteCategory] = useState('Architecture');
  const [noteContent, setNoteContent] = useState('');
  const [noteTags, setNoteTags] = useState('');

  const [isDoubtModalOpen, setIsDoubtModalOpen] = useState(false);
  const [editingDoubt, setEditingDoubt] = useState<Doubt | null>(null);
  const [doubtQuestion, setDoubtQuestion] = useState('');
  const [doubtErrorMessage, setDoubtErrorMessage] = useState('');
  const [doubtWhatITried, setDoubtWhatITried] = useState('');
  const [doubtSolution, setDoubtSolution] = useState('');
  const [doubtReferenceUrl, setDoubtReferenceUrl] = useState('');
  const [doubtStatus, setDoubtStatus] = useState<'open' | 'resolved'>('open');

  const [isReflectionModalOpen, setIsReflectionModalOpen] = useState(false);
  const [refTitle, setRefTitle] = useState('');
  const [refDayId, setRefDayId] = useState('day_01');
  const [refKeyLearnings, setRefKeyLearnings] = useState('');
  const [refWhatImplemented, setRefWhatImplemented] = useState('');
  const [refBlockers, setRefBlockers] = useState('');
  const [refMitigation, setRefMitigation] = useState('');
  const [refWhatToRevise, setRefWhatToRevise] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const noteCategories = ['All', 'Architecture', 'Cheatsheets', 'Commands', 'Incident Debugging', 'Exam Prep'];

  // Data Loaders
  const loadAllData = useCallback(async () => {
    setIsLoading(true);
    setDbError(null);
    try {
      const [fetchedNotes, fetchedDoubts, fetchedReflections] = await Promise.all([
        api.getNotes(),
        api.getDoubts(),
        api.getReflections(),
      ]);
      setNotes(fetchedNotes);
      setDoubts(fetchedDoubts);
      setReflections(fetchedReflections);
    } catch (err: any) {
      setDbError(err.message || 'Failed to fetch knowledge records.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Copy helper
  const handleCopyNote = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedNoteId(id);
    setTimeout(() => setCopiedNoteId(null), 2000);
  };

  // --- NOTE CRUD HANDLERS ---
  const openCreateNoteModal = () => {
    setEditingNote(null);
    setNoteTitle('');
    setNoteCategory('Architecture');
    setNoteContent('');
    setNoteTags('AWS, DevOps, IaC');
    setModalError(null);
    setIsNoteModalOpen(true);
  };

  const openEditNoteModal = (note: TechnicalNote) => {
    setEditingNote(note);
    setNoteTitle(note.title);
    setNoteCategory(note.category);
    setNoteContent(note.content);
    let parsedTags = '';
    try {
      const arr = JSON.parse(note.tags);
      parsedTags = Array.isArray(arr) ? arr.join(', ') : note.tags;
    } catch {
      parsedTags = note.tags;
    }
    setNoteTags(parsedTags);
    setModalError(null);
    setIsNoteModalOpen(true);
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) {
      setModalError('Note title is required.');
      return;
    }
    if (!noteContent.trim()) {
      setModalError('Note content cannot be empty.');
      return;
    }

    setIsSaving(true);
    setModalError(null);

    const tagsArray = noteTags.split(',').map((t) => t.trim()).filter(Boolean);

    try {
      if (editingNote) {
        await api.updateNote(editingNote.id, {
          title: noteTitle.trim(),
          category: noteCategory,
          content: noteContent.trim(),
          tags: tagsArray,
        });
        setSuccessMsg(`Technical note "${noteTitle}" updated.`);
      } else {
        await api.createNote({
          title: noteTitle.trim(),
          category: noteCategory,
          content: noteContent.trim(),
          tags: tagsArray,
        });
        setSuccessMsg(`Technical note "${noteTitle}" saved.`);
      }
      setIsNoteModalOpen(false);
      const updated = await api.getNotes();
      setNotes(updated);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to save note.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteNote = async (id: string, title: string) => {
    if (!window.confirm(`Delete technical note "${title}"?`)) return;
    try {
      await api.deleteNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      setSuccessMsg(`Note deleted.`);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setDbError(err.message || 'Failed to delete note.');
    }
  };

  // --- DOUBT CRUD HANDLERS ---
  const openCreateDoubtModal = () => {
    setEditingDoubt(null);
    setDoubtQuestion('');
    setDoubtErrorMessage('');
    setDoubtWhatITried('');
    setDoubtSolution('');
    setDoubtReferenceUrl('');
    setDoubtStatus('open');
    setModalError(null);
    setIsDoubtModalOpen(true);
  };

  const openEditDoubtModal = (dbt: Doubt) => {
    setEditingDoubt(dbt);
    setDoubtQuestion(dbt.question || dbt.title || '');
    setDoubtErrorMessage(dbt.error_message || '');
    setDoubtWhatITried(dbt.what_i_tried || '');
    setDoubtSolution(dbt.solution || '');
    setDoubtReferenceUrl(dbt.reference_url || '');
    setDoubtStatus(dbt.status === 'resolved' ? 'resolved' : 'open');
    setModalError(null);
    setIsDoubtModalOpen(true);
  };

  const handleSaveDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doubtQuestion.trim()) {
      setModalError('Question or problem description is required.');
      return;
    }

    setIsSaving(true);
    setModalError(null);

    const titleText = doubtQuestion.split('\n')[0].slice(0, 70);

    try {
      if (editingDoubt) {
        await api.updateDoubt(editingDoubt.id, {
          title: titleText,
          question: doubtQuestion.trim(),
          error_message: doubtErrorMessage.trim(),
          what_i_tried: doubtWhatITried.trim(),
          solution: doubtSolution.trim(),
          reference_url: doubtReferenceUrl.trim(),
          status: doubtStatus,
        });
        setSuccessMsg('Doubt & Incident log updated.');
      } else {
        await api.createDoubt({
          title: titleText,
          question: doubtQuestion.trim(),
          error_message: doubtErrorMessage.trim(),
          what_i_tried: doubtWhatITried.trim(),
          solution: doubtSolution.trim(),
          reference_url: doubtReferenceUrl.trim(),
          status: doubtStatus,
        });
        setSuccessMsg('Engineering doubt & solution saved.');
      }
      setIsDoubtModalOpen(false);
      const updated = await api.getDoubts();
      setDoubts(updated);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to save doubt.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleDoubtStatus = async (dbt: Doubt) => {
    const nextStatus = dbt.status === 'resolved' ? 'open' : 'resolved';
    try {
      await api.updateDoubt(dbt.id, { status: nextStatus });
      setDoubts((prev) =>
        prev.map((d) => (d.id === dbt.id ? { ...d, status: nextStatus } : d))
      );
      setSuccessMsg(`Status set to ${nextStatus === 'resolved' ? 'Resolved' : 'Unresolved'}.`);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setDbError(err.message || 'Failed to toggle status.');
    }
  };

  const handleDeleteDoubt = async (id: string) => {
    if (!window.confirm('Delete this doubt record?')) return;
    try {
      await api.deleteDoubt(id);
      setDoubts((prev) => prev.filter((d) => d.id !== id));
      setSuccessMsg('Doubt record removed.');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setDbError(err.message || 'Failed to delete doubt.');
    }
  };

  // --- REFLECTION CRUD HANDLERS ---
  const openCreateReflectionModal = () => {
    setRefTitle(`Day Reflection: ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`);
    setRefDayId('day_01');
    setRefKeyLearnings('');
    setRefWhatImplemented('');
    setRefBlockers('');
    setRefMitigation('');
    setRefWhatToRevise('');
    setModalError(null);
    setIsReflectionModalOpen(true);
  };

  const handleSaveReflection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refTitle.trim() || !refKeyLearnings.trim()) {
      setModalError('Title and Key Learnings are required.');
      return;
    }

    setIsSaving(true);
    setModalError(null);

    try {
      await api.saveReflection({
        title: refTitle.trim(),
        day_id: refDayId,
        key_learnings: refKeyLearnings.trim(),
        what_i_implemented: refWhatImplemented.trim(),
        blockers_encountered: refBlockers.trim(),
        mitigation_strategy: refMitigation.trim(),
        what_to_revise: refWhatToRevise.trim(),
      });
      setSuccessMsg('Daily engineering reflection saved.');
      setIsReflectionModalOpen(false);
      const updated = await api.getReflections();
      setReflections(updated);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to save reflection.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteReflection = async (id: string) => {
    if (!window.confirm('Delete this daily reflection?')) return;
    try {
      await api.deleteReflection(id);
      setReflections((prev) => prev.filter((r) => r.id !== id));
      setSuccessMsg('Reflection removed.');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setDbError(err.message || 'Failed to delete reflection.');
    }
  };

  // Helper parsing tags
  const parseTags = (tagsJson: string): string[] => {
    try {
      const parsed = JSON.parse(tagsJson);
      return Array.isArray(parsed) ? parsed : [tagsJson];
    } catch {
      return tagsJson ? tagsJson.split(',').map((t) => t.trim()).filter(Boolean) : [];
    }
  };

  // Filters
  const filteredNotes = notes.filter((n) => {
    const matchesCat = selectedNoteCategory === 'All' || n.category === selectedNoteCategory;
    const matchesSearch =
      !searchQuery ||
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.tags.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const filteredDoubts = doubts.filter((d) => {
    const isRes = d.status === 'resolved';
    const matchesStatus =
      doubtStatusFilter === 'all' ||
      (doubtStatusFilter === 'resolved' && isRes) ||
      (doubtStatusFilter === 'open' && !isRes);

    const matchesSearch =
      !searchQuery ||
      (d.question && d.question.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (d.title && d.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (d.error_message && d.error_message.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (d.solution && d.solution.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesStatus && matchesSearch;
  });

  const filteredReflections = reflections.filter((r) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.title.toLowerCase().includes(q) ||
      r.key_learnings.toLowerCase().includes(q) ||
      (r.what_i_implemented && r.what_i_implemented.toLowerCase().includes(q)) ||
      (r.what_to_revise && r.what_to_revise.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E5E5]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FileText size={16} className="text-[#111111]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#737373]">
              Engineering Knowledge Repository
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Technical Notes, Doubts & Reflections
          </h1>
          <p className="text-sm text-[#737373] mt-1 max-w-2xl">
            Centralized engineering documentation, live incident triage records, and daily MCA learning reflections.
          </p>
        </div>

        {/* Global Action Button */}
        {isOwner && (
          <div className="shrink-0">
            {activeTab === 'notes' && (
              <Button
                onClick={openCreateNoteModal}
                className="bg-[#111111] text-[#FFFFFF] hover:bg-[#222222] flex items-center gap-2 text-xs font-medium h-10"
              >
                <Plus size={15} />
                <span>New Technical Note</span>
              </Button>
            )}
            {activeTab === 'doubts' && (
              <Button
                onClick={openCreateDoubtModal}
                className="bg-[#111111] text-[#FFFFFF] hover:bg-[#222222] flex items-center gap-2 text-xs font-medium h-10"
              >
                <Plus size={15} />
                <span>Log Doubt & Solution</span>
              </Button>
            )}
            {activeTab === 'reflections' && (
              <Button
                onClick={openCreateReflectionModal}
                className="bg-[#111111] text-[#FFFFFF] hover:bg-[#222222] flex items-center gap-2 text-xs font-medium h-10"
              >
                <Plus size={15} />
                <span>New Daily Reflection</span>
              </Button>
            )}
          </div>
        )}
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

      {/* 3 Main Top Navigation Tabs */}
      <div className="border-b border-[#E5E5E5] flex items-center gap-6">
        <button
          onClick={() => setActiveTab('notes')}
          className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'notes'
              ? 'border-[#111111] text-[#111111]'
              : 'border-transparent text-[#737373] hover:text-[#111111]'
          }`}
        >
          <FileText size={16} />
          <span>A. Technical Notes ({notes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('doubts')}
          className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'doubts'
              ? 'border-[#111111] text-[#111111]'
              : 'border-transparent text-[#737373] hover:text-[#111111]'
          }`}
        >
          <HelpCircle size={16} />
          <span>B. Doubts & Solutions ({doubts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('reflections')}
          className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'reflections'
              ? 'border-[#111111] text-[#111111]'
              : 'border-transparent text-[#737373] hover:text-[#111111]'
          }`}
        >
          <BookOpen size={16} />
          <span>C. Daily Reflections ({reflections.length})</span>
        </button>
      </div>

      {/* Search Input across Active Tab */}
      <div className="relative">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737373]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={
            activeTab === 'notes'
              ? 'Search technical notes by title, tag, or content...'
              : activeTab === 'doubts'
              ? 'Search doubts by problem statement, error snippet, or solution...'
              : 'Search daily reflections by learnings, implementation, or revision...'
          }
          className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] pl-10 pr-4 py-2.5 text-xs text-[#111111] placeholder-[#737373] focus:outline-none focus:border-[#111111]"
        />
      </div>

      {/* =========================================================================
          TAB A: TECHNICAL NOTES
          ========================================================================= */}
      {activeTab === 'notes' && (
        <div className="space-y-6">
          {/* Category Filter */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {noteCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedNoteCategory(cat)}
                className={`px-3 py-1.5 rounded-[6px] text-xs font-medium whitespace-nowrap transition-colors border ${
                  selectedNoteCategory === cat
                    ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                    : 'bg-[#FFFFFF] text-[#737373] border-[#E5E5E5] hover:text-[#111111] hover:border-[#111111]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="p-12 text-center border border-[#E5E5E5] rounded-[6px] bg-[#F5F5F5]">
              <div className="w-5 h-5 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-xs font-mono uppercase text-[#737373]">Loading technical notes...</p>
            </div>
          ) : filteredNotes.length === 0 ? (
            <div className="p-12 text-center border border-[#E5E5E5] rounded-[6px] bg-[#FFFFFF]">
              <FileText size={28} className="mx-auto text-[#737373] mb-3" />
              <p className="text-sm font-medium text-[#111111]">
                {notes.length === 0 ? 'No notes added yet.' : 'No technical notes match your query.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredNotes.map((note) => {
                const tags = parseTags(note.tags);
                return (
                  <Card key={note.id} className="border-[#E5E5E5] hover:border-[#111111] transition-all flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Badge variant="subtle" size="sm" className="mb-1.5">
                            {note.category}
                          </Badge>
                          <h3 className="font-bold text-base text-[#111111]">
                            {note.title}
                          </h3>
                        </div>
                        <span className="text-[11px] font-mono text-[#737373] flex items-center gap-1 shrink-0">
                          <Clock size={11} />
                          <span>{note.read_time_minutes || 3} min read</span>
                        </span>
                      </div>

                      <div className="bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] p-3 text-xs font-mono text-[#222222] whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                        {note.content}
                      </div>

                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {tags.map((tag, i) => (
                            <Badge key={i} variant="code" size="sm" className="text-[10px]">
                              #{tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 mt-4 border-t border-[#E5E5E5] flex items-center justify-between text-xs">
                      <button
                        onClick={() => handleCopyNote(note.id, note.content)}
                        className="text-[11px] font-mono text-[#737373] hover:text-[#111111] flex items-center gap-1"
                      >
                        {copiedNoteId === note.id ? (
                          <>
                            <Check size={12} className="text-[#111111]" />
                            <span className="text-[#111111]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy size={12} />
                            <span>Copy snippet</span>
                          </>
                        )}
                      </button>

                      {isOwner && (
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditNoteModal(note)}
                            className="h-7 text-xs border-[#E5E5E5] text-[#111111] hover:border-[#111111]"
                          >
                            <Edit3 size={12} className="mr-1" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteNote(note.id, note.title)}
                            className="h-7 text-xs border-[#E5E5E5] text-[#737373] hover:text-[#111111] hover:border-[#111111]"
                          >
                            <Trash2 size={12} />
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          TAB B: DOUBTS AND SOLUTIONS
          ========================================================================= */}
      {activeTab === 'doubts' && (
        <div className="space-y-6">
          {/* Status Filter */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(['all', 'open', 'resolved'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setDoubtStatusFilter(st)}
                className={`px-3 py-1.5 rounded-[6px] text-xs font-medium whitespace-nowrap transition-colors border ${
                  doubtStatusFilter === st
                    ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                    : 'bg-[#FFFFFF] text-[#737373] border-[#E5E5E5] hover:text-[#111111] hover:border-[#111111]'
                }`}
              >
                {st === 'all' ? `All Doubts (${doubts.length})` : st === 'open' ? `Unresolved (${doubts.filter(d => d.status !== 'resolved').length})` : `Resolved (${doubts.filter(d => d.status === 'resolved').length})`}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="p-12 text-center border border-[#E5E5E5] rounded-[6px] bg-[#F5F5F5]">
              <div className="w-5 h-5 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-xs font-mono uppercase text-[#737373]">Loading doubts and solutions...</p>
            </div>
          ) : filteredDoubts.length === 0 ? (
            <div className="p-12 text-center border border-[#E5E5E5] rounded-[6px] bg-[#FFFFFF]">
              <HelpCircle size={28} className="mx-auto text-[#737373] mb-3" />
              <p className="text-sm font-medium text-[#111111]">
                {doubts.length === 0 ? 'No notes added yet.' : 'No doubts recorded under this filter.'}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredDoubts.map((dbt) => {
                const isResolved = dbt.status === 'resolved';

                return (
                  <Card key={dbt.id} className="border-[#E5E5E5] hover:border-[#111111] transition-all">
                    <div className="space-y-4">
                      {/* Top Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E5E5E5]">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={isResolved ? 'subtle' : 'solid'}
                            size="sm"
                          >
                            {isResolved ? 'Resolved' : 'Unresolved'}
                          </Badge>
                          <span className="text-xs font-mono text-[#737373]">
                            ID: {dbt.id}
                          </span>
                        </div>

                        {isOwner && (
                          <div className="flex items-center gap-2 self-end sm:self-auto">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleToggleDoubtStatus(dbt)}
                              className="h-7 text-xs border-[#E5E5E5] text-[#111111] hover:border-[#111111]"
                            >
                              {isResolved ? (
                                <>
                                  <RotateCcw size={12} className="mr-1" />
                                  <span>Reopen</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 size={12} className="mr-1 text-[#111111]" />
                                  <span>Mark Resolved</span>
                                </>
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditDoubtModal(dbt)}
                              className="h-7 text-xs border-[#E5E5E5] text-[#111111] hover:border-[#111111]"
                            >
                              <Edit3 size={12} className="mr-1" />
                              <span>Edit</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteDoubt(dbt.id)}
                              className="h-7 text-xs border-[#E5E5E5] text-[#737373] hover:text-[#111111] hover:border-[#111111]"
                            >
                              <Trash2 size={12} />
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Question / Problem */}
                      <div>
                        <h4 className="text-[11px] font-mono uppercase text-[#737373] font-semibold mb-1">
                          Question / Problem Statement
                        </h4>
                        <p className="text-sm font-semibold text-[#111111] leading-relaxed">
                          {dbt.question || dbt.title}
                        </p>
                      </div>

                      {/* Error Message Snippet */}
                      {dbt.error_message && (
                        <div>
                          <h4 className="text-[11px] font-mono uppercase text-[#737373] font-semibold mb-1 flex items-center gap-1">
                            <Terminal size={12} />
                            <span>Error Message / Diagnostic Trace</span>
                          </h4>
                          <div className="p-3 bg-[#111111] text-[#FFFFFF] rounded-[6px] font-mono text-xs overflow-x-auto">
                            <code>{dbt.error_message}</code>
                          </div>
                        </div>
                      )}

                      {/* What I Tried */}
                      {dbt.what_i_tried && (
                        <div>
                          <h4 className="text-[11px] font-mono uppercase text-[#737373] font-semibold mb-1">
                            What I Tried
                          </h4>
                          <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px] text-xs text-[#333333] font-mono leading-relaxed">
                            {dbt.what_i_tried}
                          </div>
                        </div>
                      )}

                      {/* Solution */}
                      {dbt.solution && (
                        <div>
                          <h4 className="text-[11px] font-mono uppercase text-[#111111] font-semibold mb-1 flex items-center gap-1.5">
                            <CheckCircle2 size={13} className="text-[#111111]" />
                            <span>Root Cause & Engineering Solution</span>
                          </h4>
                          <div className="p-3.5 bg-[#FFFFFF] border-2 border-[#111111] rounded-[6px] text-xs text-[#111111] font-mono leading-relaxed">
                            {dbt.solution}
                          </div>
                        </div>
                      )}

                      {/* Reference URL */}
                      {dbt.reference_url && (
                        <div className="pt-2 flex items-center gap-2 text-xs font-mono">
                          <span className="text-[#737373]">Reference Docs:</span>
                          <a
                            href={dbt.reference_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#111111] underline inline-flex items-center gap-1 hover:text-[#555555]"
                          >
                            <span>{dbt.reference_url}</span>
                            <ExternalLink size={11} />
                          </a>
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          TAB C: DAILY REFLECTIONS
          ========================================================================= */}
      {activeTab === 'reflections' && (
        <div className="space-y-6">
          {isLoading ? (
            <div className="p-12 text-center border border-[#E5E5E5] rounded-[6px] bg-[#F5F5F5]">
              <div className="w-5 h-5 border-2 border-[#111111] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-xs font-mono uppercase text-[#737373]">Loading daily reflections...</p>
            </div>
          ) : filteredReflections.length === 0 ? (
            <div className="p-12 text-center border border-[#E5E5E5] rounded-[6px] bg-[#FFFFFF]">
              <BookOpen size={28} className="mx-auto text-[#737373] mb-3" />
              <p className="text-sm font-medium text-[#111111]">
                {reflections.length === 0 ? 'No notes added yet.' : 'No daily reflections match your query.'}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredReflections.map((ref) => (
                <Card key={ref.id} className="border-[#E5E5E5] hover:border-[#111111] transition-all">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="solid" size="sm">
                            {ref.day_id ? ref.day_id.toUpperCase() : 'DAILY REFLECTION'}
                          </Badge>
                          <span className="text-xs font-mono text-[#737373]">
                            {new Date(ref.created_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        <h3 className="font-bold text-base text-[#111111]">
                          {ref.title}
                        </h3>
                      </div>

                      {isOwner && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteReflection(ref.id)}
                          className="h-7 text-xs border-[#E5E5E5] text-[#737373] hover:text-[#111111] hover:border-[#111111]"
                        >
                          <Trash2 size={12} />
                        </Button>
                      )}
                    </div>

                    {/* 5 Reflection Elements */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {/* 1. What I Learned */}
                      <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px]">
                        <span className="text-[11px] font-mono uppercase font-semibold text-[#111111] block mb-1">
                          1. What I Learned
                        </span>
                        <p className="text-xs text-[#333333] leading-relaxed">
                          {ref.key_learnings}
                        </p>
                      </div>

                      {/* 2. What I Implemented */}
                      <div className="p-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded-[6px]">
                        <span className="text-[11px] font-mono uppercase font-semibold text-[#111111] block mb-1">
                          2. What I Implemented
                        </span>
                        <p className="text-xs text-[#333333] leading-relaxed">
                          {ref.what_i_implemented || 'Direct hands-on CLI configuration and lab exercises.'}
                        </p>
                      </div>

                      {/* 3. Problems Faced */}
                      <div className="p-3 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px]">
                        <span className="text-[11px] font-mono uppercase font-semibold text-[#111111] block mb-1">
                          3. Problems Faced
                        </span>
                        <p className="text-xs text-[#444444] leading-relaxed">
                          {ref.blockers_encountered || 'None encountered during initial run.'}
                        </p>
                      </div>

                      {/* 4. How I Solved Them */}
                      <div className="p-3 bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px]">
                        <span className="text-[11px] font-mono uppercase font-semibold text-[#111111] block mb-1">
                          4. How I Solved Them
                        </span>
                        <p className="text-xs text-[#444444] leading-relaxed">
                          {ref.mitigation_strategy || 'Root cause analyzed using logs and official documentation.'}
                        </p>
                      </div>
                    </div>

                    {/* 5. What to Revise */}
                    {ref.what_to_revise && (
                      <div className="p-3 bg-[#F5F5F5] border-l-2 border-[#111111] rounded-r-[6px]">
                        <span className="text-[11px] font-mono uppercase font-semibold text-[#111111] block mb-1">
                          5. What to Revise (Next Sprint)
                        </span>
                        <p className="text-xs text-[#333333] leading-relaxed">
                          {ref.what_to_revise}
                        </p>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          MODALS: NOTE, DOUBT, REFLECTION
          ========================================================================= */}

      {/* TECHNICAL NOTE MODAL */}
      {isNoteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] max-w-lg w-full shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-[#E5E5E5]">
              <h3 className="text-base font-bold text-[#111111]">
                {editingNote ? 'Edit Technical Note' : 'Create Technical Note'}
              </h3>
              <button onClick={() => setIsNoteModalOpen(false)} className="text-[#737373] hover:text-[#111111]">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveNote} className="p-6 space-y-4">
              {modalError && (
                <div className="p-3 bg-[#FFFFFF] border border-[#111111] rounded-[6px] text-xs text-[#111111]">
                  {modalError}
                </div>
              )}
              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">Title *</label>
                <Input value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="e.g. Linux Systemd Unit Configuration" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">Category</label>
                  <select
                    value={noteCategory}
                    onChange={(e) => setNoteCategory(e.target.value)}
                    className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] px-3 py-2 text-xs font-mono text-[#111111]"
                  >
                    {noteCategories.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">Tags (comma-separated)</label>
                  <Input value={noteTags} onChange={(e) => setNoteTags(e.target.value)} placeholder="AWS, VPC, ALB" />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">Note Content *</label>
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  rows={8}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-3 text-xs font-mono text-[#111111]"
                  placeholder="Commands, architecture guidelines, or code snippets..."
                  required
                />
              </div>
              <div className="pt-3 border-t border-[#E5E5E5] flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsNoteModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isSaving} className="bg-[#111111] text-[#FFFFFF]">
                  {isSaving ? 'Saving...' : editingNote ? 'Update Note' : 'Create Note'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DOUBT AND SOLUTION MODAL */}
      {isDoubtModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] max-w-lg w-full shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-5 border-b border-[#E5E5E5]">
              <h3 className="text-base font-bold text-[#111111]">
                {editingDoubt ? 'Edit Doubt & Incident' : 'Log Doubt & Solution'}
              </h3>
              <button onClick={() => setIsDoubtModalOpen(false)} className="text-[#737373] hover:text-[#111111]">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveDoubt} className="p-6 space-y-4 overflow-y-auto">
              {modalError && (
                <div className="p-3 bg-[#FFFFFF] border border-[#111111] rounded-[6px] text-xs text-[#111111]">
                  {modalError}
                </div>
              )}
              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  Question or Problem Statement *
                </label>
                <textarea
                  value={doubtQuestion}
                  onChange={(e) => setDoubtQuestion(e.target.value)}
                  rows={2}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-2.5 text-xs text-[#111111]"
                  placeholder="e.g. ALB 502 Bad Gateway with Node.js container"
                  required
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  Error Message / Diagnostic Snippet
                </label>
                <textarea
                  value={doubtErrorMessage}
                  onChange={(e) => setDoubtErrorMessage(e.target.value)}
                  rows={3}
                  className="w-full bg-[#111111] text-[#FFFFFF] rounded-[6px] p-2.5 text-xs font-mono"
                  placeholder="Paste error logs, HTTP responses, or CLI stack trace..."
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  What I Tried
                </label>
                <textarea
                  value={doubtWhatITried}
                  onChange={(e) => setDoubtWhatITried(e.target.value)}
                  rows={2}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-2.5 text-xs text-[#111111]"
                  placeholder="Checked security groups, verified route tables..."
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                  Solution / Root Cause
                </label>
                <textarea
                  value={doubtSolution}
                  onChange={(e) => setDoubtSolution(e.target.value)}
                  rows={3}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-2.5 text-xs text-[#111111]"
                  placeholder="Root cause identified and engineering fix applied..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                    Reference URL
                  </label>
                  <Input
                    value={doubtReferenceUrl}
                    onChange={(e) => setDoubtReferenceUrl(e.target.value)}
                    placeholder="https://docs..."
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">
                    Status
                  </label>
                  <select
                    value={doubtStatus}
                    onChange={(e) => setDoubtStatus(e.target.value as any)}
                    className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] px-3 py-2 text-xs font-mono text-[#111111]"
                  >
                    <option value="open">Unresolved</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              </div>
              <div className="pt-3 border-t border-[#E5E5E5] flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDoubtModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isSaving} className="bg-[#111111] text-[#FFFFFF]">
                  {isSaving ? 'Saving...' : editingDoubt ? 'Update Doubt' : 'Save Doubt'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DAILY REFLECTION MODAL */}
      {isReflectionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#FFFFFF] border border-[#111111] rounded-[8px] max-w-lg w-full shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-5 border-b border-[#E5E5E5]">
              <h3 className="text-base font-bold text-[#111111]">
                Record Daily Engineering Reflection
              </h3>
              <button onClick={() => setIsReflectionModalOpen(false)} className="text-[#737373] hover:text-[#111111]">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveReflection} className="p-6 space-y-3.5 overflow-y-auto">
              {modalError && (
                <div className="p-3 bg-[#FFFFFF] border border-[#111111] rounded-[6px] text-xs text-[#111111]">
                  {modalError}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">Title *</label>
                  <Input value={refTitle} onChange={(e) => setRefTitle(e.target.value)} required />
                </div>
                <div>
                  <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">Learning Day</label>
                  <Input value={refDayId} onChange={(e) => setRefDayId(e.target.value)} placeholder="day_01" />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">1. What I Learned *</label>
                <textarea
                  value={refKeyLearnings}
                  onChange={(e) => setRefKeyLearnings(e.target.value)}
                  rows={2}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-2.5 text-xs text-[#111111]"
                  required
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">2. What I Implemented</label>
                <textarea
                  value={refWhatImplemented}
                  onChange={(e) => setRefWhatImplemented(e.target.value)}
                  rows={2}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-2.5 text-xs text-[#111111]"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">3. Problems Faced</label>
                <textarea
                  value={refBlockers}
                  onChange={(e) => setRefBlockers(e.target.value)}
                  rows={2}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-2.5 text-xs text-[#111111]"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">4. How I Solved Them</label>
                <textarea
                  value={refMitigation}
                  onChange={(e) => setRefMitigation(e.target.value)}
                  rows={2}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-2.5 text-xs text-[#111111]"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono uppercase text-[#737373] block mb-1">5. What to Revise</label>
                <textarea
                  value={refWhatToRevise}
                  onChange={(e) => setRefWhatToRevise(e.target.value)}
                  rows={2}
                  className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-[6px] p-2.5 text-xs text-[#111111]"
                />
              </div>
              <div className="pt-3 border-t border-[#E5E5E5] flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsReflectionModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isSaving} className="bg-[#111111] text-[#FFFFFF]">
                  {isSaving ? 'Saving...' : 'Save Reflection'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
