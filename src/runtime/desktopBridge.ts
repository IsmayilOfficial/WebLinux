import { DEFAULT_LOCAL_AGENT_WS_URL } from './LocalContainerRuntime';

export interface DesktopRuntimeBridgeInfo {
  isDesktopApp: boolean;
  platform: string;
  sidecarManaged: boolean;
  defaultAgentWsUrl: string;
}

interface TauriInternalsLike {
  invoke?: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
}

export function isTauriDesktop(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as Window & { __TAURI_INTERNALS__?: TauriInternalsLike };
  return typeof w.__TAURI_INTERNALS__?.invoke === 'function';
}

export async function getDesktopRuntimeInfo(): Promise<DesktopRuntimeBridgeInfo> {
  const fallbackPlatform =
    typeof navigator !== 'undefined' ? navigator.platform || 'browser' : 'browser';

  if (typeof window !== 'undefined') {
    const w = window as Window & { __TAURI_INTERNALS__?: TauriInternalsLike };
    if (typeof w.__TAURI_INTERNALS__?.invoke === 'function') {
      try {
        const res = await w.__TAURI_INTERNALS__.invoke<Partial<DesktopRuntimeBridgeInfo>>(
          'get_desktop_runtime_info'
        );
        return {
          isDesktopApp: true,
          platform: typeof res.platform === 'string' ? res.platform : fallbackPlatform,
          sidecarManaged: Boolean(res.sidecarManaged),
          defaultAgentWsUrl:
            typeof res.defaultAgentWsUrl === 'string' && res.defaultAgentWsUrl
              ? res.defaultAgentWsUrl
              : DEFAULT_LOCAL_AGENT_WS_URL,
        };
      } catch {
        return {
          isDesktopApp: true,
          platform: fallbackPlatform,
          sidecarManaged: false,
          defaultAgentWsUrl: DEFAULT_LOCAL_AGENT_WS_URL,
        };
      }
    }
  }

  return {
    isDesktopApp: false,
    platform: fallbackPlatform,
    sidecarManaged: false,
    defaultAgentWsUrl: DEFAULT_LOCAL_AGENT_WS_URL,
  };
}
