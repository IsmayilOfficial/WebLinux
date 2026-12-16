import React, { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowRight, Camera, Cpu, HardDrive, Layers3, Play, RefreshCw, ShieldCheck, Square, Terminal, Workflow } from 'lucide-react';
import { useOSStore } from '../store/useOSStore';
import type { RuntimeMetrics } from '../runtime/types';

const panel = 'rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80';
const action = 'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-sky-400 hover:text-sky-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:text-sky-300';

export const ControlDashboardApp: React.FC = () => {
  const runtimeMode = useOSStore((s) => s.runtimeMode);
  const runtimeStatus = useOSStore((s) => s.runtimeStatus);
  const activeDistroId = useOSStore((s) => s.activeDistroId);
  const installedDistros = useOSStore((s) => s.installedDistros);
  const getActiveRuntime = useOSStore((s) => s.getActiveRuntime);
  const openWindow = useOSStore((s) => s.openWindow);
  const stopRuntime = useOSStore((s) => s.stopRuntime);
  const bootDistro = useOSStore((s) => s.bootDistro);
  const saveVmSnapshot = useOSStore((s) => s.saveVmSnapshot);
  const addToast = useOSStore((s) => s.addToast);
  const [metrics, setMetrics] = useState<RuntimeMetrics | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setInterval> | undefined;
    const refresh = async () => {
      if (runtimeStatus.state !== 'running') { if (active) setMetrics(null); return; }
      try { const next = await getActiveRuntime().getMetrics(); if (active) { setMetrics(next); setError(''); } }
      catch (e) { if (active) setError(e instanceof Error ? e.message : 'Metrics unavailable'); }
    };
    void refresh();
    timer = setInterval(() => void refresh(), 4000);
    return () => { active = false; if (timer) clearInterval(timer); };
  }, [getActiveRuntime, runtimeStatus.state, activeDistroId]);

  const instances = useMemo(() => Object.values(installedDistros), [installedDistros]);
  const activeName = installedDistros[activeDistroId]?.displayName ?? activeDistroId ?? 'No active environment';
  const isRunning = runtimeStatus.state === 'running';
  const memory = metrics?.memoryTotalBytes ? `${(metrics.memoryUsedBytes / 1024 ** 2).toFixed(0)} / ${(metrics.memoryTotalBytes / 1024 ** 2).toFixed(0)} MB` : '—';
  const cpu = metrics ? `${Math.max(0, Math.min(100, metrics.cpuPercent)).toFixed(1)}%` : '—';
  const disk = metrics?.storageQuotaBytes ? `${(metrics.storageUsedBytes / 1024 ** 2).toFixed(1)} / ${(metrics.storageQuotaBytes / 1024 ** 2).toFixed(0)} MB` : '—';

  const run = async (task: () => Promise<unknown>, success: string) => {
    setBusy(true); setError('');
    try { await task(); addToast({ title: success, variant: 'success', source: 'Control Center' }); }
    catch (e) { const message = e instanceof Error ? e.message : 'Action failed'; setError(message); addToast({ title: 'Action failed', message, variant: 'error', source: 'Control Center' }); }
    finally { setBusy(false); }
  };

  return <div className="h-full overflow-auto bg-slate-50 p-4 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:p-5">
    <div className="mx-auto max-w-6xl space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div><div className="text-[10px] font-bold uppercase tracking-[.2em] text-sky-600 dark:text-sky-400">WebLinux / Overview</div><h2 className="mt-1 text-xl font-bold tracking-tight">Environment Control Center</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">A live view of your Linux workspace and development tools.</p></div>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold dark:border-slate-700 dark:bg-slate-900">{runtimeMode.toUpperCase()} RUNTIME</span>
      </header>
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[{label:'Environment',value:activeName,icon:Layers3},{label:'CPU usage',value:cpu,icon:Cpu},{label:'Memory',value:memory,icon:Activity},{label:'Storage',value:disk,icon:HardDrive}].map((item) => <div className={panel} key={item.label}><div className="flex items-center justify-between text-slate-500 dark:text-slate-400"><span className="text-[11px]">{item.label}</span><item.icon className="h-4 w-4"/></div><div className="mt-3 truncate text-base font-bold" title={item.value}>{item.value}</div></div>)}
      </section>
      <section className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-3"><div><div className="flex items-center gap-2 text-sm font-bold"><span className={`h-2 w-2 rounded-full ${isRunning ? 'bg-emerald-500' : runtimeStatus.state === 'error' ? 'bg-rose-500' : 'bg-slate-400'}`}/>{isRunning ? 'Environment running' : runtimeStatus.state === 'booting' ? 'Starting environment' : runtimeStatus.state === 'error' ? 'Runtime error' : 'Environment stopped'}</div><p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{activeName} · {runtimeStatus.bootStage || 'Ready'}{runtimeStatus.remoteConnected ? ' · remote connected' : ''}</p></div>
          <div className="flex flex-wrap gap-2"><button className={action} disabled={busy || isRunning || !activeDistroId} onClick={() => void run(() => bootDistro(activeDistroId), 'Environment started')}><Play className="h-3.5 w-3.5"/> Start</button><button className={action} disabled={busy || !isRunning} onClick={() => void run(() => stopRuntime(), 'Environment stopped')}><Square className="h-3.5 w-3.5"/> Stop</button><button className={action} disabled={busy || !isRunning} onClick={() => void run(async () => { await stopRuntime(); await bootDistro(activeDistroId, false); }, 'Environment restarted')}><RefreshCw className="h-3.5 w-3.5"/> Restart</button><button className={action} disabled={busy || !isRunning} onClick={() => void run(() => saveVmSnapshot(), 'Snapshot saved')}><Camera className="h-3.5 w-3.5"/> Snapshot</button></div>
        </div>
        {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{error}</p>}
        {runtimeStatus.state === 'booting' && <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full bg-sky-500 transition-all" style={{width:`${Math.max(0,Math.min(100,runtimeStatus.bootProgress))}%`}}/></div>}
      </section>
      <section className="grid gap-3 md:grid-cols-2">
        <div className={panel}><div className="flex items-center gap-2 text-sm font-bold"><Workflow className="h-4 w-4 text-sky-500"/> Your environments</div><div className="mt-3 space-y-2">{instances.length ? instances.map((instance) => <div key={instance.distroId} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/70"><div className="min-w-0"><div className="truncate text-xs font-semibold">{instance.displayName || instance.distroId}</div><div className="text-[10px] text-slate-500">{instance.baseDistroId || instance.distroId} · {instance.hasSavedSnapshot ? 'Snapshot available' : 'No snapshot'}</div></div><button className="text-[11px] font-semibold text-sky-600 hover:underline dark:text-sky-400" onClick={() => openWindow('distros')}>Manage <ArrowRight className="inline h-3 w-3"/></button></div>) : <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800/70">No saved instances yet. Open VM & Distro Manager to create one.</p>}</div><button className={`${action} mt-3 w-full`} onClick={() => openWindow('distros')}>Open environment manager</button></div>
        <div className={panel}><div className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="h-4 w-4 text-emerald-500"/> Workspace shortcuts</div><div className="mt-3 grid grid-cols-2 gap-2">{[{id:'terminal' as const,label:'Terminal',icon:Terminal},{id:'editor' as const,label:'Developer Studio',icon:Workflow},{id:'monitor' as const,label:'System Monitor',icon:Activity},{id:'store' as const,label:'Application Store',icon:Layers3}].map((item) => <button key={item.id} className={`${action} justify-start`} onClick={() => openWindow(item.id)}><item.icon className="h-3.5 w-3.5"/>{item.label}</button>)}</div><p className="mt-3 text-[10px] leading-relaxed text-slate-500 dark:text-slate-400">Browser sandbox, local containers and remote containers have different execution and security boundaries. Confirm the selected runtime before running workloads.</p></div>
      </section>
      <footer className="flex items-center justify-between text-[10px] text-slate-500"><span>Metrics refresh every 4 seconds while the runtime is running.</span><span>{instances.length} configured environment{instances.length === 1 ? '' : 's'}</span></footer>
    </div>
  </div>;
};
