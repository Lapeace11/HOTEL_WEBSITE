const iconPaths = {
  water: <><path d="M12 2S5 9 5 14a7 7 0 0014 0c0-5-7-12-7-12z" /><path d="M8 15a4 4 0 008 0" /></>,
  restaurant: <><path d="M7 3v7M4 3v4a3 3 0 006 0V3M7 10v11M16 3v18M16 3c3 2 3 7 0 9" /></>,
  fitness: <><path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12" /></>,
  spa: <><circle cx="12" cy="12" r="3" /><path d="M12 2c3 3 3 5 0 7-3-2-3-4 0-7zM22 12c-3 3-5 3-7 0 2-3 4-3 7 0zM12 22c-3-3-3-5 0-7 3 2 3 4 0 7zM2 12c3-3 5-3 7 0-2 3-4 3-7 0z" /></>,
  wifi: <><path d="M5 12a10 10 0 0114 0M8 15a6 6 0 018 0M11 18a2 2 0 012 0" /></>,
  conference: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M8 9h8M8 13h5" /></>,
};

export default function Icon({ name, size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {iconPaths[name]}
    </svg>
  );
}
