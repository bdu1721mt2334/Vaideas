import brands from "../data/brands";

// All four arcs stay in view together. Only the light moves along the paths.
const arcs = [
  [6, 1, 3, 8],
  [9, 5, 0, 4, 10, 2],
  [7, 11, 12, 14, 15, 19],
  [16, 17, 13, 18],
];

export default function BrandOrbit() {
  return (
    <div className="brandOrbit" role="group" aria-label="Featured brands">
      <div className="stardust" aria-hidden="true">
        {Array.from({ length: 84 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 73.721) % 100) + "%",
              top: ((i * i * 7.57) % 100) + "%",
              animationDelay: -(i % 19) * 0.23 + "s",
            }}
          />
        ))}
      </div>
      <svg
        className="skyLines"
        viewBox="0 0 1000 500"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="skyGlow">
            <stop stopColor="#ff3000" stopOpacity="0" />
            <stop offset=".24" stopColor="#ff5028" />
            <stop offset=".51" stopColor="#ffb376" />
            <stop offset=".76" stopColor="#ff5028" />
            <stop offset="1" stopColor="#ff3000" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[
          ["M116 68 Q500 -74 884 68"],
          ["M0 191 Q500 67 1000 191"],
          ["M0 250 H1000"],
          ["M0 309 Q500 433 1000 309"],
          ["M116 432 Q500 574 884 432"],
        ].map(([d], i) => (
          <g key={i}>
            <path d={d} stroke="url(#skyGlow)" opacity=".44" />
            <path
              d={d}
              className="glint"
              pathLength="1000"
              style={{ animationDelay: -i * 2.3 + "s" }}
            />
          </g>
        ))}
      </svg>
      {arcs.map((row, r) =>
        row.map((id, col) => {
          const [name, art] = brands[id];
          const dx =
            (col - (row.length - 1) / 2) * (row.length === 4 ? 19.4 : 16.1);
          const y =
            [62, 189, 311, 438][r] +
            ([0.39, 0.13, -0.13, -0.39][r] * dx * dx) / 10;
          return (
            <div
              className="starMark"
              key={name}
              style={{ left: 50 + dx + "%", top: y / 5 + "%" }}
              title={name}
            >
              <img src={art} alt={name} draggable="false" />
            </div>
          );
        }),
      )}
    </div>
  );
}
