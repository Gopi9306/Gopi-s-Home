import {
  LearningTask,
  WeekPlan,
  PracticalLab,
  ProjectItem,
  SkillItem,
  NoteItem,
  ActivityItem
} from '../types';

export const IS_MOCK_DATA = true;
export const MOCK_DATA_NOTICE = "TEMPORARY MOCK DATA — VISUAL PROTOTYPE ONLY";

export const STUDENT_PROFILE = {
  name: "Gopinath",
  degree: "MCA (Master of Computer Applications)",
  targetRole: "Cloud Engineer / Junior DevOps Engineer",
  institution: "Department of Computer Applications",
  semester: "Semester 3",
  mentor: "Dr. K. Ramanathan (Professor & Systems Architect)",
  academicYear: "2026 - 2027",
  status: "Active Sprint",
};

export const DASHBOARD_STATS = {
  currentWeek: 4,
  currentDay: 24,
  totalWeeks: 12,
  totalDays: 84,
  completedDays: 24,
  currentStreakDays: 9,
  overallProgressPercent: 29, // 24 / 84 ≈ 28.5%
  labsCompleted: 14,
  labsTotal: 36,
  projectsActive: 2,
  projectsCompleted: 1,
  notesCount: 28,
  skillsTracked: 18,
};

export const TODAY_TASK: LearningTask = {
  id: "task-w04-d24",
  week: 4,
  day: 24,
  title: "AWS VPC Architecture with Terraform & S3 State Locking",
  domain: "IaC",
  estimatedMinutes: 90,
  difficulty: "Intermediate",
  status: "in_progress",
  overview: "Implement a production-ready AWS VPC module with public and private subnets across two Availability Zones, NAT Gateways, internet routing tables, and remote state persistence using Amazon S3 with DynamoDB state locking.",
  learningObjectives: [
    "Structure modular Terraform code using root and reusable child modules",
    "Configure secure S3 backend with AES-256 server-side encryption and versioning",
    "Create DynamoDB table schema for state file concurrency locks",
    "Deploy 2 Public Subnets, 2 Private Subnets, and resilient NAT Gateway topology",
    "Verify zero state drift using `terraform plan -detailed-exitcode`"
  ],
  handsOnLabRef: "LAB-TF-04: Resilient Multi-AZ VPC Automation",
  deliverable: "Terraform module pushed to Git repo with automated tfsec scan passing 100%",
  keyCommands: [
    "terraform init -backend-config=backend.hcl",
    "terraform fmt -check -recursive",
    "terraform plan -out=tfplan.binary",
    "terraform apply tfplan.binary"
  ],
  architectureDiagramNote: "2 AZs (us-east-1a / us-east-1b) · Public Subnet (IGW route) · Private Subnet (NAT GW route) · DynamoDB Lock Table"
};

export const UPCOMING_TASK: LearningTask = {
  id: "task-w04-d25",
  week: 4,
  day: 25,
  title: "Multi-Stage Docker Builds & Minimal Alpine Security Hardening",
  domain: "Containers",
  estimatedMinutes: 75,
  difficulty: "Intermediate",
  status: "pending",
  overview: "Optimize production Node.js and Go microservice container images using multi-stage compilation, non-root system users, dumb-init PID 1 management, and Trivy CVE scanning.",
  learningObjectives: [
    "Reduce production image footprints from 850MB to under 45MB",
    "Eliminate build tools and package caches from final runtime image layers",
    "Run processes under unprivileged UID 10001 with read-only root filesystems",
    "Integrate GitHub Actions container vulnerability gate with Trivy"
  ],
  handsOnLabRef: "LAB-DK-05: Distroless & Multi-Stage Image Hardening",
  deliverable: "Hardened Dockerfile with zero HIGH/CRITICAL vulnerabilities verified by Trivy",
  keyCommands: [
    "docker build --target builder -t app:cache .",
    "docker build -t app:hardened-v1 .",
    "trivy image --severity HIGH,CRITICAL app:hardened-v1"
  ]
};

