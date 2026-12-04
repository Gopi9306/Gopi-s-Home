export interface TechnicalNote {
  id: string;
  user_id: string;
  title: string;
  category: string;
  content: string;
  tags: string; // JSON string in SQLite
  read_time_minutes: number;
  created_at: string;
  updated_at: string;
}

export interface Doubt {
  id: string;
  user_id: string;
  day_id?: string | null;
  topic?: string;
  title?: string;
  question: string;
  error_message?: string | null;
  what_i_tried?: string | null;
  solution?: string | null;
  reference_url?: string | null;
  status: 'open' | 'resolved' | string;
  resolved_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DailyTask {
  id: string;
  day_id?: string | null;
  user_id: string;
  title: string;
  description?: string | null;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface LabSubmission {
  id: string;
  lab_id: string;
  day_id?: string | null;
  user_id: string;
  status: 'submitted' | 'under_review' | 'approved' | 'rejected';
  repository_url?: string | null;
  code_link?: string | null;
  implementation_notes?: string | null;
  result_description?: string | null;
  evidence_screenshot_url?: string | null;
  cli_execution_log?: string | null;
  submitted_at: string;
  professor_feedback?: string | null;
  professor_id?: string | null;
  reviewed_at?: string | null;
}

export interface PracticalLabItem {
  id: string;
  day_id?: string | null;
  lab_code: string;
  title: string;
  category: string;
  difficulty: string;
  duration_minutes: number;
  description: string;
  verification_spec: string;
  problem_statement?: string;
  required_environment?: string;
  prerequisites?: string;
  implementation_steps_json?: string;
  commands_json?: string;
  expected_result?: string;
  validation_instructions?: string;
  common_errors_json?: string;
  troubleshooting_json?: string;
  submission_requirements?: string;
  starter_repo_url?: string | null;
}

export interface ReflectionItem {
  id: string;
  user_id: string;
  day_id?: string | null;
  week_id?: string | null;
  title: string;
  key_learnings: string;
  what_i_implemented?: string | null;
  blockers_encountered?: string | null;
  mitigation_strategy?: string | null;
  what_to_revise?: string | null;
  created_at: string;
}

export interface AssessmentResult {
  id: string;
  assessment_id: string;
  user_id: string;
  score: number;
  grade: string;
  concepts_score: number;
  practical_score: number;
  troubleshooting_score: number;
  documentation_score: number;
  evidence_url?: string | null;
  repo_url?: string | null;
  notes?: string | null;
  professor_feedback?: string | null;
  graded_by?: string | null;
  graded_at: string;
}

export interface AssessmentItem {
  id: string;
  week_id: string;
  title: string;
  max_score: number;
  evaluation_rubric: string; // JSON string
  result?: AssessmentResult | null;
  week?: LearningWeekItem | null;
}

export interface ProjectItem {
  id: string;
  user_id: string;
  title: string;
  category: string;
  description: string;
  status: 'Planned' | 'In Progress' | 'Completed';
  completion_percentage: number;
  tech_stack: string;
  architecture_highlights: string;
  objectives?: string; // JSON string
  screenshots?: string; // JSON string
  architecture_diagram_url?: string | null;
  readme_url?: string | null;
  implementation_notes?: string | null;
  start_date?: string | null;
  completion_date?: string | null;
  github_url?: string | null;
  live_demo_url?: string | null;
  evidence_screenshot_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivityLogItem {
  id: string;
  user_id: string;
  activity_type: string;
  title: string;
  description?: string | null;
  metadata?: string | null;
  created_at: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  description?: string | null;
  related_days?: string | null;
  practical_evidence?: string | null;
  proficiency_level: 'Beginner' | 'Basic' | 'Intermediate' | 'Advanced' | string;
  proficiency_percentage: number;
  learning_status?: 'Not Started' | 'Learning' | 'In Progress' | 'Mastered' | string;
  primary_tools: string;
  created_at: string;
  updated_at: string;
}

export interface LearningDayItem {
  id: string;
  week_id: string;
  day_number: number;
  global_day_number: number;
  title: string;
  focus_area: string;
  status: 'Not Started' | 'In Progress' | 'Completed';
  learning_objective?: string;
  practical_exercise?: string;
  mini_project?: string;
  key_commands?: string;
  resources_json?: string;
  estimated_minutes?: number;
  completed_at?: string | null;
  concepts_json?: string;
  technical_explanation?: string;
  required_tools_json?: string;
  env_setup?: string;
  practical_steps_json?: string;
  expected_output?: string;
  real_world_application?: string;
  troubleshooting_exercises_json?: string;
  practical_assignment?: string;
  completion_checklist_json?: string;
  created_at?: string;
  updated_at?: string;
}

export interface LearningWeekItem {
  id: string;
  week_number: number;
  title: string;
  theme: string;
  summary: string;
  weekly_project_title?: string;
  weekly_project_desc?: string;
  weekly_assessment_title?: string;
  weekly_assessment_status?: string;
  daysTotal: number;
  daysCompleted: number;
  status: 'Not Started' | 'In Progress' | 'Completed';
  days?: LearningDayItem[];
}

export interface CurriculumProgressData {
  totalDays: number;
  completedDays: number;
  inProgressDays: number;
  notStartedDays: number;
  completionPercentage: number;
  currentWeekNumber: number;
  currentWeekTitle: string;
  currentGlobalDayNumber: number;
  currentDayNumberInWeek: number;
  todayTopic: string;
  todayObjective: string;
  todayLesson: LearningDayItem;
  upcomingLesson: LearningDayItem | null;
  currentStreak: number;
}

export interface PhaseProjectItem {
  id: string;
  week_id: string;
  user_id: string;
  title: string;
  status: 'Not Started' | 'In Progress' | 'Completed' | 'Submitted to GitHub';
  github_url?: string | null;
  checklist_json?: string;
  notes?: string;
  submitted_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ProgressSummaryResponse {
  progress: CurriculumProgressData;
  weeks: (LearningWeekItem & { completionPercent: number })[];
  daysTotal: number;
  daysCompleted: number;
  daysInProgress: number;
  daysPending: number;
  completedLessons: LearningDayItem[];
  inProgressLessons: LearningDayItem[];
  pendingLessons: LearningDayItem[];
  projects: ProjectItem[];
  phaseProjects?: PhaseProjectItem[];
  separatedMetrics?: {
    dailyLessonsCompleted: number;
    dailyExercisesLogged: number;
    phasesCompleted: number;
    finalProjectsCompleted: number;
    githubSubmissions: number;
  };
  projectStats: { total: number; completed: number; inProgress: number; planned: number };
  skills: SkillItem[];
  skillStats: { total: number; avgProficiency: number; levels: Record<string, number> };
  assessments: AssessmentItem[];
  submissions: (LabSubmission & { lab_title?: string; lab_code?: string; lab_category?: string; difficulty?: string })[];
  reflections: ReflectionItem[];
  activities: ActivityLogItem[];
  history: {
    type: string;
    title: string;
    subtitle: string;
    timestamp: string;
    metadata?: any;
  }[];
  lastUpdated: string;
}

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('gopis_home_session_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorDetail = 'API Request Failed';
    let errorCode: string | undefined;
    try {
      const errJson = await res.json();
      errorDetail = errJson.error || errJson.message || errorDetail;
      errorCode = errJson.code;
    } catch {
      errorDetail = `HTTP ${res.status}: ${res.statusText}`;
    }
    if (res.status === 401 || errorCode === 'DEVELOPER_MODE_ACTIVE') {
      window.dispatchEvent(
        new CustomEvent('gopis-home:force-logout', {
          detail: { developerMode: errorCode === 'DEVELOPER_MODE_ACTIVE' },
        })
      );
    }
    throw new Error(errorDetail);
  }
  return res.json();
}

function notifyDataUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('gopis-home:data-updated'));
  }
}

