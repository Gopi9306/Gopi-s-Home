export type UserRole = 'student' | 'professor' | 'owner';

export interface NavItem {
  name: string;
  path: string;
  iconName: string;
  badge?: string;
}

export interface LearningTask {
  id: string;
  week: number;
  day: number;
  title: string;
  domain: 'Cloud Architecture' | 'Containers' | 'IaC' | 'CI/CD' | 'Linux & Networking' | 'Observability';
  estimatedMinutes: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  status: 'completed' | 'in_progress' | 'pending';
  overview: string;
  learningObjectives: string[];
  handsOnLabRef?: string;
  deliverable: string;
  keyCommands?: string[];
  architectureDiagramNote?: string;
}

export interface WeekPlan {
  weekNumber: number;
  title: string;
  theme: string;
  status: 'completed' | 'in_progress' | 'upcoming';
  daysTotal: number;
  daysCompleted: number;
  summary: string;
  skillsGained: string[];
  days: {
    day: number;
    title: string;
    status: 'completed' | 'in_progress' | 'pending';
    focus: string;
  }[];
}

export interface PracticalLab {
  id: string;
  title: string;
  category: 'AWS' | 'Docker' | 'Kubernetes' | 'Linux' | 'Terraform' | 'CI/CD' | 'Monitoring';
  duration: string;
  level: 'Fundamentals' | 'Intermediate' | 'Production Grade';
  status: 'ready' | 'in_progress' | 'completed';
  description: string;
  stepsCount: number;
  cloudServices: string[];
  verificationCriteria: string;
  githubRepoUrl?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: 'Cloud Infrastructure' | 'GitOps' | 'Microservices Deployment' | 'Automated Pipeline';
  status: 'Completed' | 'In Progress' | 'Planned';
  completionPercentage: number;
  techStack: string[];
  description: string;
  architectureHighlights: string[];
  liveDemoUrl?: string;
  githubUrl?: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: 'Cloud Platforms' | 'Containers & Orchestration' | 'Infrastructure as Code' | 'CI/CD & GitOps' | 'Linux & Systems' | 'Networking & Security';
  proficiency: number; // 0 - 100
  level: 'Learning' | 'Proficient' | 'Advanced';
  evidenceCount: number; // Labs / projects completed
  primaryTools: string[];
}

export interface NoteItem {
  id: string;
  title: string;
  category: 'Cheatsheets' | 'Architecture' | 'Commands' | 'Incident Debugging' | 'Exam Prep';
  lastModified: string;
  readTime: string;
  summary: string;
  tags: string[];
  contentSnippet: string;
}

export interface ActivityItem {
  id: string;
  timestamp: string;
  title: string;
  type: 'lab_completed' | 'module_finished' | 'note_added' | 'commit_pushed' | 'skill_leveled';
  detail: string;
}
