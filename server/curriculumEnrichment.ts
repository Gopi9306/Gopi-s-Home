/**
 * Gopi's Home - Phase 5 Curriculum Enrichment
 * Generates and provides full 16-element daily lesson specifications,
 * 10-specification practical labs, and weighted weekly assessments.
 */

export interface EnrichedDayData {
  conceptsToUnderstand: string[];
  technicalExplanation: string;
  requiredTools: string[];
  envSetup: string;
  practicalSteps: string[];
  expectedOutput: string;
  realWorldApplication: string;
  troubleshootingExercises: Array<{
    issue: string;
    cause: string;
    resolution: string;
  }>;
  practicalAssignment: string;
  completionChecklist: string[];
}

export interface PracticalLabData {
  id: string;
  dayNumber: number;
  globalDayNumber: number;
  labCode: string;
  title: string;
  category: string;
  difficulty: 'Fundamentals' | 'Intermediate' | 'Production Grade';
  durationMinutes: number;
  problemStatement: string;
  requiredEnvironment: string;
  prerequisites: string;
  implementationSteps: string[];
  commands: string[];
  expectedResult: string;
  validationInstructions: string;
  commonErrors: Array<{ error: string; fix: string }>;
  troubleshooting: string[];
  submissionRequirements: string;
  starterRepoUrl: string;
}

export interface WeeklyAssessmentData {
  id: string;
  weekNumber: number;
  title: string;
  maxScore: number;
  rubric: {
    conceptsWeight: number; // 15%
    practicalWeight: number; // 50%
    troubleshootingWeight: number; // 20%
    documentationWeight: number; // 15%
    conceptsQuestions: string[];
    practicalScenario: string;
    troubleshootingScenario: string;
    documentationRequirements: string[];
  };
}

/**
 * Domain-specific metadata profiles for 12 weeks
 */
const DOMAIN_PROFILES: Record<number, {
  tools: string[];
  env: string;
  appPrefix: string;
}> = {
  1: {
    tools: ['Ubuntu 22.04 LTS', 'Bash 5.1+', 'systemd', 'htop', 'OpenSSH Server 8.9+'],
    env: 'Linux VM or AWS EC2 t3.micro running Ubuntu 22.04. Sudo privileges required.',
    appPrefix: 'Production Linux Bastion & Host Security Hardening',
  },
  2: {
    tools: ['iproute2', 'tcpdump', 'wireshark-cli', 'ufw', 'iptables', 'curl', 'dig', 'awk'],
    env: 'Isolated multi-homed Linux network namespace or twin VPC subnets.',
    appPrefix: 'Enterprise Network Microsegmentation & Automated Telemetry',
  },
  3: {
    tools: ['Python 3.11+', 'boto3 1.34+', 'paramiko 3.4+', 'requests', 'pytest', 'click'],
    env: 'Python 3 virtual environment (venv) with AWS CLI v2 configured.',
    appPrefix: 'Autonomous Cloud Governance & Zero-Drift Auditing Tooling',
  },
  4: {
    tools: ['AWS CLI v2', 'AWS IAM', 'EC2 Console', 'S3 API', 'CloudWatch Agent'],
    env: 'AWS Sandbox Account with AdministratorAccess and configured IAM role.',
    appPrefix: 'Fault-Tolerant AWS Core Compute & Elastic Storage Architecture',
  },
  5: {
    tools: ['AWS VPC', 'NAT Gateway', 'RDS Aurora PostgreSQL', 'AWS Systems Manager', 'KMS'],
    env: 'AWS Region us-east-1 with 3 Availability Zones and IAM SSM Instance Profile.',
    appPrefix: 'Zero-Trust Private Database Architecture with SSM Bastionless Access',
  },
  6: {
    tools: ['Application Load Balancer', 'AWS Route 53', 'ACM TLS', 'Auto Scaling', 'AWS WAF'],
    env: 'AWS Production VPC with Dual Public/Private Subnets across 2 AZs.',
    appPrefix: 'High-Availability 3-Tier Web Microservices Infrastructure',
  },
  7: {
    tools: ['Docker Engine 24.0+', 'Docker Compose v2', 'Trivy Scanner', 'dive', 'cgroups v2'],
    env: 'Docker daemon configured with non-root user and containerd runtime.',
    appPrefix: 'Hardened Containerized Microservices with Minimal Alpine Images',
  },
  8: {
    tools: ['Jenkins 2.440+', 'Docker In Docker (DinD)', 'GitHub Webhooks', 'SonarQube 10+'],
    env: 'Dedicated Jenkins Master VM with ephemeral Docker agent runner.',
    appPrefix: 'Automated GitOps Continuous Integration & Continuous Delivery Pipeline',
  },
  9: {
    tools: ['Kubernetes 1.28+', 'kubectl', 'Minikube / EKS', 'Helm v3', 'Ingress NGINX'],
    env: '3-node Kubernetes cluster (1 control plane, 2 worker nodes).',
    appPrefix: 'Enterprise Cloud-Native Microservices Orchestration with Helm',
  },
  10: {
    tools: ['Ansible 9.0+ (core 2.16)', 'ansible-lint', 'Jinja2', 'Ansible Vault', 'OpenSSH'],
    env: 'Ansible Control Node with SSH keypair distributed to 3 target Linux nodes.',
    appPrefix: 'Declarative Configuration Management & Infrastructure Provisioning',
  },
  11: {
    tools: ['Terraform 1.7+', 'AWS Provider 5.0+', 'S3 Remote Backend', 'DynamoDB Lock', 'tfsec'],
    env: 'AWS Account with S3 state bucket and DynamoDB table `terraform-state-lock`.',
    appPrefix: 'Scalable Modular Infrastructure as Code with Enforced State Locking',
  },
  12: {
    tools: ['Terraform', 'Kubernetes EKS', 'Jenkins CI', 'ArgoCD', 'Prometheus', 'Grafana'],
    env: 'End-to-end multi-tier staging and production AWS cloud environment.',
    appPrefix: 'Enterprise Production Cloud DevOps Capstone with 99.99% Availability',
  },
};

/**
 * Enrich a DayCurriculumItem with all 16 technical elements required for Phase 5
 */
