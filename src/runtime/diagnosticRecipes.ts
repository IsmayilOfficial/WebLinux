/** Reviewed, read-only shell diagnostics used by LinuxAssistantApp.
 * Keep commands static: never interpolate user-provided text into these recipes.
 */
export type DiagnosticTopic = 'disk' | 'memory' | 'network' | 'processes' | 'logs' | 'packages';
export interface DiagnosticRecipe {
  title: string;
  description: string;
  command: string;
  why: string;
}

export const DIAGNOSTIC_RECIPES: Readonly<Record<DiagnosticTopic, DiagnosticRecipe>> = {
  disk: { title: 'Inspect disk usage', description: 'Find filesystems with high usage.', command: 'df -hT', why: 'Reads mounted filesystem capacity and usage. It does not modify files.' },
  memory: { title: 'Inspect memory', description: 'Review RAM and swap utilization.', command: 'free -h', why: 'Displays memory totals and current usage without changing system state.' },
  network: { title: 'Inspect network', description: 'Review interfaces, addresses and routes.', command: 'ip -brief address && ip route', why: 'Reads interface and routing information only.' },
  processes: { title: 'Find resource-heavy processes', description: 'List the top CPU and memory consumers.', command: 'ps aux --sort=-%cpu | head -n 12', why: 'Reads process metadata and sorts by CPU usage.' },
  logs: { title: 'Inspect recent system logs', description: 'Read recent journal entries when available.', command: 'journalctl -n 60 --no-pager 2>/dev/null || tail -n 60 /var/log/messages 2>/dev/null || true', why: 'Reads recent logs. Access depends on the active distro and permissions.' },
  packages: { title: 'Inspect package updates', description: 'Check package manager identity and version.', command: 'cat /etc/os-release && (command -v apt || command -v apk || command -v dnf || command -v pacman)', why: 'Reads distribution metadata and detects an available package manager; it does not install or update packages.' },
};
