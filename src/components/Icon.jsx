// Small, consistent SVG icon set (Lucide-style, 1.75 stroke) so the UI never
// relies on emoji for structural icons.
// Usage: <Icon name="home" className="h-5 w-5" />

const paths = {
  linkedin: (
    <path d="M4 9v11M4 4.5v.01M9 20V9m0 4.5C9 11 10.8 9 13.5 9S18 11 18 13.500V20" />
  ),
  youtube: (
    <>
      <path d="M4 6.500h16a1.500 1.500 0 0 1 1.500 1.500v8a1.500 1.500 0 0 1-1.500 1.500H4A1.500 1.500 0 0 1 2.500 16V8A1.500 1.500 0 0 1 4 6.500Z" />
      <path d="m10 9.500 5 2.500-5 2.500Z" />
    </>
  ),
  whatsapp: (
    <path d="M3.500 20.500 5 16.400A8.500 8.500 0 1 1 8 19.300ZM9 8.500c0 3.500 3 6.500 6.500 6.500v-2l-2-.8-1 1a6 6 0 0 1-2.200-2.200l1-1L10.500 8Z" />
  ),
  phone: (
    <path d="M6 3h3l1.500 5-2 1.500a12 12 0 0 0 6 6l1.500-2 5 1.500v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2Z" />
  ),
  pause: <path d="M8 5v14M16 5v14" />,
  ball: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v18M3 12h18M5.600 5.600c4 3.600 4 9.200 0 12.800M18.400 5.600c-4 3.600-4 9.200 0 12.800" />
    </>
  ),
  handshake: (
    <path d="m3 7 4-2 5 2 5-2 4 2v9l-3 1-5 3.500L7 17l-4-1ZM12 7 8.500 11c1.500 1.500 3.500 1 4.500 0l5 5" />
  ),
  file: <path d="M6 3h8l4 4v14H6ZM14 3v4h4M9 12h6M9 16h6" />,
  buzzer: (
    <path d="M5 20h14M7 20v-3h10v3M8 14a4 4 0 0 1 8 0ZM12 7V4M6 9 4 7M18 9l2-2" />
  ),
  steps: (
    <path d="M7 4c2 0 3 2 3 4.500S9.500 12 9 13H5.500C5 11 4 10 4 8s1-4 3-4ZM5.500 15h3.200c.3 2-.5 3-1.600 3s-1.900-1-1.600-3ZM17 7c2 0 3 2 3 4s-1 3-1.500 5H15c-.5-1-1-2-1-4.500S15 7 17 7ZM15.300 18h3.200c.3 2-.5 3-1.600 3s-1.900-1-1.600-3Z" />
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </>
  ),
  home: (
    <path d="M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5M9.5 21v-6h5v6" />
  ),

  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
      <path d="M8 5H5a2 2 0 0 0 0 4h1.2M16 5h3a2 2 0 0 1 0 4h-1.2M10 13.5V17m4-3.5V17M8 21h8M9 17h6" />
    </>
  ),

  medal: (
    <>
      <path d="M7.5 3h9l-3.5 6h-2L7.5 3Z" />
      <circle cx="12" cy="15" r="5" />
      <path d="M12 13v4m-1.5-2h3" />
    </>
  ),

  camera: (
    <>
      <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13" r="3.2" />
    </>
  ),

  play: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 8.5 16 12l-6 3.5V8.5Z" />
    </>
  ),

  pin: (
    <>
      <path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),

  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z" />
      <path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5Z" />
    </>
  ),

  clipboard: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4.5h6M9 9h6M9 13h6M9 17h4" />
    </>
  ),

  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8" />
    </>
  ),

  moon: (
    <path d="M20 14.5A8 8 0 1 1 9.5 4a7 7 0 1 0 10.5 10.5Z" />
  ),

  arrowRight: (
    <path d="m5 12h14M13 6l6 6-6 6" />
  ),

  arrowUp: (
    <path d="m12 19V5M6 11l6-6 6 6" />
  ),

  calendar: (
    <>
      <rect x="4" y="5" width="16" height="16" rx="2" />
      <path d="M4 9h16M8 3v4M16 3v4" />
    </>
  ),

  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),

  filter: (
    <>
      <path d="M4 6h16M7 12h10M10 18h4" />
    </>
  ),

  users: (
    <>
      <path d="M16.5 19a4.5 4.5 0 0 0-9 0" />
      <circle cx="12" cy="9" r="3" />
      <path d="M19.5 19a3.5 3.5 0 0 0-3-3.46M4.5 19a3.5 3.5 0 0 1 3-3.46" />
    </>
  ),

  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),

  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <circle cx="12" cy="12" r="3.5" />
      <circle cx="17" cy="7" r="0.75" fill="currentColor" stroke="none" />
    </>
  ),

  chevronDown: (
    <path d="m6 9 6 6 6-6" />
  ),

  arrowLeft: (
    <path d="M19 12H5m6-6-6 6 6 6" />
  ),

  close: (
    <path d="M18 6 6 18M6 6l12 12" />
  ),

  star: (
    <path d="m12 3 2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.2 6.8 19l.99-5.78-4.21-4.1 5.82-.85L12 3Z" />
  ),

  building: (
    <>
      <path d="M4 21V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v16" />
      <path d="M9 21v-4h6v4M8 8h1m6 0h1M8 12h1m6 0h1" />
    </>
  ),
};

export default function Icon({
  name,
  className = "h-5 w-5",
  strokeWidth = 1.75,
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || null}
    </svg>
  );
}
