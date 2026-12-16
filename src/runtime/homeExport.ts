import { zipSync, Zippable } from 'fflate';
import { listHomeAll } from './idbStorage';

export interface HomeExportResult {
  fileCount: number;
  sizeBytes: number;
  fileName: string;
}

export async function exportSharedHomeZip(): Promise<HomeExportResult> {
  const nodes = await listHomeAll();
  const zipInput: Zippable = {};
  const dirHasChild = new Set<string>();

  for (const node of nodes) {
    const idx = node.path.lastIndexOf('/');
    if (idx > 0) {
      dirHasChild.add(node.path.slice(0, idx));
    }
  }

  let fileCount = 0;
  for (const node of nodes) {
    const rel = node.path.replace(/^\/+/, '');
    if (!rel) continue;
    if (node.type === 'directory') {
      if (!dirHasChild.has(node.path)) {
        zipInput[`${rel}/`] = [new Uint8Array(0), { mtime: new Date(node.modifiedAt) }];
      }
    } else {
      const payload = node.data ? new Uint8Array(node.data) : new Uint8Array(0);
      zipInput[rel] = [payload, { mtime: new Date(node.modifiedAt) }];
      fileCount += 1;
    }
  }

  if (Object.keys(zipInput).length === 0) {
    zipInput['home/'] = new Uint8Array(0);
  }

  const zipped = zipSync(zipInput, { level: 6 });
  const blob = new Blob([zipped], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const fileName = `weblinux-home-${stamp}.zip`;
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { fileCount, sizeBytes: blob.size, fileName };
}
