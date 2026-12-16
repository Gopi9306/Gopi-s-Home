import React from 'react';

interface ArchitectureDiagramProps {
  weekNumber: number;
  globalDayNumber: number;
  title: string;
  focusArea: string;
}

interface DiagramLayer {
  badge: string;
  title: string;
  nodes: string[];
  accent?: boolean;
}

function getDomainDiagram(weekNumber: number, globalDayNumber: number, focusArea: string): {
  heading: string;
  subtitle: string;
  layers: DiagramLayer[];
  flowLabel: string;
} {
  if (weekNumber === 1 && globalDayNumber === 1) {
    return {
      heading: 'Linux Kernel & Virtual Filesystem Architecture',
      subtitle: 'Ring 3 User Space → Syscall Gate → Ring 0 Kernel & Virtual FS',
      flowLabel: 'User Command → glibc / syscall() → VFS / Kernel Subsystem → /proc · /sys · /dev',
      layers: [
        {
          badge: 'RING 3 · USER SPACE',
          title: 'Shell & CLI Utilities',
          nodes: ['Bash / POSIX Shell', 'uname · sysctl · df', 'Process (/proc/$$)'],
        },
        {
          badge: 'SYSCALL BOUNDARY',
          title: 'POSIX System Call Interface (glibc → kernel trap)',
          nodes: ['open() / read()', 'fork() / execve()', 'ioctl() / uname()'],
          accent: true,
        },
        {
          badge: 'RING 0 · KERNEL SPACE',
          title: 'Linux Kernel Subsystems & Virtual Filesystems',
          nodes: ['/proc (Kernel & PIDs)', '/sys (Devices & Bus)', '/dev (Block & TTY)'],
        },
      ],
    };
  }

  if (weekNumber === 1) {
    return {
      heading: 'Linux Host & Subsystem Architecture',
      subtitle: focusArea,
      flowLabel: 'Operator CLI → PAM / POSIX Boundary → Systemd / Kernel / Storage',
      layers: [
        {
          badge: 'USER SPACE',
          title: 'Admin Shell & Policy Layer',
          nodes: ['Bash / SSH Bastion', 'ACL / chmod / sudo', 'systemctl / journalctl'],
        },
        {
          badge: 'CONTROL PLANE',
          title: 'Kernel Security & Service Supervision',
          nodes: ['POSIX UID/GID/ACL', 'systemd Unit Graph', 'UFW / Fail2ban'],
          accent: true,
        },
        {
          badge: 'STORAGE & KERNEL',
          title: 'Hardware & Filesystem Persistence',
          nodes: ['LVM (PV → VG → LV)', 'ext4 / XFS / fstab', 'Kernel Auditd Logs'],
        },
      ],
    };
  }

  if (weekNumber === 2) {
    return {
      heading: 'Linux Network & Packet Path Architecture',
      subtitle: focusArea,
      flowLabel: 'Socket App → TCP/IP Stack → Netfilter / Routing → NIC Interface',
      layers: [
        {
          badge: 'APPLICATION',
          title: 'Network Clients & Daemons',
          nodes: ['curl · dig · ss', 'HTTP / TLS Sockets', 'systemd-resolved'],
        },
        {
          badge: 'KERNEL NET STACK',
          title: 'Routing, Namespaces & Netfilter',
          nodes: ['iproute2 / Routing', 'iptables / UFW Hooks', 'DNS / ARP Tables'],
          accent: true,
        },
        {
          badge: 'LINK LAYER',
          title: 'Interfaces & Packet Capture',
          nodes: ['eth0 / veth Pairs', 'tcpdump Telemetry', 'Ingress / Egress'],
        },
      ],
    };
  }

  if (weekNumber === 3) {
    return {
      heading: 'Python Cloud Automation Architecture',
      subtitle: focusArea,
      flowLabel: 'CLI Entrypoint → SDK / SSH Driver → Idempotent Cloud / Host State',
      layers: [
        {
          badge: 'AUTOMATION CLI',
          title: 'Python 3.11+ Runtime & Tests',
          nodes: ['click / argparse', 'pytest Validation', 'venv Isolation'],
        },
        {
          badge: 'API & SSH DRIVERS',
          title: 'boto3 & Paramiko Execution Engine',
          nodes: ['boto3 AWS Clients', 'paramiko SSH Ops', 'Retry & Backoff'],
          accent: true,
        },
        {
          badge: 'TARGET INFRA',
          title: 'Managed Cloud & Linux Endpoints',
          nodes: ['AWS Control Plane', 'Remote Linux Hosts', 'Audit JSON Logs'],
        },
      ],
    };
  }

  if (weekNumber >= 4 && weekNumber <= 6) {
    return {
      heading: 'AWS Cloud Infrastructure Architecture',
      subtitle: focusArea,
      flowLabel: 'Edge / Route 53 / WAF → ALB Public Subnet → App & RDS Private Subnets',
      layers: [
        {
          badge: 'EDGE & IAM',
          title: 'Identity, DNS & Edge Protection',
          nodes: ['IAM Least Privilege', 'Route 53 + ACM TLS', 'AWS WAF'],
        },
        {
          badge: 'VPC ROUTING',
          title: 'Public & Private Multi-AZ Subnets',
          nodes: ['ALB / Auto Scaling', 'NAT Gateway', 'Security Groups / NACLs'],
          accent: true,
        },
        {
          badge: 'DATA & OBSERVABILITY',
          title: 'Persistent Storage & Telemetry',
          nodes: ['EC2 / S3 / EBS', 'RDS Aurora Private', 'CloudWatch & SSM'],
        },
      ],
    };
  }

  if (weekNumber === 7 || weekNumber === 8) {
    return {
      heading: weekNumber === 7 ? 'Container Runtime & Isolation Architecture' : 'GitOps CI/CD Pipeline Architecture',
      subtitle: focusArea,
      flowLabel:
        weekNumber === 7
          ? 'Docker CLI → containerd → Namespaces & cgroups v2 → OCI Layers'
          : 'Git Push → Webhook → Build & Scan → Artifact Registry → Deploy',
      layers:
        weekNumber === 7
          ? [
              {
                badge: 'ORCHESTRATION',
                title: 'Docker Engine & Compose v2',
                nodes: ['Dockerfile Multi-Stage', 'Compose Networks', 'Non-Root User'],
              },
              {
                badge: 'KERNEL ISOLATION',
                title: 'containerd + Linux Primitives',
                nodes: ['Namespaces (PID/NET)', 'cgroups v2 Limits', 'Trivy CVE Scan'],
                accent: true,
              },
              {
                badge: 'STORAGE & NET',
                title: 'OverlayFS & Bridge Networking',
                nodes: ['Immutable OCI Layers', 'Bind / Named Volumes', 'Bridge DNS'],
              },
            ]
          : [
              {
                badge: 'SOURCE TRIGGER',
                title: 'Version Control & Webhooks',
                nodes: ['GitHub Branch Rules', 'Signed Commits', 'PR Status Checks'],
              },
              {
                badge: 'CI RUNNER',
                title: 'Jenkins Ephemeral Docker Agents',
                nodes: ['Build & Unit Test', 'SonarQube SAST', 'Trivy Image Scan'],
                accent: true,
              },
              {
                badge: 'DELIVERY',
                title: 'Immutable Artifact Promotion',
                nodes: ['Registry Tagging', 'Staging Verification', 'Zero-Drift Rollout'],
              },
            ],
    };
  }

  return {
    heading: `${weekNumber === 9 ? 'Kubernetes' : weekNumber === 10 ? 'Ansible' : weekNumber === 11 ? 'Terraform' : 'Production DevOps'} Architecture`,
    subtitle: focusArea,
    flowLabel: 'Declarative Spec → Control Plane Reconciliation → Observed Production State',
    layers: [
      {
        badge: 'DECLARATIVE SPEC',
        title: 'Infrastructure & Workload Definitions',
        nodes:
          weekNumber === 9
            ? ['Helm Charts / YAML', 'kubectl CLI', 'Ingress Rules']
            : weekNumber === 10
            ? ['Ansible Playbooks', 'Jinja2 Templates', 'Vault Secrets']
            : ['Terraform HCL', 'Modular Variables', 'tfsec Policy Check'],
      },
      {
        badge: 'RECONCILIATION',
        title: 'Control Plane & State Validation',
        nodes:
          weekNumber === 9
            ? ['API Server / etcd', 'Scheduler & Controller', 'RBAC Policies']
            : weekNumber === 10
            ? ['SSH Control Node', 'Idempotent Modules', 'Handler Triggers']
            : ['S3 Remote State', 'DynamoDB State Lock', 'Plan / Diff Gate'],
        accent: true,
      },
      {
        badge: 'RUNTIME TARGET',
        title: 'Worker Nodes & Observability',
        nodes: ['Worker Compute', 'Health Probes', 'Prometheus / Logs'],
      },
    ],
  };
}

