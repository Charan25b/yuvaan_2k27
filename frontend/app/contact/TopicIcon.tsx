const shapes: Record<string, string> = {
  partnership: "m9 15-1.4 1.4a4 4 0 0 1-5.7-5.7l3-3a4 4 0 0 1 5.7 0M15 9l1.4-1.4a4 4 0 0 1 5.7 5.7l-3 3a4 4 0 0 1-5.7 0M8 12l2-2a2.8 2.8 0 0 1 4 0l2 2-3 3a2 2 0 0 1-3 0l-2-2",
  event: "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM16 3v4M8 3v4M3 10h18M9 15l2 2 4-4",
  performance: "M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4M8 22h8",
  accommodation: "M3 19v-8a2 2 0 0 1 2-2h5a3 3 0 0 1 3 3v1h5a3 3 0 0 1 3 3v3M3 15h18M6 9V6a2 2 0 0 1 2-2h2M3 19v2M21 19v2",
  general: "M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6a7.5 7.5 0 1 1 17-3.5ZM8 12h8M8 9h5",
};

export function TopicIcon({ type, className }: { type: string; className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={shapes[type] ?? shapes.general} />
    </svg>
  );
}