export const RECENT_ACTIVITIES: ActivityItem[] = [
  {
    id: "act-1",
    timestamp: "Today · 02:45 PM",
    title: "Completed Practical Lab",
    type: "lab_completed",
    detail: "Configured Terraform remote backend with AWS S3 bucket and DynamoDB locking table."
  },
  {
    id: "act-2",
    timestamp: "Yesterday · 06:15 PM",
    title: "Engineering Note Published",
    type: "note_added",
    detail: "Documented 'CIDR Subnet Math Cheatsheet for AWS VPC Architecture' in personal knowledge base."
  },
  {
    id: "act-3",
    timestamp: "2 days ago",
    title: "Project Milestone Passed",
    type: "commit_pushed",
    detail: "Automated GitOps pipeline with GitHub Actions, pushing tagged artifacts to AWS ECR."
  },
  {
    id: "act-4",
    timestamp: "3 days ago",
    title: "Skill Proficiency Upgraded",
    type: "skill_leveled",
    detail: "Advanced 'Linux System Administration & Systemd' from Proficient to Advanced."
  }
];

export const WEEKS_CURRICULUM: WeekPlan[] = [
  {
    weekNumber: 1,
    title: "Linux Foundations & Shell Automation",
    theme: "Operating Systems & Core CLI",
    status: "completed",
    daysTotal: 7,
    daysCompleted: 7,
    summary: "Linux filesystem hierarchy, permissions, systemd service management, bash scripting, cron jobs, and SSH key hardening.",
    skillsGained: ["Linux CLI", "Bash Scripting", "Systemd", "File Permissions", "SSH Configuration"],
    days: [
      { day: 1, title: "Linux Shell Fundamentals & File Navigation", status: "completed", focus: "CLI Mastery" },
      { day: 2, title: "Permissions, Ownership, SUID/SGID & ACLs", status: "completed", focus: "Security" },
      { day: 3, title: "Process Management, Signals, top, htop, nice", status: "completed", focus: "Kernel/OS" },
      { day: 4, title: "Systemd Unit Files, Daemons & Journalctl", status: "completed", focus: "Service Control" },
      { day: 5, title: "Text Processing with sed, awk, grep, xargs", status: "completed", focus: "Automation" },
      { day: 6, title: "Bash Automation: Error Handling, Flags, Loggers", status: "completed", focus: "Scripting" },
      { day: 7, title: "Hands-on Linux Server Hardening Baseline", status: "completed", focus: "Capstone Lab" }
    ]
  },
  {
    weekNumber: 2,
    title: "Computer Networking & Cloud Protocols",
    theme: "OSI Layer 3-7, DNS, Subnets & TLS",
    status: "completed",
    daysTotal: 7,
    daysCompleted: 7,
    summary: "TCP/IP three-way handshakes, CIDR notation, subnet calculations, DNS record resolution, HTTP/2 & HTTP/3, and TLS certificate workflows.",
    skillsGained: ["IPv4 CIDR Subnetting", "DNS Routing", "TCP/IP Diagnostics", "Wireshark / tcpdump", "TLS / SSL"],
    days: [
      { day: 8, title: "OSI Model & TCP/IP Packet Encapsulation", status: "completed", focus: "Protocols" },
      { day: 9, title: "IPv4 Subnetting, Variable Length Subnet Masking", status: "completed", focus: "Network Design" },
      { day: 10, title: "DNS Hierarchy, TTLs, Route53 Record Types", status: "completed", focus: "Domain Routing" },
      { day: 11, title: "HTTP/1.1 vs HTTP/2, Headers, Status Codes", status: "completed", focus: "Web Architecture" },
      { day: 12, title: "TLS Handshake, Let's Encrypt & OpenSSL CLI", status: "completed", focus: "Cryptography" },
      { day: 13, title: "Network Troubleshooting: netstat, ss, curl, dig", status: "completed", focus: "Diagnostics" },
      { day: 14, title: "Practical Lab: Designing High-Availability Subnets", status: "completed", focus: "Architecture" }
    ]
  },
  {
    weekNumber: 3,
    title: "Git, Branching Models & CI/CD Pipelines",
    theme: "Version Control & Automation",
    status: "completed",
    daysTotal: 7,
    daysCompleted: 7,
    summary: "Git internals, rebase vs merge, trunk-based development, GitHub Actions workflows, secrets management, and automated test triggers.",
    skillsGained: ["Git Internals", "GitHub Actions", "Trunk-based Dev", "Automated Testing", "CI Runners"],
    days: [
      { day: 15, title: "Git DAG Architecture & Object Storage", status: "completed", focus: "Version Control" },
      { day: 16, title: "Interactive Rebase, Cherry-picking, Bisect", status: "completed", focus: "Git Mastery" },
      { day: 17, title: "GitHub Actions Workflow Syntax & Action Runners", status: "completed", focus: "CI/CD" },
      { day: 18, title: "Automated Linting, Unit Testing & Build Matrix", status: "completed", focus: "Quality Gates" },
      { day: 19, title: "Secrets Management & OIDC Authentication", status: "completed", focus: "Security" },
      { day: 20, title: "Semantic Versioning & Release Automation", status: "completed", focus: "Packaging" },
      { day: 21, title: "Pipeline Lab: Zero-Trust GitHub Actions Flow", status: "completed", focus: "Capstone Lab" }
    ]
  },
  {
    weekNumber: 4,
    title: "Infrastructure as Code with Terraform",
    theme: "Declarative Cloud Provisioning",
    status: "in_progress",
    daysTotal: 7,
    daysCompleted: 3,
    summary: "HCL syntax, provider configurations, variables, outputs, remote state backends, modularization, state manipulation, and Terraform Cloud.",
    skillsGained: ["HashiCorp HCL", "Terraform CLI", "AWS Provider", "Remote State (S3)", "Module Development"],
    days: [
      { day: 22, title: "Terraform Providers, HCL Syntax & Local State", status: "completed", focus: "Fundamentals" },
      { day: 23, title: "Variables, Locals, Dynamic Blocks & Functions", status: "completed", focus: "HCL Syntax" },
      { day: 24, title: "AWS VPC Architecture with Terraform & S3 State Locking", status: "in_progress", focus: "Today's Task" },
      { day: 25, title: "Terraform Child Modules & Structural Reusability", status: "pending", focus: "Modularization" },
      { day: 26, title: "State Import, Move, and Disaster Drift Resolution", status: "pending", focus: "State Surgery" },
      { day: 27, title: "Static Code Analysis with tfsec, checkov, tflint", status: "pending", focus: "IaC Security" },
      { day: 28, title: "Capstone Lab: Full AWS Multi-Tier Stack via IaC", status: "pending", focus: "Capstone Lab" }
    ]
  },
  {
    weekNumber: 5,
    title: "Containerization with Docker",
    theme: "Microservice Packaging & Run environments",
    status: "upcoming",
    daysTotal: 7,
    daysCompleted: 0,
    summary: "Linux cgroups, namespaces, Dockerfile optimization, multi-stage builds, rootless containers, Docker Compose, and registry publication.",
    skillsGained: ["Docker CLI", "Multi-stage Builds", "Docker Compose", "Container Security", "Image Optimization"],
    days: [
      { day: 29, title: "Container Internals: Namespaces & Cgroups", status: "pending", focus: "Architecture" },
      { day: 30, title: "Dockerfile Best Practices & Multi-Stage Builds", status: "pending", focus: "Optimization" },
      { day: 31, title: "Container Networking & Storage Volumes", status: "pending", focus: "Networking" },
      { day: 32, title: "Multi-Service Orchestration with Docker Compose", status: "pending", focus: "Development" },
      { day: 33, title: "Rootless Containers & Image Vulnerability Scans", status: "pending", focus: "Security" },
      { day: 34, title: "Publishing Artifacts to AWS ECR and GHCR", status: "pending", focus: "Distribution" },
      { day: 35, title: "Lab: Production Microservices Containerization", status: "pending", focus: "Capstone Lab" }
    ]
  },
  {
    weekNumber: 6,
    title: "Kubernetes Core Architecture & Workloads",
    theme: "Container Orchestration",
    status: "upcoming",
    daysTotal: 7,
    daysCompleted: 0,
    summary: "Control plane components, etcd, kube-apiserver, kubelet, Pods, ReplicaSets, Deployments, Services, and ConfigMaps/Secrets.",
    skillsGained: ["kubectl", "Pod Lifecycle", "Deployments", "Cluster Networking", "ConfigMaps"],
    days: [
      { day: 36, title: "K8s Control Plane & Node Worker Architecture", status: "pending", focus: "Architecture" },
      { day: 37, title: "Pods, ReplicaSets, and Rolling Update Deployments", status: "pending", focus: "Workloads" },
      { day: 38, title: "Services (ClusterIP, NodePort, LoadBalancer)", status: "pending", focus: "Networking" },
      { day: 39, title: "Storage: StorageClasses, PVs, and PVCs", status: "pending", focus: "Storage" },
      { day: 40, title: "ConfigMaps, Secrets & Environment Injection", status: "pending", focus: "Config" },
      { day: 41, title: "Liveness, Readiness, and Startup Health Probes", status: "pending", focus: "Reliability" },
      { day: 42, title: "Lab: Deploying Resilient Cluster on Minikube/Kind", status: "pending", focus: "Capstone Lab" }
    ]
  },
  {
    weekNumber: 7,
    title: "Kubernetes Ingress, Helm & Package Management",
    theme: "Production Cluster Operations",
    status: "upcoming",
    daysTotal: 7,
    daysCompleted: 0,
    summary: "Ingress controllers (Nginx/Traefik), cert-manager, Helm templating, charts packaging, resource limits, and Horizontal Pod Autoscalers.",
    skillsGained: ["Helm 3", "Ingress Nginx", "cert-manager", "HPA Autoscaling", "Resource Quotas"],
    days: [
      { day: 43, title: "Ingress Controllers & Path-Based Routing", status: "pending", focus: "Routing" },
      { day: 44, title: "Automated TLS Certificates with cert-manager", status: "pending", focus: "Security" },
      { day: 45, title: "Helm 3 Architecture & Chart Directory Structure", status: "pending", focus: "Packaging" },
      { day: 46, title: "Go Templating, Values Overrides & Dependencies", status: "pending", focus: "Templating" },
      { day: 47, title: "Resource Requests, Limits & QoS Classes", status: "pending", focus: "Performance" },
      { day: 48, title: "Horizontal Pod Autoscaler (HPA) & Metrics Server", status: "pending", focus: "Autoscaling" },
      { day: 49, title: "Lab: Production Helm Chart Deployment with HPA", status: "pending", focus: "Capstone Lab" }
    ]
  },
  {
    weekNumber: 8,
    title: "AWS Core Cloud Engineering",
    theme: "Cloud Provider Competency",
    status: "upcoming",
    daysTotal: 7,
    daysCompleted: 0,
    summary: "Amazon EC2, Auto Scaling Groups, Application Load Balancers, S3 Lifecycle Policies, RDS Multi-AZ, and Amazon ECS.",
    skillsGained: ["Amazon EC2", "AWS ALB", "Amazon RDS", "Amazon ECS / Fargate", "AWS CloudWatch"],
    days: [
      { day: 50, title: "EC2 Instance Types, AMIs & User Data Scripts", status: "pending", focus: "Compute" },
      { day: 51, title: "Application Load Balancer & Target Groups", status: "pending", focus: "Traffic Routing" },
      { day: 52, title: "Auto Scaling Groups & Dynamic Scaling Policies", status: "pending", focus: "Scalability" },
      { day: 53, title: "Amazon S3 Storage Classes, Policies & Encryption", status: "pending", focus: "Storage" },
      { day: 54, title: "Amazon RDS Multi-AZ, Read Replicas & Subnet Groups", status: "pending", focus: "Databases" },
      { day: 55, title: "Serverless Containers with AWS ECS and Fargate", status: "pending", focus: "Containers" },
      { day: 56, title: "Lab: 3-Tier Enterprise Web Architecture on AWS", status: "pending", focus: "Capstone Lab" }
    ]
  },
  {
    weekNumber: 9,
    title: "Cloud Security, IAM & Zero-Trust Governance",
    theme: "Enterprise Security & Compliance",
    status: "upcoming",
    daysTotal: 7,
    daysCompleted: 0,
    summary: "AWS IAM policies, roles, cross-account delegation, HashiCorp Vault, AWS Secrets Manager, and principle of least privilege.",
    skillsGained: ["AWS IAM", "HashiCorp Vault", "KMS Encryption", "Secrets Manager", "Least Privilege"],
    days: [
      { day: 57, title: "IAM Deep Dive: Policy Evaluation Logic & Conditions", status: "pending", focus: "Access Control" },
      { day: 58, title: "IAM Roles for EC2, Lambda & GitHub OIDC", status: "pending", focus: "Federation" },
      { day: 59, title: "AWS KMS Key Policies, Symmetric vs Asymmetric", status: "pending", focus: "Encryption" },
      { day: 60, title: "HashiCorp Vault: Dynamic Secrets & Transit Engine", status: "pending", focus: "Secret Mgt" },
      { day: 61, title: "AWS Secrets Manager & Automatic Rotation Lambdas", status: "pending", focus: "Rotation" },
      { day: 62, title: "AWS Security Hub, GuardDuty & CloudTrail Auditing", status: "pending", focus: "Compliance" },
      { day: 63, title: "Lab: Zero-Trust IAM Architecture & Automated Audit", status: "pending", focus: "Capstone Lab" }
    ]
  },
  {
    weekNumber: 10,
    title: "Observability, Telemetry & Site Reliability",
    theme: "Metrics, Logs, Traces & Incident Response",
    status: "upcoming",
    daysTotal: 7,
    daysCompleted: 0,
    summary: "Prometheus metrics collection, PromQL, Grafana dashboarding, OpenTelemetry, ELK/Loki log aggregation, and SLO/SLI design.",
    skillsGained: ["Prometheus", "Grafana", "PromQL", "OpenTelemetry", "Loki Log Aggregation"],
    days: [
      { day: 64, title: "The 3 Pillars of Observability: Metrics, Logs, Traces", status: "pending", focus: "Principles" },
      { day: 65, title: "Prometheus Architecture, Exporters, and PromQL", status: "pending", focus: "Metrics" },
      { day: 66, title: "Grafana Dashboards, Alerting Rules, and Webhooks", status: "pending", focus: "Visualization" },
      { day: 67, title: "Distributed Tracing with OpenTelemetry & Jaeger", status: "pending", focus: "Tracing" },
      { day: 68, title: "Centralized Logging with Grafana Loki & Promtail", status: "pending", focus: "Logging" },
      { day: 69, title: "Defining SLIs, SLOs, and Error Budgets for Cloud Apps", status: "pending", focus: "SRE" },
      { day: 70, title: "Lab: Complete Cloud Monitoring & Automated Alerting", status: "pending", focus: "Capstone Lab" }
    ]
  },
  {
    weekNumber: 11,
    title: "GitOps, ArgoCD & Progressive Delivery",
    theme: "Automated Continuous Deployment",
    status: "upcoming",
    daysTotal: 7,
    daysCompleted: 0,
    summary: "GitOps principles, ArgoCD reconciliation loops, application manifests, Canary deployments with Argo Rollouts, and automated rollbacks.",
    skillsGained: ["ArgoCD", "GitOps", "Argo Rollouts", "Canary Deployments", "Automated Rollbacks"],
    days: [
      { day: 71, title: "GitOps Philosophy: Declarative Desired vs Actual State", status: "pending", focus: "Architecture" },
      { day: 72, title: "ArgoCD Installation, Cluster Registration & RBAC", status: "pending", focus: "Setup" },
      { day: 73, title: "ArgoCD Applications & Multi-Environment Sync Waves", status: "pending", focus: "Pipelines" },
      { day: 74, title: "Progressive Delivery: Canary vs Blue-Green Strategies", status: "pending", focus: "Delivery" },
      { day: 75, title: "Argo Rollouts with Prometheus Metric Analysis", status: "pending", focus: "Automated Verification" },
      { day: 76, title: "Drift Detection, Automated Self-Healing & Alerting", status: "pending", focus: "Reliability" },
      { day: 77, title: "Lab: End-to-End GitOps Continuous Delivery Pipeline", status: "pending", focus: "Capstone Lab" }
    ]
  },
  {
    weekNumber: 12,
    title: "Capstone Project: Production Cloud Platform",
    theme: "Portfolio & Real-World Synthesis",
    status: "upcoming",
    daysTotal: 7,
    daysCompleted: 0,
    summary: "Complete integration of AWS VPC, Terraform, Kubernetes EKS, GitHub Actions CI, ArgoCD GitOps, Prometheus observability, and automated disaster recovery.",
    skillsGained: ["Cloud Architecture", "Production DevOps", "Portfolio Defense", "Disaster Recovery", "System Design"],
    days: [
      { day: 78, title: "Architecture Blueprint Review & Threat Modeling", status: "pending", focus: "Design" },
      { day: 79, title: "Terraform Multi-Region Foundation & Remote State", status: "pending", focus: "IaC" },
      { day: 80, title: "EKS Cluster Provisioning with Managed Node Groups", status: "pending", focus: "Compute" },
      { day: 81, title: "Ingress, TLS, DNS & Service Mesh Integration", status: "pending", focus: "Networking" },
      { day: 82, title: "GitOps Deployment of Microservices Stack", status: "pending", focus: "CI/CD" },
      { day: 83, title: "Observability Verification & Load Testing", status: "pending", focus: "Testing" },
      { day: 84, title: "Final Evaluation & Professor Technical Defense", status: "pending", focus: "Defense" }
    ]
  }
];

