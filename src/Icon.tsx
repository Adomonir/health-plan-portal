import type { CSSProperties } from 'react';

const paths = {
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
  pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />,
  home: <><path d="m3 10 9-7 9 7v11h-7v-7h-4v7H3Z" /></>,
  card: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3 10h18M7 15h4" /></>,
  document: <><path d="M14 2H5v20h14V7Z" /><path d="M14 2v6h5M8 12h8M8 16h6" /></>,
  message: <><path d="M21 11a9 9 0 0 1-9 9H4l-3 2 2-7a9 9 0 1 1 18-4Z" /><path d="M7 10h10M7 14h6" /></>,
  arrow: <><path d="M5 12h14m-5-5 5 5-5 5" /></>,
  chevron: <path d="m9 5 7 7-7 7" />,
  down: <path d="m6 9 6 6 6-6" />,
  check: <path d="m5 12 4 4L19 6" />,
  shield: <><path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6Z" /><path d="m8 12 3 3 5-6" /></>,
  video: <><rect x="2" y="5" width="14" height="14" rx="3" /><path d="m16 10 6-4v12l-6-4" /></>,
  star: <path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" />,
  phone: <path d="m5 3 4 4-2 3c1 3 4 6 7 7l3-2 4 4-2 3C10 22 2 14 2 5Z" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  leaf: <><path d="M20 3C8 2 2 8 5 15s16 5 15-12Z" /><path d="M4 22 15 10" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9 9a3 3 0 1 1 4 3v2m-1 3h.01" /></>,
  users: <><circle cx="9" cy="7" r="4" /><path d="M2 22v-4a7 7 0 0 1 14 0v4M17 3a4 4 0 0 1 0 8m2 4a6 6 0 0 1 3 5" /></>,
  sliders: <><path d="M4 21V10m0-4V3m8 18v-3m0-4V3m8 18V10m0-4V3M1 7h6m2 9h6m2-9h6" /></>,
};

export type IconName = keyof typeof paths;

export default function Icon({ name, size = 20, style }: { name: IconName; size?: number; style?: CSSProperties }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}>{paths[name]}</svg>;
}
