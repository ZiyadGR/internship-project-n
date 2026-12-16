// Soft molecule pattern in the hero, the same motif as the login page background.
const BONDS = [
  "M60 120 130 80 200 120 200 200 130 240 60 200Z",
  "M200 120 270 80 340 120 340 200 270 240 200 200",
  "M130 240 130 320 200 360 270 320 270 240",
  "M60 200 20 270 60 340 130 320",
];
const ATOMS: [x: number, y: number, label: string, r: number][] = [
  [200, 120, "P", 20],
  [130, 240, "O", 14],
  [270, 80, "O", 14],
  [340, 200, "N", 16],
  [130, 320, "K", 16],
  [60, 120, "", 6],
  [130, 80, "", 6],
  [200, 200, "", 6],
  [60, 200, "", 6],
  [340, 120, "", 6],
  [270, 240, "", 6],
  [200, 360, "", 6],
  [270, 320, "", 6],
];

export default function HeroDecoration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 400"
      fill="none"
      className="pointer-events-none absolute -bottom-16 right-10 hidden h-[26rem] w-[26rem] text-white md:block"
    >
      <g stroke="currentColor" strokeOpacity=".16" strokeWidth="1.2">
        {BONDS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {ATOMS.map(([x, y, label, r]) => (
        <g key={`${x}-${y}`}>
          <circle
            cx={x}
            cy={y}
            r={r}
            stroke="currentColor"
            strokeOpacity={label ? 0.28 : 0}
            fill="currentColor"
            fillOpacity={label ? 0.06 : 0.22}
            strokeWidth="1.2"
          />
          {label && (
            <text
              x={x}
              y={y + 4.5}
              textAnchor="middle"
              fontSize={r > 15 ? 14 : 11}
              fill="currentColor"
              fillOpacity=".4"
              fontWeight="700"
            >
              {label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
