export function timeAgo(ts: number): string {
  const seconds = Math.floor((Date.now() - ts) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function truncate(str: string, max: number): string {
  if (!str) return '\u2014';
  return str.length > max ? str.substring(0, max) + '...' : str;
}

export const FW_COLORS: Record<string, string> = {
  'vercel-ai': 'bg-blue-950 text-blue-300 border-blue-800',
  openai: 'bg-emerald-950 text-emerald-300 border-emerald-800',
  mastra: 'bg-violet-950 text-violet-300 border-violet-800',
  unknown: 'bg-neutral-900 text-neutral-300 border-neutral-700',
};
