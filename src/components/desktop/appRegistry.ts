import type { LucideIcon } from 'lucide-react';
import {
  Activity, Bot, Gauge, Disc, FileCode2, FolderOpen, Globe, Network,
  Package, Puzzle, Server, Settings, ShoppingBag, Terminal,
} from 'lucide-react';
import { AppId } from '../../store/useOSStore';

export interface AppDefinition {
  id: AppId;
  title: string;
  description: string;
  icon: LucideIcon;
  pinToDesktop: boolean;
}

export const APP_REGISTRY: Record<AppId, AppDefinition> = {
  terminal: { id: 'terminal', title: 'Terminal', description: 'xterm.js shell connected to LinuxRuntime', icon: Terminal, pinToDesktop: true },
  files: { id: 'files', title: 'File Manager', description: 'Browse Linux rootfs and shared /home volume', icon: FolderOpen, pinToDesktop: true },
  editor: { id: 'editor', title: 'Developer Studio', description: 'CodeMirror IDE with explorer, search, formatter, live preview, and terminal', icon: FileCode2, pinToDesktop: true },
  servers: { id: 'servers', title: 'Server Manager', description: 'Nginx, Apache, Node.js, Postfix+Dovecot, SSH', icon: Server, pinToDesktop: true },
  packages: { id: 'packages', title: 'Package Manager', description: 'Install and update packages with APK, APT, DNF, or Pacman', icon: Package, pinToDesktop: true },
  store: { id: 'store', title: 'Application Store', description: 'Discover, inspect permissions, and install desktop apps', icon: ShoppingBag, pinToDesktop: true },
  distros: { id: 'distros', title: 'VM & Distro Manager', description: 'Manage Linux VM instances, RAM/VGA, snapshots, ISOs, storage & logs', icon: Disc, pinToDesktop: true },
  monitor: { id: 'monitor', title: 'System Monitor', description: 'Real-time CPU, RAM, and Disk I/O telemetry', icon: Activity, pinToDesktop: true },
  network: { id: 'network', title: 'Network Manager', description: 'Interfaces, IP/DNS config, routing, firewall, and diagnostics', icon: Network, pinToDesktop: true },
  settings: { id: 'settings', title: 'Settings', description: 'Runtime adapter, storage, and security limits', icon: Settings, pinToDesktop: true },
  control: { id: 'control', title: 'Control Center', description: 'Unified Linux environment dashboard, runtime controls, metrics, and snapshots', icon: Gauge, pinToDesktop: true },
  assistant: { id: 'assistant', title: 'Linux Assistant', description: 'Guided diagnostics and reviewed read-only Linux command recipes', icon: Bot, pinToDesktop: true },
  preview: { id: 'preview', title: 'In-Tab Web Preview', description: 'Preview locally hosted web services inside this tab', icon: Globe, pinToDesktop: false },
  storeapp: { id: 'storeapp', title: 'Store Application', description: 'Installed desktop application window', icon: Puzzle, pinToDesktop: false },
};

export const DESKTOP_APPS = Object.values(APP_REGISTRY).filter((a) => a.pinToDesktop);
