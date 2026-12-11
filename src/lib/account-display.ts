/** Up to two letters for the avatar: from the name, else the email, else "?". */
export function initialsFor(displayName: string | null, email: string | null): string {
  const name = displayName?.trim();
  if (name) {
    const words = name.split(/\s+/);
    const first = words[0]?.[0] ?? '';
    const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : '';
    return (first + last).toUpperCase();
  }
  const local = email?.split('@')[0]?.trim();
  if (local) return local.slice(0, 2).toUpperCase();
  return '?';
}
