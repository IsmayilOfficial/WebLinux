import { BrowserRuntime } from './BrowserRuntime';
import { DEFAULT_LOCAL_AGENT_WS_URL, LocalContainerRuntime } from './LocalContainerRuntime';
import { RemoteRuntime } from './RemoteRuntime';
import { VirtualMachineRuntime } from './VirtualMachineRuntime';
import { LinuxRuntime, RuntimeMode } from './types';

export interface RuntimeFactoryOptions {
  onVfsMutate?: () => void;
  remoteWsUrl?: string;
  localAgentWsUrl?: string;
  onStatusChange?: (mode: RuntimeMode, runtime: LinuxRuntime) => void;
}

/**
 * RuntimeFactory owns selection, creation, configuration, and lifecycle
 * management across all supported LinuxRuntime adapters:
 * - 'browser': BrowserRuntime (WebAssembly / IndexedDB Sandbox)
 * - 'local':   LocalContainerRuntime (Local Podman/Docker/WSL2 agent)
 * - 'remote':  RemoteRuntime (Authenticated WSS remote host)
 * - 'vm':      VirtualMachineRuntime (Future full VM adapter)
 */
export class RuntimeFactory {
  private browserRuntime: BrowserRuntime | null = null;
  private localRuntime: LocalContainerRuntime | null = null;
  private remoteRuntime: RemoteRuntime | null = null;
  private vmRuntime: VirtualMachineRuntime | null = null;

  private readonly onVfsMutate?: () => void;
  private remoteWsUrl: string;
  private localAgentWsUrl: string;
  private remoteAuthToken = '';
  private localAuthToken = '';

  constructor(options: RuntimeFactoryOptions = {}) {
    this.onVfsMutate = options.onVfsMutate;
    this.remoteWsUrl = options.remoteWsUrl ?? 'ws://localhost:8080/ws/runtime';
    this.localAgentWsUrl = options.localAgentWsUrl ?? DEFAULT_LOCAL_AGENT_WS_URL;
  }

  public getBrowserRuntime(): BrowserRuntime {
    if (!this.browserRuntime) {
      this.browserRuntime = new BrowserRuntime(this.onVfsMutate);
    }
    return this.browserRuntime;
  }

  public getLocalRuntime(): LocalContainerRuntime {
    if (!this.localRuntime) {
      this.localRuntime = new LocalContainerRuntime(this.localAgentWsUrl);
      if (this.localAuthToken) {
        this.localRuntime.setAuthToken(this.localAuthToken);
      }
    }
    return this.localRuntime;
  }

  public getRemoteRuntime(): RemoteRuntime {
    if (!this.remoteRuntime) {
      this.remoteRuntime = new RemoteRuntime(this.remoteWsUrl);
      if (this.remoteAuthToken) {
        this.remoteRuntime.setAuthToken(this.remoteAuthToken);
      }
    }
    return this.remoteRuntime;
  }

  public getVirtualMachineRuntime(): VirtualMachineRuntime {
    if (!this.vmRuntime) {
      this.vmRuntime = new VirtualMachineRuntime();
    }
    return this.vmRuntime;
  }

  public getRuntime(mode: RuntimeMode): LinuxRuntime {
    switch (mode) {
      case 'browser':
        return this.getBrowserRuntime();
      case 'local':
        return this.getLocalRuntime();
      case 'remote':
        return this.getRemoteRuntime();
      case 'vm':
        return this.getVirtualMachineRuntime();
      default: {
        const exhaustive: never = mode;
        throw new Error(`Unsupported runtime mode: ${String(exhaustive)}`);
      }
    }
  }

  public setRemoteEndpoint(wsUrl: string): void {
    this.remoteWsUrl = wsUrl;
    if (this.remoteRuntime) {
      this.remoteRuntime.setEndpoint(wsUrl);
    }
  }

  public setLocalAgentEndpoint(wsUrl: string): void {
    this.localAgentWsUrl = wsUrl;
    if (this.localRuntime) {
      this.localRuntime.setEndpoint(wsUrl);
    }
  }

  public setRemoteAuthToken(token: string): void {
    this.remoteAuthToken = token;
    if (this.remoteRuntime) {
      this.remoteRuntime.setAuthToken(token);
    }
  }

  public setLocalAuthToken(token: string): void {
    this.localAuthToken = token;
    if (this.localRuntime) {
      this.localRuntime.setAuthToken(token);
    }
  }

  public async switchRuntime(currentMode: RuntimeMode, nextMode: RuntimeMode): Promise<LinuxRuntime> {
    if (currentMode !== nextMode) {
      const prev = this.getRuntime(currentMode);
      await prev.stop();
    }
    return this.getRuntime(nextMode);
  }
}

export function isRealContainerOrVmMode(mode: RuntimeMode): boolean {
  return mode === 'local' || mode === 'remote' || mode === 'vm';
}

export function getRuntimeDisplayName(mode: RuntimeMode): string {
  switch (mode) {
    case 'browser':
      return 'Browser Sandbox (v86 WASM)';
    case 'local':
      return 'Local Linux Container';
    case 'remote':
      return 'Remote Linux Host';
    case 'vm':
      return 'Virtual Machine (Future)';
  }
}
