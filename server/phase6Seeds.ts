/**
 * Gopi's Home - Phase 6 Seed Data
 * 5 Portfolio Projects and 12 Required Skills Matrix Domains
 */

export interface Phase6ProjectSeed {
  id: string;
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
}

export interface Phase6SkillSeed {
  id: string;
  name: string;
  category: string;
  description: string;
  related_days: string;
  practical_evidence: string;
  proficiency_level: 'Beginner' | 'Basic' | 'Intermediate' | 'Advanced';
  proficiency_percentage: number;
  learning_status: 'Not Started' | 'Learning' | 'In Progress' | 'Mastered';
  primary_tools: string[];
}

export const SEED_PROJECTS_5: Phase6ProjectSeed[] = [
  {
    id: 'proj_linux_monitor',
    title: 'Linux Server Monitor',
    category: 'Systems & Observability',
    description: 'Lightweight, POSIX-compliant automated server telemetry daemon monitoring CPU, memory, disk, network interfaces, and systemd units with automated alert webhooks.',
    objectives: [
      'Monitor system resources without high daemon overhead',
      'Automate alerting thresholds via webhook integration',
      'Log historical metrics with logrotate and compression',
      'Provide zero-dependency diagnostic triage in production',
    ],
    tech_stack: ['Linux', 'Bash', 'Systemd', 'AWK', 'Cron', 'Webhook'],
    architecture_highlights: [
      'Direct parsing of /proc and /sys kernel structures with zero disk overhead',
      'Systemd service timer executing every 60 seconds with automatic restart on failure',
      'Discord/Slack webhook integration with rate-limiting and alert deduplication',
    ],
    github_url: 'https://github.com/gopis-home/linux-server-monitor',
    live_demo_url: 'https://monitor.internal.gopis-home.dev',
    screenshots: ['/api/storage/files/evidence_mock_01.png'],
    architecture_diagram_url: '/api/storage/files/arch_linux_monitor.png',
    readme_url: 'https://github.com/gopis-home/linux-server-monitor/blob/main/README.md',
    implementation_notes: 'Engineered with strict POSIX compliance using set -euo pipefail. Tested against Ubuntu 22.04 LTS and Debian 12.',
    status: 'Completed',
    completion_percentage: 100,
    start_date: '2026-10-01',
    completion_date: '2026-10-14',
  },
  {
    id: 'proj_aws_web',
    title: 'AWS Web Application Deployment',
    category: 'Cloud Architecture',
    description: 'Multi-tier high-availability cloud architecture deploying an auto-scaling containerized Node.js service across twin Availability Zones fronted by an Application Load Balancer with SSL termination.',
    objectives: [
      'Eliminate single points of failure across compute and database tiers',
      'Terminate HTTPS SSL/TLS using AWS Certificate Manager with HTTP 301 redirection',
      'Dynamically scale EC2 instances between 2 and 6 nodes using target tracking on ALB request metrics',
    ],
    tech_stack: ['AWS EC2', 'VPC', 'ALB', 'ACM', 'Auto Scaling', 'Route 53', 'CloudWatch'],
    architecture_highlights: [
      'Dual-AZ VPC layout with public subnets for ALB/NAT and isolated subnets for compute',
      'Launch Template with automated user-data bootstrapping and CloudWatch logs agent',
      'Least-privilege IAM instance profile eliminating static access keys',
    ],
    github_url: 'https://github.com/gopis-home/aws-web-app-deployment',
    live_demo_url: 'https://webapp.gopis-home.dev',
    screenshots: ['/api/storage/files/evidence_mock_02.png'],
    architecture_diagram_url: '/api/storage/files/arch_aws_web.png',
    readme_url: 'https://github.com/gopis-home/aws-web-app-deployment/blob/main/README.md',
    implementation_notes: 'Constructed custom 4-subnet VPC. Round-robin load balancing verified with zero dropped requests during instance termination.',
    status: 'Completed',
    completion_percentage: 100,
    start_date: '2026-10-15',
    completion_date: '2026-10-31',
  },
  {
    id: 'proj_docker_cicd',
    title: 'Docker CI/CD Pipeline',
    category: 'CI/CD & Containers',
    description: 'Automated deployment pipeline integrating Jenkins Declarative Pipelines, GitHub webhooks, multi-stage hardened Docker builds, Trivy security auditing, and automated container registry publishing.',
    objectives: [
      'Automate git push to container registry lifecycle with zero manual intervention',
      'Enforce zero critical CVE vulnerabilities with Trivy scanner halting builds on security regressions',
      'Minimize container attack surface and footprint utilizing multi-stage distroless builds',
    ],
    tech_stack: ['Docker', 'Jenkins', 'GitHub Actions', 'Trivy', 'SonarQube', 'Docker Hub'],
    architecture_highlights: [
      'Multi-stage Dockerfile reducing final image footprint by 78% (from 480MB to 52MB)',
      'Non-root user (UID 10001) enforced with read-only root filesystem',
      'SonarQube static analysis gate enforcing > 80% unit test coverage prior to containerization',
    ],
    github_url: 'https://github.com/gopis-home/docker-cicd-pipeline',
    live_demo_url: 'https://jenkins.internal.gopis-home.dev',
    screenshots: ['/api/storage/files/evidence_mock_03.png'],
    architecture_diagram_url: '/api/storage/files/arch_docker_cicd.png',
    readme_url: 'https://github.com/gopis-home/docker-cicd-pipeline/blob/main/README.md',
    implementation_notes: 'Jenkins controller configured with ephemeral Docker-in-Docker agent runners. GitHub webhook triggers builds instantaneously.',
    status: 'In Progress',
    completion_percentage: 70,
    start_date: '2026-11-01',
    completion_date: '',
  },
  {
    id: 'proj_cloud_iac',
    title: 'Cloud Infrastructure Automation',
    category: 'Infrastructure as Code',
    description: 'Declarative Infrastructure as Code (IaC) suite provisioning enterprise AWS networking, security groups, RDS Aurora PostgreSQL clusters, and bastionless SSM access via modular Terraform and Ansible.',
    objectives: [
      '100% reproducible cloud infrastructure via reusable parameterized Terraform modules',
      'Remote encrypted state management in Amazon S3 with DynamoDB distributed state locking',
      'Automated drift detection and security policy validation with tfsec in CI pipelines',
    ],
    tech_stack: ['Terraform', 'Ansible', 'AWS VPC', 'RDS PostgreSQL', 'KMS', 'DynamoDB'],
    architecture_highlights: [
      'Structured modular architecture: /modules/vpc, /modules/compute, and /modules/database',
      'Ansible dynamic inventory plugin grouping hosts by environment tags for zero static IP management',
      'Zero public IP exposure for database instances with access mediated through SSM Session Manager',
    ],
    github_url: 'https://github.com/gopis-home/cloud-infrastructure-automation',
    live_demo_url: 'https://terraform.internal.gopis-home.dev',
    screenshots: ['/api/storage/files/evidence_mock_04.png'],
    architecture_diagram_url: '/api/storage/files/arch_iac.png',
    readme_url: 'https://github.com/gopis-home/cloud-infrastructure-automation/blob/main/README.md',
    implementation_notes: 'Terraform state lock verified with concurrent applies. All variables validated with custom type assertions.',
    status: 'In Progress',
    completion_percentage: 60,
    start_date: '2026-11-10',
    completion_date: '',
  },
  {
    id: 'proj_devops_capstone',
    title: 'Cloud DevOps Capstone',
    category: 'Cloud DevOps Capstone',
    description: 'Enterprise-grade production Kubernetes microservices platform integrating GitOps delivery via ArgoCD, automated ingress routing with TLS, Prometheus/Grafana observability, and automated canary deployments.',
    objectives: [
      'Complete synthesis of IaC, container hardening, GitOps, and observability into a production platform',
      'Target 99.99% service availability with Horizontal Pod Autoscaler and Pod Disruption Budgets',
      'Author comprehensive disaster recovery runbooks achieving RTO < 30 minutes',
    ],
    tech_stack: ['Kubernetes', 'EKS', 'Helm', 'ArgoCD', 'Prometheus', 'Grafana', 'Terraform', 'AWS'],
    architecture_highlights: [
      'GitOps synchronization via ArgoCD auto-reconciling cluster manifests with git repository state',
      'Ingress NGINX with automated cert-manager TLS certificates',
      'Full-stack observability with kube-prometheus-stack capturing cluster, node, and pod metrics',
    ],
    github_url: 'https://github.com/gopis-home/cloud-devops-capstone',
    live_demo_url: 'https://capstone.gopis-home.dev',
    screenshots: ['/api/storage/files/evidence_mock_05.png'],
    architecture_diagram_url: '/api/storage/files/arch_capstone.png',
    readme_url: 'https://github.com/gopis-home/cloud-devops-capstone/blob/main/README.md',
    implementation_notes: 'Culminating capstone synthesizing all 12 weeks of cloud engineering mastery into a production portfolio centerpiece.',
    status: 'Planned',
    completion_percentage: 20,
    start_date: '2026-11-20',
    completion_date: '',
  },
];

