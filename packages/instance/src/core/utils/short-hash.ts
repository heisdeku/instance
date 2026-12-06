const FNV_OFFSET_BASIS = 0x811c9dc5
const FNV_PRIME = 0x01000193

export function shortHash(input: string): string {
  let hash = FNV_OFFSET_BASIS
  for (const char of input) {
    hash ^= char.charCodeAt(0)
    hash = Math.imul(hash, FNV_PRIME)
  }
  return (hash >>> 0).toString(36)
}
