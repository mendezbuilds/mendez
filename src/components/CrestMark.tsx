export default function CrestMark({
  size = 32,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <polygon
        points="18,2 34,11 34,25 18,34 2,25 2,11"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M10.5 23.5V12.5L18 19L25.5 12.5V23.5"
        stroke="currentColor"
        strokeWidth="1.55"
      />
      <line
        x1="18"
        y1="22.5"
        x2="18"
        y2="27"
        stroke="currentColor"
        strokeWidth="1.1"
      />
    </svg>
  );
}
