export function getAuthorInitials(name: string): string {
  if (!name) return 'MB';
  const baseName = name.split(',')[0].trim();
  const parts = baseName.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
