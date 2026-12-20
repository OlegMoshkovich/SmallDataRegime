import type { ReactNode } from "react";

const ink = "#101010";
const paper = "#f4f3f2";
const line = "#d6d3d2";
const dash = "#c8c4c2";
const accent = "#FF5C00";
const soft = "#fff1e8";

function Arrow({ id }: { id: string }) {
  return (
    <defs>
      <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 L10 5 L0 10 Z" fill="context-stroke" />
      </marker>
    </defs>
  );
}

function Frame({ children, minWidth = "56rem" }: { children: ReactNode; minWidth?: string }) {
  return (
    <div className="mt-8 max-w-full overflow-x-auto border border-line bg-[#f4f3f2]">
      <div style={{ minWidth }}>{children}</div>
    </div>
  );
}

function Lines({ x, y, lines, step = 16, anchor = "start" }: { x: number; y: number; lines: readonly string[]; step?: number; anchor?: "start" | "middle" | "end" }) {
  return (
    <>
      {lines.map((text, index) => (
        <text key={text} x={x} y={y + index * step} textAnchor={anchor} className="fill-faint font-mono text-[10px]">
          {text}
        </text>
      ))}
    </>
  );
}

function Kicker({ x, y, children, color = "fill-muted", anchor = "start" }: { x: number; y: number; children: string; color?: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} textAnchor={anchor} className={`${color} font-mono text-[10px] tracking-tight uppercase`}>
      {children}
    </text>
  );
}

const stages = [
  {
    name: "Mine",
    sub: "open-pit bauxite",
    out: "out: 4–5 t bauxite",
    mes: ["Fleet: Modular DISPATCH,", "Wenco, Hexagon MineOps", "Plan: Deswik, Datamine", "Geology: Leapfrog"],
    control: ["Truck GPS and payload", "Crusher, conveyor PLCs", "Drill and blast control"],
    inputs: ["diesel, explosives,", "land rehabilitation"],
  },
  {
    name: "Refinery",
    sub: "Bayer process",
    out: "out: ≈2 t alumina",
    mes: ["Mass balance, shift log", "LIMS: LabWare, SampleMgr", "Historian: AVEVA PI", "APC on digestion, calcine"],
    control: ["DCS: Honeywell, ABB,", "Emerson, Yokogawa", "Online analyzers, SIS"],
    inputs: ["caustic soda, lime, steam", "by-product: red mud"],
  },
  {
    name: "Smelter",
    sub: "Hall–Héroult potline",
    out: "out: 1 t liquid metal",
    mes: ["Potroom MES: tapping,", "anode change, pot status", "Bath lab, historian", "Energy, power contract"],
    control: ["Pot controllers, 1 s scan", "Rectifiers, 300–600 kA", "Fume treatment, cranes"],
    inputs: ["≈14 MWh power, 0.4 t anode", "alumina, AlF3, cryolite"],
  },
  {
    name: "Casthouse",
    sub: "alloying, DC casting",
    out: "out: slab, billet, ingot",
    mes: ["Casthouse MES: orders,", "alloy recipe, drop IDs", "Spectrometer to LIMS", "Metal accounting"],
    control: ["Furnace, caster PLCs", "Casting recipe control", "Ultrasonic inspection"],
    inputs: ["Si, Mg, Mn, Cu, Ti-B", "recycled scrap"],
  },
  {
    name: "Roll / extrude",
    sub: "hot, cold, finishing",
    out: "out: coil, foil, profile",
    mes: ["MES: PSI Metals, Siemens", "Opcenter, SMS digital", "Coil genealogy, grading", "Quality, certificates"],
    control: ["Level 2 pass schedules", "Gauge, flatness, AGC", "Mill and press PLCs"],
    inputs: ["customer specs, tolerances", "energy, coolant, oils"],
  },
] as const;

