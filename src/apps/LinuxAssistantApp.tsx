import React, { useMemo, useState } from 'react';
import { AlertTriangle, Bot, Clipboard, Play, ShieldCheck, Terminal } from 'lucide-react';
import { useOSStore } from '../store/useOSStore';
import { DIAGNOSTIC_RECIPES } from '../runtime/diagnosticRecipes';
import type { DiagnosticTopic } from '../runtime/diagnosticRecipes';

export const LinuxAssistantApp: React.FC = () => {
  const runtime = useOSStore((s) => s.getActiveRuntime);
  const runtimeStatus = useOSStore((s) => s.runtimeStatus);
  const addToast = useOSStore((s) => s.addToast);
  const [topic, setTopic] = useState<DiagnosticTopic>('disk');
  const [output, setOutput] = useState('Choose a diagnostic task, review the command, then run it when you are ready.');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const selected = DIAGNOSTIC_RECIPES[topic];
  const topics = useMemo(() => Object.entries(DIAGNOSTIC_RECIPES) as [DiagnosticTopic, typeof DIAGNOSTIC_RECIPES[DiagnosticTopic]][], []);

  const execute = async () => {
    if (runtimeStatus.state !== 'running') { setOutput('Start a Linux environment before running diagnostics.'); return; }
    setBusy(true); setOutput(`$ ${selected.command}\n\nRunning read-only diagnostic…`);
    try {
      const result = await runtime().exec(selected.command);
      setOutput(`$ ${selected.command}\n\n${result.stdout || '(no standard output)'}${result.stderr ? `\n\n[stderr]\n${result.stderr}` : ''}\n\nExit code: ${result.exitCode}`);
    } catch (e) { setOutput(`Command failed: ${e instanceof Error ? e.message : 'Unknown error'}`); }
    finally { setBusy(false); }
  };

  return <div className="flex h-full flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    <header className="border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"><div className="flex items-center gap-2"><Bot className="h-4 w-4 text-sky-500"/><h2 className="text-sm font-bold">Linux Assistant</h2><span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">SAFE DIAGNOSTICS</span></div><p className="mt-1 text-[11px] text-slate-500">Guided, read-only troubleshooting for your active Linux runtime.</p></header>
    <div className="grid min-h-0 flex-1 md:grid-cols-[220px_1fr]">
      <aside className="border-b border-slate-200 p-3 dark:border-slate-800 md:border-b-0 md:border-r"><div className="mb-2 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Diagnostic recipes</div>{topics.map(([id, recipe]) => <button key={id} onClick={() => setTopic(id)} className={`mb-1 w-full rounded-lg px-3 py-2 text-left text-xs transition ${topic === id ? 'bg-sky-50 font-semibold text-sky-700 dark:bg-sky-950/50 dark:text-sky-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900'}`}>{recipe.title}</button>)}</aside>
      <main className="flex min-h-0 flex-col gap-3 overflow-auto p-4">
        <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><div className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="h-4 w-4 text-emerald-500"/>{selected.title}</div><p className="mt-1 text-xs text-slate-500">{selected.description}</p><div className="mt-3 rounded-lg bg-slate-950 p-3 font-mono text-xs text-emerald-300">$ {selected.command}</div><p className="mt-2 text-[11px] leading-relaxed text-slate-500">{selected.why}</p><div className="mt-3 flex flex-wrap gap-2"><button onClick={() => void execute()} disabled={busy || runtimeStatus.state !== 'running'} className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-500 disabled:opacity-40"><Play className="h-3.5 w-3.5"/>{busy ? 'Running…' : 'Run diagnostic'}</button><button onClick={() => { void navigator.clipboard.writeText(selected.command).then(() => { setCopied(true); addToast({ title: 'Command copied', variant: 'success', source: 'Linux Assistant' }); }).catch(() => { setCopied(false); addToast({ title: 'Clipboard unavailable', message: 'Select and copy the command manually.', variant: 'warning', source: 'Linux Assistant' }); }); }} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700"><Clipboard className="h-3.5 w-3.5"/>{copied ? 'Copied' : 'Copy command'}</button></div></section>
        <section className="flex min-h-[180px] flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"><div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800"><Terminal className="h-3.5 w-3.5"/> Diagnostic output</div><pre className="min-h-0 flex-1 overflow-auto whitespace-pre-wrap break-words p-3 font-mono text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">{output}</pre></section>
        <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-[10px] leading-relaxed text-amber-800 dark:bg-amber-950/30 dark:text-amber-200"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0"/>This assistant currently uses reviewed local diagnostic recipes, not a remote generative AI model. It never runs arbitrary text from a chat prompt. Review each command before execution; package installation, deletion and configuration changes are intentionally not automated here.</div>
      </main>
    </div>
  </div>;
};
