/**
 * Automated Integration Test Suite for Phase 5:
 * Daily Learning (16 elements), Dedicated Practical Labs (10 specs),
 * Evidence Submission, Personal Reflections, and Weighted Assessments (15%/50%/20%/15%).
 */

const http = require('http');

const PORT = 3000;
const HOST = 'localhost';

function request(path, options = {}, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        host: HOST,
        port: PORT,
        path,
        method: options.method || 'GET',
        headers: options.headers || {},
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            const parsed = data ? JSON.parse(data) : {};
            resolve({ status: res.statusCode, data: parsed, headers: res.headers });
          } catch (e) {
            resolve({ status: res.statusCode, raw: data, headers: res.headers });
          }
        });
      }
    );
    req.on('error', reject);
    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function runPhase5IntegrationTests() {
  console.log('\n========================================================');
  console.log("PHASE 5 INTEGRATION SUITE — GOPI'S HOME");
  console.log('========================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName} ${details ? '- ' + details : ''}`);
      failed++;
    }
  }

  try {
    // --------------------------------------------------------------------------
    // Test 1: Authenticate Owner and Professor
    // --------------------------------------------------------------------------
    console.log('[Test 1] Authenticating Owner & Professor...');
    const ownerLogin = await request(
      '/api/auth/owner-login',
      { method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { password: 'Owner@Root2026!' }
    );
    assert(ownerLogin.status === 200 && ownerLogin.data.token, 'Owner authentication succeeded');
    const ownerToken = ownerLogin.data.token;

    const profLogin = await request(
      '/api/auth/professor-login',
      { method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { password: 'Professor@2026!' }
    );
    assert(profLogin.status === 200 && profLogin.data.token, 'Professor authentication succeeded');
    const profToken = profLogin.data.token;

    // --------------------------------------------------------------------------
    // Test 2: Verify 16-Element Daily Lesson API Payload
    // --------------------------------------------------------------------------
    console.log('\n[Test 2] Verifying 16-Element Daily Lesson Structure for Day 1...');
    const dayRes = await request('/api/db/curriculum/day/1', {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert(dayRes.status === 200, 'Day 1 lesson retrieved with HTTP 200');
    const day = dayRes.data.day;

    assert(Boolean(day.learning_objective), '1. Learning Objective present', day.learning_objective?.slice(0, 40));
    assert(Boolean(day.concepts_json && JSON.parse(day.concepts_json).length > 0), '2. Concepts to Understand present');
    assert(Boolean(day.technical_explanation && day.technical_explanation.length > 50), '3. Detailed Technical Explanation present');
    assert(Boolean(day.resources_json && JSON.parse(day.resources_json).length > 0), '4 & 5. Official Documentation & Recommended Resources present');
    assert(Boolean(day.required_tools_json && JSON.parse(day.required_tools_json).length > 0), '6. Required Tools present');
    assert(Boolean(day.env_setup), '7. Environment Setup present');
    assert(Boolean(day.practical_steps_json && JSON.parse(day.practical_steps_json).length > 0), '8. Step-by-Step Practical Instructions present');
    assert(Boolean(day.key_commands && JSON.parse(day.key_commands).length > 0), '9. Commands and Code Examples present');
    assert(Boolean(day.expected_output), '10. Expected Terminal Output present');
    assert(Boolean(day.real_world_application), '11. Real-World Application present');
    assert(Boolean(day.troubleshooting_exercises_json && JSON.parse(day.troubleshooting_exercises_json).length > 0), '12. Troubleshooting Exercises present');
    assert(Boolean(day.practical_assignment), '13. Practical Assignment present');
    assert(Boolean(day.completion_checklist_json && JSON.parse(day.completion_checklist_json).length > 0), '14. Completion Checklist present');

    // --------------------------------------------------------------------------
    // Test 3: Multi-Channel Day Evidence Submission
    // --------------------------------------------------------------------------
    console.log('\n[Test 3] Testing Evidence Submission for Day 1...');
    const evidenceRes = await request(
      '/api/db/curriculum/day/1/evidence',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      },
      {
        repository_url: 'https://github.com/gopinath/linux-kernel-fhs-lab',
        code_link: 'https://gist.github.com/gopinath/sysctl-audit.sh',
        implementation_notes: 'Parsed /proc/cpuinfo, configured sysctl ip_forward=0 with persistent /etc/sysctl.conf configuration.',
        result_description: 'Kernel parameters verified via sysctl -p, clean terminal stdout with 0 warnings.',
        evidence_screenshot_url: '/api/storage/files/evidence_mock_01.png',
      }
    );
    assert(evidenceRes.status === 201 && evidenceRes.data.success, '15. Evidence submission saved permanently to database');
    assert(evidenceRes.data.submission.repository_url === 'https://github.com/gopinath/linux-kernel-fhs-lab', 'Evidence repository metadata recorded correctly');

    // --------------------------------------------------------------------------
    // Test 4: Personal Reflection Submission
    // --------------------------------------------------------------------------
    console.log('\n[Test 4] Testing Personal Reflection Recording...');
    const reflectionRes = await request(
      '/api/db/reflections',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      },
      {
        day_id: day.id,
        week_id: day.week_id,
        title: 'Mastered Linux Virtual Filesystems & Sysctl Security Mechanics',
        key_learnings: 'Understood that /proc and /sys do not consume disk blocks—they are direct kernel data structures mapped as virtual filesystems.',
        blockers_encountered: 'Transient permission denied when writing directly to /proc/sys/net without sudo.',
        mitigation_strategy: 'Applied persistent kernel parameters via /etc/sysctl.d/99-security.conf.',
      }
    );
    assert(reflectionRes.status === 201 && reflectionRes.data.success, '16. Personal reflection recorded in database');

    const getReflections = await request(`/api/db/reflections?day_id=${day.id}`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert(getReflections.status === 200 && getReflections.data.length > 0, 'Reflections queryable by day_id');

    // --------------------------------------------------------------------------
    // Test 5: Verify Dedicated Practical Labs Workspace (10 Specs)
    // --------------------------------------------------------------------------
    console.log('\n[Test 5] Verifying 10-Specification Dedicated Practical Labs Catalog...');
    const labsRes = await request('/api/db/labs', {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert(labsRes.status === 200, 'Labs catalog retrieved with HTTP 200');
    assert(labsRes.data.labs.length === 12, 'Catalog contains all 12 dedicated weekly practical labs');

    const lab1 = labsRes.data.labs.find((l) => l.lab_code === 'LAB-W01');
    assert(Boolean(lab1.problem_statement), 'Lab Spec 1: Problem Statement present');
    assert(Boolean(lab1.required_environment), 'Lab Spec 2: Required Environment present');
    assert(Boolean(lab1.prerequisites), 'Lab Spec 3: Prerequisites present');
    assert(Boolean(lab1.implementation_steps_json && JSON.parse(lab1.implementation_steps_json).length > 0), 'Lab Spec 4: Implementation Steps present');
    assert(Boolean(lab1.commands_json && JSON.parse(lab1.commands_json).length > 0), 'Lab Spec 5: Execution Commands present');
    assert(Boolean(lab1.expected_result), 'Lab Spec 6: Expected Result present');
    assert(Boolean(lab1.validation_instructions), 'Lab Spec 7: Validation Instructions present');
    assert(Boolean(lab1.common_errors_json && JSON.parse(lab1.common_errors_json).length > 0), 'Lab Spec 8: Common Errors & Fixes present');
    assert(Boolean(lab1.troubleshooting_json && JSON.parse(lab1.troubleshooting_json).length > 0), 'Lab Spec 9: Troubleshooting Workflow present');
    assert(Boolean(lab1.submission_requirements), 'Lab Spec 10: Submission Requirements present');

    // --------------------------------------------------------------------------
    // Test 6: Practical Lab Evidence Submission & Faculty Review
    // --------------------------------------------------------------------------
    console.log('\n[Test 6] Submitting Practical Lab Artifact and Reviewing...');
    const labSubRes = await request(
      `/api/db/labs/${lab1.id}/submit`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      },
      {
        repository_url: 'https://github.com/gopinath/linux-bastion-hardening',
        code_link: 'https://github.com/gopinath/linux-bastion-hardening/blob/main/harden.sh',
        implementation_notes: 'Configured UFW default deny, disabled password auth, deployed fail2ban.',
        result_description: 'Port scan confirms only port 22 open with key auth.',
        cli_execution_log: 'Status: active\nLogging: on (low)\nDefault: deny (incoming), allow (outgoing)',
      }
    );
    assert(labSubRes.status === 201 && labSubRes.data.success, 'Practical lab submission created');
    const submissionId = labSubRes.data.submission.id;

    // Professor reviews and approves submission
    const reviewRes = await request(
      `/api/db/submissions/${submissionId}/review`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${profToken}` },
      },
      {
        status: 'approved',
        professor_feedback: 'Excellent bastion host configuration adhering strictly to CIS benchmarks.',
      }
    );
    assert(reviewRes.status === 200 && reviewRes.data.submission.status === 'approved', 'Professor approved submission with formal academic feedback');

    // --------------------------------------------------------------------------
    // Test 7: Weekly Assessments with Weighted Scoring (15% / 50% / 20% / 15%)
    // --------------------------------------------------------------------------
    console.log('\n[Test 7] Testing Weekly Assessment Rubric & Weighted Evaluation...');
    const assessRes = await request('/api/db/assessments/week/1', {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert(assessRes.status === 200 && assessRes.data.assessment, 'Week 1 assessment retrieved');
    const assessment = assessRes.data.assessment;
    const rubric = JSON.parse(assessment.evaluation_rubric);

    assert(rubric.conceptsWeight === 15, 'Rubric weight for Concepts is 15%');
    assert(rubric.practicalWeight === 50, 'Rubric weight for Practical Implementation is 50%');
    assert(rubric.troubleshootingWeight === 20, 'Rubric weight for Troubleshooting is 20%');
    assert(rubric.documentationWeight === 15, 'Rubric weight for Documentation & Reflection is 15%');

    // Evaluate Assessment with: Concepts=90, Practical=92, Troubleshooting=85, Documentation=90
    // Weighted Total = (90 * 0.15) + (92 * 0.50) + (85 * 0.20) + (90 * 0.15)
    // = 13.5 + 46 + 17 + 13.5 = 90 (Grade S)
    const evalRes = await request(
      `/api/db/assessments/${assessment.id}/evaluate`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      },
      {
        concepts_score: 90,
        practical_score: 92,
        troubleshooting_score: 85,
        documentation_score: 90,
        repo_url: 'https://github.com/gopinath/linux-assessment-suite',
        evidence_url: '/api/storage/files/evidence_exam_w01.png',
        notes: 'Completed comprehensive LVM partitioning and systemd service diagnosis.',
        professor_feedback: 'Outstanding terminal proficiency and robust runbook documentation.',
      }
    );
    assert(evalRes.status === 200 && evalRes.data.success, 'Assessment evaluated and saved');
    assert(evalRes.data.result.score === 90, 'Dynamic weighted score calculation verified as 90%');
    assert(evalRes.data.result.grade === 'S', 'Grade S assigned accurately for score >= 90');

    // Verify weekly assessment status updated in learning_weeks table
    const curriculumRes = await request('/api/db/curriculum', {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    const week1 = curriculumRes.data.weeks.find((w) => w.week_number === 1);
    assert(week1.weekly_assessment_status === 'Completed', 'Weekly assessment status updated to Completed in learning_weeks');

    // --------------------------------------------------------------------------
    // Test 8: Security & Role-Based Access Control (RBAC)
    // --------------------------------------------------------------------------
    console.log('\n[Test 8] Testing RBAC & Access Controls...');
    const profUnauthorizedDayStatus = await request(
      '/api/db/curriculum/day/1/status',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${profToken}` },
      },
      { status: 'Completed' }
    );
    assert(profUnauthorizedDayStatus.status === 403, 'Professor blocked with HTTP 403 when attempting to mutate day status');

    const profUnauthorizedEvidence = await request(
      '/api/db/curriculum/day/1/evidence',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${profToken}` },
      },
      { repository_url: 'https://github.com/unauthorized' }
    );
    assert(profUnauthorizedEvidence.status === 403, 'Professor blocked with HTTP 403 when attempting to submit student evidence');

    // --------------------------------------------------------------------------
    // Test 9: Complete Day Lesson & Recalculate Dynamic Progress
    // --------------------------------------------------------------------------
    console.log('\n[Test 9] Completing Day Lesson and Recalculating Progress...');
    const completeDayRes = await request(
      '/api/db/curriculum/day/1/status',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      },
      { status: 'Completed' }
    );
    assert(completeDayRes.status === 200 && completeDayRes.data.day.status === 'Completed', 'Day 1 marked as Completed by Owner');

    const progressRes = await request('/api/db/curriculum/progress', {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert(progressRes.data.completedDays >= 1, `Live dynamic progress updated: ${progressRes.data.completedDays}/72 days completed`);

    console.log('\n========================================================');
    console.log(`PHASE 5 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log('========================================================\n');

    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('[FATAL ERROR IN TEST SUITE]:', err);
    process.exit(1);
  }
}

runPhase5IntegrationTests();
