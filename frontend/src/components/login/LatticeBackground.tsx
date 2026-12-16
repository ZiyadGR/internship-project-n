export default function LatticeBackground() {
  return (
    <div className="bg" aria-hidden="true">
      <svg className="lattice lattice-l" viewBox="0 0 400 520" fill="none">
        <g className="bonds" stroke="#2f7a52" strokeWidth="1.2">
          <path d="M60 120 130 80 200 120 200 200 130 240 60 200Z" />
          <path d="M200 120 270 80 340 120 340 200 270 240 200 200" />
          <path d="M130 240 130 320 200 360 270 320 270 240" />
          <path d="M60 200 20 270 60 340 130 320" />
          <path d="M200 360 200 440 130 480" />
        </g>
        <g className="atoms">
          {[
            [60, 120, "", 6],
            [130, 80, "", 6],
            [200, 120, "P", 20],
            [200, 200, "", 6],
            [130, 240, "O", 14],
            [60, 200, "", 6],
            [270, 80, "O", 14],
            [340, 120, "", 6],
            [340, 200, "N", 16],
            [270, 240, "", 6],
            [130, 320, "K", 16],
            [200, 360, "", 6],
            [270, 320, "", 6],
            [60, 340, "", 6],
            [20, 270, "", 6],
            [200, 440, "O", 14],
            [130, 480, "", 6],
          ].map(([x, y, l, r], i) => (
            <g key={i} style={{ animationDelay: `${(i % 6) * -1.3}s` }}>
              <circle
                cx={x as number}
                cy={y as number}
                r={r as number}
                fill={l ? "#e3f0e2" : "#2f7a52"}
                stroke="#2f7a52"
                strokeWidth="1.2"
              />
              {l && (
                <text
                  x={x as number}
                  y={(y as number) + 4.5}
                  textAnchor="middle"
                  fontSize={(r as number) > 15 ? 14 : 11}
                  fill="#1f5a3d"
                  fontWeight="700"
                >
                  {l}
                </text>
              )}
            </g>
          ))}
        </g>
      </svg>
      <svg className="lattice lattice-r" viewBox="0 0 400 520" fill="none">
        <g className="bonds" stroke="#2f7a52" strokeWidth="1.2">
          <path d="M340 400 270 440 200 400 200 320 270 280 340 320Z" />
          <path d="M200 400 130 440 60 400 60 320 130 280 200 320" />
          <path d="M270 280 270 200 200 160 130 200 130 280" />
          <path d="M340 320 380 250 340 180 270 200" />
        </g>
        <g className="atoms">
          {[
            [340, 400, "", 6],
            [270, 440, "", 6],
            [200, 400, "P", 20],
            [200, 320, "", 6],
            [270, 280, "O", 14],
            [340, 320, "", 6],
            [130, 440, "O", 14],
            [60, 400, "", 6],
            [60, 320, "N", 16],
            [130, 280, "", 6],
            [270, 200, "K", 16],
            [200, 160, "", 6],
            [130, 200, "", 6],
            [380, 250, "", 6],
            [340, 180, "O", 14],
          ].map(([x, y, l, r], i) => (
            <g key={i} style={{ animationDelay: `${(i % 6) * -1.1}s` }}>
              <circle
                cx={x as number}
                cy={y as number}
                r={r as number}
                fill={l ? "#e3f0e2" : "#2f7a52"}
                stroke="#2f7a52"
                strokeWidth="1.2"
              />
              {l && (
                <text
                  x={x as number}
                  y={(y as number) + 4.5}
                  textAnchor="middle"
                  fontSize={(r as number) > 15 ? 14 : 11}
                  fill="#1f5a3d"
                  fontWeight="700"
                >
                  {l}
                </text>
              )}
            </g>
          ))}
        </g>
      </svg>
      <span />
      <span />
      <span />
    </div>
  );
}
