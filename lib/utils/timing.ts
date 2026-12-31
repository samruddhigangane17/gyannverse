/** Timestamp utility kept outside React component bodies for pure render hygiene. */
export function getNowMs(): number {
  return Date.now();
}