export const PRACTICAL_LABS: PracticalLab[] = [
  {
    id: "LAB-AWS-01",
    title: "High-Availability VPC with Public & Private Subnets",
    category: "AWS",
    duration: "45 mins",
    level: "Fundamentals",
    status: "completed",
    description: "Design and implement a multi-AZ VPC featuring Internet Gateways, NAT Gateways, route tables, and strict network ACLs.",
    stepsCount: 6,
    cloudServices: ["Amazon VPC", "Subnets", "Internet Gateway", "NAT Gateway", "Route Tables"],
    verificationCriteria: "Instance in private subnet reaches internet via NAT GW without external ingress.",
    githubRepoUrl: "https://github.com/mock-gopi/aws-vpc-baseline"
  },
  {
    id: "LAB-TF-04",
    title: "Resilient Multi-AZ VPC Automation with Terraform",
    category: "Terraform",
    duration: "60 mins",
    level: "Intermediate",
    status: "in_progress",
    description: "Declarative infrastructure provisioning using HashiCorp Terraform with S3 remote state and DynamoDB lock concurrency control.",
    stepsCount: 8,
    cloudServices: ["AWS S3", "AWS DynamoDB", "Terraform Cloud", "AWS IAM"],
    verificationCriteria: "Terraform state locks during concurrent applies; zero drift upon plan execution.",
    githubRepoUrl: "https://github.com/mock-gopi/terraform-aws-architecture"
  },
  {
    id: "LAB-DK-02",
    title: "Production Docker Multi-Stage Build & Hardening",
    category: "Docker",
    duration: "40 mins",
    level: "Fundamentals",
    status: "completed",
    description: "Build an ultra-lean 25MB Go microservice container using multi-stage builds, non-root users, and vulnerability scans.",
    stepsCount: 5,
    cloudServices: ["Docker Engine", "Alpine Linux", "Trivy", "GHCR"],
    verificationCriteria: "Image scan returns 0 CVEs; unprivileged user executes cleanly.",
    githubRepoUrl: "https://github.com/mock-gopi/docker-hardening-lab"
  },
  {
    id: "LAB-K8S-01",
    title: "Zero-Downtime Rolling Updates on Kubernetes",
    category: "Kubernetes",
    duration: "60 mins",
    level: "Intermediate",
    status: "ready",
    description: "Configure Kubernetes Deployments with maxSurge and maxUnavailable constraints, readiness probes, and graceful termination hooks.",
    stepsCount: 7,
    cloudServices: ["Kubernetes", "Minikube", "kubectl", "CoreDNS"],
    verificationCriteria: "Continuous curl test maintains 200 OK during simultaneous rolling release.",
    githubRepoUrl: "https://github.com/mock-gopi/k8s-zero-downtime"
  },
  {
    id: "LAB-CICD-03",
    title: "Automated GitHub Actions CI/CD to AWS ECS",
    category: "CI/CD",
    duration: "75 mins",
    level: "Production Grade",
    status: "ready",
    description: "Build end-to-end pipeline: trigger on PR merge, run security linter, push to Amazon ECR, update ECS task definitions.",
    stepsCount: 9,
    cloudServices: ["GitHub Actions", "Amazon ECR", "Amazon ECS", "AWS Secrets"],
    verificationCriteria: "Deployment completes automatically without manual credentials.",
    githubRepoUrl: "https://github.com/mock-gopi/github-actions-ecs"
  },
  {
    id: "LAB-LX-01",
    title: "Linux Systemd Daemon & Automated Journalctl Backup",
    category: "Linux",
    duration: "35 mins",
    level: "Fundamentals",
    status: "completed",
    description: "Create custom systemd service units, timer triggers, logrotate configurations, and automated encrypted backups to S3.",
    stepsCount: 5,
    cloudServices: ["Ubuntu Linux", "Systemd", "Bash", "AWS CLI"],
    verificationCriteria: "Systemd daemon recovers automatically on crash; logs rotate daily.",
    githubRepoUrl: "https://github.com/mock-gopi/linux-systemd-ops"
  }
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "PROJ-01",
    title: "Automated Multi-Region Cloud Infrastructure (Terraform)",
    category: "Cloud Infrastructure",
    status: "In Progress",
    completionPercentage: 70,
    techStack: ["Terraform", "AWS", "GitHub Actions", "tflint", "checkov"],
    description: "Enterprise modular Terraform configuration provisioning a resilient multi-tier AWS environment across 2 regions with automated security compliance scanning.",
    architectureHighlights: [
      "Custom reusable VPC, ALB, and Auto-Scaling Group modules",
      "S3 backend with KMS customer-managed keys and DynamoDB state locks",
      "Automated CI linting and security scans on every pull request",
      "Disaster recovery ready with secondary region failover definitions"
    ],
    githubUrl: "https://github.com/mock-gopi/aws-iac-platform",
    liveDemoUrl: "https://architecture.gopi.cloud.mock"
  },
  {
    id: "PROJ-02",
    title: "GitOps-Driven Microservices Deployment with ArgoCD",
    category: "GitOps",
    status: "Planned",
    completionPercentage: 15,
    techStack: ["Kubernetes", "Helm", "ArgoCD", "Prometheus", "Docker"],
    description: "Declarative GitOps deployment platform synchronizing application state between a Git repository and a production Kubernetes cluster with canary releases.",
    architectureHighlights: [
      "Single source of truth in Git repository for all cluster manifests",
      "ArgoCD reconciliation loop ensuring zero configuration drift",
      "Canary progressive delivery with automatic rollback upon elevated HTTP 5xx errors",
      "Automated Helm chart packaging with SemVer releases"
    ],
    githubUrl: "https://github.com/mock-gopi/gitops-argocd-platform"
  },
  {
    id: "PROJ-03",
    title: "Linux Server Hardening & Observability Stack",
    category: "Automated Pipeline",
    status: "Completed",
    completionPercentage: 100,
    techStack: ["Ubuntu", "Ansible", "Prometheus", "Grafana", "Node Exporter"],
    description: "Automated baseline hardening playbook that applies CIS Benchmarks to fresh Linux servers, configures UFW firewalls, and deploys the Prometheus monitoring stack.",
    architectureHighlights: [
      "Ansible automation executing 42 hardening checkpoints",
      "Strict SSH key-only authentication with non-standard ports",
      "Prometheus Node Exporter streaming metrics to centralized Grafana",
      "Automated alerts for disk pressure, memory leaks, and failed logins"
    ],
    githubUrl: "https://github.com/mock-gopi/linux-hardening-ansible"
  }
];