export function ValueChainDiagram() {
  const colX = (i: number) => 20 + i * 220;
  const w = 180;
  return (
    <Frame>
      <svg viewBox="0 0 1100 520" className="block h-auto w-full" role="img" aria-label="Mine-to-metal value chain with the systems at each stage. One ERP spans all stages; each stage runs its own operations and control systems.">
        <Arrow id="vc-arrow" />
        <rect x="20" y="20" width="1060" height="56" fill="#ffffff" stroke={accent} />
        <Kicker x={36} y={42} color="fill-accent">Level 4 · one ERP across every site</Kicker>
        <text x="36" y="62" className="fill-faint font-mono text-[10px]">
          SAP S/4HANA or Oracle: finance, procurement, sales, plant maintenance, inventory value, HR, consolidation
        </text>
        {stages.map((stage, i) => {
          const x = colX(i);
          const cx = x + w / 2;
          return (
            <g key={stage.name}>
              <path d={`M${cx},76 V100`} stroke={accent} strokeDasharray="4 3" fill="none" />
              <rect x={x} y={100} width={w} height={86} fill="#ffffff" stroke={ink} />
              <text x={x + 14} y={124} className="fill-foreground font-mono text-[12px] tracking-tight uppercase">
                {stage.name}
              </text>
              <text x={x + 14} y={144} className="fill-faint font-mono text-[10px]">
                {stage.sub}
              </text>
              <text x={x + 14} y={170} className="fill-accent font-mono text-[10px]">
                {stage.out}
              </text>
              {i < stages.length - 1 ? (
                <path d={`M${x + w + 4},143 H${colX(i + 1) - 4}`} stroke={ink} strokeWidth="1.6" fill="none" markerEnd="url(#vc-arrow)" />
              ) : null}
              <rect x={x} y={204} width={w} height={104} fill="#ffffff" stroke={line} />
              <Kicker x={x + 14} y={222}>L3 · MES, lab, data</Kicker>
              <Lines x={x + 14} y={242} lines={stage.mes} />
              <rect x={x} y={322} width={w} height={88} fill="#ffffff" stroke={line} />
              <Kicker x={x + 14} y={340}>L2–L1 · control</Kicker>
              <Lines x={x + 14} y={360} lines={stage.control} />
              <rect x={x} y={424} width={w} height={72} fill="none" stroke={dash} strokeDasharray="5 4" />
              <Kicker x={x + 14} y={442}>Inputs</Kicker>
              <Lines x={x + 14} y={462} lines={stage.inputs} />
            </g>
          );
        })}
      </svg>
    </Frame>
  );
}

const levels = [
  { level: "L4", name: "Business planning and logistics", systems: "ERP · EAM · APS · BI · energy trading", time: "days to months" },
  { level: "L3.5", name: "IT / OT DMZ", systems: "historian replica · patch server · jump hosts", time: "firewall pair", dmz: true },
  { level: "L3", name: "Manufacturing operations", systems: "MES · historian · LIMS · scheduling · reconciliation", time: "shifts to hours" },
  { level: "L2", name: "Supervisory control", systems: "DCS · SCADA · HMI · Level 2 models · APC", time: "seconds to minutes" },
  { level: "L1", name: "Basic control", systems: "PLC · pot controllers · drives · safety systems", time: "milliseconds" },
  { level: "L0", name: "Physical process", systems: "sensors · analyzers · valves · pots · mill stands", time: "continuous" },
] as const;

