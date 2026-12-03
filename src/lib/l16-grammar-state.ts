export type L16GrammarState = { version: 1; completed: number[] };
export const emptyL16GrammarState = (): L16GrammarState => ({ version: 1, completed: [] });

export function parseL16GrammarState(value: unknown): L16GrammarState {
  if (typeof value !== 'object' || value === null || !('version' in value) || value.version !== 1 || !('completed' in value) || !Array.isArray(value.completed)) {
    throw Error('ข้อมูลการ์ดไวยากรณ์บท 16 ไม่สมบูรณ์');
  }
  const completed = value.completed;
  if (completed.length > 5 || completed.some((index, position) => index !== position)) {
    throw Error('ลำดับการ์ดไวยากรณ์บท 16 ไม่สมบูรณ์');
  }
  return { version: 1, completed };
}

export function mergeL16GrammarState(remote: L16GrammarState | undefined, pending: L16GrammarState | undefined): L16GrammarState | undefined {
  if (!remote) return pending;
  if (!pending) return remote;
  return remote.completed.length >= pending.completed.length ? remote : pending;
}
