import { IncomingMessage, ServerResponse } from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  db,
  getCurriculumProgress,
  updateLearningDayStatus,
  submitEvidence,
  saveReflection,
  getReflections,
  evaluateAssessment,
  getAppSettings,
  updateAppSettings,
} from './db.js';
import { validateSession, revokeToken } from './authService.js';

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const UPLOAD_DIR = isServerless
  ? path.join('/tmp', 'gopis_home_uploads')
  : path.resolve(process.cwd(), 'server', 'data', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export async function handleDataRequest(
  req: IncomingMessage,
  res: ServerResponse
): Promise<boolean> {
  const url = req.url || '';

  // 1. Storage static files serving (public / authenticated)
  if (req.method === 'GET' && url.startsWith('/api/storage/files/')) {
    const rawFilename = url.replace('/api/storage/files/', '').split('?')[0];
    const decoded = decodeURIComponent(rawFilename);

    // Reject traversal attempts, slashes, or empty
    if (!decoded || decoded === '.' || decoded === '..' || decoded.includes('/') || decoded.includes('\\')) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Prohibited filename pattern' }));
      return true;
    }

    const filename = path.basename(decoded);
    const filePath = path.join(UPLOAD_DIR, filename);
    const resolvedPath = path.resolve(filePath);

    if (!resolvedPath.startsWith(UPLOAD_DIR)) {
      res.statusCode = 403;
      res.end(JSON.stringify({ error: 'Access denied: Directory traversal forbidden' }));
      return true;
    }

    if (fs.existsSync(resolvedPath)) {
      const ext = path.extname(filename).toLowerCase();
      let mimeType = 'image/png';
      if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
      if (ext === '.webp') mimeType = 'image/webp';

      res.setHeader('Content-Type', mimeType);
      fs.createReadStream(resolvedPath).pipe(res);
      return true;
    } else {
      res.statusCode = 404;
      res.end(JSON.stringify({ error: 'File not found' }));
      return true;
    }
  }

  // Only handle /api/db/* and /api/storage/* routes
  if (!url.startsWith('/api/db') && !url.startsWith('/api/storage')) {
    return false;
  }

  // Set standard API headers
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

  // Handle CORS OPTIONS
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.statusCode = 204;
    res.end();
    return true;
  }

  // 2. Validate Session (Server-side Row Level Security check)
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : undefined;
  const session = validateSession(token);

  if (!session.valid || !session.user) {
    res.statusCode = 401;
    res.end(JSON.stringify({ error: 'Unauthorized: Valid authentication session is required.' }));
    return true;
  }

  const { role, id: userId } = session.user;

  // Enforce Developer Mode on all backend data routes for professor sessions
  if (role === 'professor') {
    const appSettings = await getAppSettings();
    if (appSettings.development_mode) {
      if (token) revokeToken(token);
      res.statusCode = 403;
      res.end(
        JSON.stringify({
          error: 'Website Under Development – Professor login is temporarily unavailable. Please try again later.',
          code: 'DEVELOPER_MODE_ACTIVE',
        })
      );
      return true;
    }
  }

  try {
    // --------------------------------------------------------------------------
    // STORAGE UPLOADS (Owner only, max 5MB, images only)
    // --------------------------------------------------------------------------
    if (url === '/api/storage/upload' && req.method === 'POST') {
      if (role !== 'owner') {
        res.statusCode = 403;
        res.end(JSON.stringify({ error: 'Forbidden: Only the owner can upload practical evidence.' }));
        return true;
      }

      const body = await parseJsonBody(req);
      const { base64Data, filename: originalFilename, mimeType } = body;

      if (!base64Data || !mimeType) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Missing base64Data or mimeType.' }));
        return true;
      }

      const allowedMimes = ['image/png', 'image/jpeg', 'image/webp'];
      if (!allowedMimes.includes(mimeType.toLowerCase())) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Invalid file type. Only PNG, JPEG, and WebP images are permitted.' }));
        return true;
      }

      const buffer = Buffer.from(base64Data, 'base64');
      const MAX_SIZE = 5 * 1024 * 1024; // 5MB
      if (buffer.length > MAX_SIZE) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'File size exceeds maximum permitted threshold of 5MB.' }));
        return true;
      }

      const ext = mimeType === 'image/jpeg' ? '.jpg' : mimeType === 'image/webp' ? '.webp' : '.png';
      const cleanFilename = `evidence_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${ext}`;
      const savePath = path.join(UPLOAD_DIR, cleanFilename);

      fs.writeFileSync(savePath, buffer);
      const publicUrl = `/api/storage/files/${cleanFilename}`;

      res.statusCode = 200;
      res.end(JSON.stringify({ success: true, url: publicUrl, filename: cleanFilename, sizeBytes: buffer.length }));
      return true;
    }

    // --------------------------------------------------------------------------
    // 1. CURRICULUM SYLLABUS & DAY-LEVEL NAVIGATION
    // --------------------------------------------------------------------------
    // Update Day Status: POST or PATCH /api/db/curriculum/day/:id/status
    if (url.startsWith('/api/db/curriculum/day/') && url.includes('/status') && (req.method === 'POST' || req.method === 'PATCH')) {
      if (role !== 'owner') {
        res.statusCode = 403;
        res.end(JSON.stringify({ error: 'Forbidden: Only the owner can update learning progress.' }));
        return true;
      }

      const parts = url.split('/');
      const dayIdentifier = parts[5];
      const body = await parseJsonBody(req);
      const status = body.status;

      if (!status || !['Not Started', 'In Progress', 'Completed'].includes(status)) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Status must be one of: Not Started, In Progress, Completed' }));
        return true;
      }

      const result = updateLearningDayStatus(dayIdentifier, status);
      res.statusCode = 200;
      res.end(JSON.stringify({ success: true, day: result.day, progress: result.progress }));
      return true;
    }

    // Single Day Detail & Prev/Next Navigation: GET /api/db/curriculum/day/:id
    if (url.startsWith('/api/db/curriculum/day/') && req.method === 'GET') {
      const parts = url.split('/');
      const dayIdentifier = parts[5];
      let day: any = null;
      if (!isNaN(Number(dayIdentifier))) {
        day = db.prepare('SELECT * FROM learning_days WHERE global_day_number = ?').get(Number(dayIdentifier));
      } else {
        day = db.prepare('SELECT * FROM learning_days WHERE id = ?').get(dayIdentifier);
      }

      if (!day) {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Learning day not found.' }));
        return true;
      }

      const prevDay = day.global_day_number > 1
        ? db.prepare('SELECT id, global_day_number, title, status FROM learning_days WHERE global_day_number = ?').get(day.global_day_number - 1)
        : null;
      const nextDay = day.global_day_number < 72
        ? db.prepare('SELECT id, global_day_number, title, status FROM learning_days WHERE global_day_number = ?').get(day.global_day_number + 1)
        : null;
      const week = db.prepare('SELECT * FROM learning_weeks WHERE id = ?').get(day.week_id);

      // Phase 5 additions: day submissions, reflections, tasks
      const submissions = db.prepare('SELECT * FROM lab_submissions WHERE day_id = ? ORDER BY submitted_at DESC').all(day.id);
      const reflections = db.prepare('SELECT * FROM reflections WHERE day_id = ? ORDER BY created_at DESC').all(day.id);
      const tasks = db.prepare('SELECT * FROM daily_tasks WHERE day_id = ? ORDER BY created_at ASC').all(day.id);

      res.statusCode = 200;
      res.end(JSON.stringify({ day, prevDay, nextDay, week, submissions, reflections, tasks }));
      return true;
    }

    // Submit Evidence for Day: POST /api/db/curriculum/day/:id/evidence
    if (url.startsWith('/api/db/curriculum/day/') && url.includes('/evidence') && req.method === 'POST') {
      if (role !== 'owner') {
        res.statusCode = 403;
        res.end(JSON.stringify({ error: 'Forbidden: Only the owner can submit day evidence.' }));
        return true;
      }

      const parts = url.split('/');
      const dayIdentifier = parts[5];
      let day: any = null;
      if (!isNaN(Number(dayIdentifier))) {
        day = db.prepare('SELECT * FROM learning_days WHERE global_day_number = ?').get(Number(dayIdentifier));
      } else {
        day = db.prepare('SELECT * FROM learning_days WHERE id = ?').get(dayIdentifier);
      }

      if (!day) {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Learning day not found.' }));
        return true;
      }

      const body = await parseJsonBody(req);
      const submission = submitEvidence({
        userId,
        dayId: day.id,
        repositoryUrl: body.repository_url,
        codeLink: body.code_link,
        implementationNotes: body.implementation_notes,
        resultDescription: body.result_description,
        evidenceScreenshotUrl: body.evidence_screenshot_url,
        cliExecutionLog: body.cli_execution_log,
      });

      res.statusCode = 201;
      res.end(JSON.stringify({ success: true, submission }));
      return true;
    }

    // Overall Progress: GET /api/db/curriculum/progress
    if (url === '/api/db/curriculum/progress' && req.method === 'GET') {
      const progress = getCurriculumProgress();
      res.statusCode = 200;
      res.end(JSON.stringify(progress));
      return true;
    }

    // Full Curriculum Syllabus: GET /api/db/curriculum
    if (url === '/api/db/curriculum' && req.method === 'GET') {
      const rawWeeks = db.prepare('SELECT * FROM learning_weeks ORDER BY week_number ASC').all() as any[];
      const days = db.prepare('SELECT * FROM learning_days ORDER BY global_day_number ASC').all() as any[];
      const labs = db.prepare('SELECT * FROM practical_labs').all();
      const progress = getCurriculumProgress();

      // Enrich weeks with day counts and computed status
      const weeks = rawWeeks.map((w) => {
        const weekDays = days.filter((d) => d.week_id === w.id);
        const daysCompleted = weekDays.filter((d) => d.status === 'Completed').length;
        const hasInProgress = weekDays.some((d) => d.status === 'In Progress');
        let status = 'Not Started';
        if (daysCompleted === 6) status = 'Completed';
        else if (daysCompleted > 0 || hasInProgress) status = 'In Progress';

        return {
          ...w,
          daysTotal: 6,
          daysCompleted,
          status,
          days: weekDays,
        };
      });

      res.statusCode = 200;
      res.end(JSON.stringify({ weeks, days, progress, labs }));
      return true;
    }

    // Aggregated Progress & Monitoring Summary: GET /api/db/progress/summary
    if (url === '/api/db/progress/summary' && req.method === 'GET') {
      const progress = getCurriculumProgress();
      const rawWeeks = db.prepare('SELECT * FROM learning_weeks ORDER BY week_number ASC').all() as any[];
      const days = db.prepare('SELECT * FROM learning_days ORDER BY global_day_number ASC').all() as any[];
      const projects = db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all() as any[];
      const skills = db.prepare('SELECT * FROM skills ORDER BY name ASC').all() as any[];
      const assessments = db.prepare('SELECT * FROM assessments ORDER BY week_id ASC').all() as any[];
      const assessmentResults = db.prepare('SELECT * FROM assessment_results ORDER BY graded_at DESC').all() as any[];
      const submissions = db.prepare(`
        SELECT s.*, l.title as lab_title, l.lab_code, l.category as lab_category, l.difficulty
        FROM lab_submissions s
        LEFT JOIN practical_labs l ON s.lab_id = l.id
        ORDER BY s.submitted_at DESC
      `).all() as any[];
      const reflections = db.prepare('SELECT * FROM reflections ORDER BY created_at DESC').all() as any[];
      const activities = db.prepare('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 30').all() as any[];
      const phaseProjects = db.prepare('SELECT * FROM phase_projects ORDER BY week_id ASC').all() as any[];

      // Enriched weeks with completion
      const weeks = rawWeeks.map((w) => {
        const weekDays = days.filter((d) => d.week_id === w.id);
        const daysCompleted = weekDays.filter((d) => d.status === 'Completed').length;
        const hasInProgress = weekDays.some((d) => d.status === 'In Progress');
        let status = 'Not Started';
        if (daysCompleted === 6) status = 'Completed';
        else if (daysCompleted > 0 || hasInProgress) status = 'In Progress';

        return {
          ...w,
          daysTotal: 6,
          daysCompleted,
          status,
          completionPercent: Math.round((daysCompleted / 6) * 100),
        };
      });

      // Filtered day lists
      const completedLessons = days.filter((d) => d.status === 'Completed');
      const inProgressLessons = days.filter((d) => d.status === 'In Progress');
      const pendingLessons = days.filter((d) => d.status === 'Not Started');

      // Enriched assessments
      const mappedAssessments = assessments.map((a) => ({
        ...a,
        result: assessmentResults.find((r) => r.assessment_id === a.id) || null,
        week: weeks.find((w) => w.id === a.week_id) || null,
      }));

      // Skills analytics
      const avgProficiency = skills.length > 0
        ? Math.round(skills.reduce((acc, s) => acc + (s.proficiency_percentage || 0), 0) / skills.length)
        : 0;
      const skillsByLevel = {
        Advanced: skills.filter((s) => s.proficiency_level === 'Advanced').length,
        Intermediate: skills.filter((s) => s.proficiency_level === 'Intermediate').length,
        Basic: skills.filter((s) => s.proficiency_level === 'Basic').length,
        Beginner: skills.filter((s) => s.proficiency_level === 'Beginner').length,
      };

      // Projects analytics
      const completedProjects = projects.filter((p) => p.status === 'Completed').length;
      const inProgressProjects = projects.filter((p) => p.status === 'In Progress').length;
      const plannedProjects = projects.filter((p) => p.status === 'Planned').length;

      // Compile chronological learning history
      const history = [
        ...completedLessons.map((d) => ({
          type: 'lesson_completed',
          title: `Day ${d.global_day_number}: ${d.title}`,
          subtitle: `Focus: ${d.focus_area}`,
          timestamp: d.completed_at || d.updated_at || d.created_at,
          metadata: { global_day_number: d.global_day_number, week_id: d.week_id },
        })),
        ...submissions.map((s) => ({
          type: 'lab_submission',
          title: `Practical Lab Submission: ${s.lab_title || s.lab_code || s.lab_id}`,
          subtitle: s.repository_url ? `Repo: ${s.repository_url}` : 'Lab artifact submitted',
          timestamp: s.submitted_at,
          metadata: { id: s.id, status: s.status, repo: s.repository_url, feedback: s.professor_feedback },
        })),
        ...assessmentResults.map((r) => ({
          type: 'assessment_graded',
          title: `Weekly Assessment Graded: Grade ${r.grade} (${r.score}%)`,
          subtitle: `Rubric: Concepts ${r.concepts_score}% | Practical ${r.practical_score}% | Trouble ${r.troubleshooting_score}% | Doc ${r.documentation_score}%`,
          timestamp: r.graded_at,
          metadata: { score: r.score, grade: r.grade },
        })),
        ...reflections.map((rf) => ({
          type: 'reflection_logged',
          title: `Daily Reflection: ${rf.title}`,
          subtitle: `Learnings: ${rf.key_learnings.slice(0, 100)}...`,
          timestamp: rf.created_at,
          metadata: { id: rf.id, day_id: rf.day_id },
        })),
      ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      // Find overall latest updated timestamp
      const timestamps = [
        ...days.map((d) => d.updated_at),
        ...projects.map((p) => p.updated_at),
        ...phaseProjects.map((pp) => pp.updated_at),
        ...skills.map((s) => s.updated_at),
        ...submissions.map((s) => s.submitted_at),
        ...reflections.map((r) => r.created_at),
      ].filter(Boolean).map((t) => new Date(t).getTime());

      const lastUpdated = timestamps.length > 0 ? new Date(Math.max(...timestamps)).toISOString() : new Date().toISOString();

      // Separated progress metrics (daily exercises are never counted as GitHub submissions)
      const phasesCompletedCount = weeks.filter((w) => w.daysCompleted === 6).length;
      const finalProjectsCompletedCount = phaseProjects.filter(
        (pp) => pp.status === 'Completed' || pp.status === 'Submitted to GitHub'
      ).length;
      const githubSubmissionsCount =
        phaseProjects.filter((pp) => pp.status === 'Submitted to GitHub' && Boolean(pp.github_url)).length +
        projects.filter((p) => Boolean(p.github_url)).length;

      res.statusCode = 200;
      res.end(JSON.stringify({
        progress,
        weeks,
        daysTotal: 72,
        daysCompleted: completedLessons.length,
        daysInProgress: inProgressLessons.length,
        daysPending: pendingLessons.length,
        completedLessons,
        inProgressLessons,
        pendingLessons,
        projects,
        phaseProjects,
        separatedMetrics: {
          dailyLessonsCompleted: completedLessons.length,
          dailyExercisesLogged: submissions.length,
          phasesCompleted: phasesCompletedCount,
          finalProjectsCompleted: finalProjectsCompletedCount,
          githubSubmissions: githubSubmissionsCount,
        },
        projectStats: { total: projects.length, completed: completedProjects, inProgress: inProgressProjects, planned: plannedProjects },
        skills,
        skillStats: { total: skills.length, avgProficiency, levels: skillsByLevel },
        assessments: mappedAssessments,
        submissions,
        reflections,
        activities,
        history,
        lastUpdated,
      }));
      return true;
    }

    // --------------------------------------------------------------------------
    // PHASE FINAL PROJECTS: GET /api/db/phase-projects & PUT /api/db/phase-projects/:weekId
    // --------------------------------------------------------------------------
    if (url.startsWith('/api/db/phase-projects')) {
      if (req.method === 'GET') {
        const rows = db.prepare('SELECT * FROM phase_projects ORDER BY week_id ASC').all();
        res.statusCode = 200;
        res.end(JSON.stringify(rows));
        return true;
      }

      if (role !== 'owner') {
        res.statusCode = 403;
        res.end(JSON.stringify({ error: 'Forbidden: Professor has read-only access to phase projects.' }));
        return true;
      }

      if (req.method === 'PUT') {
        const weekId = path.basename(url.split('?')[0]);
        const body = await parseJsonBody(req);
        const validStatuses = ['Not Started', 'In Progress', 'Completed', 'Submitted to GitHub'];
        const status = body.status || 'Not Started';

        if (!validStatuses.includes(status)) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Invalid project status.' }));
          return true;
        }

        const githubUrl = typeof body.github_url === 'string' ? body.github_url.trim() : '';
        const GITHUB_REPO_REGEX = /^https:\/\/(www\.)?github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/i;

        if (githubUrl && !GITHUB_REPO_REGEX.test(githubUrl)) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Please enter a valid GitHub repository URL (e.g. https://github.com/username/repository).' }));
          return true;
        }

        if (status === 'Submitted to GitHub' && !githubUrl) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'A valid GitHub repository URL is required when submitting to GitHub.' }));
          return true;
        }

        const weekRow = db.prepare('SELECT id, weekly_project_title FROM learning_weeks WHERE id = ?').get(weekId) as any;
        if (!weekRow) {
          res.statusCode = 404;
          res.end(JSON.stringify({ error: 'Phase not found.' }));
          return true;
        }

        const existing = db.prepare('SELECT * FROM phase_projects WHERE week_id = ?').get(weekId) as any;
        const projId = existing?.id || `fproj_${weekId}`;
        const checklistJson = Array.isArray(body.checklist_json)
          ? JSON.stringify(body.checklist_json)
          : typeof body.checklist_json === 'string'
          ? body.checklist_json
          : existing?.checklist_json || '[]';
        const submittedAt =
          status === 'Submitted to GitHub'
            ? existing?.submitted_at || new Date().toISOString()
            : existing?.submitted_at || null;

        if (existing) {
          db.prepare(`
            UPDATE phase_projects SET
              title = COALESCE(?, title),
              status = ?,
              github_url = ?,
              checklist_json = ?,
              notes = COALESCE(?, notes),
              submitted_at = ?,
              updated_at = CURRENT_TIMESTAMP
            WHERE week_id = ?
          `).run(
            body.title ?? null,
            status,
            githubUrl || null,
            checklistJson,
            body.notes ?? null,
            submittedAt,
            weekId
          );
        } else {
          db.prepare(`
            INSERT INTO phase_projects (
              id, week_id, user_id, title, status, github_url, checklist_json, notes, submitted_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            projId,
            weekId,
            userId,
            body.title || weekRow.weekly_project_title || `Phase ${weekId} Final Project`,
            status,
            githubUrl || null,
            checklistJson,
            body.notes || '',
            submittedAt
          );
        }

        if (status === 'Submitted to GitHub') {
          const actId = 'act_' + crypto.randomBytes(6).toString('hex');
          try {
            db.prepare(`
              INSERT INTO activity_logs (id, user_id, activity_type, title, description, metadata)
              VALUES (?, ?, 'phase_project_submitted', ?, ?, ?)
            `).run(
              actId,
              userId,
              `Submitted Final Project: ${body.title || weekRow.weekly_project_title}`,
              `GitHub Repository: ${githubUrl}`,
              JSON.stringify({ week_id: weekId, project_id: projId, github_url: githubUrl })
            );
          } catch (e) {}
        }

        const updated = db.prepare('SELECT * FROM phase_projects WHERE week_id = ?').get(weekId);
        res.statusCode = 200;
        res.end(JSON.stringify({ success: true, phaseProject: updated }));
        return true;
      }
    }

    // --------------------------------------------------------------------------
    // 2. TECHNICAL NOTES (CRUD)
    // --------------------------------------------------------------------------
    if (url.startsWith('/api/db/notes')) {
      if (req.method === 'GET') {
        const notes = db.prepare('SELECT * FROM technical_notes ORDER BY created_at DESC').all();
        res.statusCode = 200;
        res.end(JSON.stringify(notes));
        return true;
      }

      // Mutation requires owner role
      if (role !== 'owner') {
        res.statusCode = 403;
        res.end(JSON.stringify({ error: 'Forbidden: Professor role has read-only access to technical notes.' }));
        return true;
      }

      if (req.method === 'POST') {
        const body = await parseJsonBody(req);
        if (!body.title || !body.content) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Title and content are required.' }));
          return true;
        }

        const VALID_NOTE_CATEGORIES = ['Architecture', 'Cheatsheets', 'Commands', 'Incident Debugging', 'Exam Prep'];
        const id = 'note_' + crypto.randomBytes(8).toString('hex');
        const tags = Array.isArray(body.tags) ? JSON.stringify(body.tags) : (typeof body.tags === 'string' ? body.tags : '[]');
        const category = VALID_NOTE_CATEGORIES.includes(body.category) ? body.category : 'Architecture';

        db.prepare(`
          INSERT INTO technical_notes (id, user_id, title, category, content, tags, read_time_minutes)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(id, userId, body.title, category, body.content, tags, body.read_time_minutes || 3);

        const created = db.prepare('SELECT * FROM technical_notes WHERE id = ?').get(id);
        res.statusCode = 201;
        res.end(JSON.stringify({ success: true, note: created }));
        return true;
      }

      if (req.method === 'PUT') {
        const VALID_NOTE_CATEGORIES = ['Architecture', 'Cheatsheets', 'Commands', 'Incident Debugging', 'Exam Prep'];
        const noteId = path.basename(url.split('?')[0]);
        const body = await parseJsonBody(req);
        const tags = Array.isArray(body.tags) ? JSON.stringify(body.tags) : (body.tags !== undefined ? body.tags : null);
        const category = body.category ? (VALID_NOTE_CATEGORIES.includes(body.category) ? body.category : null) : null;

        db.prepare(`
          UPDATE technical_notes SET
            title = COALESCE(?, title),
            category = COALESCE(?, category),
            content = COALESCE(?, content),
            tags = COALESCE(?, tags),
            read_time_minutes = COALESCE(?, read_time_minutes),
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(body.title ?? null, category ?? null, body.content ?? null, tags ?? null, body.read_time_minutes ?? null, noteId);

        const updated = db.prepare('SELECT * FROM technical_notes WHERE id = ?').get(noteId);
        res.statusCode = 200;
        res.end(JSON.stringify({ success: true, note: updated }));
        return true;
      }

      if (req.method === 'DELETE') {
        const noteId = path.basename(url.split('?')[0]);
        db.prepare('DELETE FROM technical_notes WHERE id = ?').run(noteId);
        res.statusCode = 200;
        res.end(JSON.stringify({ success: true, message: 'Note deleted permanently.' }));
        return true;
      }
    }

    // --------------------------------------------------------------------------
    // 3. DOUBTS & INCIDENTS (CRUD)
    // --------------------------------------------------------------------------
    if (url.startsWith('/api/db/doubts')) {
      if (req.method === 'GET') {
        const doubts = db.prepare('SELECT * FROM doubts ORDER BY created_at DESC').all();
        res.statusCode = 200;
        res.end(JSON.stringify(doubts));
        return true;
      }

      if (role !== 'owner') {
        res.statusCode = 403;
        res.end(JSON.stringify({ error: 'Forbidden: Professor role has read-only access to engineering doubts.' }));
        return true;
      }

      if (req.method === 'POST') {
        const body = await parseJsonBody(req);
        const questionText = body.question || body.description || '';
        const titleText = body.title || body.topic || questionText.slice(0, 60) || 'Engineering Doubt';

        if (!questionText && !titleText) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Question / problem description is required.' }));
          return true;
        }

        const id = 'dbt_' + crypto.randomBytes(8).toString('hex');
        const status = body.status === 'resolved' ? 'resolved' : 'open';

        db.prepare(`
          INSERT INTO doubts (
            id, user_id, topic, title, description, question, error_message,
            what_i_tried, solution, reference_url, status, resolved_at
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CASE WHEN ? = 'resolved' THEN CURRENT_TIMESTAMP ELSE NULL END)
        `).run(
          id,
          userId,
          titleText,
          titleText,
          questionText,
          questionText,
          body.error_message || '',
          body.what_i_tried || '',
          body.solution || '',
          body.reference_url || '',
          status,
          status
        );

        const created = db.prepare('SELECT * FROM doubts WHERE id = ?').get(id);
        res.statusCode = 201;
        res.end(JSON.stringify({ success: true, doubt: created }));
        return true;
      }

      if (req.method === 'PUT') {
        const doubtId = path.basename(url.split('?')[0]);
        const body = await parseJsonBody(req);

        // Normalize status
        let targetStatus: string | null = null;
        if (body.status !== undefined) {
          targetStatus = (body.status === 'resolved' || body.status === 'Resolved') ? 'resolved' : 'open';
        }

        db.prepare(`
          UPDATE doubts SET
            title = COALESCE(?, title),
            description = COALESCE(?, description),
            question = COALESCE(?, question),
            error_message = COALESCE(?, error_message),
            what_i_tried = COALESCE(?, what_i_tried),
            solution = COALESCE(?, solution),
            reference_url = COALESCE(?, reference_url),
            status = COALESCE(?, status),
            resolved_at = CASE
              WHEN ? = 'resolved' THEN CURRENT_TIMESTAMP
              WHEN ? = 'open' THEN NULL
              ELSE resolved_at
            END,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(
          body.title ?? null,
          (body.question || body.description) ?? null,
          body.question ?? null,
          body.error_message ?? null,
          body.what_i_tried ?? null,
          body.solution ?? null,
          body.reference_url ?? null,
          targetStatus ?? null,
          targetStatus ?? null,
          targetStatus ?? null,
          doubtId
        );

        const updated = db.prepare('SELECT * FROM doubts WHERE id = ?').get(doubtId);
        res.statusCode = 200;
        res.end(JSON.stringify({ success: true, doubt: updated }));
        return true;
      }

      if (req.method === 'DELETE') {
        const doubtId = path.basename(url.split('?')[0]);
        db.prepare('DELETE FROM doubts WHERE id = ?').run(doubtId);
        res.statusCode = 200;
        res.end(JSON.stringify({ success: true, message: 'Doubt removed.' }));
        return true;
      }
    }

    // --------------------------------------------------------------------------
    // 4. DAILY TASKS (CRUD)
    // --------------------------------------------------------------------------
    if (url.startsWith('/api/db/tasks')) {
      if (req.method === 'GET') {
        const tasks = db.prepare('SELECT * FROM daily_tasks ORDER BY created_at DESC').all();
        res.statusCode = 200;
        res.end(JSON.stringify(tasks));
        return true;
      }

      if (role !== 'owner') {
        res.statusCode = 403;
        res.end(JSON.stringify({ error: 'Forbidden: Professor role has read-only access to daily tasks.' }));
        return true;
      }

      if (req.method === 'POST') {
        const body = await parseJsonBody(req);
        if (!body.title) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Task title is required.' }));
          return true;
        }

        const id = 'tsk_' + crypto.randomBytes(8).toString('hex');
        db.prepare(`
          INSERT INTO daily_tasks (id, day_id, user_id, title, description, priority, status)
          VALUES (?, ?, ?, ?, ?, ?, 'pending')
        `).run(id, body.day_id || null, userId, body.title, body.description || '', body.priority || 'high');

        const created = db.prepare('SELECT * FROM daily_tasks WHERE id = ?').get(id);
        res.statusCode = 201;
        res.end(JSON.stringify({ success: true, task: created }));
        return true;
      }

      if (req.method === 'PUT') {
        const taskId = path.basename(url);
        const body = await parseJsonBody(req);
        db.prepare(`
          UPDATE daily_tasks SET
            status = COALESCE(?, status),
            completed_at = CASE WHEN ? = 'completed' THEN CURRENT_TIMESTAMP ELSE NULL END,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(body.status, body.status, taskId);

        const updated = db.prepare('SELECT * FROM daily_tasks WHERE id = ?').get(taskId);
        res.statusCode = 200;
        res.end(JSON.stringify({ success: true, task: updated }));
        return true;
      }

      if (req.method === 'DELETE') {
        const taskId = path.basename(url);
        db.prepare('DELETE FROM daily_tasks WHERE id = ?').run(taskId);
        res.statusCode = 200;
        res.end(JSON.stringify({ success: true, message: 'Task removed.' }));
        return true;
      }
    }

    // --------------------------------------------------------------------------
    // 5. PRACTICAL LABS & SUBMISSIONS
    // --------------------------------------------------------------------------
    if (url.startsWith('/api/db/labs')) {
      if (req.method === 'GET') {
        const parts = url.split('?')[0].split('/');
        if (parts.length >= 5 && parts[4] && parts[4] !== '') {
          // Specific lab detail
          const labId = parts[4];
          const lab = db.prepare('SELECT * FROM practical_labs WHERE id = ? OR lab_code = ?').get(labId, labId);
          if (!lab) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Practical lab not found.' }));
            return true;
          }
          const submissions = db.prepare('SELECT * FROM lab_submissions WHERE lab_id = ? ORDER BY submitted_at DESC').all((lab as any).id);
          res.statusCode = 200;
          res.end(JSON.stringify({ lab, submissions }));
          return true;
        }

        const labs = db.prepare('SELECT * FROM practical_labs').all();
        const submissions = db.prepare('SELECT * FROM lab_submissions ORDER BY submitted_at DESC').all();
        res.statusCode = 200;
        res.end(JSON.stringify({ labs, submissions }));
        return true;
      }

      // Owner submit lab: POST /api/db/labs/:id/submit
      if (req.method === 'POST' && url.includes('/submit')) {
        if (role !== 'owner') {
          res.statusCode = 403;
          res.end(JSON.stringify({ error: 'Forbidden: Only owner can submit practical lab artifacts.' }));
          return true;
        }

        const labId = url.split('/')[4];
        const body = await parseJsonBody(req);

        const subId = 'sub_' + crypto.randomBytes(8).toString('hex');
        db.prepare(`
          INSERT INTO lab_submissions (
            id, lab_id, user_id, status, repository_url, code_link,
            implementation_notes, result_description, evidence_screenshot_url, cli_execution_log
          )
          VALUES (?, ?, ?, 'submitted', ?, ?, ?, ?, ?, ?)
        `).run(
          subId,
          labId,
          userId,
          body.repository_url || '',
          body.code_link || '',
          body.implementation_notes || '',
          body.result_description || '',
          body.evidence_screenshot_url || '',
          body.cli_execution_log || ''
        );

        const created = db.prepare('SELECT * FROM lab_submissions WHERE id = ?').get(subId);
        res.statusCode = 201;
        res.end(JSON.stringify({ success: true, submission: created }));
        return true;
      }
    }

    // --------------------------------------------------------------------------
    // 5B. PERSONAL REFLECTIONS (GET / POST)
    // --------------------------------------------------------------------------
    if (url.startsWith('/api/db/reflections')) {
      if (req.method === 'GET') {
        const u = new URL(url, 'http://localhost');
        const dayId = u.searchParams.get('day_id') || undefined;
        const weekId = u.searchParams.get('week_id') || undefined;
        const reflections = getReflections({ dayId, weekId });
        res.statusCode = 200;
        res.end(JSON.stringify(reflections));
        return true;
      }

      if (req.method === 'POST') {
        if (role !== 'owner') {
          res.statusCode = 403;
          res.end(JSON.stringify({ error: 'Forbidden: Only owner can save personal reflections.' }));
          return true;
        }

        const body = await parseJsonBody(req);
        if (!body.title || !body.key_learnings) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Title and key learnings are required.' }));
          return true;
        }

        const ref = saveReflection({
          userId,
          dayId: body.day_id,
          weekId: body.week_id,
          title: body.title,
          keyLearnings: body.key_learnings,
          whatIImplemented: body.what_i_implemented,
          blockersEncountered: body.blockers_encountered,
          mitigationStrategy: body.mitigation_strategy,
          whatToRevise: body.what_to_revise,
        });

        res.statusCode = 201;
        res.end(JSON.stringify({ success: true, reflection: ref }));
        return true;
      }

      if (req.method === 'DELETE') {
        const refId = path.basename(url.split('?')[0]);
        db.prepare('DELETE FROM reflections WHERE id = ?').run(refId);
        res.statusCode = 200;
        res.end(JSON.stringify({ success: true, message: 'Reflection removed.' }));
        return true;
      }
    }

    // --------------------------------------------------------------------------
    // 5C. WEEKLY PRACTICAL ASSESSMENTS (15% / 50% / 20% / 15% WEIGHTING)
    // --------------------------------------------------------------------------
    if (url.startsWith('/api/db/assessments')) {
      if (req.method === 'GET') {
        // GET /api/db/assessments/week/:weekNumber
        if (url.includes('/week/')) {
          const parts = url.split('/');
          const weekNum = Number(parts[5]);
          const weekId = `week_${weekNum.toString().padStart(2, '0')}`;
          const assessment = db.prepare('SELECT * FROM assessments WHERE week_id = ?').get(weekId) as any;
          if (!assessment) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Assessment for week not found.' }));
            return true;
          }
          const result = db.prepare('SELECT * FROM assessment_results WHERE assessment_id = ? ORDER BY graded_at DESC LIMIT 1').get(assessment.id);
          const week = db.prepare('SELECT * FROM learning_weeks WHERE id = ?').get(weekId);
          res.statusCode = 200;
          res.end(JSON.stringify({ assessment, result, week }));
          return true;
        }

        // List all assessments with results
        const assessments = db.prepare('SELECT * FROM assessments ORDER BY week_id ASC').all() as any[];
        const results = db.prepare('SELECT * FROM assessment_results').all() as any[];
        const weeks = db.prepare('SELECT * FROM learning_weeks ORDER BY week_number ASC').all() as any[];

        const mapped = assessments.map((a) => ({
          ...a,
          result: results.find((r) => r.assessment_id === a.id) || null,
          week: weeks.find((w) => w.id === a.week_id) || null,
        }));

        res.statusCode = 200;
        res.end(JSON.stringify(mapped));
        return true;
      }

      // Submit / Grade Assessment: POST /api/db/assessments/:id/evaluate
      if (req.method === 'POST' && url.includes('/evaluate')) {
        const assessId = url.split('/')[4];
        const body = await parseJsonBody(req);

        const conceptsScore = Number(body.concepts_score) || 0;
        const practicalScore = Number(body.practical_score) || 0;
        const troubleshootingScore = Number(body.troubleshooting_score) || 0;
        const documentationScore = Number(body.documentation_score) || 0;

        const evaluated = evaluateAssessment({
          assessmentId: assessId,
          userId,
          conceptsScore,
          practicalScore,
          troubleshootingScore,
          documentationScore,
          evidenceUrl: body.evidence_url,
          repoUrl: body.repo_url,
          notes: body.notes,
          professorFeedback: body.professor_feedback,
          gradedBy: userId,
        });

        res.statusCode = 200;
        res.end(JSON.stringify({ success: true, result: evaluated }));
        return true;
      }
    }

    // --------------------------------------------------------------------------
    // 6. PROFESSOR REVIEW OF SUBMISSION: POST /api/db/submissions/:id/review
    // --------------------------------------------------------------------------
    if (url.startsWith('/api/db/submissions') && url.includes('/review') && req.method === 'POST') {
      if (role !== 'professor' && role !== 'owner') {
        res.statusCode = 403;
        res.end(JSON.stringify({ error: 'Forbidden: Review authorization required.' }));
        return true;
      }

      const subId = url.split('/')[4];
      const body = await parseJsonBody(req);

      db.prepare(`
        UPDATE lab_submissions SET
          status = COALESCE(?, 'approved'),
          professor_feedback = ?,
          professor_id = ?,
          reviewed_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(body.status, body.professor_feedback, userId, subId);

      const updated = db.prepare('SELECT * FROM lab_submissions WHERE id = ?').get(subId);
      res.statusCode = 200;
      res.end(JSON.stringify({ success: true, submission: updated }));
      return true;
    }

    // --------------------------------------------------------------------------
    // 7. PROJECTS (CRUD)
    // --------------------------------------------------------------------------
    if (url.startsWith('/api/db/projects')) {
      if (req.method === 'GET') {
        const projects = db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all();
        res.statusCode = 200;
        res.end(JSON.stringify(projects));
        return true;
      }

      if (role !== 'owner') {
        res.statusCode = 403;
        res.end(JSON.stringify({ error: 'Forbidden: Professor has read-only access to projects.' }));
        return true;
      }

      if (req.method === 'POST') {
        const body = await parseJsonBody(req);
        if (!body.title) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Project title is required.' }));
          return true;
        }

        const id = 'proj_' + crypto.randomBytes(8).toString('hex');
        const techStack = Array.isArray(body.tech_stack) ? JSON.stringify(body.tech_stack) : (typeof body.tech_stack === 'string' ? body.tech_stack : '[]');
        const highlights = Array.isArray(body.architecture_highlights) ? JSON.stringify(body.architecture_highlights) : (typeof body.architecture_highlights === 'string' ? body.architecture_highlights : '[]');
        const objectives = Array.isArray(body.objectives) ? JSON.stringify(body.objectives) : (typeof body.objectives === 'string' ? body.objectives : '[]');
        const screenshots = Array.isArray(body.screenshots) ? JSON.stringify(body.screenshots) : (typeof body.screenshots === 'string' ? body.screenshots : '[]');

        db.prepare(`
          INSERT INTO projects (
            id, user_id, title, category, description, status, completion_percentage,
            tech_stack, architecture_highlights, github_url, live_demo_url, evidence_screenshot_url,
            objectives, screenshots, architecture_diagram_url, readme_url, implementation_notes, start_date, completion_date
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          id,
          userId,
          body.title,
          body.category || 'Cloud Architecture',
          body.description || '',
          body.status || 'Planned',
          body.completion_percentage || 0,
          techStack,
          highlights,
          body.github_url || '',
          body.live_demo_url || '',
          body.evidence_screenshot_url || (Array.isArray(body.screenshots) && body.screenshots[0]) || '',
          objectives,
          screenshots,
          body.architecture_diagram_url || '',
          body.readme_url || '',
          body.implementation_notes || '',
          body.start_date || '',
          body.completion_date || ''
        );

        const created = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
        res.statusCode = 201;
        res.end(JSON.stringify({ success: true, project: created }));
        return true;
      }

      if (req.method === 'PUT') {
        const projId = path.basename(url.split('?')[0]);
        const body = await parseJsonBody(req);

        const techStack = Array.isArray(body.tech_stack) ? JSON.stringify(body.tech_stack) : (body.tech_stack !== undefined ? body.tech_stack : null);
        const highlights = Array.isArray(body.architecture_highlights) ? JSON.stringify(body.architecture_highlights) : (body.architecture_highlights !== undefined ? body.architecture_highlights : null);
        const objectives = Array.isArray(body.objectives) ? JSON.stringify(body.objectives) : (body.objectives !== undefined ? body.objectives : null);
        const screenshots = Array.isArray(body.screenshots) ? JSON.stringify(body.screenshots) : (body.screenshots !== undefined ? body.screenshots : null);

        db.prepare(`
          UPDATE projects SET
            title = COALESCE(?, title),
            category = COALESCE(?, category),
            description = COALESCE(?, description),
            status = COALESCE(?, status),
            completion_percentage = COALESCE(?, completion_percentage),
            tech_stack = COALESCE(?, tech_stack),
            architecture_highlights = COALESCE(?, architecture_highlights),
            github_url = COALESCE(?, github_url),
            live_demo_url = COALESCE(?, live_demo_url),
            evidence_screenshot_url = COALESCE(?, evidence_screenshot_url),
            objectives = COALESCE(?, objectives),
            screenshots = COALESCE(?, screenshots),
            architecture_diagram_url = COALESCE(?, architecture_diagram_url),
            readme_url = COALESCE(?, readme_url),
            implementation_notes = COALESCE(?, implementation_notes),
            start_date = COALESCE(?, start_date),
            completion_date = COALESCE(?, completion_date),
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(
          body.title ?? null,
          body.category ?? null,
          body.description ?? null,
          body.status ?? null,
          body.completion_percentage !== undefined ? body.completion_percentage : null,
          techStack ?? null,
          highlights ?? null,
          body.github_url ?? null,
          body.live_demo_url ?? null,
          body.evidence_screenshot_url ?? null,
          objectives ?? null,
          screenshots ?? null,
          body.architecture_diagram_url ?? null,
          body.readme_url ?? null,
          body.implementation_notes ?? null,
          body.start_date ?? null,
          body.completion_date ?? null,
          projId
        );

        const updated = db.prepare('SELECT * FROM projects WHERE id = ?').get(projId);
        res.statusCode = 200;
        res.end(JSON.stringify({ success: true, project: updated }));
        return true;
      }

      if (req.method === 'DELETE') {
        const projId = path.basename(url.split('?')[0]);
        db.prepare('DELETE FROM projects WHERE id = ?').run(projId);
        res.statusCode = 200;
        res.end(JSON.stringify({ success: true, message: 'Project removed.' }));
        return true;
      }
    }

    // --------------------------------------------------------------------------
    // 8. SKILLS (CRUD)
    // --------------------------------------------------------------------------
    if (url.startsWith('/api/db/skills')) {
      if (req.method === 'GET') {
        const skills = db.prepare('SELECT * FROM skills ORDER BY name ASC').all();
        res.statusCode = 200;
        res.end(JSON.stringify(skills));
        return true;
      }

      if (role !== 'owner') {
        res.statusCode = 403;
        res.end(JSON.stringify({ error: 'Forbidden: Only owner can modify skill ratings.' }));
        return true;
      }

      if (req.method === 'PUT') {
        const skillId = path.basename(url.split('?')[0]);
        const body = await parseJsonBody(req);
        db.prepare(`
          UPDATE skills SET
            proficiency_percentage = COALESCE(?, proficiency_percentage),
            proficiency_level = COALESCE(?, proficiency_level),
            learning_status = COALESCE(?, learning_status),
            practical_evidence = COALESCE(?, practical_evidence),
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(
          body.proficiency_percentage ?? null,
          body.proficiency_level ?? null,
          body.learning_status ?? null,
          body.practical_evidence ?? null,
          skillId
        );

        const updated = db.prepare('SELECT * FROM skills WHERE id = ?').get(skillId);
        res.statusCode = 200;
        res.end(JSON.stringify({ success: true, skill: updated }));
        return true;
      }
    }

    // --------------------------------------------------------------------------
    // 9. ACTIVITY LOGS
    // --------------------------------------------------------------------------
    if (url.startsWith('/api/db/activity')) {
      if (req.method === 'GET') {
        const logs = db.prepare('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 20').all();
        res.statusCode = 200;
        res.end(JSON.stringify(logs));
        return true;
      }

      if (req.method === 'POST') {
        const body = await parseJsonBody(req);
        const id = 'act_' + crypto.randomBytes(8).toString('hex');
        db.prepare(`
          INSERT INTO activity_logs (id, user_id, activity_type, title, description, metadata)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(id, userId, body.activity_type || 'activity', body.title, body.description || '', JSON.stringify(body.metadata || {}));

        const created = db.prepare('SELECT * FROM activity_logs WHERE id = ?').get(id);
        res.statusCode = 201;
        res.end(JSON.stringify({ success: true, activity: created }));
        return true;
      }
    }

    // --------------------------------------------------------------------------
    // 10. APP MODE SETTINGS (Development Mode & Maintenance Mode)
    // --------------------------------------------------------------------------
    if (url.startsWith('/api/db/app-settings')) {
      if (req.method === 'GET') {
        const settings = await getAppSettings();
        res.statusCode = 200;
        if (role === 'owner') {
          res.end(JSON.stringify(settings));
        } else {
          // Professors only receive the public status fields needed to render banners/screens
          res.end(
            JSON.stringify({
              development_mode: settings.development_mode,
              maintenance_mode: settings.maintenance_mode,
              announcement_message: settings.announcement_message,
              updated_at: settings.updated_at,
            })
          );
        }
        return true;
      }

      if (req.method === 'PUT' || req.method === 'POST') {
        if (role !== 'owner') {
          res.statusCode = 403;
          res.end(
            JSON.stringify({
              error: 'Forbidden: Only the owner can update application mode settings.',
            })
          );
          return true;
        }

        const body = await parseJsonBody(req);
        if (
          typeof body.development_mode !== 'boolean' ||
          typeof body.maintenance_mode !== 'boolean'
        ) {
          res.statusCode = 400;
          res.end(
            JSON.stringify({
              error: 'Invalid payload: development_mode and maintenance_mode must be booleans.',
            })
          );
          return true;
        }

        const updated = await updateAppSettings({
          development_mode: body.development_mode,
          maintenance_mode: body.maintenance_mode,
          announcement_message:
            typeof body.announcement_message === 'string' ? body.announcement_message : '',
          updated_by: session.user.email || userId,
        });

        res.statusCode = 200;
        res.end(JSON.stringify({ success: true, settings: updated }));
        return true;
      }
    }

    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'Database resource not found.' }));
    return true;
  } catch (err: any) {
    console.error('[DataHandler] Database Error:', err);
    res.statusCode = 500;
    res.end(JSON.stringify({ error: 'Internal Database Error', detail: err.message }));
    return true;
  }
}

function parseJsonBody(req: IncomingMessage): Promise<any> {
  const preParsed = (req as any).body;
  if (preParsed !== undefined) {
    if (typeof preParsed === 'string') {
      return Promise.resolve(preParsed ? JSON.parse(preParsed) : {});
    }
    if (Buffer.isBuffer(preParsed)) {
      const str = preParsed.toString('utf8');
      return Promise.resolve(str ? JSON.parse(str) : {});
    }
    return Promise.resolve(preParsed ?? {});
  }

  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 10 * 1024 * 1024) {
        req.destroy();
        reject(new Error('Body payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', (err) => reject(err));
  });
}

