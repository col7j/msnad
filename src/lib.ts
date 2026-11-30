export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const blob = new Blob(['﻿' + rows.map((r) => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export const joinLink = (code: string) => `${location.origin}${location.pathname}#/join/${code}`;
export async function copyText(t: string) { try { await navigator.clipboard.writeText(t); return true; } catch { const i = document.createElement('input'); i.value = t; document.body.appendChild(i); i.select(); const ok = document.execCommand('copy'); i.remove(); return ok; } }