export function PurdueDiagram() {
  const top = 30;
  const gap = 6;
  const heights = levels.map((item) => ("dmz" in item ? 34 : 72));
  const total = heights.reduce((sum, h) => sum + h, 0) + gap * (levels.length - 1);
  const half = (y: number) => 180 + ((y - top) / total) * 190;
  const bands = levels.map((item, i) => {
    const y0 = top + heights.slice(0, i).reduce((sum, h) => sum + h + gap, 0);
    return { ...item, y0, y1: y0 + heights[i] };
  });
  return (
    <Frame minWidth="48rem">
      <svg viewBox={`0 0 1000 ${top + total + 30}`} className="block h-auto w-full" role="img" aria-label="Purdue model and ISA-95 levels, from the physical process at level 0 to ERP at level 4, with a DMZ between IT and OT.">
        <Arrow id="pd-arrow" />
        <g fill="none" strokeWidth="1.6" markerEnd="url(#pd-arrow)">
          <path d={`M26,${top + 4} V${top + total - 4}`} stroke={ink} />
          <path d={`M974,${top + total - 4} V${top + 4}`} stroke={accent} />
        </g>
        <text transform={`translate(44 ${top + total / 2}) rotate(-90)`} textAnchor="middle" className="fill-foreground font-mono text-[10px] uppercase">
          orders, recipes, setpoints go down
        </text>
        <text transform={`translate(962 ${top + total / 2}) rotate(90)`} textAnchor="middle" className="fill-accent font-mono text-[10px] uppercase">
          actuals, quality, energy come up
        </text>
        {bands.map((band) => {
          const isDmz = "dmz" in band;
          const a = half(band.y0);
          const b = half(band.y1);
          const points = `${500 - a},${band.y0} ${500 + a},${band.y0} ${500 + b},${band.y1} ${500 - b},${band.y1}`;
          const mid = (band.y0 + band.y1) / 2;
          return (
            <g key={band.level}>
              <polygon
                points={points}
                fill={isDmz ? soft : band.level === "L4" ? "#ffffff" : band.level === "L0" ? "#e7e4e2" : "#ffffff"}
                stroke={isDmz ? accent : ink}
                strokeDasharray={isDmz ? "5 4" : undefined}
              />
              <text x={72} y={mid + 4} className={`${isDmz ? "fill-accent" : "fill-foreground"} font-mono text-[12px]`}>
                {band.level}
              </text>
              <text x={930} y={mid + 4} textAnchor="end" className="fill-muted font-mono text-[10px] uppercase">
                {band.time}
              </text>
              {isDmz ? (
                <text x={500} y={mid + 4} textAnchor="middle" className="fill-accent font-mono text-[10px] uppercase">
                  {band.name} · {band.systems}
                </text>
              ) : (
                <>
                  <text x={500} y={mid - 4} textAnchor="middle" className="fill-foreground font-mono text-[11px] tracking-tight uppercase">
                    {band.name}
                  </text>
                  <text x={500} y={mid + 14} textAnchor="middle" className="fill-faint font-mono text-[10px]">
                    {band.systems}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </Frame>
  );
}

export const swimlaneSteps = [
  { lane: 0, text: "A customer orders 5182-O can-end stock, 0.25 mm × 1,650 mm. The sales order lands in ERP." },
  { lane: 1, text: "Planning checks hot-mill, cold-mill, and casthouse capacity and promises a date." },
  { lane: 2, text: "The production order is released to MES, which builds the cast campaign and the rolling sequence and assigns a slab." },
  { lane: 3, text: "Level 2 turns the order into setpoints: pass schedule, speeds, tensions, temperatures." },
  { lane: 4, text: "PLCs and drives run the mill. Gauge and flatness loops act in milliseconds." },
  { lane: 5, text: "Every signal is stored at 1 s or faster. The lab adds chemistry and mechanical tests." },
  { lane: 2, text: "MES closes the coil record: genealogy back to the cast drop, grade, defects, yield." },
  { lane: 6, text: "ERP takes the confirmation: goods receipt, scrap, energy, cost per tonne." },
  { lane: 0, text: "The coil ships with a mill certificate that ties back to the cast and the lab results." },
] as const;

const lanes = ["Sales · ERP", "Planning · APS", "MES", "Level 2", "Level 1 · PLC / DCS", "Historian · LIMS", "Finance · ERP"] as const;

export function SwimlaneDiagram() {
  const laneH = 52;
  const y0 = 20;
  const stepX = (i: number) => 230 + i * 92;
  const laneY = (i: number) => y0 + i * laneH + laneH / 2;
  const r = 11;
  return (
    <Frame>
      <svg viewBox={`0 0 1000 ${y0 * 2 + lanes.length * laneH}`} className="block h-auto w-full" role="img" aria-label="Order-to-coil flow across ERP, planning, MES, Level 2, Level 1, historian, and finance.">
        <Arrow id="sw-arrow" />
        {lanes.map((lane, i) => (
          <g key={lane}>
            <rect x={20} y={y0 + i * laneH} width={960} height={laneH} fill={i % 2 ? paper : "#ffffff"} stroke={line} />
            <text x={34} y={laneY(i) + 4} className={`${i === 0 || i === 6 ? "fill-accent" : "fill-foreground"} font-mono text-[10px] tracking-tight uppercase`}>
              {lane}
            </text>
          </g>
        ))}
        <path d={`M200,${y0} V${y0 + lanes.length * laneH}`} stroke={line} />
        <g fill="none" strokeWidth="1.6" markerEnd="url(#sw-arrow)">
          {swimlaneSteps.slice(0, -1).map((step, i) => {
            const next = swimlaneSteps[i + 1];
            const x1 = stepX(i) + r;
            const y1 = laneY(step.lane);
            const x2 = stepX(i + 1);
            const y2 = laneY(next.lane);
            const d = y1 === y2 ? `M${x1},${y1} H${x2 - r}` : `M${x1},${y1} H${x2} V${y2 + (y2 > y1 ? -r : r)}`;
            return <path key={i} d={d} stroke={i < 4 ? ink : accent} />;
          })}
        </g>
        {swimlaneSteps.map((step, i) => (
          <g key={i}>
            <circle cx={stepX(i)} cy={laneY(step.lane)} r={r} fill={i < 5 ? "#ffffff" : soft} stroke={i < 5 ? ink : accent} strokeWidth="1.2" />
            <text x={stepX(i)} y={laneY(step.lane) + 3.5} textAnchor="middle" className="fill-foreground font-mono text-[10px]">
              {i + 1}
            </text>
          </g>
        ))}
      </svg>
    </Frame>
  );
}

const horizons = [
  { name: "PLC, pot controller", from: 0.001, to: 1 },
  { name: "DCS, SCADA", from: 0.1, to: 60 },
  { name: "Level 2 models", from: 1, to: 3600 },
  { name: "MES", from: 60, to: 604800 },
  { name: "APS planning", from: 3600, to: 7.9e6 },
  { name: "ERP", from: 86400, to: 3.15e7 },
  { name: "Historian (1 s, kept for years)", from: 1, to: 3.15e8, accent: true },
] as const;

const ticks = [
  { label: "1 ms", v: 0.001 },
  { label: "1 s", v: 1 },
  { label: "1 min", v: 60 },
  { label: "1 h", v: 3600 },
  { label: "1 day", v: 86400 },
  { label: "1 month", v: 2.6e6 },
  { label: "1 year", v: 3.15e7 },
  { label: "10 years", v: 3.15e8 },
];

export function TimeHorizonChart() {
  const x0 = 250;
  const x1 = 960;
  const lo = Math.log10(0.001);
  const hi = Math.log10(3.15e8);
  const xOf = (v: number) => x0 + ((Math.log10(v) - lo) / (hi - lo)) * (x1 - x0);
  const rowH = 34;
  const top = 50;
  const height = top + horizons.length * rowH + 20;
  return (
    <Frame minWidth="48rem">
      <svg viewBox={`0 0 1000 ${height}`} className="block h-auto w-full" role="img" aria-label="Time horizon of each system on a log scale, from milliseconds for PLCs to years for ERP and historian retention.">
        {ticks.map((tick) => (
          <g key={tick.label}>
            <path d={`M${xOf(tick.v)},${top - 10} V${height - 16}`} stroke={line} strokeDasharray="3 4" />
            <text x={xOf(tick.v)} y={top - 18} textAnchor="middle" className="fill-muted font-mono text-[10px]">
              {tick.label}
            </text>
          </g>
        ))}
        {horizons.map((row, i) => {
          const y = top + i * rowH;
          const isAccent = "accent" in row;
          return (
            <g key={row.name}>
              <text x={30} y={y + 15} className={`${isAccent ? "fill-accent" : "fill-foreground"} font-mono text-[10px] uppercase`}>
                {row.name}
              </text>
              <rect x={xOf(row.from)} y={y + 4} width={xOf(row.to) - xOf(row.from)} height={14} fill={isAccent ? accent : ink} opacity={0.85} />
            </g>
          );
        })}
      </svg>
    </Frame>
  );
}

type GNode = { id: string; col: number; y: number; title: string; sub: string; discrete?: boolean };

const gNodes: GNode[] = [
  { id: "bx", col: 0, y: 150, title: "Bauxite pile", sub: "ship BX-2207" },
  { id: "al", col: 1, y: 150, title: "Alumina silo", sub: "blend, day 14" },
  { id: "p1", col: 2, y: 80, title: "Pot 412", sub: "tap 06:10" },
  { id: "p2", col: 2, y: 150, title: "Pot 413", sub: "tap 06:14" },
  { id: "p3", col: 2, y: 220, title: "Pot 418", sub: "tap 06:22" },
  { id: "cr", col: 3, y: 150, title: "Crucible C-88", sub: "4.1 t" },
  { id: "fu", col: 4, y: 150, title: "Furnace F2", sub: "alloy 5182" },
  { id: "sl", col: 5, y: 150, title: "Slab D-7731", sub: "cast drop 3", discrete: true },
  { id: "hb", col: 6, y: 150, title: "Hot band", sub: "H-5520", discrete: true },
  { id: "cc", col: 7, y: 150, title: "Cold coil", sub: "C-1102", discrete: true },
  { id: "s1", col: 8, y: 110, title: "Slit S-1", sub: "to customer A", discrete: true },
  { id: "s2", col: 8, y: 190, title: "Slit S-2", sub: "to customer B", discrete: true },
];

const gEdges: [string, string][] = [
  ["bx", "al"],
  ["al", "p1"],
  ["al", "p2"],
  ["al", "p3"],
  ["p1", "cr"],
  ["p2", "cr"],
  ["p3", "cr"],
  ["cr", "fu"],
  ["fu", "sl"],
  ["sl", "hb"],
  ["hb", "cc"],
  ["cc", "s1"],
  ["cc", "s2"],
];

export function GenealogyDiagram() {
  const colX = (c: number) => 20 + c * 108;
  const w = 92;
  const h = 44;
  const byId = Object.fromEntries(gNodes.map((node) => [node.id, node]));
  const divider = colX(5) - 8;
  return (
    <Frame>
      <svg viewBox="0 0 1000 290" className="block h-auto w-full" role="img" aria-label="Material genealogy from bauxite to slit coil. Upstream material blends and is tracked by mass balance; from the cast slab on, each unit has its own ID.">
        <Arrow id="gn-arrow" />
        <rect x={divider} y={20} width={1000 - divider - 10} height={260} fill={soft} />
        <path d={`M${divider},20 V280`} stroke={accent} strokeDasharray="5 4" />
        <Kicker x={30} y={38}>Blended · tracked by mass balance</Kicker>
        <Kicker x={divider + 12} y={38} color="fill-accent">Discrete · every unit has an ID</Kicker>
        <g fill="none" strokeWidth="1.3" markerEnd="url(#gn-arrow)">
          {gEdges.map(([a, b]) => {
            const from = byId[a];
            const to = byId[b];
            const x1 = colX(from.col) + w;
            const x2 = colX(to.col);
            const mx = (x1 + x2) / 2;
            return <path key={`${a}-${b}`} d={`M${x1},${from.y} H${mx} V${to.y} H${x2 - 2}`} stroke={to.discrete ? accent : ink} />;
          })}
        </g>
        {gNodes.map((node) => (
          <g key={node.id}>
            <rect x={colX(node.col)} y={node.y - h / 2} width={w} height={h} fill="#ffffff" stroke={node.discrete ? accent : ink} strokeDasharray={node.discrete ? undefined : node.col < 2 ? "4 3" : undefined} />
            <text x={colX(node.col) + 8} y={node.y - 3} className="fill-foreground font-mono text-[10px]">
              {node.title}
            </text>
            <text x={colX(node.col) + 8} y={node.y + 12} className="fill-faint font-mono text-[9.5px]">
              {node.sub}
            </text>
          </g>
        ))}
      </svg>
    </Frame>
  );
}

function Box({ x, y, w, h, title, sub, accentBox = false }: { x: number; y: number; w: number; h: number; title: string; sub: string; accentBox?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={accentBox ? soft : "#ffffff"} stroke={accentBox ? accent : ink} />
      <text x={x + 14} y={y + 24} className={`${accentBox ? "fill-accent" : "fill-foreground"} font-mono text-[11px] tracking-tight uppercase`}>
        {title}
      </text>
      <text x={x + 14} y={y + 42} className="fill-faint font-mono text-[10px]">
        {sub}
      </text>
    </g>
  );
}

export function PotControlDiagram() {
  return (
    <Frame>
      <svg viewBox="0 0 1000 450" className="block h-auto w-full" role="img" aria-label="Pot control loop: the pot controller reads current and voltage each second, computes resistance, and feeds alumina and moves the anode beam. Data flows to SCADA, the historian, MES, and ERP.">
        <Arrow id="pc-arrow" />
        <Kicker x={40} y={150}>One reduction cell (pot) · 950–960 °C</Kicker>
        <rect x={40} y={160} width={250} height={170} fill="#ffffff" stroke={ink} />
        <rect x={52} y={172} width={226} height={146} fill="#e7e4e2" stroke={ink} />
        <rect x={60} y={238} width={210} height={44} fill={soft} stroke={accent} />
        <rect x={60} y={282} width={210} height={28} fill="#c8c4c2" stroke={ink} />
        <path d="M60,188 H270" stroke={ink} strokeWidth="3" />
        {[80, 130, 180, 230].map((x) => (
          <g key={x}>
            <path d={`M${x + 10},188 V204`} stroke={ink} />
            <rect x={x} y={204} width={20} height={48} fill="#5c5855" stroke={ink} />
          </g>
        ))}
        <text x={165} y={183} textAnchor="middle" className="fill-faint font-mono text-[9px] uppercase">anode beam</text>
        <text x={165} y={268} textAnchor="middle" className="fill-accent font-mono text-[9px] uppercase">bath: cryolite + alumina</text>
        <text x={165} y={300} textAnchor="middle" className="fill-foreground font-mono text-[9px] uppercase">liquid aluminium</text>
        <text x={165} y={344} textAnchor="middle" className="fill-faint font-mono text-[9px] uppercase">carbon anodes above · carbon cathode below</text>

        <Box x={370} y={150} w={230} h={100} title="Pot controller" sub="R = (V − 1.65 V) / I" accentBox />
        <text x={384} y={210} className="fill-faint font-mono text-[10px]">scan every second, per pot</text>
        <text x={384} y={228} className="fill-faint font-mono text-[10px]">detects anode effects</text>

        <Box x={370} y={350} w={230} h={60} title="Bath lab · LIMS" sub="ratio, AlF3, temperature" />

        <Box x={690} y={30} w={250} h={60} title="Potroom SCADA" sub="alarms, anode effects, crane" />
        <Box x={690} y={120} w={250} h={60} title="Historian" sub="every pot, every second" />
        <Box x={690} y={210} w={250} h={60} title="Potroom MES" sub="tap list, anode change, pot age" />
        <Box x={690} y={300} w={250} h={60} title="ERP" sub="metal tonnes, power cost" accentBox />

        <g fill="none" strokeWidth="1.6" markerEnd="url(#pc-arrow)">
          <path d="M290,190 H368" stroke={ink} />
          <path d="M370,230 H330 V290 H292" stroke={accent} />
          <path d="M290,320 H330 V380 H368" stroke={dash} strokeDasharray="5 4" />
          <path d="M600,170 H645 V60 H688" stroke={ink} />
          <path d="M815,90 V118" stroke={ink} />
          <path d="M815,180 V208" stroke={ink} />
          <path d="M815,270 V298" stroke={accent} />
          <path d="M600,380 H660 V250 H688" stroke={ink} />
        </g>
        <text x={298} y={182} className="fill-faint font-mono text-[9.5px]">I, V</text>
        <text x={336} y={264} className="fill-accent font-mono text-[9.5px]">feed</text>
        <text x={336} y={276} className="fill-accent font-mono text-[9.5px]">beam</text>
        <text x={336} y={352} className="fill-faint font-mono text-[9.5px]">sample</text>
      </svg>
    </Frame>
  );
}