export function getEnrichedDayData(
  weekNumber: number,
  dayNumber: number,
  globalDayNumber: number,
  title: string,
  focusArea: string,
  learningObjective: string,
  practicalExercise: string,
  miniProject: string,
  keyCommands: string[]
): EnrichedDayData {
  const profile = DOMAIN_PROFILES[weekNumber] || DOMAIN_PROFILES[1];

  // Specific concepts
  const conceptsToUnderstand = [
    `${focusArea} kernel/subsystem architectural principles`,
    `Production failure modes and resilience patterns in ${title}`,
    `POSIX, network, or cloud API contracts governing ${focusArea}`,
    `Security hardening and zero-trust boundaries for ${title}`,
  ];

  // In-depth technical explanation (MCA level, concise, implementation focused)
  const technicalExplanation = `In modern cloud infrastructure, **${title}** operates as a critical building block within the ${focusArea} layer. At an architectural level, engineers must move beyond high-level abstractions to understand the underlying mechanics—including kernel syscalls, process isolation boundaries, networking sockets, or cloud control-plane API rate limits.

When deploying ${title} at scale, workloads require deterministic configuration, fault containment, and observable telemetry. The primary engineering goal is ensuring that automated deployment pipelines can provision, validate, and remediate states without manual operator intervention. Key invariants include enforcing least-privilege IAM/POSIX security, maintaining zero state drift, and establishing automated rollback triggers upon health check degradation.`;

  // Practical step-by-step instructions
  const practicalSteps = [
    `Initialize terminal session in your workspace and verify prerequisite tools: \`${keyCommands[0] || 'uname -a'}\`.`,
    `Configure required environment variables and target directory structure according to standard POSIX/Cloud conventions.`,
    `Execute hands-on exercise: "${practicalExercise}". Observe stdout and exit codes ($?).`,
    `Simulate transient failure condition and test recovery commands. Verify system logs using journalctl or CloudWatch.`,
    `Implement mini-project deliverable: "${miniProject}". Package configuration and stage for evidence submission.`,
  ];

  // Expected stdout/terminal output
  const expectedOutput = `[+] Initializing ${focusArea} verification suite...
[OK] Environment check passed. Runtime: ${profile.tools[0]}
[+] Executing primary workflow for: ${title}
[INFO] Command execution exit code: 0
[INFO] State verified: Target resources configured with 0 critical warnings.
[SUCCESS] Verification complete. System ready for evidence artifact capture.`;

  // Real world application
  const realWorldApplication = `Enterprise cloud platforms rely on ${title} during high-throughput operational cycles. For example, in a financial fintech or e-commerce platform processing millions of daily transactions, an unhandled configuration defect in ${focusArea} can result in cascading outages or compliance violations. Implementing automated verification for ${title} ensures 99.99% service availability and instant rollback capabilities.`;

  // Troubleshooting exercises
  const troubleshootingExercises = [
    {
      issue: `Permission denied / Unauthorized access error while executing ${keyCommands[0] || 'command'}`,
      cause: `Insufficient POSIX permissions, non-root user execution, or missing IAM policy actions on target resource.`,
      resolution: `Inspect permissions using 'ls -ld' or 'aws iam simulate-principal-policy'. Apply targeted least-privilege permissions without resorting to world-writable (777) or full Admin access.`,
    },
    {
      issue: `Connection refused / Network socket timeout during verification`,
      cause: `Target service daemon is not running, listening on incorrect interface (127.0.0.1 vs 0.0.0.0), or blocked by firewall/security group.`,
      resolution: `Run 'ss -tulpn' or 'netstat' to verify listening sockets. Check UFW/iptables status or AWS Security Group inbound rules for required ports.`,
    },
    {
      issue: `State drift / Resource already exists conflict`,
      cause: `Previous execution terminated prematurely without cleanup or external manual modifications occurred.`,
      resolution: `Execute idempotent remediation scripts. Run diagnostic status checks before reapplying declarative configurations.`,
    },
  ];

  // Practical assignment
  const practicalAssignment = `Develop, test, and document a fully reproducible configuration or automation script that accomplishes "${miniProject}". Verify that the script executes cleanly on a fresh environment and exits with code 0. Export execution logs and capture a terminal screenshot as proof of execution.`;

  // Completion checklist
  const completionChecklist = [
    `Studied and mastered: ${learningObjective}`,
    `Executed terminal exercise: ${practicalExercise}`,
    `Verified commands: ${keyCommands.slice(0, 3).join(', ')}`,
    `Inspected expected output and passed health checks`,
    `Documented troubleshooting resolution for common failures`,
    `Uploaded terminal evidence screenshot or repository link`,
    `Recorded personal reflection and key architectural learnings`,
  ];

  return {
    conceptsToUnderstand,
    technicalExplanation,
    requiredTools: profile.tools,
    envSetup: profile.env,
    practicalSteps,
    expectedOutput,
    realWorldApplication,
    troubleshootingExercises,
    practicalAssignment,
    completionChecklist,
  };
}

/**
 * 12 Dedicated Practical Labs Catalog (One comprehensive lab per week with 10 specifications)
 */