export const SKILLS_MATRIX: SkillItem[] = [
  {
    id: "sk-1",
    name: "Amazon Web Services (AWS)",
    category: "Cloud Platforms",
    proficiency: 78,
    level: "Proficient",
    evidenceCount: 9,
    primaryTools: ["VPC", "EC2", "S3", "IAM", "ALB", "ECS"]
  },
  {
    id: "sk-2",
    name: "Infrastructure as Code (Terraform)",
    category: "Infrastructure as Code",
    proficiency: 82,
    level: "Advanced",
    evidenceCount: 11,
    primaryTools: ["HCL", "Terraform CLI", "Remote State", "tfsec", "Modules"]
  },
  {
    id: "sk-3",
    name: "Docker & Container Security",
    category: "Containers & Orchestration",
    proficiency: 85,
    level: "Advanced",
    evidenceCount: 14,
    primaryTools: ["Dockerfile", "Multi-stage", "Compose", "Trivy", "ECR"]
  },
  {
    id: "sk-4",
    name: "Kubernetes (K8s)",
    category: "Containers & Orchestration",
    proficiency: 65,
    level: "Learning",
    evidenceCount: 6,
    primaryTools: ["kubectl", "Pods", "Deployments", "Services", "Minikube"]
  },
  {
    id: "sk-5",
    name: "CI/CD & GitHub Actions",
    category: "CI/CD & GitOps",
    proficiency: 80,
    level: "Proficient",
    evidenceCount: 10,
    primaryTools: ["Workflows", "Runners", "Matrix Builds", "OIDC", "Secrets"]
  },
  {
    id: "sk-6",
    name: "Linux Systems & Bash Automation",
    category: "Linux & Systems",
    proficiency: 90,
    level: "Advanced",
    evidenceCount: 18,
    primaryTools: ["Bash", "Systemd", "Cron", "SSH", "sed/awk", "Ubuntu"]
  },
  {
    id: "sk-7",
    name: "Computer Networking & Protocols",
    category: "Networking & Security",
    proficiency: 75,
    level: "Proficient",
    evidenceCount: 8,
    primaryTools: ["TCP/IP", "DNS", "CIDR", "TLS/SSL", "HTTP/2", "Wireshark"]
  },
  {
    id: "sk-8",
    name: "Observability (Prometheus & Grafana)",
    category: "Networking & Security",
    proficiency: 58,
    level: "Learning",
    evidenceCount: 4,
    primaryTools: ["PromQL", "Grafana", "Node Exporter", "Alertmanager"]
  }
];

