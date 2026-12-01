/**
 * The landing hero's background: thin circuit lines that run in from both edges of the page to the
 * bulb, each passing small chips that name a topic. The idea drawn: every topic leads to the same
 * light. Decorative and aria-hidden; the lines draw themselves in once (not under reduced motion).
 *
 * It is placed inside the hero's bulb row and is not scaled: a fixed 2400 x 640 drawing centred on
 * the bulb (x = 1200), whose row starts at y = 220, so the feed line (y = 250) always sits just
 * under the row's top edge, above the statement and the fact cards, at every screen width, and the
 * upper branches rise beside the headline. A wide screen simply shows more of each line.
 */
const LINES: string[] = [
  "M0 250H990", "M0 120H520Q540 120 540 140V250", "M660 250V110Q660 90 680 90H750", "M560 250V640",
  "M2400 250H1410", "M2400 120H1880Q1860 120 1860 140V250", "M1740 250V110Q1740 90 1720 90H1650", "M1840 250V640",
];
// Topic chips, each centred on a line: the text is one of the site's own topic names.
const NODES: [x: number, y: number, label: string][] = [
  [750, 90, "Cloud"], [380, 120, "PRINCE2"], [800, 250, "Leadership"], [430, 250, "ITIL 4"], [120, 250, "COBIT"],
  [1650, 90, "AI and ML"], [2020, 120, "DevOps"], [1600, 250, "ISO 27001"], [1970, 250, "Agile"], [2280, 250, "GDPR"],
];

export function CircuitField({ className = "" }: { className?: string }) {
  return <svg aria-hidden="true" focusable="false" width="2400" height="640" viewBox="0 0 2400 640" className={`pointer-events-none absolute left-1/2 top-[-220px] h-[640px] w-[2400px] max-w-none -translate-x-1/2 ${className}`}>
    <g fill="none" stroke="var(--border)" strokeWidth="1.5">
      {LINES.map((d, index) => <path key={d} d={d} pathLength={1} className="circuit-line" style={{ ["--line-delay" as string]: `${index * 80}ms` }} />)}
    </g>
    {NODES.map(([x, y, label], index) => {
      const width = label.length * 7.1 + 22;
      return <g key={label} className="circuit-node" style={{ ["--node-delay" as string]: `${700 + index * 60}ms` }}>
        <rect x={x - width / 2} y={y - 12.5} width={width} height={25} fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1" />
        <text x={x} y={y + 3.8} textAnchor="middle" fill="var(--copy)" style={{ font: "500 11px var(--font-mono)", letterSpacing: "0.07em", textTransform: "uppercase" }}>{label}</text>
      </g>;
    })}
  </svg>;
}
