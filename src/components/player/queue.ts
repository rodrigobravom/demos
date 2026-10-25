export function nextIndex(len: number, i: number): number | null {
  return i + 1 < len ? i + 1 : null;
}

// Como nos players de música: depois de 3 s, "anterior" volta ao início da mesma faixa.
export function prevIndex(len: number, i: number, currentTime: number): number {
  if (currentTime > 3) return i;
  return Math.min(Math.max(0, i - 1), Math.max(0, len - 1));
}
