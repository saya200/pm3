// أيقونات SVG بسيطة (بدون رموز تعبيرية بالواجهة)
type P = { size?: number; className?: string };
const svg = (size: number, className: string | undefined, children: React.ReactNode) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const ChevronDown = ({ size = 18, className }: P) => svg(size, className, <path d="m6 9 6 6 6-6" />);
export const ShareIcon = ({ size = 16, className }: P) =>
  svg(size, className, <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />);
export const FileDownIcon = ({ size = 15, className }: P) =>
  svg(
    size,
    className,
    <>
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5z" />
      <path d="M14 2v6h6M12 11v6M9.5 14.5 12 17l2.5-2.5" />
    </>,
  );
export const ExternalLinkIcon = ({ size = 15, className }: P) =>
  svg(
    size,
    className,
    <>
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <path d="M15 3h6v6M10 14 21 3" />
    </>,
  );
export const DownloadIcon = ({ size = 15, className }: P) =>
  svg(
    size,
    className,
    <>
      <path d="M12 3v12m0 0-4-4m4 4 4-4" />
      <path d="M5 21h14" />
    </>,
  );
export const SearchIcon = ({ size = 16, className }: P) =>
  svg(
    size,
    className,
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>,
  );
/** سهم الرجوع في الاتجاه العربي (يشير لليمين) */
export const BackIcon = ({ size = 16, className }: P) => svg(size, className, <path d="M5 12h14M13 6l6 6-6 6" />);
export const CalendarIcon = ({ size = 16, className }: P) =>
  svg(
    size,
    className,
    <>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </>,
  );
export const CloseIcon = ({ size = 16, className }: P) => svg(size, className, <path d="M6 6l12 12M18 6 6 18" />);
export const CheckIcon = ({ size = 16, className }: P) => svg(size, className, <path d="m5 12.5 4.5 4.5L19 7.5" />);
