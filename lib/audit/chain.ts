import { createHash } from 'node:crypto';
export type AuditEntry = { sequence: number; action: string; actor: string; previousHash: string; hash: string; at: string };
const entries: AuditEntry[] = [];
export function appendAudit(action: string, actor = 'system'): AuditEntry {
  const previousHash = entries.at(-1)?.hash ?? 'GENESIS';
  const sequence = entries.length + 1; const at = new Date().toISOString();
  const hash = createHash('sha256').update(`${sequence}|${action}|${actor}|${previousHash}|${at}`).digest('hex');
  const entry = { sequence, action, actor, previousHash, hash, at }; entries.push(entry); return entry;
}
export function verifyAudit() {
  return entries.every((entry, i) => entry.previousHash === (i ? entries[i - 1].hash : 'GENESIS') && entry.hash === createHash('sha256').update(`${entry.sequence}|${entry.action}|${entry.actor}|${entry.previousHash}|${entry.at}`).digest('hex'));
}
export function readAudit() { return [...entries]; }