export const PRACTICAL_LABS_CATALOG: PracticalLabData[] = [
  {
    id: 'lab_w01',
    dayNumber: 4,
    globalDayNumber: 4,
    labCode: 'LAB-W01',
    title: 'Linux System Hardening & Bastion Host Configuration',
    category: 'Linux',
    difficulty: 'Fundamentals',
    durationMinutes: 60,
    problemStatement: 'Production cloud instances exposed to public networks are targeted by automated brute-force attacks within minutes. You must configure and harden an Ubuntu Linux server to serve as a secure bastion host adhering to CIS Benchmarks.',
    requiredEnvironment: 'Ubuntu 22.04 LTS VM or AWS EC2 t3.micro with single public IP.',
    prerequisites: 'Basic familiarity with SSH key generation, Linux user management, and systemd.',
    implementationSteps: [
      'Create a dedicated deployer user with sudo privileges and disable root SSH login in /etc/ssh/sshd_config.',
      'Configure SSH key authentication only (PasswordAuthentication no) and change default port or enable fail2ban.',
      'Configure UFW firewall: default deny incoming, default allow outgoing, allow SSH.',
      'Configure automatic security updates via unattended-upgrades.',
      'Verify service status and audit open ports using ss -tulpn.',
    ],
    commands: [
      'sudo adduser --disabled-password --gecos "" bastion-admin',
      'sudo usermod -aG sudo bastion-admin',
      'sudo sed -i "s/#PasswordAuthentication yes/PasswordAuthentication no/" /etc/ssh/sshd_config',
      'sudo ufw default deny incoming && sudo ufw default allow outgoing',
      'sudo ufw allow OpenSSH && sudo ufw --force enable',
      'sudo systemctl restart sshd',
    ],
    expectedResult: 'SSH connections using passwords are rejected immediately; only authorized ED25519/RSA keys are accepted. UFW blocks all unlisted inbound ports.',
    validationInstructions: 'Attempt SSH login from external client without key: must fail with "Permission denied (publickey)". Check ufw status verbose: Status: active.',
    commonErrors: [
      { error: 'Locked out of server after disabling passwords', fix: 'Always verify authorized_keys permissions (chmod 600) and test login in a secondary terminal before closing root session.' },
      { error: 'UFW blocks active SSH session', fix: 'Run "sudo ufw allow 22/tcp" or "sudo ufw allow OpenSSH" before enabling UFW.' },
    ],
    troubleshooting: [
      'Check SSH daemon logs: sudo journalctl -u ssh -e --no-pager',
      'Check firewall rule matrix: sudo ufw status numbered',
    ],
    submissionRequirements: 'Upload terminal screenshot showing successful key-based login, ufw status output, and submit git repo containing automated hardening script.',
    starterRepoUrl: 'https://github.com/gopis-home/linux-bastion-hardening',
  },
  {
    id: 'lab_w02',
    dayNumber: 4,
    globalDayNumber: 10,
    labCode: 'LAB-W02',
    title: 'Automated Multi-Node Server Health & Backup Pipeline',
    category: 'Linux',
    difficulty: 'Fundamentals',
    durationMinutes: 60,
    problemStatement: 'Manual server health checks and unmonitored backups create dangerous blind spots. Build a production Bash automation tool that collects CPU/Memory/Disk metrics, compresses /etc and /var/log, and sends alert webhooks.',
    requiredEnvironment: 'Linux shell environment with cron, tar, curl, and jq installed.',
    prerequisites: 'Bash shell scripting fundamentals, cron syntax, and HTTP webhooks.',
    implementationSteps: [
      'Author a POSIX-compliant Bash script health-monitor.sh with strict error handling (set -euo pipefail).',
      'Capture CPU idle percentage, memory usage, and disk space usage on root mount.',
      'Create gzip-compressed tarball of system logs with timestamped naming.',
      'Dispatch JSON telemetry payload to Discord/Slack or local test mock endpoint.',
      'Install cron schedule executing every 6 hours under /etc/cron.d/health-monitor.',
    ],
    commands: [
      'cat << "EOF" > health-monitor.sh\n#!/usr/bin/env bash\nset -euo pipefail\nCPU=$(top -bn1 | grep "Cpu(s)" | awk "{print $2}")\nMEM=$(free -m | awk "/Mem:/ { printf(\\"%.2f\\", $3/$2*100) }")\nDISK=$(df -h / | awk "NR==2 {print $5}")\necho "Metrics: CPU=$CPU%, MEM=$MEM%, DISK=$DISK"\nEOF',
      'chmod +x health-monitor.sh && ./health-monitor.sh',
    ],
    expectedResult: 'Clean stdout displaying system metrics and successful creation of timestamped backup archive.',
    validationInstructions: 'Verify backup archive integrity using "tar -ztvf backup-*.tar.gz". Check exit code $? == 0.',
    commonErrors: [
      { error: 'Pipeline fails on pipefail due to grep returning 1', fix: 'Use "grep pattern || true" or refine AWK matching directly.' },
    ],
    troubleshooting: ['Run script in debug mode: bash -x ./health-monitor.sh'],
    submissionRequirements: 'Submit GitHub repository link with health-monitor.sh and screenshot showing cron log execution.',
    starterRepoUrl: 'https://github.com/gopis-home/bash-backup-pipeline',
  },
  {
    id: 'lab_w03',
    dayNumber: 4,
    globalDayNumber: 16,
    labCode: 'LAB-W03',
    title: 'Python Cloud Infrastructure Auditor & Drift Detector CLI',
    category: 'AWS',
    difficulty: 'Intermediate',
    durationMinutes: 75,
    problemStatement: 'Unmanaged cloud resource creation causes cost overruns and security exposures. Create a modular Python CLI that inspects AWS EC2 instances, S3 buckets without encryption, and unattached EBS volumes.',
    requiredEnvironment: 'Python 3.11+ with boto3 and click/argparse installed. Mock AWS environment via Moto or active AWS credentials.',
    prerequisites: 'Python OOP, boto3 client/resource paradigms, and error handling.',
    implementationSteps: [
      'Setup virtual environment and install boto3 and click.',
      'Implement EC2 auditor checking for instances running without "Owner" or "Project" tags.',
      'Implement S3 auditor checking for public access blocks and default server-side encryption.',
      'Format audit report as clean markdown table and export JSON summary.',
      'Add CLI flags: --dry-run, --json, and --remediate.',
    ],
    commands: [
      'python -m venv venv && source venv/bin/activate',
      'pip install boto3 click rich moto',
      'python auditor.py --scan ec2,s3 --output report.json',
    ],
    expectedResult: 'Interactive terminal output highlighting non-compliant resources with automated remediation suggestions.',
    validationInstructions: 'Verify report.json contains schema with scan_timestamp, violations array, and compliance_score.',
    commonErrors: [
      { error: 'boto3.exceptions.NoCredentialsError', fix: 'Run "aws configure" or provide environment variables AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY.' },
    ],
    troubleshooting: ['Enable boto3 debug logging: import logging; logging.basicConfig(level=logging.DEBUG)'],
    submissionRequirements: 'Upload Python script repository link and sample JSON audit report.',
    starterRepoUrl: 'https://github.com/gopis-home/python-cloud-auditor',
  },
  {
    id: 'lab_w04',
    dayNumber: 4,
    globalDayNumber: 22,
    labCode: 'LAB-W04',
    title: 'High-Availability Dual-AZ EC2 Tier with Auto Scaling',
    category: 'AWS',
    difficulty: 'Intermediate',
    durationMinutes: 90,
    problemStatement: 'Deploy an elastic web tier on AWS that dynamically scales from 2 to 6 instances across 2 Availability Zones based on CPU utilization, fronted by an Application Load Balancer.',
    requiredEnvironment: 'AWS Account with Default or Custom VPC and 2 public subnets.',
    prerequisites: 'AWS EC2, Launch Templates, Auto Scaling Groups, and Security Group ingress rules.',
    implementationSteps: [
      'Create IAM instance profile allowing CloudWatch agent metrics reporting.',
      'Create an EC2 Launch Template with user-data script installing Nginx and displaying instance AZ.',
      'Provision an Application Load Balancer across two AZs with HTTP target group and health check /.',
      'Create an Auto Scaling Group (Min: 2, Desired: 2, Max: 6) attached to the ALB target group.',
      'Configure dynamic target tracking scaling policy targeting 50% average CPU utilization.',
    ],
    commands: [
      'aws ec2 create-launch-template --launch-template-name web-tier-template --version-description v1 --launch-template-data ...',
      'aws autoscaling create-auto-scaling-group --auto-scaling-group-name web-asg --min-size 2 --max-size 6 ...',
    ],
    expectedResult: 'ALB DNS name returns 200 OK alternating between instances in AZ-a and AZ-b. Terminating one instance triggers automatic ASG replacement.',
    validationInstructions: 'Run "curl -I http://<ALB-DNS-NAME>" multiple times and verify Round Robin HTTP responses.',
    commonErrors: [
      { error: 'Instances failing ALB health checks', fix: 'Ensure Security Group on EC2 allows inbound port 80 strictly from ALB Security Group ID.' },
    ],
    troubleshooting: ['Check ASG Activity History in AWS Console or via aws autoscaling describe-scaling-activities.'],
    submissionRequirements: 'Upload screenshot of ALB DNS responding in browser and ASG Target Group showing healthy instances.',
    starterRepoUrl: 'https://github.com/gopis-home/aws-ha-autoscaling-tier',
  },
  {
    id: 'lab_w05',
    dayNumber: 4,
    globalDayNumber: 28,
    labCode: 'LAB-W05',
    title: 'Isolated Multi-Tier VPC with Private RDS Aurora PostgreSQL',
    category: 'AWS',
    difficulty: 'Production Grade',
    durationMinutes: 90,
    problemStatement: 'Production database instances must never be assigned public IP addresses. Architect a custom VPC with 2 public subnets (ALB/NAT), 2 private application subnets, and 2 isolated database subnets for RDS PostgreSQL.',
    requiredEnvironment: 'AWS Account with VPC quota for 1 VPC, 6 subnets, 1 IGW, and 1 NAT Gateway.',
    prerequisites: 'VPC CIDR calculation, Route Tables, NAT Gateways, RDS Subnet Groups, and Security Groups.',
    implementationSteps: [
      'Create VPC with CIDR 10.0.0.0/16 and enable DNS hostnames/resolution.',
      'Provision 6 subnets (Public 10.0.1.0/24 & 10.0.2.0/24, App 10.0.10.0/24 & 10.0.11.0/24, DB 10.0.20.0/24 & 10.0.21.0/24).',
      'Deploy Internet Gateway for public subnets and single NAT Gateway in public subnet A.',
      'Configure private Route Tables directing 0.0.0.0/0 to NAT Gateway.',
      'Deploy RDS PostgreSQL in DB subnet group without public accessibility.',
    ],
    commands: [
      'aws ec2 create-vpc --cidr-block 10.0.0.0/16',
      'aws ec2 create-nat-gateway --subnet-id <pub-sub-id> --allocation-id <eip-id>',
      'aws rds create-db-instance --db-instance-identifier prod-db --db-instance-class db.t4g.micro --engine postgres ...',
    ],
    expectedResult: 'RDS database is fully reachable from private application instances but completely unroutable and invisible from the public internet.',
    validationInstructions: 'Verify DB instance PubliclyAccessible flag is false. Verify application instance connects via psql on port 5432.',
    commonErrors: [
      { error: 'Cannot download updates in private subnet', fix: 'Verify private route table directs 0.0.0.0/0 traffic to active NAT Gateway.' },
    ],
    troubleshooting: ['Test VPC route propagation with "aws ec2 describe-route-tables --route-table-ids <id>".'],
    submissionRequirements: 'Submit architecture diagram screenshot and AWS CLI output confirming private RDS subnet allocation.',
    starterRepoUrl: 'https://github.com/gopis-home/aws-multi-tier-vpc-rds',
  },
  {
    id: 'lab_w06',
    dayNumber: 4,
    globalDayNumber: 34,
    labCode: 'LAB-W06',
    title: 'Production 3-Tier Web Architecture with ALB and ACM SSL',
    category: 'AWS',
    difficulty: 'Production Grade',
    durationMinutes: 90,
    problemStatement: 'Deploy a complete production 3-tier web stack fronted by an Application Load Balancer with HTTPS termination, Route 53 DNS routing, and secure backend microservices.',
    requiredEnvironment: 'AWS VPC with registered domain in Route 53 or self-signed cert for sandbox testing.',
    prerequisites: 'TLS/SSL certificate lifecycles, HTTP to HTTPS 301 redirects, and ALB listener rules.',
    implementationSteps: [
      'Request or import TLS certificate into AWS Certificate Manager (ACM).',
      'Create HTTPS (443) listener on ALB utilizing ACM certificate.',
      'Configure HTTP (80) listener with default action redirecting to HTTPS (443) with status code 301.',
      'Configure path-based routing: /api/* to application target group, /* to static frontend target group.',
      'Associate Route 53 Alias A record pointing to ALB DNS.',
    ],
    commands: [
      'aws elbv2 create-listener --load-balancer-arn <arn> --protocol HTTPS --port 443 --certificates CertificateArn=<cert-arn> ...',
    ],
    expectedResult: 'Browsing to http://domain automatically redirects to https://domain with valid SSL padlock icon and subpath routing.',
    validationInstructions: 'Run "curl -IL http://<domain>" and confirm HTTP/1.1 301 Moved Permanently followed by HTTP/2 200.',
    commonErrors: [
      { error: 'SSL certificate validation pending', fix: 'Ensure CNAME validation records generated by ACM are added to Route 53 hosted zone.' },
    ],
    troubleshooting: ['Inspect ALB target group health: aws elbv2 describe-target-health --target-group-arn <arn>.'],
    submissionRequirements: 'Upload screenshot of browser URL bar showing secure HTTPS connection and ALB routing rules.',
    starterRepoUrl: 'https://github.com/gopis-home/aws-production-3tier-alb',
  },
  {
    id: 'lab_w07',
    dayNumber: 4,
    globalDayNumber: 40,
    labCode: 'LAB-W07',
    title: 'Multi-Stage Hardened Docker Microservices Deployment',
    category: 'Docker',
    difficulty: 'Intermediate',
    durationMinutes: 60,
    problemStatement: 'Bloated Docker images with root users introduce severe security liabilities. Build a production multi-stage Dockerfile for a Node.js/Go API, optimize image size under 50MB, enforce non-root user, and scan with Trivy.',
    requiredEnvironment: 'Linux or macOS with Docker Engine 24+ and Trivy installed.',
    prerequisites: 'Dockerfile instructions, Linux UID/GID isolation, and container image layers.',
    implementationSteps: [
      'Create multi-stage Dockerfile with "builder" stage and distroless/alpine final stage.',
      'Create a dedicated system user (appuser, UID 10001) in final image.',
      'Copy only production dependencies and compiled artifacts from builder stage.',
      'Add healthcheck instruction verifying HTTP /health endpoint.',
      'Scan image with Trivy: fail build on CRITICAL or HIGH vulnerabilities.',
    ],
    commands: [
      'docker build -t api-service:v1 .',
      'docker images api-service:v1',
      'trivy image --severity HIGH,CRITICAL api-service:v1',
      'docker run -d -p 8080:8080 --name test-api api-service:v1',
      'docker exec test-api whoami',
    ],
    expectedResult: 'Image size is under 50MB. "whoami" inside container outputs non-root username. Trivy reports zero critical vulnerabilities.',
    validationInstructions: 'Verify "docker top test-api" displays UID 10001. Check "docker inspect --format=\'{{.State.Health.Status}}\' test-api" is healthy.',
    commonErrors: [
      { error: 'App cannot write to local directory in container', fix: 'Ensure chown -R appuser:appgroup is executed on required directories before USER switch.' },
    ],
    troubleshooting: ['Inspect image layers using dive tool: dive api-service:v1.'],
    submissionRequirements: 'Submit Dockerfile, Trivy scan report, and terminal screenshot showing running container.',
    starterRepoUrl: 'https://github.com/gopis-home/docker-hardened-microservices',
  },
  {
    id: 'lab_w08',
    dayNumber: 4,
    globalDayNumber: 46,
    labCode: 'LAB-W08',
    title: 'Automated Jenkins CI/CD Pipeline with SonarQube & Registry Push',
    category: 'CI/CD',
    difficulty: 'Intermediate',
    durationMinutes: 90,
    problemStatement: 'Create a production Declarative Jenkinsfile pipeline that triggers on GitHub PR merge, runs linting and unit tests, executes SonarQube quality gate analysis, builds Docker image, and pushes to Docker Hub/ECR.',
    requiredEnvironment: 'Jenkins server with Docker pipeline plugin, SonarQube scanner, and credentials store configured.',
    prerequisites: 'Declarative Jenkinsfile syntax, stage pipelines, GitHub Webhooks, and Docker registries.',
    implementationSteps: [
      'Write Jenkinsfile with stages: Checkout, Unit Tests, SonarQube Analysis, Quality Gate, Docker Build, and Push.',
      'Integrate SonarQube webhook to pause pipeline until quality gate status is returned.',
      'Use Jenkins credentials binding for secure registry token authentication.',
      'Implement post actions sending notification on failure or success.',
      'Trigger pipeline execution via simulated webhook.',
    ],
    commands: [
      'cat Jenkinsfile',
      'curl -X POST http://jenkins.local/github-webhook/ ...',
    ],
    expectedResult: 'Pipeline executes all 6 stages successfully with green indicators. Image is tagged with git commit SHA in container registry.',
    validationInstructions: 'Verify SonarQube Quality Gate passed (coverage > 80%, 0 bugs). Verify image exists in Docker Hub/ECR.',
    commonErrors: [
      { error: 'Docker daemon permission denied inside Jenkins agent', fix: 'Add jenkins user to host docker group: sudo usermod -aG docker jenkins && sudo systemctl restart jenkins.' },
    ],
    troubleshooting: ['Check Jenkins build console output for specific stage stacktrace.'],
    submissionRequirements: 'Submit GitHub repository link containing Jenkinsfile and screenshot of successful Jenkins pipeline execution graph.',
    starterRepoUrl: 'https://github.com/gopis-home/jenkins-production-pipeline',
  },
  {
    id: 'lab_w09',
    dayNumber: 4,
    globalDayNumber: 52,
    labCode: 'LAB-W09',
    title: 'High-Availability Kubernetes Microservices with Ingress & Helm',
    category: 'Kubernetes',
    difficulty: 'Production Grade',
    durationMinutes: 90,
    problemStatement: 'Package and deploy a microservices application to Kubernetes using Helm. The deployment must feature 3 replicas, resource requests/limits, readiness/liveness probes, Ingress NGINX routing, and secret management.',
    requiredEnvironment: 'Kubernetes 1.28+ cluster (Minikube, Kind, or EKS) with Helm v3 and Ingress NGINX controller installed.',
    prerequisites: 'kubectl CLI, Helm chart directory layout, Pod scheduling, and Ingress resources.',
    implementationSteps: [
      'Initialize Helm chart: helm create myapp.',
      'Configure values.yaml with replicaCount: 3, cpu/memory limits, and readinessProbe /healthz.',
      'Create Ingress resource routing host api.local to service on port 80.',
      'Deploy chart with Helm: helm upgrade --install myapp ./myapp --namespace prod --create-namespace.',
      'Perform zero-downtime rolling update: helm upgrade myapp ./myapp --set image.tag=v2.',
    ],
    commands: [
      'helm upgrade --install myapp ./myapp -n prod --create-namespace',
      'kubectl get pods -n prod -o wide',
      'kubectl rollout status deployment/myapp -n prod',
      'curl -H "Host: api.local" http://<INGRESS-IP>/healthz',
    ],
    expectedResult: 'All 3 pods are Running and Ready across nodes. Ingress returns 200 OK. Rolling update proceeds with zero dropped requests.',
    validationInstructions: 'Run "kubectl get deployment -n prod" and verify READY is 3/3. Check "helm status myapp -n prod" shows deployed.',
    commonErrors: [
      { error: 'Pods in CrashLoopBackOff', fix: 'Check liveness probe path and timeout; run "kubectl describe pod <name> -n prod" and inspect events.' },
    ],
    troubleshooting: ['View container logs: kubectl logs -f -l app.kubernetes.io/name=myapp -n prod'],
    submissionRequirements: 'Submit Helm chart repository and screenshot of "kubectl get pods,svc,ingress -n prod".',
    starterRepoUrl: 'https://github.com/gopis-home/k8s-helm-microservices',
  },
  {
    id: 'lab_w10',
    dayNumber: 4,
    globalDayNumber: 58,
    labCode: 'LAB-W10',
    title: 'Enterprise Ansible Provisioning Suite with Dynamic Inventory',
    category: 'Linux',
    difficulty: 'Intermediate',
    durationMinutes: 75,
    problemStatement: 'Managing static IP inventories in dynamic cloud environments is error-prone. Configure Ansible with the amazon.aws.aws_ec2 dynamic inventory plugin and author a reusable role that configures Nginx web servers and hardened SSH.',
    requiredEnvironment: 'Ansible 9+ control node with boto3 and AWS credentials configured.',
    prerequisites: 'Ansible playbooks, roles, Jinja2 templates, and dynamic inventory plugins.',
    implementationSteps: [
      'Configure ansible.cfg with inventory = aws_ec2.yaml and enable plugins.',
      'Author aws_ec2.yaml grouping instances by tag:Environment and tag:Role.',
      'Develop reusable Ansible role "webserver" with tasks, handlers, and templates.',
      'Use Jinja2 template to generate custom nginx.conf injecting server hostname and IP.',
      'Execute playbook in check mode (dry-run) before executing live deployment.',
    ],
    commands: [
      'ansible-inventory -i aws_ec2.yaml --graph',
      'ansible-playbook -i aws_ec2.yaml playbook.yaml --check',
      'ansible-playbook -i aws_ec2.yaml playbook.yaml',
    ],
    expectedResult: 'Dynamic inventory queries AWS API and discovers all running EC2 instances. Playbook executes idempotently with 0 failed tasks.',
    validationInstructions: 'Run playbook a second time: output must show "changed=0" indicating complete idempotency.',
    commonErrors: [
      { error: 'Dynamic inventory returns empty host list', fix: 'Check AWS region setting in aws_ec2.yaml and verify EC2 instances have tag "Environment" populated.' },
    ],
    troubleshooting: ['Test inventory parser with verbosity: ansible-inventory -i aws_ec2.yaml --list -vvv.'],
    submissionRequirements: 'Submit GitHub repository with Ansible role and execution summary screenshot.',
    starterRepoUrl: 'https://github.com/gopis-home/ansible-dynamic-cloud-suite',
  },
  {
    id: 'lab_w11',
    dayNumber: 4,
    globalDayNumber: 64,
    labCode: 'LAB-W11',
    title: 'Multi-Tier Modular AWS Infrastructure as Code with Terraform',
    category: 'Terraform',
    difficulty: 'Production Grade',
    durationMinutes: 90,
    problemStatement: 'Monolithic Terraform code is difficult to maintain and risky to deploy. Refactor infrastructure into reusable Terraform modules (VPC, Security Groups, ALB, Auto Scaling) backed by remote S3 state and DynamoDB state locking.',
    requiredEnvironment: 'Terraform 1.7+ with AWS CLI configured and S3 state bucket created.',
    prerequisites: 'Terraform HCL syntax, modules, input/output variables, remote backends, and state locks.',
    implementationSteps: [
      'Configure backend.tf with S3 bucket, key "prod/terraform.tfstate", and DynamoDB table for locking.',
      'Create child modules in /modules/vpc and /modules/compute with clean input variables and outputs.',
      'Author root main.tf invoking modules with parameterized variables.',
      'Run terraform validate and tfsec to audit security flaws before provisioning.',
      'Execute terraform plan and terraform apply --auto-approve.',
    ],
    commands: [
      'terraform init',
      'terraform validate',
      'terraform plan -out=tfplan',
      'terraform apply tfplan',
    ],
    expectedResult: 'Terraform provisions VPC and Compute resources cleanly. S3 bucket stores encrypted state file and DynamoDB prevents concurrent applies.',
    validationInstructions: 'Verify remote state exists: "aws s3 ls s3://<state-bucket>/prod/". Verify terraform output exposes ALB DNS.',
    commonErrors: [
      { error: 'Error acquiring the state lock', fix: 'A concurrent operation is running or previous run crashed. Verify and clear lock using "terraform force-unlock <LOCK-ID>".' },
    ],
    troubleshooting: ['Enable Terraform trace logs: export TF_LOG=DEBUG.'],
    submissionRequirements: 'Submit GitHub repository with modular Terraform codebase and screenshot of clean "terraform apply" output.',
    starterRepoUrl: 'https://github.com/gopis-home/terraform-modular-aws-iac',
  },
  {
    id: 'lab_w12',
    dayNumber: 4,
    globalDayNumber: 70,
    labCode: 'LAB-W12',
    title: 'Complete Enterprise Cloud DevOps Capstone with GitOps',
    category: 'CI/CD',
    difficulty: 'Production Grade',
    durationMinutes: 120,
    problemStatement: 'Synthesize all 12 weeks of cloud engineering mastery into a unified enterprise Capstone: Provision production AWS infrastructure via Terraform, deploy an automated CI/CD pipeline, orchestrate Kubernetes microservices via GitOps, and configure Prometheus/Grafana observability dashboards.',
    requiredEnvironment: 'Production AWS Cloud Sandbox, Terraform CLI, EKS/K8s cluster, and GitHub repository.',
    prerequisites: 'Mastery of Weeks 1–11: Linux, AWS, Docker, Jenkins, Kubernetes, Ansible, and Terraform.',
    implementationSteps: [
      'Provision production AWS multi-AZ VPC and EKS Kubernetes cluster via Terraform.',
      'Deploy Prometheus and Grafana for cluster node, pod, and ingress metric collection.',
      'Configure GitOps synchronization or Jenkins pipeline auto-deploying code on git commit.',
      'Implement canary or blue/green zero-downtime deployment strategy.',
      'Conduct chaos engineering test: simulate node failure and verify zero downtime.',
    ],
    commands: [
      'terraform apply -auto-approve',
      'kubectl get nodes -o wide',
      'helm upgrade --install prometheus prometheus-community/kube-prometheus-stack -n monitoring --create-namespace',
      'kubectl get pods -n monitoring',
    ],
    expectedResult: 'Enterprise microservice operates with 99.99% availability. Committing code triggers automated testing, container build, security scan, and zero-downtime deployment with live Grafana metrics.',
    validationInstructions: 'Verify live application responds with 200 OK. Confirm Grafana dashboard displays real-time CPU, memory, and HTTP 2xx/5xx request rates.',
    commonErrors: [
      { error: 'Prometheus operator fails to discover service monitor', fix: 'Ensure ServiceMonitor resource has matching labels defined in the target application Service.' },
    ],
    troubleshooting: ['Review Prometheus targets UI at http://localhost:9090/targets.'],
    submissionRequirements: 'Submit complete capstone GitHub repository, live architecture URL, and comprehensive video/screenshot walk-through.',
    starterRepoUrl: 'https://github.com/gopis-home/cloud-devops-enterprise-capstone',
  },
];

