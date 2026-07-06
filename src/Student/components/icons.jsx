// Tashqi paketga (lucide-react) bog'liq bo'lmagan, loyichaning o'z ichki ikonkalari.
// Har biri lucide-react bilan bir xil prop'larni qabul qiladi: size, color, strokeWidth, className.

const base = (props) => ({
  width: props.size ?? 20,
  height: props.size ?? 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: props.color ?? "currentColor",
  strokeWidth: props.strokeWidth ?? 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: props.className,
});

export const Plus = (props) => (
  <svg {...base(props)}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

export const Search = (props) => (
  <svg {...base(props)}>
    <circle cx="11" cy="11" r="7" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

export const Bell = (props) => (
  <svg {...base(props)}>
    <path d="M6 8a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6" />
    <path d="M10 21a2 2 0 0 0 4 0" />
  </svg>
);

export const Moon = (props) => (
  <svg {...base(props)}>
    <path d="M21 12.4A9 9 0 1 1 11.6 3a7 7 0 0 0 9.4 9.4Z" />
  </svg>
);

export const ChevronDown = (props) => (
  <svg {...base(props)}>
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

export const ChevronLeft = (props) => (
  <svg {...base(props)}>
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

export const Calendar = (props) => (
  <svg {...base(props)}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

export const AlertTriangle = (props) => (
  <svg {...base(props)}>
    <path d="M10.3 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.7 3.86a2 2 0 0 0-3.4 0Z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

export const LogOut = (props) => (
  <svg {...base(props)}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

export const BookOpen = (props) => (
  <svg {...base(props)}>
    <path d="M2 4h7a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2Z" />
    <path d="M22 4h-7a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h8Z" />
  </svg>
);

export const GraduationCap = (props) => (
  <svg {...base(props)}>
    <path d="M22 10 12 5 2 10l10 5 10-5Z" />
    <path d="M6 12v5c0 1.66 2.69 3 6 3s6-1.34 6-3v-5" />
  </svg>
);

export const Award = (props) => (
  <svg {...base(props)}>
    <circle cx="12" cy="8" r="6" />
    <path d="m9 13.5-1.5 7L12 18l4.5 2.5-1.5-7" />
  </svg>
);

export const User = (props) => (
  <svg {...base(props)}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
  </svg>
);