export const SEED_SKILLS_12: Phase6SkillSeed[] = [
  {
    id: 'sk_linux',
    name: 'Linux System Administration',
    category: 'Linux',
    description: 'POSIX systems architecture, systemd service units, permissions & ACLs, kernel parameters, process control, storage and LVM.',
    related_days: 'Day 01–06 (Week 1)',
    practical_evidence: 'Automated hardening script, CIS Linux benchmark verification, LVM storage mounts.',
    proficiency_level: 'Advanced',
    proficiency_percentage: 85,
    learning_status: 'Mastered',
    primary_tools: ['Ubuntu 22.04', 'systemd', 'Bash', 'SSH', 'LVM', 'UFW'],
  },
  {
    id: 'sk_networking',
    name: 'Computer Networking & Security',
    category: 'Networking',
    description: 'TCP/IP socket states, DNS hierarchy, subnetting/CIDR, packet filtering, routing tables, and Wireshark diagnostics.',
    related_days: 'Day 07–12 (Week 2)',
    practical_evidence: 'Multi-node health monitor, iptables/UFW microsegmentation, TCP socket scripts.',
    proficiency_level: 'Intermediate',
    proficiency_percentage: 75,
    learning_status: 'In Progress',
    primary_tools: ['iproute2', 'tcpdump', 'iptables', 'UFW', 'dig', 'curl'],
  },
  {
    id: 'sk_python',
    name: 'Python Systems & Cloud Automation',
    category: 'Python',
    description: 'Infrastructure automation, Boto3 AWS SDK, subprocess orchestration, REST API integration, and Click CLI development.',
    related_days: 'Day 13–18 (Week 3)',
    practical_evidence: 'Cloud auditor CLI, Boto3 drift detection script, Pytest test harnesses.',
    proficiency_level: 'Intermediate',
    proficiency_percentage: 70,
    learning_status: 'In Progress',
    primary_tools: ['Python 3.11', 'Boto3', 'Paramiko', 'Requests', 'Pytest', 'Click'],
  },
  {
    id: 'sk_bash',
    name: 'Bash Scripting & Automation',
    category: 'Bash',
    description: 'Production shell scripting, POSIX compatibility, set -euo pipefail, trap signal handlers, AWK/sed parsing.',
    related_days: 'Day 07–12 (Week 2)',
    practical_evidence: 'Automated backup archives, log parsers, server hardening automation.',
    proficiency_level: 'Advanced',
    proficiency_percentage: 80,
    learning_status: 'Mastered',
    primary_tools: ['Bash 5.1', 'sed', 'awk', 'grep', 'tar', 'cron'],
  },
  {
    id: 'sk_aws',
    name: 'Amazon Web Services (AWS)',
    category: 'AWS',
    description: 'Core compute (EC2/ASG), storage (S3/EBS/EFS), IAM security policies, VPC networking, RDS Aurora, and CloudWatch.',
    related_days: 'Day 19–36 (Weeks 4–6)',
    practical_evidence: 'Dual-AZ ALB tier, private RDS in isolated subnets, ACM SSL termination.',
    proficiency_level: 'Intermediate',
    proficiency_percentage: 70,
    learning_status: 'In Progress',
    primary_tools: ['AWS CLI v2', 'EC2', 'VPC', 'S3', 'IAM', 'ALB', 'RDS', 'SSM'],
  },
  {
    id: 'sk_git',
    name: 'Git Version Control & Workflows',
    category: 'Git',
    description: 'Version control workflows, trunk-based development, semantic commit tagging, pull request reviews, and merge conflict resolution.',
    related_days: 'Day 01–72 (All Weeks)',
    practical_evidence: '12 GitHub repositories with clean commit history, branches, and semantic versioning.',
    proficiency_level: 'Advanced',
    proficiency_percentage: 85,
    learning_status: 'Mastered',
    primary_tools: ['Git 2.40+', 'GitHub', 'SSH Keys', 'GPG Signing'],
  },
  {
    id: 'sk_cicd',
    name: 'CI/CD Pipelines & Jenkins',
    category: 'CI/CD',
    description: 'Pipeline-as-code, Jenkins Declarative Pipelines, GitHub Actions workflows, SonarQube quality gates, and automated rollbacks.',
    related_days: 'Day 43–48 (Week 8)',
    practical_evidence: 'Automated end-to-end Jenkins pipeline with webhook trigger and registry publishing.',
    proficiency_level: 'Basic',
    proficiency_percentage: 55,
    learning_status: 'Learning',
    primary_tools: ['Jenkins', 'GitHub Actions', 'SonarQube', 'Docker Hub', 'Webhook'],
  },
  {
    id: 'sk_docker',
    name: 'Docker & Container Hardening',
    category: 'Docker',
    description: 'Linux namespaces, cgroups v2, multi-stage Dockerfiles, image layer optimization, Trivy security scans, and Docker Compose.',
    related_days: 'Day 37–42 (Week 7)',
    practical_evidence: 'Hardened Alpine microservices image under 50MB with non-root user 10001.',
    proficiency_level: 'Intermediate',
    proficiency_percentage: 75,
    learning_status: 'In Progress',
    primary_tools: ['Docker Engine 24+', 'Docker Compose', 'Trivy', 'dive', 'Alpine'],
  },
  {
    id: 'sk_k8s',
    name: 'Kubernetes (K8s) & Helm',
    category: 'Kubernetes',
    description: 'Cluster architecture, Pods, Deployments, ClusterIP/NodePort Services, Ingress NGINX, ConfigMaps, Secrets, and Helm packaging.',
    related_days: 'Day 49–54 (Week 9)',
    practical_evidence: 'Helm microservices chart with HPA autoscaling and rolling zero-downtime updates.',
    proficiency_level: 'Beginner',
    proficiency_percentage: 40,
    learning_status: 'Learning',
    primary_tools: ['Kubernetes 1.28+', 'kubectl', 'Helm v3', 'Minikube', 'Ingress NGINX'],
  },
  {
    id: 'sk_ansible',
    name: 'Ansible Configuration Management',
    category: 'Ansible',
    description: 'Agentless configuration management, dynamic AWS EC2 inventory, reusable roles, Jinja2 templates, and Ansible Vault.',
    related_days: 'Day 55–60 (Week 10)',
    practical_evidence: 'Idempotent Nginx provisioning role with dynamic AWS inventory.',
    proficiency_level: 'Basic',
    proficiency_percentage: 50,
    learning_status: 'Learning',
    primary_tools: ['Ansible 9+', 'Jinja2', 'Ansible Vault', 'ansible-lint', 'AWS EC2 Plugin'],
  },
  {
    id: 'sk_terraform',
    name: 'Terraform & Infrastructure as Code',
    category: 'Terraform',
    description: 'Declarative IaC, HCL resource graphs, remote S3 state backends, DynamoDB state locking, modules, and multi-env workspaces.',
    related_days: 'Day 61–66 (Week 11)',
    practical_evidence: 'Modular multi-tier AWS VPC codebase with S3 encrypted state and DynamoDB locks.',
    proficiency_level: 'Intermediate',
    proficiency_percentage: 65,
    learning_status: 'In Progress',
    primary_tools: ['Terraform 1.7+', 'HCL', 'AWS Provider', 'tfsec', 'S3 Backend'],
  },
  {
    id: 'sk_monitoring_sec',
    name: 'Monitoring, Observability & Security',
    category: 'Monitoring and Security',
    description: 'Prometheus metrics collection, Grafana dashboards, CloudWatch alarms, CIS benchmarks, and audit trail analysis.',
    related_days: 'Day 25–30 & Day 67–72 (Weeks 5 & 12)',
    practical_evidence: 'Prometheus ServiceMonitors, Grafana operational dashboard, CloudWatch alarms.',
    proficiency_level: 'Basic',
    proficiency_percentage: 45,
    learning_status: 'Learning',
    primary_tools: ['Prometheus', 'Grafana', 'CloudWatch', 'CloudTrail', 'Fail2ban', 'CIS Benchmarks'],
  },
];
