export interface DayCurriculumItem {
  dayNumber: number; // 1..6
  globalDayNumber: number; // 1..72
  title: string;
  focusArea: string;
  learningObjective: string;
  practicalExercise: string;
  miniProject: string;
  keyCommands: string[];
  resources: Array<{ title: string; type: string; url: string }>;
}

export interface WeekCurriculumItem {
  weekNumber: number; // 1..12
  title: string;
  theme: string;
  summary: string;
  weeklyProjectTitle: string;
  weeklyProjectDesc: string;
  weeklyAssessmentTitle: string;
  days: DayCurriculumItem[];
}

export const CURRICULUM_72_DAYS: WeekCurriculumItem[] = [
  // ============================================================================
  // WEEK 1: Linux System Administration
  // ============================================================================
  {
    weekNumber: 1,
    title: "Linux System Administration",
    theme: "Operating Systems, POSIX Architecture, Storage & Security Hardening",
    summary: "Deep dive into Linux OS architecture, POSIX filesystem standards, systemd unit definitions, user/group security boundaries, disk partitioning, and SSH security baselines.",
    weeklyProjectTitle: "Automated Linux Server Security & Hardening Playbook",
    weeklyProjectDesc: "Develop a robust automated shell baseline enforcing CIS Linux Benchmarks, SSH key bastions, UFW firewall rules, and automated fail2ban telemetry.",
    weeklyAssessmentTitle: "Linux Architecture & Systems Administration Practical Exam",
    days: [
      {
        dayNumber: 1,
        globalDayNumber: 1,
        title: "Linux Kernel, Shell Hierarchy & POSIX Filesystem Navigation",
        focusArea: "OS Architecture & Virtual Filesystems",
        learningObjective: "Understand Linux kernel boot phases, ring 0/3 privilege separation, and navigation of virtual filesystems (/proc, /sys, /dev).",
        practicalExercise: "Inspect running kernel parameters using sysctl and parse /proc/cpuinfo, /proc/meminfo, and /proc/sys/net/ipv4.",
        miniProject: "Shell script that extracts system virtualization type and hardware telemetry from /sys and /proc.",
        keyCommands: ["uname -a", "ls -l /proc/$$", "sysctl -a | grep ip_forward", "df -Th"],
        resources: [
          { title: "POSIX Filesystem Hierarchy Standard (FHS 3.0)", type: "documentation", url: "https://refspecs.linuxfoundation.org/FHS_3.0/fhs-3.0.html" },
          { title: "Linux Kernel Architecture Deep Dive", type: "article", url: "https://kernel.org/doc/html/latest/" }
        ]
      },
      {
        dayNumber: 2,
        globalDayNumber: 2,
        title: "Permissions, Ownership, Sticky Bits, SUID/SGID & POSIX ACLs",
        focusArea: "Access Control & Filesystem Security",
        learningObjective: "Master octal and symbolic permission modes, SUID/SGID security risks, sticky bits on shared directories, and fine-grained POSIX Access Control Lists.",
        practicalExercise: "Create a shared collaboration directory with SGID and sticky bit; configure granular user read/write access via setfacl.",
        miniProject: "Audit script that scans the filesystem for dangerous world-writable SUID binaries (e.g. find / -perm -4000).",
        keyCommands: ["chmod 2775 /shared", "chmod +t /shared", "setfacl -m u:deployer:rwx /var/www", "getfacl /var/www"],
        resources: [
          { title: "Linux File Permissions & ACL Guide", type: "documentation", url: "https://wiki.archlinux.org/title/Access_Control_Lists" },
          { title: "SUID/SGID Privilege Escalation Vectors", type: "cheatsheet", url: "https://gtfobins.github.io/" }
        ]
      },
      {
        dayNumber: 3,
        globalDayNumber: 3,
        title: "Process Management, Kernel Signals, Job Control & Telemetry",
        focusArea: "Process Lifecycle & Resource Accounting",
        learningObjective: "Inspect process trees, understand POSIX signals (SIGTERM 15, SIGKILL 9, SIGHUP 1), nice/renice CPU scheduling, and background job states.",
        practicalExercise: "Launch background synthetic CPU workload; trace state transitions, adjust scheduling priority with nice, and handle graceful SIGTERM trapping.",
        miniProject: "Daemon monitoring script that checks memory thresholds and sends graceful SIGHUP reloads to worker processes.",
        keyCommands: ["ps aux --forest", "kill -15 <pid>", "nice -n 10 ./task.sh", "htop -u gopi"],
        resources: [
          { title: "The Linux Process Lifecycle", type: "article", url: "https://man7.org/linux/man-pages/man7/signal.7.html" }
        ]
      },
      {
        dayNumber: 4,
        globalDayNumber: 4,
        title: "Systemd Service Architecture, Custom Unit Files & Journalctl",
        focusArea: "Init Systems & Service Daemons",
        learningObjective: "Configure systemd service, timer, and socket units; manage dependencies (After, Requires), restart policies, and troubleshoot via journalctl.",
        practicalExercise: "Write and register a custom systemd unit for a background Go service with Restart=on-failure and standard logging.",
        miniProject: "Automated log auditing tool querying journalctl for system errors and failed authentication attempts.",
        keyCommands: ["systemctl daemon-reload", "systemctl status custom.service", "journalctl -u custom.service -f -n 50"],
        resources: [
          { title: "Systemd Unit File Directives Guide", type: "documentation", url: "https://www.freedesktop.org/software/systemd/man/systemd.service.html" }
        ]
      },
      {
        dayNumber: 5,
        globalDayNumber: 5,
        title: "Linux Storage Management, LVM, Disks & Filesystems",
        focusArea: "Storage Infrastructure & Volume Expansion",
        learningObjective: "Partition block devices with fdisk/parted; create ext4 and XFS filesystems; configure Logical Volume Management (PV, VG, LV) and /etc/fstab mounts.",
        practicalExercise: "Create physical volume, volume group, and dynamic logical volume; format as ext4 and expand filesystem dynamically online.",
        miniProject: "Automated disk health monitor verifying inode usage and generating /etc/fstab verification reports.",
        keyCommands: ["lsblk -f", "pvcreate /dev/sdb", "vgcreate vg_data /dev/sdb", "lvextend -L +10G -r /dev/vg_data/lv_app"],
        resources: [
          { title: "Red Hat Enterprise LVM Architecture Guide", type: "documentation", url: "https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/" }
        ]
      },
      {
        dayNumber: 6,
        globalDayNumber: 6,
        title: "Linux Security Hardening, Fail2ban, SSH Key Bastions & Auditd",
        focusArea: "Host Defense & System Auditing",
        learningObjective: "Enforce SSH key-only Ed25519 authentication, disable root login, deploy Fail2ban intrusion prevention, and configure UFW firewall rules.",
        practicalExercise: "Configure hardened /etc/ssh/sshd_config; deploy fail2ban jail against brute force attempts; verify UFW active rules.",
        miniProject: "Linux CIS benchmark compliance checking script scanning SSH configurations and open ports.",
        keyCommands: ["ssh-keygen -t ed25519", "ufw default deny incoming", "ufw allow 22/tcp", "fail2ban-client status sshd"],
        resources: [
          { title: "CIS Ubuntu Linux Benchmark Specifications", type: "documentation", url: "https://www.cisecurity.org/benchmark/ubuntu_linux" }
        ]
      }
    ]
  },

  // ============================================================================
  // WEEK 2: Networking and Bash Automation
  // ============================================================================
  {
    weekNumber: 2,
    title: "Networking and Bash Automation",
    theme: "OSI Layer 3-7, Subnets, DNS, TLS Protocols & Automated Shell Scripting",
    summary: "Master computer networking fundamentals for cloud engineers: IPv4 CIDR partitioning, TCP/IP handshakes, DNS records, TLS cryptography, and advanced production-grade Bash automation.",
    weeklyProjectTitle: "Cloud Network Diagnostic & Automated Remote Backup Suite",
    weeklyProjectDesc: "Build an automated Bash utility suite with error trapping (set -euo pipefail), CLI flag parsing, network health checks, and remote encrypted S3 backups.",
    weeklyAssessmentTitle: "Cloud Networking & Shell Scripting Certification Assessment",
    days: [
      {
        dayNumber: 1,
        globalDayNumber: 7,
        title: "OSI Layer 3-7 Architecture, TCP 3-Way Handshake & Packet Capture",
        focusArea: "Networking Protocols & Packet Flow",
        learningObjective: "Analyze packet headers, understand SYN, SYN-ACK, ACK connection establishment, TCP flags, and capture live network traffic with tcpdump.",
        practicalExercise: "Capture live HTTP vs HTTPS handshakes with tcpdump and inspect TCP flags and sequence numbers.",
        miniProject: "Shell script that analyzes tcpdump output to detect unusual SYN flooding patterns.",
        keyCommands: ["tcpdump -nn -i eth0 port 80 or port 443", "ss -tulwn", "ip link show"],
        resources: [
          { title: "RFC 793: Transmission Control Protocol", type: "documentation", url: "https://www.rfc-editor.org/rfc/rfc793" }
        ]
      },
      {
        dayNumber: 2,
        globalDayNumber: 8,
        title: "IPv4 CIDR Subnetting, VLSM, Routing Tables & Default Gateways",
        focusArea: "Subnet Math & Routing Architecture",
        learningObjective: "Perform variable-length subnet calculations (/16 to /28), understand network/broadcast boundaries, and manage Linux kernel routing tables.",
        practicalExercise: "Design a 4-tier cloud subnet scheme (Public, App, Database, Cache) from a parent 10.0.0.0/16 VPC block.",
        miniProject: "Bash subnet calculator CLI that accepts a CIDR block and prints usable host ranges and broadcast addresses.",
        keyCommands: ["ip route show", "ipcalc 192.168.1.0/26", "route -n"],
        resources: [
          { title: "RFC 1918: Address Allocation for Private Internets", type: "documentation", url: "https://www.rfc-editor.org/rfc/rfc1918" }
        ]
      },
      {
        dayNumber: 3,
        globalDayNumber: 9,
        title: "DNS Resolution Architecture, Records (A, CNAME, MX, TXT) & Diagnostics",
        focusArea: "Domain Name Systems & Query Troubleshooting",
        learningObjective: "Trace iterative vs recursive DNS queries, root nameservers, TLDs, authoritative servers, TTL caching, and diagnose resolution issues with dig.",
        practicalExercise: "Query global DNS records using dig +trace; test authoritative response times and inspect DNS SOA serial updates.",
        miniProject: "Automated DNS health audit script verifying propagation across Google (8.8.8.8) and Cloudflare (1.1.1.1) resolvers.",
        keyCommands: ["dig +trace gopishome.internal", "dig A @1.1.1.1 example.com", "nslookup -type=mx google.com"],
        resources: [
          { title: "RFC 1035: Domain Implementation & Specification", type: "documentation", url: "https://www.rfc-editor.org/rfc/rfc1035" }
        ]
      },
      {
        dayNumber: 4,
        globalDayNumber: 10,
        title: "Application Protocols: HTTP/1.1 vs HTTP/2/3, TLS 1.3 & OpenSSL",
        focusArea: "Web Protocols & Cryptographic Certificates",
        learningObjective: "Understand multiplexing, stream prioritization, SSL/TLS handshake negotiations, symmetric AES-GCM session keys, and OpenSSL CLI tooling.",
        practicalExercise: "Generate a custom 4096-bit RSA certificate authority, sign an x509 server certificate with SAN extensions, and verify with openssl verify.",
        miniProject: "SSL/TLS expiry verification CLI script alerting on certificates expiring within 14 days.",
        keyCommands: ["openssl req -x509 -newkey rsa:4096 -keyout server.key -out server.crt -days 365", "openssl s_client -connect google.com:443 -tls1_3"],
        resources: [
          { title: "OpenSSL Command-Line Reference Guide", type: "documentation", url: "https://www.openssl.org/docs/" }
        ]
      },
      {
        dayNumber: 5,
        globalDayNumber: 11,
        title: "Advanced Bash Automation: Error Trapping, Options & Text Processing",
        focusArea: "Production Shell Scripting Patterns",
        learningObjective: "Write robust production shell scripts with `set -euo pipefail`, trap ERR/EXIT signals, pass CLI flags with getopts, and parse files with sed and awk.",
        practicalExercise: "Construct a modular Bash script that parses web server access logs, aggregates HTTP 5xx errors by IP, and prints tabular reports.",
        miniProject: "Log aggregation CLI utility with colored ANSI status outputs and strict trap error handling.",
        keyCommands: ["set -euo pipefail", "trap 'echo Error on line $LINENO' ERR", "awk '{print $1, $9}' access.log | sort | uniq -c"],
        resources: [
          { title: "Google Shell Style Guide", type: "documentation", url: "https://google.github.io/styleguide/shellguide.html" }
        ]
      },
      {
        dayNumber: 6,
        globalDayNumber: 12,
        title: "Automated Server Backup & Log Rotation Script with Remote Sync",
        focusArea: "Production Automation & Reliability",
        learningObjective: "Build an automated disaster-recovery backup script using tar with gzip compression, SHA-256 verification, log rotation, and remote SCP/rsync transfers.",
        practicalExercise: "Deploy automated daily cron job that backs up /etc and /var/log, validates checksum integrity, and prunes archives older than 7 days.",
        miniProject: "Comprehensive server maintenance cron script with Slack notification webhooks.",
        keyCommands: ["tar -czvf /backup/etc_$(date +%F).tar.gz /etc", "sha256sum -c backup.sha256", "crontab -e"],
        resources: [
          { title: "Linux Crontab Best Practices", type: "cheatsheet", url: "https://crontab.guru/" }
        ]
      }
    ]
  },

  // ============================================================================
  // WEEK 3: Python Infrastructure Automation
  // ============================================================================
  {
    weekNumber: 3,
    title: "Python Infrastructure Automation",
    theme: "Python for DevOps, OS Automation, REST APIs & Cloud SDKs",
    summary: "Leverage Python as an infrastructure automation engine: pathlib, subprocess process management, REST API orchestration, Boto3 AWS SDK programming, and automated testing.",
    weeklyProjectTitle: "Cloud Infrastructure Auditor & Cost Profiler in Python",
    weeklyProjectDesc: "Build a modular Python CLI using Click and Boto3 that audits unattached EBS volumes, stale security groups, and untagged cloud resources.",
    weeklyAssessmentTitle: "Python Infrastructure Automation Engineering Assessment",
    days: [
      {
        dayNumber: 1,
        globalDayNumber: 13,
        title: "Python Systems Programming: Filesystem I/O, Pathlib & Exception Handling",
        focusArea: "File & System I/O with Python",
        learningObjective: "Manage filesystems idiomatically using pathlib, context managers, structured custom exceptions, and memory-efficient generator processing.",
        practicalExercise: "Write a Python script that traverses system directories, calculates directory hashes, and identifies duplicate files across storage mounts.",
        miniProject: "Automated configuration synchronizer validating configuration files across staging environments.",
        keyCommands: ["python -m venv venv", "python -c 'from pathlib import Path; print(list(Path(\".\").glob(\"*.py\")))'"],
        resources: [
          { title: "Python Pathlib Documentation", type: "documentation", url: "https://docs.python.org/3/library/pathlib.html" }
        ]
      },
      {
        dayNumber: 2,
        globalDayNumber: 14,
        title: "Subprocess Execution, System Signals, Environment Variables & Argparse",
        focusArea: "Process Control & CLI Interfaces",
        learningObjective: "Execute shell binaries safely using `subprocess.run(check=True)`, capture stdout/stderr streams, parse environment variables, and build CLI interfaces with argparse.",
        practicalExercise: "Create a CLI tool wrapping git, curl, and ip commands with structured JSON outputs and error handling.",
        miniProject: "Git repository release tagger that checks commit history, tags releases, and outputs semantic versions.",
        keyCommands: ["import subprocess", "subprocess.run(['git', 'status'], capture_output=True, text=True)"],
        resources: [
          { title: "Python Subprocess Module Guidelines", type: "documentation", url: "https://docs.python.org/3/library/subprocess.html" }
        ]
      },
      {
        dayNumber: 3,
        globalDayNumber: 15,
        title: "Structured Data Serialization: JSON, YAML Parsing & REST API Requests",
        focusArea: "Data Pipelines & Web Services",
        learningObjective: "Parse and serialize complex JSON and YAML configurations (PyYAML), interact with RESTful APIs using requests, and handle HTTP retry backoff strategies.",
        practicalExercise: "Query GitHub REST API to list open security advisories and pull requests across cloud infrastructure repositories.",
        miniProject: "Kubernetes manifest validator checking YAML documents against internal schema specifications.",
        keyCommands: ["pip install requests pyyaml", "python -c 'import yaml; print(yaml.safe_load(open(\"manifest.yaml\")))'"],
        resources: [
          { title: "Requests: HTTP for Humans", type: "documentation", url: "https://requests.readthedocs.io/" }
        ]
      },
      {
        dayNumber: 4,
        globalDayNumber: 16,
        title: "Cloud Automation with Boto3: Provisioning EC2, S3 & Tag Auditing",
        focusArea: "AWS SDK Programming",
        learningObjective: "Configure Boto3 sessions, credentials resolution, interact with AWS EC2 and S3 resources and clients, and implement paginators for large fleets.",
        practicalExercise: "Write a Python script to scan all running EC2 instances across regions and enforce required tags (Environment, Owner, Project).",
        miniProject: "Boto3 script that generates pre-signed S3 download URLs with cryptographic expiration timestamps.",
        keyCommands: ["pip install boto3", "import boto3; ec2 = boto3.client('ec2')"],
        resources: [
          { title: "Boto3 AWS SDK for Python Reference", type: "documentation", url: "https://boto3.amazonaws.com/v1/documentation/api/latest/index.html" }
        ]
      },
      {
        dayNumber: 5,
        globalDayNumber: 17,
        title: "Log Parsing, Incident Anomaly Detection & Webhook Alerting",
        focusArea: "Observability & Alerting Automation",
        learningObjective: "Parse unstructured syslog and Nginx logs using regex, compute error rates per minute, and send formatted alert payloads to Slack/Discord webhooks.",
        practicalExercise: "Build an event watcher that tail-follows access logs, detects IP address rate spikes, and triggers webhook alerts.",
        miniProject: "Automated incident notifier alerting engineers whenever HTTP 500 error rates exceed 2% within a 5-minute rolling window.",
        keyCommands: ["python log_watcher.py --file /var/log/nginx/access.log --threshold 50"],
        resources: [
          { title: "Python Regular Expressions (re module)", type: "documentation", url: "https://docs.python.org/3/library/re.html" }
        ]
      },
      {
        dayNumber: 6,
        globalDayNumber: 18,
        title: "Packaging Python DevOps Tools: Virtualenvs, Requirements & Pytest",
        focusArea: "Testing & Distribution Best Practices",
        learningObjective: "Package Python CLI utilities using pyproject.toml, manage isolated dependencies with pip-tools, and implement automated unit tests with pytest.",
        practicalExercise: "Write unit tests with mock fixtures for Boto3 API calls and verify code coverage exceeds 85%.",
        miniProject: "Complete pip-installable DevOps CLI tool with automated test suites and GitHub Actions CI workflow.",
        keyCommands: ["pytest --cov=src tests/", "pip install -e ."],
        resources: [
          { title: "Pytest Framework Guide", type: "documentation", url: "https://docs.pytest.org/" }
        ]
      }
    ]
  },

  // ============================================================================
  // WEEK 4: AWS Core Infrastructure
  // ============================================================================
  {
    weekNumber: 4,
    title: "AWS Core Infrastructure",
    theme: "Cloud Foundation, IAM Zero-Trust, Compute, Networking & S3",
    summary: "Establish enterprise cloud competency: AWS global infrastructure, zero-trust IAM governance, Amazon EC2 compute topologies, Amazon VPC multi-AZ network design, and Amazon S3 data architectures.",
    weeklyProjectTitle: "Resilient Multi-AZ Compute & Storage Foundation on AWS",
    weeklyProjectDesc: "Architect and provision a production VPC with public/private subnets across two AZs, NAT Gateways, bastion host access, and secure S3 backend storage.",
    weeklyAssessmentTitle: "AWS Core Services & IAM Architecture Certification Exam",
    days: [
      {
        dayNumber: 1,
        globalDayNumber: 19,
        title: "AWS Global Infrastructure, Organizations, Accounts & Service Quotas",
        focusArea: "Cloud Enterprise Topologies",
        learningObjective: "Understand AWS Regions, Availability Zones, Edge Locations, AWS Organizations multi-account structure, and service quota monitoring.",
        practicalExercise: "Explore AWS CLI configuration, multi-region latency profiling, and verify AWS Service Quotas programmatically.",
        miniProject: "AWS CLI script that checks region-to-region round-trip latencies and generates latency benchmark charts.",
        keyCommands: ["aws ec2 describe-regions --all-regions", "aws sts get-caller-identity"],
        resources: [
          { title: "AWS Global Infrastructure Overview", type: "documentation", url: "https://aws.amazon.com/about-aws/global-infrastructure/" }
        ]
      },
      {
        dayNumber: 2,
        globalDayNumber: 20,
        title: "IAM Zero-Trust: Custom Policies, Permission Boundaries & Cross-Account Roles",
        focusArea: "Identity & Access Management (IAM)",
        learningObjective: "Write least-privilege JSON IAM policies, evaluate policy logic (Deny precedence), configure permission boundaries, and implement cross-account assume-role flows.",
        practicalExercise: "Create an IAM role for EC2 instances with read-only S3 access and enforce MFA condition keys on sensitive administrative actions.",
        miniProject: "Automated IAM credential audit script flagging inactive access keys older than 90 days without rotation.",
        keyCommands: ["aws iam get-account-authorization-details", "aws sts assume-role --role-arn ... --role-session-name test"],
        resources: [
          { title: "IAM Policy Evaluation Logic", type: "documentation", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html" }
        ]
      },
      {
        dayNumber: 3,
        globalDayNumber: 21,
        title: "Amazon EC2 Architecture: Compute Types, EBS Volumes & Cloud-Init User Data",
        focusArea: "Compute Infrastructure & Storage Volumes",
        learningObjective: "Select optimal EC2 instance families (General, Compute, Memory), provision gp3/io2 EBS volumes, understand burstable T3/T4g CPU credits, and write cloud-init scripts.",
        practicalExercise: "Launch an EC2 instance with user data automating Nginx installation, EBS gp3 volume attachment, and custom CloudWatch metrics agent.",
        miniProject: "Cloud-init automation template that boots and configures a self-healing Linux bastion host.",
        keyCommands: ["aws ec2 run-instances --image-id ami-0c55b159cbfafe1f0 --instance-type t3.micro", "aws ec2 describe-instances"],
        resources: [
          { title: "Amazon EC2 User Guide for Linux", type: "documentation", url: "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/" }
        ]
      },
      {
        dayNumber: 4,
        globalDayNumber: 22,
        title: "Amazon Virtual Private Cloud (VPC): Subnets, Route Tables & Internet Gateways",
        focusArea: "Cloud Virtual Networking",
        learningObjective: "Design and deploy a custom 10.0.0.0/16 VPC with public and private subnets across two AZs, attach Internet Gateways, and configure route tables.",
        practicalExercise: "Provision custom VPC via AWS CLI; create public route table pointing 0.0.0.0/0 to IGW and verify route table associations.",
        miniProject: "VPC architecture map visualizer script generating JSON topology of subnets and route tables.",
        keyCommands: ["aws ec2 create-vpc --cidr-block 10.0.0.0/16", "aws ec2 create-subnet", "aws ec2 create-route"],
        resources: [
          { title: "Amazon VPC Architecture Reference", type: "documentation", url: "https://docs.aws.amazon.com/vpc/latest/userguide/" }
        ]
      },
      {
        dayNumber: 5,
        globalDayNumber: 23,
        title: "VPC Security: Security Groups, Network ACLs, Bastion Hosts & NAT Gateways",
        focusArea: "Network Perimeter Defense",
        learningObjective: "Differentiate stateful Security Groups from stateless Network Access Control Lists (NACLs); deploy NAT Gateways for outbound-only private internet access.",
        practicalExercise: "Deploy NAT Gateway in public subnet; configure private subnet routing to reach external package repositories securely.",
        miniProject: "Security group rules validator verifying no unrestricted 0.0.0.0/0 ingress exists for SSH (port 22) or RDP (port 3389).",
        keyCommands: ["aws ec2 create-security-group", "aws ec2 create-nat-gateway", "aws ec2 authorize-security-group-ingress"],
        resources: [
          { title: "Comparison of Security Groups and Network ACLs", type: "article", url: "https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Security.html" }
        ]
      },
      {
        dayNumber: 6,
        globalDayNumber: 24,
        title: "Amazon S3 Deep Dive: Storage Classes, Lifecycle Rules & KMS Encryption",
        focusArea: "Object Storage & Cryptographic Protection",
        learningObjective: "Configure S3 Standard, IA, Glacier Flexible & Instant Retrieval, lifecycle transition rules, bucket versioning, S3 Block Public Access, and KMS SSE-KMS encryption.",
        practicalExercise: "Create an encrypted S3 bucket with strict bucket policy restricting access to specific VPC endpoints; configure 30-day Glacier transition lifecycle.",
        miniProject: "S3 bucket security audit tool checking encryption at rest and public access block settings across all account buckets.",
        keyCommands: ["aws s3 mb s3://gopishome-vault-2026", "aws s3api put-bucket-encryption", "aws s3api put-public-access-block"],
        resources: [
          { title: "Amazon S3 Security Best Practices", type: "documentation", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html" }
        ]
      }
    ]
  },

  // ============================================================================
  // WEEK 5: AWS Networking, Databases and Monitoring
  // ============================================================================
  {
    weekNumber: 5,
    title: "AWS Networking, Databases and Monitoring",
    theme: "Load Balancing, Elastic Scaling, Managed Relational Databases & Telemetry",
    summary: "Architect high-availability systems on AWS: Application Load Balancers, dynamic EC2 Auto Scaling Groups, Amazon RDS PostgreSQL Multi-AZ databases, Route 53 DNS, and CloudWatch telemetry.",
    weeklyProjectTitle: "High-Availability Auto-Scaling Multi-AZ Web Platform",
    weeklyProjectDesc: "Build an end-to-end resilient architecture with ALB, EC2 Auto Scaling across two AZs, RDS PostgreSQL Multi-AZ with read replica, and CloudWatch alarms.",
    weeklyAssessmentTitle: "AWS Advanced Architecture, Databases & Observability Exam",
    days: [
      {
        dayNumber: 1,
        globalDayNumber: 25,
        title: "Elastic Load Balancing: Application Load Balancer (ALB) & Target Groups",
        focusArea: "Layer 7 Traffic Routing",
        learningObjective: "Deploy internet-facing Application Load Balancers, configure target groups with HTTP health checks, path-based routing rules, and connection draining.",
        practicalExercise: "Deploy ALB routing traffic across two EC2 instances in separate AZs with custom health check thresholds and sticky sessions.",
        miniProject: "ALB synthetic load test script verifying even traffic distribution across targets.",
        keyCommands: ["aws elbv2 create-load-balancer", "aws elbv2 create-target-group", "aws elbv2 register-targets"],
        resources: [
          { title: "AWS Application Load Balancer Architecture", type: "documentation", url: "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/" }
        ]
      },
      {
        dayNumber: 2,
        globalDayNumber: 26,
        title: "EC2 Auto Scaling Groups (ASG): Launch Templates & Dynamic Scaling",
        focusArea: "Elastic Compute Scaling",
        learningObjective: "Create EC2 Launch Templates with versioned user data, configure Auto Scaling Groups with Min/Desired/Max capacity, and target tracking scaling policies.",
        practicalExercise: "Simulate high CPU workload on instances to trigger CloudWatch alarm and verify automated scale-out event in Auto Scaling Group.",
        miniProject: "ASG scaling event audit script listening to AWS EventBridge notifications.",
        keyCommands: ["aws ec2 create-launch-template", "aws autoscaling create-auto-scaling-group", "aws autoscaling put-scaling-policy"],
        resources: [
          { title: "EC2 Auto Scaling User Guide", type: "documentation", url: "https://docs.aws.amazon.com/autoscaling/ec2/userguide/" }
        ]
      },
      {
        dayNumber: 3,
        globalDayNumber: 27,
        title: "Amazon RDS: PostgreSQL Multi-AZ Deployments & Read Replicas",
        focusArea: "Managed Relational Databases",
        learningObjective: "Provision Amazon RDS PostgreSQL in private DB subnet groups, configure synchronous Multi-AZ standby replication, asynchronous read replicas, and automated snapshots.",
        practicalExercise: "Deploy RDS PostgreSQL instance across private subnets; trigger automated failover to standby replica and measure failover downtime.",
        miniProject: "Database migration & backup verification CLI script connecting via IAM database authentication.",
        keyCommands: ["aws rds create-db-instance", "aws rds create-db-subnet-group", "aws rds reboot-db-instance --force-failover"],
        resources: [
          { title: "Amazon RDS Multi-AZ Deployments", type: "documentation", url: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html" }
        ]
      },
      {
        dayNumber: 4,
        globalDayNumber: 28,
        title: "Amazon Route 53: Routing Policies, Alias Records & Failover Checks",
        focusArea: "Global DNS & Failover Orchestration",
        learningObjective: "Configure Route 53 hosted zones, Alias records pointing to ALBs, simple, weighted, latency-based, and active-passive failover health checks.",
        practicalExercise: "Configure Route 53 failover routing policy that switches traffic to static S3 maintenance page when primary ALB health check fails.",
        miniProject: "DNS health checking script that monitors global Route 53 endpoints and reports latency anomalies.",
        keyCommands: ["aws route53 create-hosted-zone", "aws route53 change-resource-record-sets", "aws route53 create-health-check"],
        resources: [
          { title: "Route 53 Routing Policies Guide", type: "documentation", url: "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html" }
        ]
      },
      {
        dayNumber: 5,
        globalDayNumber: 29,
        title: "AWS CloudWatch: Metrics Collection, Custom Alarms & SNS Topics",
        focusArea: "Telemetry & Automated Alerting",
        learningObjective: "Collect infrastructure metrics (CPUUtilization, DiskReadOps, NetworkIn), configure CloudWatch metric alarms with anomaly detection, and link alerts to SNS topics.",
        practicalExercise: "Deploy CloudWatch Unified Agent to EC2; stream custom disk and RAM metrics to CloudWatch; configure alarm triggering SNS email notification.",
        miniProject: "CloudWatch dashboard generator script producing JSON definitions for standard monitoring widgets.",
        keyCommands: ["aws cloudwatch put-metric-alarm", "aws sns create-topic", "aws cloudwatch get-metric-data"],
        resources: [
          { title: "Amazon CloudWatch User Guide", type: "documentation", url: "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/" }
        ]
      },
      {
        dayNumber: 6,
        globalDayNumber: 30,
        title: "AWS CloudTrail, VPC Flow Logs & Security Auditing with Athena",
        focusArea: "Compliance Auditing & Forensic Analysis",
        learningObjective: "Enable multi-region AWS CloudTrail, stream VPC Flow Logs to CloudWatch and S3, and perform serverless SQL queries using Amazon Athena to detect malicious traffic.",
        practicalExercise: "Execute Athena SQL queries over VPC flow logs to identify top rejected connection attempts and unapproved outbound traffic.",
        miniProject: "Automated security report generator summarizing CloudTrail root user logins and rejected network flows.",
        keyCommands: ["aws cloudtrail create-trail", "aws ec2 create-flow-logs", "SELECT * FROM vpc_flow_logs WHERE action='REJECT' LIMIT 50;"],
        resources: [
          { title: "Analyzing VPC Flow Logs with Amazon Athena", type: "documentation", url: "https://docs.aws.amazon.com/athena/latest/ug/vpc-flow-logs.html" }
        ]
      }
    ]
  },

  // ============================================================================
  // WEEK 6: Cloud Application Deployment
  // ============================================================================
  {
    weekNumber: 6,
    title: "Cloud Application Deployment",
    theme: "3-Tier Production Architecture, Caching, ACM TLS & Disaster Recovery",
    summary: "Integrate production application architectures: secure 3-tier web applications, ACM SSL/TLS termination, Amazon ElastiCache Redis clustering, AWS cost governance, and disaster recovery.",
    weeklyProjectTitle: "Production 3-Tier Enterprise Web Application on AWS",
    weeklyProjectDesc: "Deploy a production-grade 3-tier application with public ALB, private auto-scaling compute tier, decoupled Redis caching, and isolated PostgreSQL database.",
    weeklyAssessmentTitle: "Cloud Application Deployment & System Resilience Exam",
    days: [
      {
        dayNumber: 1,
        globalDayNumber: 31,
        title: "Deploying 3-Tier Enterprise Web Architecture on AWS",
        focusArea: "Enterprise Architecture Deployment",
        learningObjective: "Implement tier isolation: presentation tier (ALB in public subnets), application tier (EC2 in private subnets), and data tier (RDS in isolated subnets).",
        practicalExercise: "Deploy full 3-tier architecture with security group chains (ALB SG -> EC2 SG -> RDS SG) permitting zero direct internet database access.",
        miniProject: "Automated architectural verification script testing connectivity across all three tiers.",
        keyCommands: ["curl -I https://app.gopishome.internal/health", "nc -zv db-endpoint.rds.amazonaws.com 5432"],
        resources: [
          { title: "AWS Well-Architected Framework: Reliability Pillar", type: "documentation", url: "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/" }
        ]
      },
      {
        dayNumber: 2,
        globalDayNumber: 32,
        title: "SSL/TLS Provisioning with AWS Certificate Manager (ACM) & HTTPS Ingress",
        focusArea: "Transport Layer Security (TLS)",
        learningObjective: "Request and validate public SSL/TLS certificates using ACM DNS validation via Route 53; terminate HTTPS on ALB with modern TLS 1.3 security policies.",
        practicalExercise: "Bind ACM certificate to ALB HTTPS 443 listener; configure HTTP port 80 listener with permanent 301 redirect to HTTPS.",
        miniProject: "TLS cipher security scanner validating modern forward-secrecy cipher suites on cloud load balancers.",
        keyCommands: ["aws acm request-certificate", "aws acm describe-certificate", "aws elbv2 create-listener --port 443"],
        resources: [
          { title: "AWS Certificate Manager User Guide", type: "documentation", url: "https://docs.aws.amazon.com/acm/latest/userguide/" }
        ]
      },
      {
        dayNumber: 3,
        globalDayNumber: 33,
        title: "Distributed Caching & Session Decoupling with Amazon ElastiCache (Redis)",
        focusArea: "In-Memory Caching & Session State",
        learningObjective: "Deploy Amazon ElastiCache Redis cluster in private subnets, implement cache-aside data patterns, and offload session state from web application instances.",
        practicalExercise: "Configure Node.js/Python application to use Redis for session storage and cache query results with 300s TTL.",
        miniProject: "Redis cache hit/miss ratio benchmark script measuring database query latency reductions.",
        keyCommands: ["aws elasticache create-cache-cluster --engine redis", "redis-cli -h cache.endpoint -p 6379 ping"],
        resources: [
          { title: "Amazon ElastiCache for Redis Guide", type: "documentation", url: "https://docs.aws.amazon.com/AmazonElastiCache/latest/red-ug/" }
        ]
      },
      {
        dayNumber: 4,
        globalDayNumber: 34,
        title: "Cloud Cost Governance, AWS Cost Explorer, Budgets & Spot Instances",
        focusArea: "FinOps & Cloud Economics",
        learningObjective: "Configure AWS Cost Anomaly Detection, set up monthly budget threshold alerts, analyze compute usage with Cost Explorer, and implement mixed Spot/On-Demand ASGs.",
        practicalExercise: "Create AWS Budget with 80% and 100% threshold SNS alerts; configure ASG mixed instances policy with 70% Spot allocation.",
        miniProject: "Cloud waste detector script identifying unattached EBS volumes, idle elastic IPs, and unutilized load balancers.",
        keyCommands: ["aws budgets create-budget", "aws ce get-cost-and-usage", "aws ec2 describe-spot-price-history"],
        resources: [
          { title: "AWS Cost Management Best Practices", type: "documentation", url: "https://aws.amazon.com/aws-cost-management/" }
        ]
      },
      {
        dayNumber: 5,
        globalDayNumber: 35,
        title: "Disaster Recovery Architectures: Backup, Pilot Light, Warm Standby",
        focusArea: "Business Continuity & RTO/RPO",
        learningObjective: "Evaluate Recovery Time Objective (RTO) and Recovery Point Objective (RPO); implement automated multi-region AMI replication and cross-region S3 replication.",
        practicalExercise: "Configure AWS Backup plan with cross-region replication for EBS and RDS snapshots; execute simulated recovery runbook.",
        miniProject: "Automated disaster recovery drill script validating data integrity across secondary region backups.",
        keyCommands: ["aws backup create-backup-plan", "aws s3api put-bucket-replication"],
        resources: [
          { title: "Disaster Recovery of Workloads on AWS", type: "documentation", url: "https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/" }
        ]
      },
      {
        dayNumber: 6,
        globalDayNumber: 36,
        title: "Cloud Architecture Synthesis & Mid-Curriculum Production Defense",
        focusArea: "Comprehensive Synthesis & Defense",
        learningObjective: "Synthesize Linux, networking, Python automation, and AWS infrastructure competencies in an end-to-end evaluation with faculty architecture review.",
        practicalExercise: "Perform full cloud security audit against CIS AWS Foundations Benchmark; resolve critical findings across IAM and VPC tiers.",
        miniProject: "Comprehensive infrastructure architecture document and automated health verification CLI.",
        keyCommands: ["aws securityhub get-findings", "aws configservice get-compliance-details-by-config-rule"],
        resources: [
          { title: "CIS AWS Foundations Benchmark v2.0", type: "documentation", url: "https://www.cisecurity.org/benchmark/amazon_web_services" }
        ]
      }
    ]
  },

  // ============================================================================
  // WEEK 7: Docker and Containerization
  // ============================================================================
  {
    weekNumber: 7,
    title: "Docker and Containerization",
    theme: "Linux Cgroups, Namespaces, Layer Optimization, Multi-Stage & Compose",
    summary: "Deep dive into Linux container internals: kernel namespaces, cgroups, Dockerfile multi-stage builds, non-root security hardening, Docker Compose, and image security scanning with Trivy.",
    weeklyProjectTitle: "Hardened Production Microservices Containerization Suite",
    weeklyProjectDesc: "Build multi-stage Dockerfiles for Go and Node.js microservices with distroless runtime images, zero CVEs verified by Trivy, and Docker Compose orchestration.",
    weeklyAssessmentTitle: "Docker & Container Architecture Practical Examination",
    days: [
      {
        dayNumber: 1,
        globalDayNumber: 37,
        title: "Container Internals: Linux Kernel Namespaces, Cgroups & UnionFS",
        focusArea: "Container Runtimes & OS Primitives",
        learningObjective: "Understand how containers isolate processes using Linux namespaces (PID, NET, MNT, IPC, UTS, USER), throttle resources with cgroups v2, and layer filesystems with OverlayFS.",
        practicalExercise: "Create a container from scratch using unshare, chroot, and cgroups commands without Docker installed.",
        miniProject: "Shell script that creates isolated process environments using Linux kernel primitives.",
        keyCommands: ["unshare --pid --net --mount --fork /bin/bash", "cat /proc/self/cgroup", "docker info"],
        resources: [
          { title: "Linux Namespaces and Cgroups Internals", type: "article", url: "https://man7.org/linux/man-pages/man7/namespaces.7.html" }
        ]
      },
      {
        dayNumber: 2,
        globalDayNumber: 38,
        title: "Dockerfile Construction: Layer Caching Optimization & Non-Root Users",
        focusArea: "Image Packaging & Build Optimization",
        learningObjective: "Structure Dockerfiles for optimal build cache utilization, minimize image layers, enforce unprivileged non-root UID execution, and use .dockerignore files.",
        practicalExercise: "Refactor a bloated 900MB application Dockerfile into a clean, cached 80MB image running as user nonroot:10001.",
        miniProject: "Dockerfile linter utility integrating Hadolint into local development workflows.",
        keyCommands: ["docker build -t app:v1 .", "docker history app:v1", "hadolint Dockerfile"],
        resources: [
          { title: "Best Practices for Writing Dockerfiles", type: "documentation", url: "https://docs.docker.com/develop/develop-images/dockerfile_best-practices/" }
        ]
      },
      {
        dayNumber: 3,
        globalDayNumber: 39,
        title: "Multi-Stage Compilation Builds & Vulnerability Scanning with Trivy",
        focusArea: "Hardened Multi-Stage Images",
        learningObjective: "Separate build-time dependencies from runtime artifacts using multi-stage builds; build ultra-minimal Google Distroless containers; scan images for CVEs using Trivy.",
        practicalExercise: "Build a 18MB compiled Go microservice image with Google Distroless; execute Trivy scan and verify zero HIGH/CRITICAL CVEs.",
        miniProject: "Automated CI image vulnerability scanning script that fails builds when critical CVEs are detected.",
        keyCommands: ["docker build --target builder -t app:build .", "trivy image --severity HIGH,CRITICAL app:distroless"],
        resources: [
          { title: "GoogleContainerTools Distroless Images", type: "github_repo", url: "https://github.com/GoogleContainerTools/distroless" },
          { title: "Trivy Vulnerability Scanner Documentation", type: "documentation", url: "https://aquasecurity.github.io/trivy/" }
        ]
      },
      {
        dayNumber: 4,
        globalDayNumber: 40,
        title: "Docker Networking: Bridge, Host, Custom Overlays & Internal DNS",
        focusArea: "Container Networking Architecture",
        learningObjective: "Configure default bridge, user-defined custom bridge networks, host networking, container-to-container DNS service discovery, and port mappings.",
        practicalExercise: "Deploy two containers on a user-defined bridge network; verify DNS resolution by container name and inspect iptables NAT rules.",
        miniProject: "Network packet sniffer capturing traffic across isolated Docker bridge networks.",
        keyCommands: ["docker network create --driver bridge app-net", "docker network inspect app-net", "iptables -t nat -L -n"],
        resources: [
          { title: "Docker Container Networking Overview", type: "documentation", url: "https://docs.docker.com/network/" }
        ]
      },
      {
        dayNumber: 5,
        globalDayNumber: 41,
        title: "Docker Storage: Named Volumes, Bind Mounts & State Persistence",
        focusArea: "Container Storage Drivers & Volumes",
        learningObjective: "Understand container write layers, differences between named volumes, bind mounts, and tmpfs mounts; manage volume backups and permissions.",
        practicalExercise: "Deploy PostgreSQL database container with named persistent volume; demonstrate data persistence across complete container deletion and recreate.",
        miniProject: "Automated Docker volume backup and restore script creating timestamped tarballs.",
        keyCommands: ["docker volume create pg_data", "docker run -v pg_data:/var/lib/postgresql/data postgres:16", "docker volume inspect pg_data"],
        resources: [
          { title: "Manage Data in Docker Containers", type: "documentation", url: "https://docs.docker.com/storage/" }
        ]
      },
      {
        dayNumber: 6,
        globalDayNumber: 42,
        title: "Orchestrating Multi-Container Microservices with Docker Compose",
        focusArea: "Local Microservice Orchestration",
        learningObjective: "Author declarative compose.yaml files, configure services, networks, volumes, health checks, environment files (.env), and service startup dependencies.",
        practicalExercise: "Orchestrate full microservices stack: React frontend, Node.js API, Redis cache, and PostgreSQL database with health checks and restart policies.",
        miniProject: "Complete local development environment stack orchestrating 4 services with hot reloading and seed databases.",
        keyCommands: ["docker compose up -d --build", "docker compose ps", "docker compose logs -f app"],
        resources: [
          { title: "Docker Compose Specification Reference", type: "documentation", url: "https://docs.docker.com/compose/compose-file/" }
        ]
      }
    ]
  },

  // ============================================================================
  // WEEK 8: CI/CD and Jenkins
  // ============================================================================
  {
    weekNumber: 8,
    title: "CI/CD and Jenkins",
    theme: "Continuous Integration, Automated Quality Gates, Jenkinsfiles & Delivery",
    summary: "Build enterprise automation pipelines: CI/CD core concepts, Jenkins controller/agent architecture, declarative Jenkinsfile authoring, SonarQube quality gates, and automated container delivery to registries.",
    weeklyProjectTitle: "Enterprise Automated CI/CD Jenkins Pipeline",
    weeklyProjectDesc: "Build a production Jenkins declarative pipeline featuring automated GitHub webhook triggers, parallel test stages, Docker container packaging, and AWS ECR release.",
    weeklyAssessmentTitle: "CI/CD Pipeline Engineering & Jenkins Certification Exam",
    days: [
      {
        dayNumber: 1,
        globalDayNumber: 43,
        title: "CI/CD Foundations: Trunk-Based Development & Automated Feedback Loops",
        focusArea: "Software Delivery Principles",
        learningObjective: "Understand Continuous Integration vs Continuous Delivery vs Continuous Deployment, trunk-based branching, git commit workflows, and fast feedback loops.",
        practicalExercise: "Configure Git pre-commit hooks automating linting and secret scanning before commits enter git history.",
        miniProject: "Pre-commit hook suite preventing accidental AWS access key or secret commits across developer machines.",
        keyCommands: ["pre-commit install", "git config core.hooksPath .githooks"],
        resources: [
          { title: "Trunk Based Development Patterns", type: "article", url: "https://trunkbaseddevelopment.com/" }
        ]
      },
      {
        dayNumber: 2,
        globalDayNumber: 44,
        title: "Jenkins Server Architecture: Controller-Agent Topology & Hardening",
        focusArea: "CI Server Infrastructure",
        learningObjective: "Deploy Jenkins controller on Linux, configure dynamic SSH/Docker build agents, manage Jenkins credentials store securely, and disable insecure protocols.",
        practicalExercise: "Deploy Jenkins with decoupled Docker agent running inside isolated containers; configure credential store with SSH deploy keys.",
        miniProject: "Automated Jenkins agent provisioning script configuring Docker-in-Docker (DinD) build executors.",
        keyCommands: ["docker run -d -p 8080:8080 -v jenkins_home:/var/jenkins_home jenkins/jenkins:lts"],
        resources: [
          { title: "Jenkins Architecture & Installation Guide", type: "documentation", url: "https://www.jenkins.io/doc/book/installing/" }
        ]
      },
      {
        dayNumber: 3,
        globalDayNumber: 45,
        title: "Jenkins Declarative Pipelines: Syntax, Stages, Steps & Environment",
        focusArea: "Pipeline as Code",
        learningObjective: "Author declarative Jenkinsfiles with pipeline block, agent directives, stage definitions, environment variables, post actions (success, failure, always).",
        practicalExercise: "Write a multi-stage Jenkinsfile that checks out code, runs automated unit tests, and archives test reports upon build completion.",
        miniProject: "Standardized reusable Jenkinsfile template for microservices with Slack build notification integration.",
        keyCommands: ["pipeline { agent any; stages { stage('Test') { steps { sh 'npm test' } } } }"],
        resources: [
          { title: "Jenkins Declarative Pipeline Syntax", type: "documentation", url: "https://www.jenkins.io/doc/book/pipeline/syntax/" }
        ]
      },
      {
        dayNumber: 4,
        globalDayNumber: 46,
        title: "Integrating Quality Gates: Static Code Analysis, Linting & SonarQube",
        focusArea: "Code Quality & Vulnerability Gates",
        learningObjective: "Incorporate static application security testing (SAST), code coverage metrics, and SonarQube quality gate thresholds into CI execution flows.",
        practicalExercise: "Integrate SonarScanner step into Jenkins pipeline; configure quality gate requiring 80% code coverage and zero critical code smells.",
        miniProject: "Automated code quality dashboard reporter pulling metrics from SonarQube REST API.",
        keyCommands: ["sonar-scanner -Dsonar.projectKey=app -Dsonar.sources=."],
        resources: [
          { title: "SonarQube Quality Gate Documentation", type: "documentation", url: "https://docs.sonarsource.com/sonarqube/latest/user-guide/quality-gates/" }
        ]
      },
      {
        dayNumber: 5,
        globalDayNumber: 47,
        title: "Building Container Artifacts in CI & Pushing to AWS ECR / Docker Hub",
        focusArea: "Artifact Registry Publishing",
        learningObjective: "Authenticate Jenkins with AWS ECR using IAM credentials, build version-tagged container images, and push cryptographically signed images to registries.",
        practicalExercise: "Add pipeline stage that logs into AWS ECR, tags images with Git SHA and semantic release tags, and pushes artifacts reliably.",
        miniProject: "ECR lifecycle policy automation script that prunes untagged and stale development images.",
        keyCommands: ["aws ecr get-login-password | docker login --username AWS --password-stdin ...", "docker push <ecr-repo>:v1.0.0"],
        resources: [
          { title: "Amazon ECR Authentication Best Practices", type: "documentation", url: "https://docs.aws.amazon.com/AmazonECR/latest/userguide/Registries.html" }
        ]
      },
      {
        dayNumber: 6,
        globalDayNumber: 48,
        title: "Automated Progressive Deployment Strategies: Blue/Green with Rollbacks",
        focusArea: "Continuous Delivery & Rollbacks",
        learningObjective: "Implement Blue/Green and Canary deployment pipelines; configure automated health probes with instant zero-downtime rollback triggers upon error.",
        practicalExercise: "Build a Jenkins pipeline that deploys new Green environment, executes synthetic end-to-end smoke tests, flips load balancer target groups, and tears down Blue.",
        miniProject: "Automated smoke testing script that probes staging endpoints and halts deployment on HTTP non-200 responses.",
        keyCommands: ["./deploy_green.sh", "./smoke_test.sh", "./traffic_switch.sh"],
        resources: [
          { title: "Blue-Green Deployments Architecture Guide", type: "article", url: "https://martinfowler.com/bliki/BlueGreenDeployment.html" }
        ]
      }
    ]
  },

  // ============================================================================
  // WEEK 9: Kubernetes
  // ============================================================================
  {
    weekNumber: 9,
    title: "Kubernetes",
    theme: "Container Orchestration, Workloads, Cluster Networking, PV Storage & Helm",
    summary: "Master enterprise Kubernetes: Control plane components, declarative Pod/Deployment specifications, ClusterIP/NodePort/LoadBalancer services, persistent volume claims, Ingress controllers, and Helm 3 charts.",
    weeklyProjectTitle: "Production Cloud-Native Application on Kubernetes with Helm",
    weeklyProjectDesc: "Package, deploy, and expose a scalable multi-tier microservice architecture on Kubernetes with NGINX Ingress, TLS, PersistentVolumes, and Helm 3 packaging.",
    weeklyAssessmentTitle: "Certified Kubernetes Administrator (CKA) Proficiency Assessment",
    days: [
      {
        dayNumber: 1,
        globalDayNumber: 49,
        title: "Kubernetes Architecture: Control Plane & Worker Node Topology",
        focusArea: "Cluster Architecture & API Primitives",
        learningObjective: "Understand Kubernetes control plane internals (kube-apiserver, etcd consensus, kube-scheduler, kube-controller-manager) and worker node daemons (kubelet, kube-proxy, CRI).",
        practicalExercise: "Deploy local multi-node Kubernetes cluster using kind or minikube; explore etcd state and inspect apiserver metrics.",
        miniProject: "Cluster health audit CLI that verifies control plane component statuses and node readiness.",
        keyCommands: ["kubectl get nodes -o wide", "kubectl get componentstatuses", "kubectl cluster-info"],
        resources: [
          { title: "Kubernetes Components Reference", type: "documentation", url: "https://kubernetes.io/docs/concepts/overview/components/" }
        ]
      },
      {
        dayNumber: 2,
        globalDayNumber: 50,
        title: "Core Workloads: Pod Lifecycle, ReplicaSets & Rolling Deployments",
        focusArea: "Declarative Workload Management",
        learningObjective: "Author declarative Deployment manifests, configure rolling update strategies (maxSurge, maxUnavailable), execute zero-downtime rollouts, and perform rollbacks.",
        practicalExercise: "Deploy a microservice Deployment with 3 replicas; perform rolling update to v2; inspect rollout history and execute instant rollback to revision 1.",
        miniProject: "Deployment rollout watcher script that streams deployment status and triggers automatic rollback on pod crash loops.",
        keyCommands: ["kubectl apply -f deployment.yaml", "kubectl rollout status deployment/web", "kubectl rollout undo deployment/web"],
        resources: [
          { title: "Kubernetes Deployments Guide", type: "documentation", url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ]
      },
      {
        dayNumber: 3,
        globalDayNumber: 51,
        title: "Cluster Networking & Services: ClusterIP, NodePort, LoadBalancer & CoreDNS",
        focusArea: "Internal & External Cluster Networking",
        learningObjective: "Understand service abstractions, kube-proxy iptables/IPVS packet forwarding, CoreDNS service discovery, ClusterIP, NodePort, and cloud LoadBalancer services.",
        practicalExercise: "Create backend service with ClusterIP; expose frontend via LoadBalancer; verify in-cluster DNS resolution across namespaces (`<service>.<namespace>.svc.cluster.local`).",
        miniProject: "Internal cluster DNS troubleshooter pod testing inter-service latency and resolution.",
        keyCommands: ["kubectl expose deployment web --port=80 --target-port=8080 --type=ClusterIP", "kubectl get svc", "kubectl exec -it <pod> -- nslookup web"],
        resources: [
          { title: "Services, Load Balancing, and Networking", type: "documentation", url: "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ]
      },
      {
        dayNumber: 4,
        globalDayNumber: 52,
        title: "Kubernetes Storage: PersistentVolumes, Claims & Dynamic StorageClasses",
        focusArea: "Persistent State & CSI Storage",
        learningObjective: "Differentiate ephemeral emptyDir from PersistentVolumes (PV) and PersistentVolumeClaims (PVC); configure dynamic provisioning with StorageClasses and access modes.",
        practicalExercise: "Deploy stateful database workload with dynamic StorageClass volume binding; write data, terminate pod, and verify volume reattaches with state intact.",
        miniProject: "Storage volume utilization monitor alerting on PVCs reaching 80% capacity threshold.",
        keyCommands: ["kubectl get sc", "kubectl get pv,pvc", "kubectl describe pvc data-claim"],
        resources: [
          { title: "Persistent Volumes Documentation", type: "documentation", url: "https://kubernetes.io/docs/concepts/storage/persistent-volumes/" }
        ]
      },
      {
        dayNumber: 5,
        globalDayNumber: 53,
        title: "Configuration & Security: ConfigMaps, Secrets, RBAC & ServiceAccounts",
        focusArea: "Cluster Security & Configuration Injection",
        learningObjective: "Inject runtime configuration using ConfigMaps and base64 Secrets (env vars and mounted files); enforce Role-Based Access Control (RBAC) with Roles and RoleBindings.",
        practicalExercise: "Create ServiceAccount with read-only Pod access restricted to a specific namespace; authenticate using generated token and verify API authorization.",
        miniProject: "RBAC security auditor script checking for overly permissive cluster-admin bindings.",
        keyCommands: ["kubectl create configmap app-config --from-literal=ENV=prod", "kubectl auth can-i create pods --as=system:serviceaccount:default:dev-sa"],
        resources: [
          { title: "Using RBAC Authorization", type: "documentation", url: "https://kubernetes.io/docs/reference/access-authn-authz/rbac/" }
        ]
      },
      {
        dayNumber: 6,
        globalDayNumber: 54,
        title: "Ingress Controllers, cert-manager TLS & Helm 3 Charts Management",
        focusArea: "Edge Ingress & Package Management",
        learningObjective: "Deploy NGINX Ingress Controller, configure path and host-based routing, automate TLS with cert-manager Let's Encrypt ACME, and package applications as Helm 3 charts.",
        practicalExercise: "Package microservices into a custom Helm 3 chart with values.yaml parameter overrides; install release and expose via HTTPS Ingress.",
        miniProject: "Helm chart packaging and validation pipeline with automated helm lint and dry-run template checks.",
        keyCommands: ["helm create myapp", "helm lint myapp/", "helm upgrade --install myapp ./myapp -f values.yaml"],
        resources: [
          { title: "Helm 3 Documentation", type: "documentation", url: "https://helm.sh/docs/" },
          { title: "cert-manager ACME Integration Guide", type: "documentation", url: "https://cert-manager.io/docs/" }
        ]
      }
    ]
  },

  // ============================================================================
  // WEEK 10: Ansible
  // ============================================================================
  {
    weekNumber: 10,
    title: "Ansible",
    theme: "Declarative Configuration Management, Fleet Automation, Playbooks & Roles",
    summary: "Automate fleet configurations with Ansible: agentless SSH architecture, inventory management, idempotent playbooks, handlers, Jinja2 dynamic templating, Ansible Vault, and modular Roles.",
    weeklyProjectTitle: "Automated Fleet Hardening & Application Deployment with Ansible",
    weeklyProjectDesc: "Develop a modular Ansible role suite that provisions, hardens, and configures an entire multi-server Linux fleet with Nginx, firewalls, and Prometheus node exporters.",
    weeklyAssessmentTitle: "Ansible Configuration Management & Fleet Automation Exam",
    days: [
      {
        dayNumber: 1,
        globalDayNumber: 55,
        title: "Configuration Management Principles: Idempotence & Ansible Architecture",
        focusArea: "Agentless Architecture & Idempotency",
        learningObjective: "Understand push vs pull configuration management models, agentless SSH execution, Python host requirements, and the fundamental principle of idempotence.",
        practicalExercise: "Install Ansible locally; configure ansible.cfg and test ad-hoc ping module against managed target nodes.",
        miniProject: "Ansible environment setup script automating SSH key distribution across managed nodes.",
        keyCommands: ["ansible all -m ping -i inventory.ini", "ansible-config dump --only-changed"],
        resources: [
          { title: "Ansible Getting Started Guide", type: "documentation", url: "https://docs.ansible.com/ansible/latest/getting_started/index.html" }
        ]
      },
      {
        dayNumber: 2,
        globalDayNumber: 56,
        title: "Ansible Inventory Management, Dynamic Inventories & Ad-Hoc Modules",
        focusArea: "Fleet Inventory & Ad-Hoc Management",
        learningObjective: "Structure static INI/YAML inventories with host groups and group_vars; execute ad-hoc commands with command, shell, copy, and apt/yum modules; explore AWS dynamic inventory plugins.",
        practicalExercise: "Execute ad-hoc fleet commands across server groups: check kernel versions, update security packages, and distribute configuration files.",
        miniProject: "Dynamic inventory script parsing cloud provider tags to group EC2 instances by Environment and Role.",
        keyCommands: ["ansible webservers -m apt -a 'name=nginx state=latest' --become", "ansible-inventory -i inventory.ini --graph"],
        resources: [
          { title: "How to Build Your Inventory", type: "documentation", url: "https://docs.ansible.com/ansible/latest/inventory_guide/intro_inventory.html" }
        ]
      },
      {
        dayNumber: 3,
        globalDayNumber: 57,
        title: "Ansible Playbooks: Declarative Tasks, Variables, Handlers & Conditionals",
        focusArea: "Playbook Authoring",
        learningObjective: "Author declarative playbooks in YAML, declare variables with variable precedence, configure handlers triggered by notifications, and implement when conditionals and loops.",
        practicalExercise: "Author a playbook installing Nginx; trigger handler to reload Nginx only when configuration files change; test idempotency by running twice.",
        miniProject: "Multi-tier provisioning playbook deploying database, cache, and web servers with sequential dependencies.",
        keyCommands: ["ansible-playbook -i inventory.ini site.yml --check", "ansible-playbook -i inventory.ini site.yml"],
        resources: [
          { title: "Ansible Playbooks Overview", type: "documentation", url: "https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_intro.html" }
        ]
      },
      {
        dayNumber: 4,
        globalDayNumber: 58,
        title: "Jinja2 Dynamic Templating, Facts Gathering & Ansible Vault Encryption",
        focusArea: "Templating & Secrets Management",
        learningObjective: "Gather host system facts (`ansible_facts`); generate dynamic Nginx and systemd configurations using Jinja2 templates (loops, filters, conditionals); encrypt sensitive variables with Ansible Vault.",
        practicalExercise: "Generate dynamic Nginx reverse proxy configuration template based on gathered IP facts; encrypt database credentials using ansible-vault.",
        miniProject: "Automated configuration generator producing tuned system configurations based on available server RAM and CPU cores.",
        keyCommands: ["ansible-vault create vars/vault.yml", "ansible-vault edit vars/vault.yml", "ansible-playbook --ask-vault-pass site.yml"],
        resources: [
          { title: "Templating with Jinja2 in Ansible", type: "documentation", url: "https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_templating.html" }
        ]
      },
      {
        dayNumber: 5,
        globalDayNumber: 59,
        title: "Ansible Roles & Modular Architecture: Structure, Galaxy & Collections",
        focusArea: "Modular Architecture & Reusability",
        learningObjective: "Structure modular roles (tasks, handlers, templates, vars, defaults, meta), download community roles from Ansible Galaxy, and organize enterprise playbooks.",
        practicalExercise: "Create a custom reusable `common_security` role; define default variables, handlers, and unit tasks; invoke role across multiple plays.",
        miniProject: "Reusable Ansible role repository with automated testing using Molecule and Docker.",
        keyCommands: ["ansible-galaxy init roles/security", "ansible-galaxy install geerlingguy.nginx"],
        resources: [
          { title: "Ansible Roles Documentation", type: "documentation", url: "https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_reuse_roles.html" }
        ]
      },
      {
        dayNumber: 6,
        globalDayNumber: 60,
        title: "Automated Fleet Hardening & Monitoring Agent Deployment with Ansible",
        focusArea: "Production Fleet Hardening",
        learningObjective: "Execute comprehensive security hardening playbooks applying CIS benchmark settings, configure UFW firewalls, deploy and configure Prometheus Node Exporters across target fleets.",
        practicalExercise: "Run end-to-end fleet deployment playbook against 3 Linux nodes; verify zero failures, 100% idempotent second execution, and live Prometheus metric scraping.",
        miniProject: "Complete server fleet onboarding playbook executing 40+ security checks and configuring centralized monitoring.",
        keyCommands: ["ansible-playbook -i inventory.ini harden_fleet.yml", "curl -s http://node1:9100/metrics | grep node_cpu"],
        resources: [
          { title: "Dev-Sec Hardening Framework for Ansible", type: "github_repo", url: "https://github.com/dev-sec/ansible-collection-hardening" }
        ]
      }
    ]
  },

  // ============================================================================
  // WEEK 11: Terraform
  // ============================================================================
  {
    weekNumber: 11,
    title: "Terraform",
    theme: "Infrastructure as Code (IaC), HashiCorp HCL, State Locking & Modules",
    summary: "Master declarative cloud infrastructure provisioning: HashiCorp HCL syntax, resource graph execution, S3 remote state with DynamoDB state locking, reusable child modules, state manipulation, and tfsec security scanning.",
    weeklyProjectTitle: "Production Enterprise Multi-AZ AWS Infrastructure in Terraform",
    weeklyProjectDesc: "Build and deploy a modular enterprise AWS infrastructure in Terraform: VPC, multi-AZ subnets, security groups, ALB, Auto Scaling, and RDS with remote state locking.",
    weeklyAssessmentTitle: "HashiCorp Certified Terraform Associate Engineering Exam",
    days: [
      {
        dayNumber: 1,
        globalDayNumber: 61,
        title: "Infrastructure as Code Principles, HashiCorp HCL2 & Providers",
        focusArea: "IaC Principles & HCL Syntax",
        learningObjective: "Understand declarative vs imperative provisioning, state-driven reconciliation, provider declarations, version constraints, and resource block syntax in HCL2.",
        practicalExercise: "Configure AWS provider with region parameters and default tags; write first resource block creating an AWS S3 bucket and DynamoDB table.",
        miniProject: "Terraform configuration linter and formatter script using terraform fmt -check and tflint.",
        keyCommands: ["terraform init", "terraform validate", "terraform fmt -recursive"],
        resources: [
          { title: "HashiCorp Configuration Language (HCL2) Syntax", type: "documentation", url: "https://developer.hashicorp.com/terraform/language/syntax/configuration" }
        ]
      },
      {
        dayNumber: 2,
        globalDayNumber: 62,
        title: "Terraform Core Workflow: Init, Plan, Apply, Destroy & State Graph",
        focusArea: "Core Lifecycle Workflow",
        learningObjective: "Execute the core workflow: `init`, `plan`, `apply`, `destroy`; understand execution plans, dependency graphs, targeted applies (`-target`), and resource replacement triggers.",
        practicalExercise: "Generate binary plan output with `terraform plan -out=tfplan`; apply plan deterministically; inspect the dependency graph using `terraform graph | dot -Tsvg`.",
        miniProject: "Automated plan generator script that prints visual diffs of proposed cloud infrastructure changes.",
        keyCommands: ["terraform plan -out=tfplan.binary", "terraform apply tfplan.binary", "terraform graph"],
        resources: [
          { title: "The Core Terraform Workflow", type: "article", url: "https://developer.hashicorp.com/terraform/intro/core-workflow" }
        ]
      },
      {
        dayNumber: 3,
        globalDayNumber: 63,
        title: "Remote State Persistence: S3 Backend, DynamoDB Locking & Encryption",
        focusArea: "State Security & Concurrency Control",
        learningObjective: "Configure secure remote state backend in Amazon S3 with AES-256 KMS encryption, bucket versioning, and DynamoDB table with `LockID` attribute for concurrency locking.",
        practicalExercise: "Migrate local terraform.tfstate to remote S3 backend; simulate concurrent apply attempts and verify DynamoDB state lock prevention.",
        miniProject: "Remote backend bootstrap script creating the required S3 bucket and DynamoDB lock table with least-privilege policies.",
        keyCommands: ["terraform init -migrate-state", "aws dynamodb scan --table-name terraform-locks"],
        resources: [
          { title: "Terraform S3 Backend Configuration", type: "documentation", url: "https://developer.hashicorp.com/terraform/language/settings/backends/s3" }
        ]
      },
      {
        dayNumber: 4,
        globalDayNumber: 64,
        title: "Dynamic HCL: Variables, Outputs, Locals, Data Sources & Functions",
        focusArea: "Dynamic Expressions & Functions",
        learningObjective: "Define input variables with type constraints and validation rules, export outputs, compute local values, query existing infrastructure with data sources, and use built-in functions (cidrsubnet, lookup, merge).",
        practicalExercise: "Use `cidrsubnet()` to dynamically calculate public and private subnet CIDRs from an input VPC CIDR variable across multiple availability zones.",
        miniProject: "Dynamic CIDR partitioning module calculating non-overlapping subnet allocations automatically.",
        keyCommands: ["terraform console", "cidrsubnet(\"10.0.0.0/16\", 4, 1)"],
        resources: [
          { title: "Terraform Built-in Functions Reference", type: "documentation", url: "https://developer.hashicorp.com/terraform/language/functions" }
        ]
      },
      {
        dayNumber: 5,
        globalDayNumber: 65,
        title: "Modular Architecture: Creating Reusable Child Modules with SemVer",
        focusArea: "Module Design & Composition",
        learningObjective: "Structure modular architectures with root module calling reusable child modules (VPC, Security, Compute), manage module inputs/outputs, and reference versioned Git sources.",
        practicalExercise: "Build a reusable `modules/vpc` child module with customizable subnet counts; instantiate module for staging and production environments.",
        miniProject: "Standardized enterprise module repository with documentation generated by terraform-docs.",
        keyCommands: ["terraform-docs markdown table . > README.md", "terraform init -upgrade"],
        resources: [
          { title: "Module Development Best Practices", type: "documentation", url: "https://developer.hashicorp.com/terraform/language/modules/develop" }
        ]
      },
      {
        dayNumber: 6,
        globalDayNumber: 66,
        title: "State Surgery, Disaster Drift Resolution & Static Security with tfsec",
        focusArea: "State Manipulation & Security Auditing",
        learningObjective: "Import unmanaged cloud resources with `terraform import`, refactor resource addresses with `terraform state mv`, resolve state drift, and run automated static security scans using tfsec.",
        practicalExercise: "Import existing EC2 instance into Terraform state without destruction; run tfsec scan and resolve all flagged security warnings.",
        miniProject: "Automated drift detection cron job executing `terraform plan -detailed-exitcode` and alerting on unauthorized console modifications.",
        keyCommands: ["terraform import aws_s3_bucket.my_bucket my-bucket-name", "terraform state list", "tfsec ."],
        resources: [
          { title: "tfsec: Static Analysis for Terraform Code", type: "github_repo", url: "https://github.com/aquasecurity/tfsec" }
        ]
      }
    ]
  },

  // ============================================================================
  // WEEK 12: Cloud DevOps Capstone
  // ============================================================================
  {
    weekNumber: 12,
    title: "Cloud DevOps Capstone",
    theme: "Portfolio Platform Synthesis, End-to-End GitOps, Observability & Defense",
    summary: "The capstone synthesis: architect, provision, deploy, monitor, and defend an end-to-end production cloud platform on AWS using Terraform, Kubernetes, GitHub Actions CI/CD, ArgoCD GitOps, and Prometheus telemetry.",
    weeklyProjectTitle: "Production Enterprise Cloud Platform Capstone Showcase",
    weeklyProjectDesc: "Full end-to-end integration: multi-region Terraform IaC, Amazon EKS Kubernetes cluster, GitOps automated continuous delivery, and full-stack Prometheus observability.",
    weeklyAssessmentTitle: "Capstone Technical Defense & MCA Cloud Engineering Faculty Evaluation",
    days: [
      {
        dayNumber: 1,
        globalDayNumber: 67,
        title: "Capstone Architecture Blueprint, Threat Modeling & High-Level Design",
        focusArea: "System Architecture & Threat Modeling",
        learningObjective: "Produce production architecture blueprints, evaluate STRIDE threat models, establish cloud cost budgets, and design high-availability SLA/SLO parameters.",
        practicalExercise: "Draft comprehensive architecture diagram illustrating multi-AZ VPC, EKS cluster, managed RDS database, CI/CD pipeline, and telemetry streams.",
        miniProject: "Production architecture design document (ADD) detailing security boundaries and disaster recovery runbooks.",
        keyCommands: ["git init capstone-platform", "mkdir -p terraform/ modules/ k8s/ gitops/"],
        resources: [
          { title: "AWS Well-Architected Cloud Systems Framework", type: "documentation", url: "https://aws.amazon.com/architecture/well-architected/" }
        ]
      },
      {
        dayNumber: 2,
        globalDayNumber: 68,
        title: "Automated Cloud Foundation: Deploying Multi-AZ AWS Infrastructure with Terraform",
        focusArea: "Infrastructure as Code Deployment",
        learningObjective: "Execute Terraform modules provisioning multi-AZ VPC, NAT Gateways, IAM OIDC providers, RDS PostgreSQL database, and S3 secure artifact storage.",
        practicalExercise: "Apply Terraform root module with remote state locking; verify all 28 cloud resources provision successfully with zero configuration drift.",
        miniProject: "Automated infrastructure validation suite running terraform plan and checking exit codes.",
        keyCommands: ["terraform init", "terraform plan -out=capstone.plan", "terraform apply capstone.plan"],
        resources: [
          { title: "Terraform AWS EKS Architecture Blueprint", type: "documentation", url: "https://registry.terraform.io/modules/terraform-aws-modules/eks/aws/latest" }
        ]
      },
      {
        dayNumber: 3,
        globalDayNumber: 69,
        title: "Container Orchestration Platform: Provisioning Production EKS & Ingress",
        focusArea: "Production Kubernetes Setup",
        learningObjective: "Configure Kubernetes EKS cluster with managed worker node groups, configure aws-auth ConfigMap, deploy NGINX Ingress Controller, and configure cert-manager for automated TLS.",
        practicalExercise: "Bootstrap EKS cluster nodes; deploy Ingress Controller with AWS NLB; verify external traffic routes into cluster over valid HTTPS.",
        miniProject: "Cluster bootstrapping automation script verifying CoreDNS, kube-proxy, and CNI plugin health.",
        keyCommands: ["aws eks update-kubeconfig --name capstone-eks", "kubectl get nodes -o wide", "kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/aws/deploy.yaml"],
        resources: [
          { title: "Amazon EKS User Guide", type: "documentation", url: "https://docs.aws.amazon.com/eks/latest/userguide/" }
        ]
      },
      {
        dayNumber: 4,
        globalDayNumber: 70,
        title: "End-to-End GitOps Continuous Delivery: GitHub Actions, ECR & ArgoCD",
        focusArea: "Automated Delivery Pipeline",
        learningObjective: "Connect GitHub Actions CI pipeline to build, test, and push Docker images to Amazon ECR; deploy ArgoCD to reconcile desired Git state with live cluster workloads.",
        practicalExercise: "Push application commit to GitHub repository; verify GitHub Actions builds and tags container, updates GitOps repository, and ArgoCD automatically syncs new release to EKS.",
        miniProject: "GitOps deployment repository with sync waves, health checks, and automated Slack release notifications.",
        keyCommands: ["kubectl create namespace argocd", "kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml", "argocd app sync capstone-app"],
        resources: [
          { title: "ArgoCD GitOps Architectural Principles", type: "documentation", url: "https://argo-cd.readthedocs.io/en/stable/" }
        ]
      },
      {
        dayNumber: 5,
        globalDayNumber: 71,
        title: "Production Observability Stack: Prometheus, Grafana Dashboards & Alerting",
        focusArea: "Observability, Telemetry & SLOs",
        learningObjective: "Deploy Prometheus Operator via Helm, configure ServiceMonitors, import production Grafana dashboards, and establish PromQL alert rules for pod crash loops and latency degradation.",
        practicalExercise: "Simulate service failure and load spikes; verify Prometheus fires alerts and Grafana visualizes real-time request rates, error percentages, and duration percentiles (p95/p99).",
        miniProject: "Comprehensive Grafana dashboard JSON displaying RED metrics (Rate, Errors, Duration) for all microservices.",
        keyCommands: ["helm install prometheus prometheus-community/kube-prometheus-stack", "kubectl get servicemonitors -A"],
        resources: [
          { title: "The RED Method: Microservice Monitoring", type: "article", url: "https://grafana.com/blog/2018/08/02/the-red-method-how-to-instrument-your-services/" }
        ]
      },
      {
        dayNumber: 6,
        globalDayNumber: 72,
        title: "Capstone Platform Defense: Academic Evaluation & Cloud Engineering Showcase",
        focusArea: "Capstone Defense & Faculty Evaluation",
        learningObjective: "Deliver complete technical presentation and live architectural demonstration of Gopi's Home Cloud Engineering Platform to academic faculty and mentors.",
        practicalExercise: "Demonstrate live progressive deployment, simulate node failure recovery, showcase zero state drift in Terraform, and defend design trade-offs.",
        miniProject: "Capstone portfolio repository containing architecture documentation, video demonstration, and verifiable cloud infrastructure code.",
        keyCommands: ["git status", "terraform plan", "kubectl get pods,svc,ingress -A", "argocd app list"],
        resources: [
          { title: "Gopi's Home Capstone Architecture Portfolio", type: "github_repo", url: "https://github.com/mock-gopi/gopis-home-cloud-platform" }
        ]
      }
    ]
  }
];