const inFlightMutations = new Map<string, Promise<unknown>>();

async function runMutation<T>(key: string, fn: () => Promise<T>): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('You are currently offline. Please reconnect before saving changes.');
  }
  const existing = inFlightMutations.get(key);
  if (existing) {
    return existing as Promise<T>;
  }
  const promise = fn()
    .then((result) => {
      notifyDataUpdated();
      return result;
    })
    .finally(() => {
      inFlightMutations.delete(key);
    });
  inFlightMutations.set(key, promise);
  return promise;
}

export const api = {
  // Curriculum
  async getCurriculum(): Promise<{
    weeks: LearningWeekItem[];
    days: LearningDayItem[];
    progress: CurriculumProgressData;
    labs: PracticalLabItem[];
  }> {
    const res = await fetch('/api/db/curriculum', {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{
      weeks: LearningWeekItem[];
      days: LearningDayItem[];
      progress: CurriculumProgressData;
      labs: PracticalLabItem[];
    }>(res);
  },

  async getCurriculumProgress(): Promise<CurriculumProgressData> {
    const res = await fetch('/api/db/curriculum/progress', {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<CurriculumProgressData>(res);
  },

  async getDayDetail(dayIdOrNumber: string | number): Promise<{
    day: LearningDayItem;
    prevDay: { id: string; global_day_number: number; title: string; status: string } | null;
    nextDay: { id: string; global_day_number: number; title: string; status: string } | null;
    week: LearningWeekItem;
    submissions: LabSubmission[];
    reflections: ReflectionItem[];
    tasks: DailyTask[];
  }> {
    const res = await fetch(`/api/db/curriculum/day/${dayIdOrNumber}`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{
      day: LearningDayItem;
      prevDay: { id: string; global_day_number: number; title: string; status: string } | null;
      nextDay: { id: string; global_day_number: number; title: string; status: string } | null;
      week: LearningWeekItem;
      submissions: LabSubmission[];
      reflections: ReflectionItem[];
      tasks: DailyTask[];
    }>(res);
  },

  async submitDayEvidence(
    dayIdOrNumber: string | number,
    data: {
      repository_url?: string;
      code_link?: string;
      implementation_notes?: string;
      result_description?: string;
      evidence_screenshot_url?: string;
      cli_execution_log?: string;
    }
  ): Promise<{ success: boolean; submission: LabSubmission }> {
    const res = await fetch(`/api/db/curriculum/day/${dayIdOrNumber}/evidence`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; submission: LabSubmission }>(res);
  },

  async updateDayStatus(
    dayIdOrNumber: string | number,
    status: 'Not Started' | 'In Progress' | 'Completed'
  ): Promise<{
    success: boolean;
    day: LearningDayItem;
    progress: CurriculumProgressData;
  }> {
    const res = await fetch(`/api/db/curriculum/day/${dayIdOrNumber}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ status }),
    });
    const data = await handleResponse<{
      success: boolean;
      day: LearningDayItem;
      progress: CurriculumProgressData;
    }>(res);
    notifyDataUpdated();
    return data;
  },

  // Notes
  async getNotes(): Promise<TechnicalNote[]> {
    const res = await fetch('/api/db/notes', {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<TechnicalNote[]>(res);
  },

  async createNote(data: { title: string; category: string; content: string; tags?: string[] }) {
    const res = await fetch('/api/db/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; note: TechnicalNote }>(res);
  },

  async updateNote(id: string, data: { title?: string; category?: string; content?: string; tags?: string[]; read_time_minutes?: number }) {
    const res = await fetch(`/api/db/notes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; note: TechnicalNote }>(res);
  },

  async deleteNote(id: string) {
    const res = await fetch(`/api/db/notes/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ success: boolean }>(res);
  },

  // Doubts
  async getDoubts(): Promise<Doubt[]> {
    const res = await fetch('/api/db/doubts', {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<Doubt[]>(res);
  },

  async createDoubt(data: {
    title?: string;
    topic?: string;
    question: string;
    error_message?: string;
    what_i_tried?: string;
    solution?: string;
    reference_url?: string;
    status?: 'open' | 'resolved';
    day_id?: string;
  }) {
    const res = await fetch('/api/db/doubts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; doubt: Doubt }>(res);
  },

  async updateDoubt(id: string, data: {
    title?: string;
    question?: string;
    error_message?: string;
    what_i_tried?: string;
    solution?: string;
    reference_url?: string;
    status?: 'open' | 'resolved';
  }) {
    const res = await fetch(`/api/db/doubts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; doubt: Doubt }>(res);
  },

  async resolveDoubt(id: string, solution: string) {
    const res = await fetch(`/api/db/doubts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ solution, status: 'resolved' }),
    });
    return handleResponse<{ success: boolean; doubt: Doubt }>(res);
  },

  async deleteDoubt(id: string) {
    const res = await fetch(`/api/db/doubts/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ success: boolean }>(res);
  },

  // Tasks
  async getTasks(): Promise<DailyTask[]> {
    const res = await fetch('/api/db/tasks', {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<DailyTask[]>(res);
  },

  async createTask(data: { title: string; description?: string; priority?: string; day_id?: string }) {
    const res = await fetch('/api/db/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; task: DailyTask }>(res);
  },

  async updateTaskStatus(id: string, status: 'pending' | 'in_progress' | 'completed') {
    const res = await fetch(`/api/db/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify({ status }),
    });
    return handleResponse<{ success: boolean; task: DailyTask }>(res);
  },

  async deleteTask(id: string) {
    const res = await fetch(`/api/db/tasks/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ success: boolean }>(res);
  },

  // Practical Labs & Submissions
  async getLabsAndSubmissions(): Promise<{ labs: PracticalLabItem[]; submissions: LabSubmission[] }> {
    const res = await fetch('/api/db/labs', {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ labs: PracticalLabItem[]; submissions: LabSubmission[] }>(res);
  },

  async getLabDetail(labId: string): Promise<{ lab: PracticalLabItem; submissions: LabSubmission[] }> {
    const res = await fetch(`/api/db/labs/${labId}`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ lab: PracticalLabItem; submissions: LabSubmission[] }>(res);
  },

  async submitLab(
    labId: string,
    data: {
      repository_url?: string;
      code_link?: string;
      implementation_notes?: string;
      result_description?: string;
      evidence_screenshot_url?: string;
      cli_execution_log?: string;
    }
  ) {
    const res = await fetch(`/api/db/labs/${labId}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; submission: LabSubmission }>(res);
  },

  async reviewLabSubmission(submissionId: string, data: { status: 'approved' | 'rejected'; professor_feedback: string }) {
    const res = await fetch(`/api/db/submissions/${submissionId}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; submission: LabSubmission }>(res);
  },

  // Reflections
  async getReflections(filter?: { dayId?: string; weekId?: string }): Promise<ReflectionItem[]> {
    const params = new URLSearchParams();
    if (filter?.dayId) params.append('day_id', filter.dayId);
    if (filter?.weekId) params.append('week_id', filter.weekId);
    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`/api/db/reflections${query}`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<ReflectionItem[]>(res);
  },

  async saveReflection(data: {
    day_id?: string;
    week_id?: string;
    title: string;
    key_learnings: string;
    what_i_implemented?: string;
    blockers_encountered?: string;
    mitigation_strategy?: string;
    what_to_revise?: string;
  }): Promise<{ success: boolean; reflection: ReflectionItem }> {
    const res = await fetch('/api/db/reflections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; reflection: ReflectionItem }>(res);
  },

  async deleteReflection(id: string) {
    const res = await fetch(`/api/db/reflections/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ success: boolean }>(res);
  },

  // Weekly Practical Assessments
  async getAssessments(): Promise<AssessmentItem[]> {
    const res = await fetch('/api/db/assessments', {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<AssessmentItem[]>(res);
  },

  async getAssessmentByWeek(weekNumber: number): Promise<{ assessment: AssessmentItem; result: AssessmentResult | null; week: LearningWeekItem }> {
    const res = await fetch(`/api/db/assessments/week/${weekNumber}`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ assessment: AssessmentItem; result: AssessmentResult | null; week: LearningWeekItem }>(res);
  },

  async evaluateAssessment(
    assessmentId: string,
    data: {
      concepts_score: number;
      practical_score: number;
      troubleshooting_score: number;
      documentation_score: number;
      evidence_url?: string;
      repo_url?: string;
      notes?: string;
      professor_feedback?: string;
    }
  ): Promise<{ success: boolean; result: AssessmentResult }> {
    const res = await fetch(`/api/db/assessments/${assessmentId}/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; result: AssessmentResult }>(res);
  },

  // Projects
  async getProjects(): Promise<ProjectItem[]> {
    const res = await fetch('/api/db/projects', {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<ProjectItem[]>(res);
  },

  async createProject(data: {
    title: string;
    category?: string;
    description?: string;
    objectives?: string[];
    tech_stack?: string[];
    architecture_highlights?: string[];
    github_url?: string;
    live_demo_url?: string;
    screenshots?: string[];
    architecture_diagram_url?: string;
    readme_url?: string;
    implementation_notes?: string;
    status?: 'Planned' | 'In Progress' | 'Completed';
    completion_percentage?: number;
    start_date?: string;
    completion_date?: string;
  }) {
    const res = await fetch('/api/db/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; project: ProjectItem }>(res);
  },

  async updateProject(id: string, data: Partial<{
    title: string;
    category: string;
    description: string;
    objectives: string[];
    tech_stack: string[];
    architecture_highlights: string[];
    github_url: string;
    live_demo_url: string;
    screenshots: string[];
    architecture_diagram_url: string;
    readme_url: string;
    implementation_notes: string;
    status: 'Planned' | 'In Progress' | 'Completed';
    completion_percentage: number;
    start_date: string;
    completion_date: string;
  }>) {
    const res = await fetch(`/api/db/projects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; project: ProjectItem }>(res);
  },

  async deleteProject(id: string) {
    const res = await fetch(`/api/db/projects/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    return handleResponse<{ success: boolean }>(res);
  },

  // Skills
  async getSkills(): Promise<SkillItem[]> {
    const res = await fetch('/api/db/skills', {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<SkillItem[]>(res);
  },

  async updateSkill(id: string, data: {
    proficiency_percentage?: number;
    proficiency_level?: string;
    learning_status?: string;
    practical_evidence?: string;
  }) {
    const res = await fetch(`/api/db/skills/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; skill: SkillItem }>(res);
  },

  // Storage Upload (Evidence screenshots)
  async uploadEvidenceScreenshot(file: File): Promise<{ success: boolean; url: string; filename: string }> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const result = reader.result as string;
          const base64Data = result.split(',')[1];
          const mimeType = file.type;

          const res = await fetch('/api/storage/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
            body: JSON.stringify({ base64Data, filename: file.name, mimeType }),
          });

          const data = await handleResponse<{ success: boolean; url: string; filename: string }>(res);
          resolve(data);
        } catch (e) {
          reject(e);
        }
      };
      reader.onerror = () => reject(new Error('File read failure'));
      reader.readAsDataURL(file);
    });
  },

  // Activities
  async getActivities(): Promise<ActivityLogItem[]> {
    const res = await fetch('/api/db/activity', {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<ActivityLogItem[]>(res);
  },

  // Full Progress & Monitoring Summary
  async getProgressSummary(): Promise<ProgressSummaryResponse> {
    const res = await fetch('/api/db/progress/summary', {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<ProgressSummaryResponse>(res);
  },

  // Final Phase Projects
  async getPhaseProjects(): Promise<PhaseProjectItem[]> {
    const res = await fetch('/api/db/phase-projects', {
      headers: { ...getAuthHeader() },
    });
    return handleResponse<PhaseProjectItem[]>(res);
  },

  async updatePhaseProject(
    weekId: string,
    payload: {
      title?: string;
      status: 'Not Started' | 'In Progress' | 'Completed' | 'Submitted to GitHub';
      github_url?: string;
      checklist_json?: boolean[];
      notes?: string;
    }
  ): Promise<{ success: boolean; phaseProject: PhaseProjectItem }> {
    const res = await fetch(`/api/db/phase-projects/${weekId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(payload),
    });
    return handleResponse<{ success: boolean; phaseProject: PhaseProjectItem }>(res);
  },

  // App Mode Settings (Development Mode & Maintenance Mode)
  async getAppSettings(): Promise<AppModeSettings> {
    const res = await fetch('/api/db/app-settings', {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache',
        ...getAuthHeader(),
      },
    });
    return handleResponse<AppModeSettings>(res);
  },

  async updateAppSettings(payload: {
    development_mode: boolean;
    maintenance_mode: boolean;
    announcement_message: string;
  }): Promise<{ success: boolean; settings: AppModeSettings }> {
    return runMutation('PUT:/api/db/app-settings', async () => {
      const res = await fetch('/api/db/app-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify(payload),
      });
      return handleResponse<{ success: boolean; settings: AppModeSettings }>(res);
    });
  },
};

export interface AppModeSettings {
  development_mode: boolean;
  maintenance_mode: boolean;
  announcement_message: string;
  updated_at: string;
  updated_by?: string | null;
}