export const NOTES_COLLECTION: NoteItem[] = [
  {
    id: "note-01",
    title: "AWS VPC Architecture & Subnet Math Blueprint",
    category: "Architecture",
    lastModified: "Today at 11:30 AM",
    readTime: "4 min read",
    summary: "Standard formulas for /16 VPC allocation into /24 public and private subnets across multi-AZ setups.",
    tags: ["AWS", "VPC", "Networking", "Subnets"],
    contentSnippet: "CIDR calculation rule: 10.0.0.0/16 yields 65,536 total IPs. Splitting into /24 allows 256 IPs per subnet (251 usable after AWS reserves 5 IPs: network, router, DNS, future use, broadcast)."
  },
  {
    id: "note-02",
    title: "Terraform Production Patterns & Anti-Patterns",
    category: "Cheatsheets",
    lastModified: "Yesterday",
    readTime: "6 min read",
    summary: "Summary of clean module designs, avoiding hardcoded values, and state lock conflict management.",
    tags: ["Terraform", "IaC", "Best Practices"],
    contentSnippet: "Always pin provider versions using ~> operator. Never commit .terraform directory or terraform.tfstate to Git. Use S3 bucket with versioning enabled and DynamoDB for mutex locking."
  },
  {
    id: "note-03",
    title: "Essential Linux CLI Diagnostics Commands",
    category: "Commands",
    lastModified: "Nov 26, 2026",
    readTime: "3 min read",
    summary: "Curated commands for real-time CPU, memory, socket, and disk I/O investigation.",
    tags: ["Linux", "CLI", "Troubleshooting", "DevOps"],
    contentSnippet: "Network sockets: `ss -tulpn` | Real-time I/O: `iostat -xz 1` | Memory breakdown: `free -h` | DNS resolution path: `dig +trace domain.com`"
  },
  {
    id: "note-04",
    title: "Docker Image Hardening Checklist (CIS Benchmarks)",
    category: "Cheatsheets",
    lastModified: "Nov 24, 2026",
    readTime: "5 min read",
    summary: "Standard 8-step protocol for packaging production microservices safely before deployment.",
    tags: ["Docker", "Security", "Containers"],
    contentSnippet: "1. Use minimal base images (distroless or alpine). 2. Create non-root user. 3. Avoid copying .git and unnecessary secrets. 4. Pin package versions. 5. Scan image with Trivy."
  }
];

export const PROFESSOR_REVIEWS = [
  {
    id: "rev-01",
    studentName: "Gopinath",
    course: "MCA CS - Cloud & DevOps Track",
    submissionDate: "2026-11-28",
    assignment: "Week 3 Capstone: CI/CD Pipeline Automation",
    grade: "A (96/100)",
    status: "Approved",
    comment: "Impressive implementation of GitHub Actions with OIDC keyless authentication to AWS. Ensure tfsec step fails the pipeline on high-risk misconfigurations in Week 4.",
    reviewer: "Dr. K. Ramanathan"
  },
  {
    id: "rev-02",
    studentName: "Gopinath",
    course: "MCA CS - Cloud & DevOps Track",
    submissionDate: "2026-11-21",
    assignment: "Week 2 Capstone: Subnet Topology & CIDR Planning",
    grade: "A+ (98/100)",
    status: "Approved",
    comment: "Excellent subnet boundary design. The NAT Gateway isolation across two AZs satisfies enterprise high-availability standards.",
    reviewer: "Dr. K. Ramanathan"
  }
];
