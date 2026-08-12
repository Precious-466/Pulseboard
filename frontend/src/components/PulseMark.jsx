const TRACE = "M0 12 H14 L18 2 L24 22 L28 12 H40";

export default function PulseMark({ size = 24, color = "#2CFF8F", animated = true, className = "" }) {
  return (
    <svg
      width={size}
      height={size * 0.6}
      viewBox="0 0 40 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d={TRACE}
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="240"
        className={animated ? "animate-trace-draw" : ""}
      />
    </svg>
  );
}
