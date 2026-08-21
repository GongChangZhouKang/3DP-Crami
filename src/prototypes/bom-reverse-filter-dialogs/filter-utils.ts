export type DepthMode = 'all' | 'direct' | 'specified';

export type DepthFilterState = {
  depthMode: DepthMode;
  specifiedDepth: number | null;
};

export function parseSpecifiedDepth(value: string): number | null {
  const normalized = value.trim();
  if (!/^\d+$/u.test(normalized)) return null;
  const parsed = Number(normalized);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export function depthError(state: DepthFilterState, input: string): string | null {
  if (state.depthMode !== 'specified') return null;
  if (!input.trim()) return '请输入截止层级（正整数）';
  if (parseSpecifiedDepth(input) === null) return '截止层级必须为正整数';
  return null;
}

export function matchesDepth(rowDepth: number, directParent: boolean, state: DepthFilterState): boolean {
  if (state.depthMode === 'all') return true;
  if (state.depthMode === 'direct') return directParent;
  return state.specifiedDepth !== null && rowDepth <= state.specifiedDepth;
}

export function depthDescription(state: DepthFilterState, directLabel = '直接上级'): string {
  if (state.depthMode === 'all') return '全部层级';
  if (state.depthMode === 'direct') return directLabel;
  return `截止第 ${state.specifiedDepth ?? '?'} 层`;
}
