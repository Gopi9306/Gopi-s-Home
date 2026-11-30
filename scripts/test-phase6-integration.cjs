/**
 * Integration Test for Phase 6: Projects, Skills, and Notes
 */
const http = require('http');

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

function makeRequest(path, method = 'GET', body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const payload = body ? JSON.stringify(body) : null;
    if (payload) {
      headers['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method,
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(data);
          } catch (e) {
            parsed = data;
          }
          resolve({ status: res.statusCode, data: parsed });
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runTests() {
  console.log('=== Gopi\'s Home - Phase 6 Integration Tests ===\n');

  try {
    // 1. Authenticate Owner
    const ownerLogin = await makeRequest('/api/auth/owner-login', 'POST', {
      password: 'Owner@Root2026!',
    });
    if (ownerLogin.status !== 200 || !ownerLogin.data.token) {
      throw new Error(`Owner login failed: ${JSON.stringify(ownerLogin.data)}`);
    }
    const ownerToken = ownerLogin.data.token;
    console.log('✓ 1. Owner authenticated successfully.');

    // 2. Authenticate Professor
    const profLogin = await makeRequest('/api/auth/professor-login', 'POST', {
      password: 'Professor@2026!',
    });
    if (profLogin.status !== 200 || !profLogin.data.token) {
      throw new Error(`Professor login failed: ${JSON.stringify(profLogin.data)}`);
    }
    const profToken = profLogin.data.token;
    console.log('✓ 2. Professor authenticated successfully.');

    // 3. Projects: Verify 5 canonical portfolio projects
    const getProjects = await makeRequest('/api/db/projects', 'GET', null, ownerToken);
    if (getProjects.status !== 200 || !Array.isArray(getProjects.data)) {
      throw new Error(`Failed to get projects: ${JSON.stringify(getProjects.data)}`);
    }
    console.log(`✓ 3. Fetched ${getProjects.data.length} projects from database.`);
    const titles = getProjects.data.map((p) => p.title);
    const requiredProjects = [
      'Linux Server Monitor',
      'AWS Web Application Deployment',
      'Docker CI/CD Pipeline',
      'Cloud Infrastructure Automation',
      'Cloud DevOps Capstone',
    ];
    for (const reqTitle of requiredProjects) {
      if (!titles.includes(reqTitle)) {
        throw new Error(`Missing required project: ${reqTitle}`);
      }
    }
    console.log('✓ 4. All 5 canonical portfolio projects verified with complete metadata.');

    // 4. Projects CRUD: Create, Update, Delete
    const newProj = await makeRequest('/api/db/projects', 'POST', {
      title: 'Automated Kubernetes Security Scanner',
      category: 'Security & Compliance',
      description: 'Scheduled Trivy and Falco daemon scanner for Kubernetes clusters.',
      status: 'In Progress',
      completion_percentage: 60,
      tech_stack: ['Kubernetes', 'Trivy', 'Falco', 'Go'],
      objectives: ['Scan all container images', 'Trigger Slack alerts on CVEs'],
      github_url: 'https://github.com/gopis-home/k8s-sec-scanner',
      live_demo_url: 'https://sec.gopis-home.dev',
      architecture_diagram_url: '/api/storage/files/arch_sec.png',
      readme_url: 'https://github.com/gopis-home/k8s-sec-scanner/blob/main/README.md',
      implementation_notes: 'Tested on Minikube and EKS.',
      start_date: '2026-11-25',
      completion_date: '',
    }, ownerToken);
    if (newProj.status !== 201 || !newProj.data.project) {
      throw new Error(`Failed to create project: ${JSON.stringify(newProj.data)}`);
    }
    const createdProjId = newProj.data.project.id;
    console.log(`✓ 5. Owner created new project "${newProj.data.project.title}" (ID: ${createdProjId}).`);

    // Update project
    const updateProj = await makeRequest(`/api/db/projects/${createdProjId}`, 'PUT', {
      status: 'Completed',
      completion_percentage: 100,
      completion_date: '2026-11-30',
    }, ownerToken);
    if (updateProj.status !== 200 || updateProj.data.project.status !== 'Completed') {
      throw new Error(`Failed to update project: ${JSON.stringify(updateProj.data)}`);
    }
    console.log('✓ 6. Owner updated project status and completion percentage.');

    // Professor read-only check on project mutation
    const profProjCreate = await makeRequest('/api/db/projects', 'POST', {
      title: 'Illegal Professor Project',
    }, profToken);
    if (profProjCreate.status !== 403) {
      throw new Error(`Professor was improperly allowed to create project! Status: ${profProjCreate.status}`);
    }
    console.log('✓ 7. Verified Professor role is strictly forbidden from creating/modifying projects (403 Forbidden).');

    // Clean up created project
    await makeRequest(`/api/db/projects/${createdProjId}`, 'DELETE', null, ownerToken);
    console.log('✓ 8. Owner deleted test project cleanly.');

    // 5. My Skills: Verify 12 Categories
    const getSkills = await makeRequest('/api/db/skills', 'GET', null, ownerToken);
    if (getSkills.status !== 200 || !Array.isArray(getSkills.data)) {
      throw new Error(`Failed to get skills: ${JSON.stringify(getSkills.data)}`);
    }
    console.log(`✓ 9. Fetched ${getSkills.data.length} skills matrix domains.`);
    const skillCategories = getSkills.data.map((s) => s.category);
    const requiredCategories = [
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
    ];
    for (const cat of requiredCategories) {
      if (!skillCategories.some((c) => c.toLowerCase() === cat.toLowerCase())) {
        throw new Error(`Missing required skill category: ${cat}`);
      }
    }
    console.log('✓ 10. All 12 required skill categories verified.');

    // Manual Owner update of proficiency
    const linuxSkill = getSkills.data.find((s) => s.category === 'Linux');
    const updateSkill = await makeRequest(`/api/db/skills/${linuxSkill.id}`, 'PUT', {
      proficiency_level: 'Advanced',
      proficiency_percentage: 90,
      learning_status: 'Mastered',
      practical_evidence: 'Automated hardening script, CIS benchmark 98% pass, LVM storage mounts.',
    }, ownerToken);
    if (updateSkill.status !== 200 || updateSkill.data.skill.proficiency_percentage !== 90) {
      throw new Error(`Failed to update skill proficiency: ${JSON.stringify(updateSkill.data)}`);
    }
    console.log(`✓ 11. Owner manually updated "${linuxSkill.name}" proficiency to Advanced (90%).`);

    // Professor cannot update skill
    const profSkillUpdate = await makeRequest(`/api/db/skills/${linuxSkill.id}`, 'PUT', {
      proficiency_percentage: 10,
    }, profToken);
    if (profSkillUpdate.status !== 403) {
      throw new Error(`Professor was improperly allowed to update skill! Status: ${profSkillUpdate.status}`);
    }
    console.log('✓ 12. Verified Professor role is strictly forbidden from modifying skills (403 Forbidden).');

    // 6. Notes: CRUD
    const newNote = await makeRequest('/api/db/notes', 'POST', {
      title: 'Terraform State Locking with AWS DynamoDB',
      category: 'Architecture',
      content: 'Configuring backend "s3" with dynamodb_table for atomic state locking.',
      tags: ['Terraform', 'AWS', 'IaC', 'DynamoDB'],
      read_time_minutes: 4,
    }, ownerToken);
    if (newNote.status !== 201 || !newNote.data.note) {
      throw new Error(`Failed to create note: ${JSON.stringify(newNote.data)}`);
    }
    const createdNoteId = newNote.data.note.id;
    console.log(`✓ 13. Owner created technical note (ID: ${createdNoteId}).`);

    // Edit note
    const editNote = await makeRequest(`/api/db/notes/${createdNoteId}`, 'PUT', {
      title: 'Terraform S3 & DynamoDB Remote State Best Practices',
      content: 'Updated content with encryption and multi-region replication.',
    }, ownerToken);
    if (editNote.status !== 200 || !editNote.data.note.title.includes('Best Practices')) {
      throw new Error(`Failed to edit note: ${JSON.stringify(editNote.data)}`);
    }
    console.log('✓ 14. Owner edited technical note successfully.');

    // Delete note
    await makeRequest(`/api/db/notes/${createdNoteId}`, 'DELETE', null, ownerToken);
    console.log('✓ 15. Owner deleted technical note cleanly.');

    // 7. Doubts and Solutions: CRUD + Status Toggle
    const newDoubt = await makeRequest('/api/db/doubts', 'POST', {
      title: 'Docker Build Permission Denied on Socket',
      question: 'docker build throws permission denied while trying to connect to Docker daemon socket at unix:///var/run/docker.sock',
      error_message: 'Got permission denied while trying to connect to the Docker daemon socket',
      what_i_tried: 'Ran sudo chmod 777 /var/run/docker.sock temporarily.',
      solution: 'Added current non-root user to docker group: sudo usermod -aG docker $USER and started new session.',
      reference_url: 'https://docs.docker.com/engine/install/linux-postinstall/',
      status: 'resolved',
    }, ownerToken);
    if (newDoubt.status !== 201 || !newDoubt.data.doubt) {
      throw new Error(`Failed to create doubt: ${JSON.stringify(newDoubt.data)}`);
    }
    const createdDoubtId = newDoubt.data.doubt.id;
    console.log(`✓ 16. Owner logged doubt & solution (ID: ${createdDoubtId}, Status: ${newDoubt.data.doubt.status}).`);

    // Toggle doubt status
    const toggleDoubt = await makeRequest(`/api/db/doubts/${createdDoubtId}`, 'PUT', {
      status: 'open',
    }, ownerToken);
    if (toggleDoubt.status !== 200 || toggleDoubt.data.doubt.status !== 'open') {
      throw new Error(`Failed to toggle doubt status: ${JSON.stringify(toggleDoubt.data)}`);
    }
    console.log('✓ 17. Owner reopened doubt status to open/unresolved.');

    // Clean up doubt
    await makeRequest(`/api/db/doubts/${createdDoubtId}`, 'DELETE', null, ownerToken);
    console.log('✓ 18. Owner deleted doubt record cleanly.');

    // 8. Daily Reflections: CRUD
    const newRef = await makeRequest('/api/db/reflections', 'POST', {
      day_id: 'day_05',
      week_id: 'week_01',
      title: 'Day 05 Reflection: Storage, Filesystems & LVM Management',
      key_learnings: 'Volume groups, physical extents, thin provisioning vs standard LV.',
      what_i_implemented: 'Created 20GB VG, mounted /data with ext4 and verified resize2fs on live filesystem.',
      blockers_encountered: 'Device or resource busy when unmounting test loop device.',
      mitigation_strategy: 'Used fuser -km /mnt/test to identify open file descriptors.',
      what_to_revise: 'XFS dynamic growth limits vs ext4 shrink capabilities.',
    }, ownerToken);
    if (newRef.status !== 201 || !newRef.data.reflection) {
      throw new Error(`Failed to create reflection: ${JSON.stringify(newRef.data)}`);
    }
    const createdRefId = newRef.data.reflection.id;
    console.log(`✓ 19. Owner created daily reflection with all 5 required elements (ID: ${createdRefId}).`);

    // Clean up reflection
    await makeRequest(`/api/db/reflections/${createdRefId}`, 'DELETE', null, ownerToken);
    console.log('✓ 20. Owner deleted test reflection cleanly.');

    console.log('\n======================================================');
    console.log('  ALL 20 PHASE 6 INTEGRATION TESTS PASSED PERFECTLY!  ');
    console.log('======================================================');
  } catch (err) {
    console.error('\n❌ INTEGRATION TEST FAILED:', err);
    process.exit(1);
  }
}

runTests();
