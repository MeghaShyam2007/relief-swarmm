export type BusMessage = { id: string; from: string; type: string; payload: Record<string, unknown>; at: string };
type Listener = (message: BusMessage) => void;
const history: BusMessage[] = [];
const listeners = new Set<Listener>();
export function publish(message: Omit<BusMessage, 'id' | 'at'>): BusMessage {
  const item = { ...message, id: `msg-${history.length + 1}`, at: new Date().toISOString() };
  history.push(item); if (history.length > 250) history.shift();
  for (const listener of listeners) listener(item);
  return item;
}
export function subscribe(listener: Listener) { listeners.add(listener); return () => listeners.delete(listener); }
export function recentMessages() { return [...history]; }