/**
 * 12 Weekly Practical Assessments Catalog (With exact 15% / 50% / 20% / 15% weighting)
 */
export const WEEKLY_ASSESSMENTS_CATALOG: WeeklyAssessmentData[] = [
  {
    id: 'assess_w01',
    weekNumber: 1,
    title: 'Linux Systems Administration & Architecture Practical Assessment',
    maxScore: 100,
    rubric: {
      conceptsWeight: 15,
      practicalWeight: 50,
      troubleshootingWeight: 20,
      documentationWeight: 15,
      conceptsQuestions: [
        'Explain the architectural difference between kernel space (Ring 0) and user space (Ring 3) in Linux OS.',
        'Detail how POSIX permissions evaluate SUID, SGID, and Sticky Bit flags on files and directories.',
        'Describe the execution lifecycle of a systemd unit and difference between WantedBy vs RequiredBy.',
      ],
      practicalScenario: 'Develop and execute a shell script that partitions a virtual disk, creates an LVM volume group, formats with XFS, mounts persistently via /etc/fstab with noexec flag, and restricts permissions to a dedicated security audit group.',
      troubleshootingScenario: 'A mission-critical systemd service fails to restart after an update, logging "exit-code 203/EXEC" in journalctl. Diagnose the root cause and provide the exact commands to restore service operation.',
      documentationRequirements: [
        'Architecture summary of storage layout and permission matrix.',
        'Step-by-step terminal execution log with zero errors.',
        'Reflection on security trade-offs of mounting with noexec.',
      ],
    },
  },
  {
    id: 'assess_w02',
    weekNumber: 2,
    title: 'Networking Architecture & Bash Systems Automation Practical Assessment',
    maxScore: 100,
    rubric: {
      conceptsWeight: 15,
      practicalWeight: 50,
      troubleshootingWeight: 20,
      documentationWeight: 15,
      conceptsQuestions: [
        'Trace the TCP 3-way handshake and describe socket state transitions (LISTEN, SYN_RCVD, ESTABLISHED, TIME_WAIT).',
        'Compare packet filtering mechanics between Linux Netfilter/iptables and modern UFW / nftables.',
        'Explain how Bash process substitution and signal trapping (trap) ensure atomic script execution.',
      ],
      practicalScenario: 'Build an automated multi-threaded Bash network auditing script that discovers active hosts on a CIDR subnet, checks listening ports using raw TCP sockets (/dev/tcp), and archives results to a remote server.',
      troubleshootingScenario: 'A web server reports HTTP 504 Gateway Timeout intermittently. Network traces show high SYN retransmissions. Diagnose whether the issue is packet loss, connection backlog saturation (somaxconn), or firewall rate-limiting.',
      documentationRequirements: [
        'Network topology diagram and port mapping specification.',
        'Validated Bash script with set -euo pipefail and trap handlers.',
        'Troubleshooting runbook detailing TCP socket triage commands.',
      ],
    },
  },
  {
    id: 'assess_w03',
    weekNumber: 3,
    title: 'Python Infrastructure Automation & Cloud Tooling Practical Assessment',
    maxScore: 100,
    rubric: {
      conceptsWeight: 15,
      practicalWeight: 50,
      troubleshootingWeight: 20,
      documentationWeight: 15,
      conceptsQuestions: [
        'Explain how Python subprocess.run handles stdout/stderr streams, shell=True security hazards, and exit codes.',
        'Describe the architecture of Boto3 client vs resource vs session paradigms and how AWS credentials resolve.',
        'Explain how to structure unit tests with pytest fixtures and mock external AWS API calls using moto.',
      ],
      practicalScenario: 'Author an object-oriented Python CLI using Click and Boto3 that queries cloud resources across multiple AWS regions, evaluates tagging compliance against corporate policy, and writes a structured JSON report.',
      troubleshootingScenario: 'A Python automation script fails with Boto3 ClientError: RequestLimitExceeded (Rate exceeded) during peak batch processing. Implement exponential backoff with jitter and describe mitigation strategies.',
      documentationRequirements: [
        'CLI command specification and help manual (--help).',
        'Clean Python codebase adhering to PEP 8 with type hints.',
        'Pytest test suite output showing 100% passing unit tests.',
      ],
    },
  },
  {
    id: 'assess_w04',
    weekNumber: 4,
    title: 'AWS Core Infrastructure & Compute Tier Practical Assessment',
    maxScore: 100,
    rubric: {
      conceptsWeight: 15,
      practicalWeight: 50,
      troubleshootingWeight: 20,
      documentationWeight: 15,
      conceptsQuestions: [
        'Explain IAM policy evaluation logic: Explicit Deny vs Explicit Allow vs Default Deny, and role assumption.',
        'Compare EBS volume types (gp3 vs io2) vs EFS in terms of IOPS, throughput, and multi-attach capabilities.',
        'Describe the lifecycle of an EC2 instance in an Auto Scaling Group during scale-out and termination.',
      ],
      practicalScenario: 'Deploy a resilient dual-AZ web tier with AWS CLI: Launch Template with user-data, Application Load Balancer with target group health checks, and Auto Scaling Group with dynamic scaling policies.',
      troubleshootingScenario: 'EC2 instances in an Auto Scaling Group are continuously terminating and launching in an infinite loop ("failing health check"). Step through the systematic diagnostic workflow to isolate the fault.',
      documentationRequirements: [
        'AWS architecture schematic detailing AZ distribution and Security Groups.',
        'AWS CLI execution history verifying ALB health status.',
        'Operational reflection on Auto Scaling cooldown timers.',
      ],
    },
  },
  {
    id: 'assess_w05',
    weekNumber: 5,
    title: 'AWS Networking, Databases & Zero-Trust Monitoring Practical Assessment',
    maxScore: 100,
    rubric: {
      conceptsWeight: 15,
      practicalWeight: 50,
      troubleshootingWeight: 20,
      documentationWeight: 15,
      conceptsQuestions: [
        'Explain the packet routing flow from a private subnet through a NAT Gateway to an external public API.',
        'Compare Security Groups (stateful, instance level) vs Network ACLs (stateless, subnet level).',
        'Detail how AWS Systems Manager Session Manager enables bastionless SSH access over TLS port 443.',
      ],
      practicalScenario: 'Architect a 6-subnet custom VPC with NAT Gateway and deploy an RDS PostgreSQL instance in private DB subnets. Verify connectivity from a private EC2 application node via SSM Session Manager with zero public IP exposure.',
      troubleshootingScenario: 'Application server in private subnet cannot connect to RDS database on port 5432. Network trace shows packets dropping. Isolate whether the failure is Security Group egress, DB SG ingress, NACL, or subnet routing.',
      documentationRequirements: [
        'Complete VPC route table matrix and subnet CIDR mapping.',
        'PostgreSQL connection log from private instance.',
        'Security analysis of eliminating traditional bastion jump boxes.',
      ],
    },
  },
  {
    id: 'assess_w06',
    weekNumber: 6,
    title: 'Cloud Application Deployment & Zero-Downtime Delivery Practical Assessment',
    maxScore: 100,
    rubric: {
      conceptsWeight: 15,
      practicalWeight: 50,
      troubleshootingWeight: 20,
      documentationWeight: 15,
      conceptsQuestions: [
        'Explain Blue/Green vs Canary deployment strategies in terms of blast radius, DNS TTL, and rollback velocity.',
        'Describe how Application Load Balancers evaluate SNI (Server Name Indication) for multi-cert HTTPS.',
        'Explain AWS WAF rate-limiting rules and how they mitigate layer-7 distributed denial of service attacks.',
      ],
      practicalScenario: 'Configure an ALB with path-based and header-based routing rules directing /api to backend services and /* to frontend web instances, enforce HTTPS redirection, and implement a blue/green traffic shift.',
      troubleshootingScenario: 'During a blue/green DNS cutover, clients report stale cached responses for up to 24 hours. Analyze the DNS TTL, Route 53 alias record configuration, and browser caching headers causing the delay.',
      documentationRequirements: [
        'Deployment architecture diagram and listener rule configuration.',
        'Curl verification scripts proving HTTPS 301 redirection.',
        'Post-mortem template for failed deployment rollbacks.',
      ],
    },
  },
  {
    id: 'assess_w07',
    weekNumber: 7,
    title: 'Docker Containerization & Image Security Practical Assessment',
    maxScore: 100,
    rubric: {
      conceptsWeight: 15,
      practicalWeight: 50,
      troubleshootingWeight: 20,
      documentationWeight: 15,
      conceptsQuestions: [
        'Explain how Linux kernel namespaces (pid, net, ipc, mnt, uts, user) and cgroups v2 achieve container isolation.',
        'Explain the mechanics of Docker build cache invalidation and how to optimize Dockerfile instruction ordering.',
        'Describe the security implications of running containers with root user vs rootless container engines.',
      ],
      practicalScenario: 'Author a hardened multi-stage Dockerfile for a polyglot microservice. Minimize layer count, enforce non-root UID 10001, configure read-only root filesystem with tmpfs, and scan with Trivy achieving 0 high/critical CVEs.',
      troubleshootingScenario: 'A containerized application runs out of memory (OOMKilled exit 137) during production peak. Differentiate between host kernel OOM killer and Docker memory limit enforcement, and adjust cgroup quotas.',
      documentationRequirements: [
        'Dockerfile code review and layer analysis.',
        'Trivy security vulnerability scan report.',
        'Container lifecycle reflection on memory constraints.',
      ],
    },
  },
  {
    id: 'assess_w08',
    weekNumber: 8,
    title: 'CI/CD Pipelines, Jenkins as Code & Quality Gates Practical Assessment',
    maxScore: 100,
    rubric: {
      conceptsWeight: 15,
      practicalWeight: 50,
      troubleshootingWeight: 20,
      documentationWeight: 15,
      conceptsQuestions: [
        'Contrast Jenkins Declarative vs Scripted pipelines in terms of syntax, error handling, and maintainability.',
        'Explain how SonarQube Quality Gates halt CI pipelines when technical debt or code coverage thresholds fail.',
        'Detail how to securely pass credentials and OIDC tokens from CI pipelines to cloud providers without static keys.',
      ],
      practicalScenario: 'Construct a production Declarative Jenkinsfile pipeline with automated checkout, unit testing, SonarQube static analysis, Docker build, vulnerability scan, and automated deployment to staging.',
      troubleshootingScenario: 'Jenkins build pipeline fails during Docker push with "unauthorized: authentication required", despite credentials existing in credentials store. Diagnose scope, token expiration, and Jenkins agent permissions.',
      documentationRequirements: [
        'Full Jenkinsfile code repository.',
        'Jenkins execution pipeline stage view screenshot.',
        'Quality gate audit report and test coverage metrics.',
      ],
    },
  },
  {
    id: 'assess_w09',
    weekNumber: 9,
    title: 'Kubernetes Cluster Architecture & Helm Orchestration Practical Assessment',
    maxScore: 100,
    rubric: {
      conceptsWeight: 15,
      practicalWeight: 50,
      troubleshootingWeight: 20,
      documentationWeight: 15,
      conceptsQuestions: [
        'Describe the responsibilities of Kubernetes control plane components: kube-apiserver, etcd, kube-scheduler, and kube-controller-manager.',
        'Explain how ClusterIP, NodePort, and LoadBalancer services route traffic via kube-proxy iptables/IPVS rules.',
        'Detail the difference between Pod livenessProbe, readinessProbe, and startupProbe.',
      ],
      practicalScenario: 'Author a complete Helm chart deploying a 3-tier microservice with Deployments (3 replicas), Horizontal Pod Autoscaler (HPA), Ingress NGINX with TLS secret, ConfigMaps, and PodDisruptionBudgets.',
      troubleshootingScenario: 'A Kubernetes deployment shows pods stuck in "Pending" status. Describe the step-by-step diagnostic commands with kubectl describe and resolve issues related to resource requests, node selectors, or taints.',
      documentationRequirements: [
        'Helm chart source tree (Chart.yaml, values.yaml, templates/).',
        'Terminal transcript of "kubectl get all,ing,hpa -n prod".',
        'Operational guide for disaster recovery of etcd snapshots.',
      ],
    },
  },
  {
    id: 'assess_w10',
    weekNumber: 10,
    title: 'Ansible Configuration Management & Dynamic Orchestration Practical Assessment',
    maxScore: 100,
    rubric: {
      conceptsWeight: 15,
      practicalWeight: 50,
      troubleshootingWeight: 20,
      documentationWeight: 15,
      conceptsQuestions: [
        'Explain how Ansible achieves idempotency through declared state modules rather than imperative shell commands.',
        'Detail Ansible variable precedence from role defaults, inventory vars, group_vars, to extra-vars (-e).',
        'Describe how Ansible Vault encrypts sensitive variables and how to manage vault passwords in CI pipelines.',
      ],
      practicalScenario: 'Develop a modular Ansible role suite using the aws_ec2 dynamic inventory plugin to provision and configure hardened Nginx web servers with SSL certificates, firewall rules, and custom Jinja2 configurations.',
      troubleshootingScenario: 'An Ansible playbook run stalls indefinitely on a task connecting over SSH to target nodes. Troubleshoot SSH connection timeouts, HostKeyChecking, privilege escalation (become: yes), and sudoers configuration.',
      documentationRequirements: [
        'Ansible playbook repository with roles and dynamic inventory config.',
        'Idempotent second-run execution log proving zero changed tasks.',
        'Security playbook review using ansible-lint.',
      ],
    },
  },
  {
    id: 'assess_w11',
    weekNumber: 11,
    title: 'Terraform Infrastructure as Code & State Governance Practical Assessment',
    maxScore: 100,
    rubric: {
      conceptsWeight: 15,
      practicalWeight: 50,
      troubleshootingWeight: 20,
      documentationWeight: 15,
      conceptsQuestions: [
        'Explain the Terraform state lifecycle and why remote state with S3 and DynamoDB state locking is essential in teams.',
        'Describe Terraform resource graph generation, parallel execution, and explicit depends_on declarations.',
        'Explain the purpose and mechanics of Terraform Workspaces for multi-environment isolation (dev/stage/prod).',
      ],
      practicalScenario: 'Author a modular Terraform codebase that provisions a complete multi-tier AWS architecture (VPC, Subnets, Gateways, Security Groups, EC2 Launch Template, ALB). Enforce strict variable validation and output values.',
      troubleshootingScenario: 'A developer manually deleted an AWS Security Group in the AWS Console. On the next "terraform apply", Terraform crashes with an inconsistent state error. Provide the exact commands to reconcile the state.',
      documentationRequirements: [
        'Terraform modular codebase with module blocks, variables, and outputs.',
        'Clean terraform plan output demonstrating zero unexpected resource destructions.',
        'Security scan results using tfsec.',
      ],
    },
  },
  {
    id: 'assess_w12',
    weekNumber: 12,
    title: 'Enterprise Cloud DevOps Capstone Practical Assessment',
    maxScore: 100,
    rubric: {
      conceptsWeight: 15,
      practicalWeight: 50,
      troubleshootingWeight: 20,
      documentationWeight: 15,
      conceptsQuestions: [
        'Synthesize the complete enterprise Cloud DevOps lifecycle from commit to production monitoring.',
        'Evaluate the architectural trade-offs between monolithic infrastructure vs GitOps microservices.',
        'Formulate an enterprise disaster recovery plan achieving RPO < 15 minutes and RTO < 30 minutes.',
      ],
      practicalScenario: 'Demonstrate the complete unified Capstone: Deploy multi-AZ infrastructure via Terraform, bootstrap Kubernetes cluster, automate delivery via Jenkins/GitOps, and monitor live application metrics on Prometheus/Grafana.',
      troubleshootingScenario: 'Simulate a live production failure: terminate worker nodes, induce network latency, and observe automated system self-healing, pod rescheduling, and alert notifications.',
      documentationRequirements: [
        'Comprehensive enterprise cloud architecture document.',
        'Git repository links for IaC, CI/CD, and Kubernetes manifests.',
        'Executive engineering summary and operational runbook.',
      ],
    },
  },
];