export const ArchitectureDiagram: React.FC<ArchitectureDiagramProps> = ({
  weekNumber,
  globalDayNumber,
  focusArea,
}) => {
  const diagram = getDomainDiagram(weekNumber, globalDayNumber, focusArea);

  return (
    <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-[6px] p-3 sm:p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#111111]">
            {diagram.heading}
          </h3>
          <p className="text-[11px] text-[#525252] mt-0.5">{diagram.subtitle}</p>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-[4px] bg-[#FFFFFF] border border-[#E5E5E5] text-[#525252]">
          DAY {globalDayNumber.toString().padStart(2, '0')} · ARCHITECTURE
        </span>
      </div>

      {/* Compact Responsive Layered Architecture Visual */}
      <div className="space-y-1.5">
        {diagram.layers.map((layer, idx) => (
          <React.Fragment key={layer.badge}>
            <div
              className={`rounded-[6px] p-2.5 border transition-colors ${
                layer.accent
                  ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                  : 'bg-[#FFFFFF] text-[#111111] border-[#E5E5E5]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                <span
                  className={`text-[10px] font-mono uppercase tracking-wider font-semibold ${
                    layer.accent ? 'text-[#D4D4D4]' : 'text-[#737373]'
                  }`}
                >
                  {layer.badge}
                </span>
                <span
                  className={`text-[11px] font-semibold ${
                    layer.accent ? 'text-[#FFFFFF]' : 'text-[#111111]'
                  }`}
                >
                  {layer.title}
                </span>
              </div>
              <div className="flex flex-wrap sm:grid sm:grid-cols-3 gap-1.5">
                {layer.nodes.map((node) => (
                  <div
                    key={node}
                    className={`px-2 py-1 rounded-[4px] text-[10px] sm:text-[11px] font-mono text-center truncate border flex-1 min-w-[90px] ${
                      layer.accent
                        ? 'bg-[#262626] text-[#FFFFFF] border-[#3A3A3A]'
                        : 'bg-[#F5F5F5] text-[#111111] border-[#E5E5E5]'
                    }`}
                    title={node}
                  >
                    {node}
                  </div>
                ))}
              </div>
            </div>
            {idx < diagram.layers.length - 1 && (
              <div className="flex justify-center" aria-hidden="true">
                <span className="text-[10px] font-mono text-[#737373] leading-none">↓</span>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="pt-1 border-t border-[#E5E5E5] text-[10px] font-mono text-[#525252] flex items-center gap-1.5 overflow-x-auto">
        <span className="font-semibold text-[#111111] shrink-0">FLOW:</span>
        <span className="truncate">{diagram.flowLabel}</span>
      </div>
    </div>
  );
};
