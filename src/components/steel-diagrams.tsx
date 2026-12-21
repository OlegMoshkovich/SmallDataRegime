"use client";

import { Arrow, Box, Frame, Kicker, Lines, accent, dash, ink, line, paper, soft } from "@/components/diagram-kit";
import { SvgGlossaryText } from "@/components/glossary-tooltip";

const stages = [
  {
    name: "Iron / scrap",
    sub: "BF, DRI, or scrap yard",
    out: "out: hot metal or scrap",
    mes: ["Yard & burden tracking", "Scrap grading, radiation", "Lab: XRF, moisture", "Historian: AVEVA PI"],
    control: ["BF burden & blast DCS", "Crane scales, weighbridges", "DRI reformer PLCs"],
    inputs: ["iron ore, coking coal,", "scrap grades, natural gas"],
  },
  {
    name: "Steelmaking",
    sub: "BOF or EAF meltshop",
    out: "out: liquid steel heat",
    mes: ["Meltshop MES: heat ID,", "charge mix, tap schedule", "Spectrometer to LIMS", "Power & O2 accounting"],
    control: ["Level 2: charge & blow", "EAF electrode regulation", "Off-gas & dedusting PLC"],
    inputs: ["≈400 kWh/t (EAF), O2,", "lime, carbon, ferroalloys"],
  },
  {
    name: "Ladle & caster",
    sub: "LF, RH, continuous cast",
    out: "out: slab, bloom, billet",
    mes: ["Cast sequence, tundish", "Heat-to-slab genealogy", "Surface & internal grade", "Cut-length optimization"],
    control: ["Level 2: mold & cooling", "Breakout detection", "Torch cutter, stopper PLC"],
    inputs: ["alloy trim, argon,", "mold powder, tundish"],
  },
  {
    name: "Hot & cold roll",
    sub: "reheat, HSM, pickle, CRM",
    out: "out: hot & cold coil",
    mes: ["MES: PSI Metals, SMS,", "Primetals, Opcenter", "Coil genealogy, grading", "Surface vision database"],
    control: ["Level 2 pass & thermal", "AGC gauge, flatness, crown", "Mill stands & drives"],
    inputs: ["reheat gas, roll force,", "work rolls, coolant, acid"],
  },
  {
    name: "Coat & finish",
    sub: "HDG, anneal, slit, ship",
    out: "out: coated coil, sheet",
    mes: ["Order allocation, slitting", "Mechanical lab to LIMS", "EN 10204 certificates", "Yard & dispatch"],
    control: ["Zinc pot & air-knife", "Annealing furnace DCS", "Slitter & tension leveler"],
    inputs: ["zinc, paint, customer", "specs, tolerances"],
  },
] as const;

export function SteelValueChainDiagram() {
  const colX = (i: number) => 20 + i * 220;
  const w = 180;
  return (
    <Frame>
      <svg viewBox="0 0 1100 520" className="block h-auto w-full" role="img" aria-label="Steel value chain from ironmaking or scrap to coated coil, showing ERP at Level 4 and the operations and control systems at each stage.">
        <Arrow id="svc-arrow" />
        <rect x="20" y="20" width="1060" height="56" fill="#ffffff" stroke={accent} />
        <Kicker x={36} y={42} color="fill-accent">Level 4 · one ERP across every site</Kicker>
        <text x="36" y="62" className="fill-faint font-mono text-[10px]">
          SAP S/4HANA or Oracle: finance, scrap &amp; ore procurement, sales, plant maintenance, inventory value, consolidation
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
                <SvgGlossaryText text={stage.sub} />
              </text>
              <text x={x + 14} y={170} className="fill-accent font-mono text-[10px]">
                <SvgGlossaryText text={stage.out} />
              </text>
              {i < stages.length - 1 ? (
                <path d={`M${x + w + 4},143 H${colX(i + 1) - 4}`} stroke={ink} strokeWidth="1.6" fill="none" markerEnd="url(#svc-arrow)" />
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
  { level: "L4", name: "Business planning and logistics", systems: "ERP · EAM · APS · BI · scrap & energy trading", time: "days to months" },
  { level: "L3.5", name: "IT / OT DMZ", systems: "historian replica · patch server · jump hosts", time: "firewall pair", dmz: true },
  { level: "L3", name: "Manufacturing operations", systems: "Metals MES · historian · LIMS · cast & mill scheduling", time: "heats to shifts" },
  { level: "L2", name: "Process models & supervisory", systems: "Level 2 melt, caster, reheat & rolling models · SCADA", time: "seconds to minutes" },
  { level: "L1", name: "Basic control", systems: "PLC · EAF regulation · mill drives · AGC · safety", time: "milliseconds" },
  { level: "L0", name: "Physical process", systems: "furnaces · ladles · caster molds · mill stands · sensors", time: "continuous" },
] as const;

export function SteelPurdueDiagram() {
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
      <svg viewBox={`0 0 1000 ${top + total + 30}`} className="block h-auto w-full" role="img" aria-label="Purdue model for a steel plant, from furnaces and mill stands at Level 0 to ERP at Level 4 with an IT/OT DMZ.">
        <Arrow id="spd-arrow" />
        <g fill="none" strokeWidth="1.6" markerEnd="url(#spd-arrow)">
          <path d={`M26,${top + 4} V${top + total - 4}`} stroke={ink} />
          <path d={`M974,${top + total - 4} V${top + 4}`} stroke={accent} />
        </g>
        <text transform={`translate(44 ${top + total / 2}) rotate(-90)`} textAnchor="middle" className="fill-foreground font-mono text-[10px] uppercase">
          heats, cast schedules, setpoints go down
        </text>
        <text transform={`translate(962 ${top + total / 2}) rotate(90)`} textAnchor="middle" className="fill-accent font-mono text-[10px] uppercase">
          actuals, chemistry, yield come up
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

const steelSwimlaneSteps = [
  { lane: 0 },
  { lane: 1 },
  { lane: 2 },
  { lane: 3 },
  { lane: 4 },
  { lane: 5 },
  { lane: 2 },
  { lane: 6 },
  { lane: 0 },
] as const;

const lanes = ["Sales · ERP", "Planning · APS", "Metals MES", "Level 2", "Level 1 · PLC / DCS", "Historian · LIMS", "Finance · ERP"] as const;

export function SteelSwimlaneDiagram() {
  const laneH = 52;
  const y0 = 20;
  const stepX = (i: number) => 230 + i * 92;
  const laneY = (i: number) => y0 + i * laneH + laneH / 2;
  const r = 11;
  return (
    <Frame>
      <svg viewBox={`0 0 1000 ${y0 * 2 + lanes.length * laneH}`} className="block h-auto w-full" role="img" aria-label="Order-to-coil flow in a steel plant across ERP, planning, metals MES, Level 2, Level 1, historian and LIMS, and finance.">
        <Arrow id="ssw-arrow" />
        {lanes.map((lane, i) => (
          <g key={lane}>
            <rect x={20} y={y0 + i * laneH} width={960} height={laneH} fill={i % 2 ? paper : "#ffffff"} stroke={line} />
            <text x={34} y={laneY(i) + 4} className={`${i === 0 || i === 6 ? "fill-accent" : "fill-foreground"} font-mono text-[10px] tracking-tight uppercase`}>
              {lane}
            </text>
          </g>
        ))}
        <path d={`M200,${y0} V${y0 + lanes.length * laneH}`} stroke={line} />
        <g fill="none" strokeWidth="1.6" markerEnd="url(#ssw-arrow)">
          {steelSwimlaneSteps.slice(0, -1).map((step, i) => {
            const next = steelSwimlaneSteps[i + 1];
            const x1 = stepX(i) + r;
            const y1 = laneY(step.lane);
            const x2 = stepX(i + 1);
            const y2 = laneY(next.lane);
            const d = y1 === y2 ? `M${x1},${y1} H${x2 - r}` : `M${x1},${y1} H${x2} V${y2 + (y2 > y1 ? -r : r)}`;
            return <path key={i} d={d} stroke={i < 4 ? ink : accent} />;
          })}
        </g>
        {steelSwimlaneSteps.map((step, i) => (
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

type GNode = { id: string; col: number; y: number; title: string; sub: string; discrete?: boolean };

const gNodes: GNode[] = [
  { id: "sc", col: 0, y: 110, title: "Scrap pile", sub: "HMS + busheling" },
  { id: "hm", col: 0, y: 190, title: "Hot metal", sub: "BF torpedo 14" },
  { id: "ht", col: 1, y: 150, title: "Heat H-4410", sub: "BOF / EAF 160 t" },
  { id: "lf", col: 2, y: 150, title: "Ladle L-09", sub: "alloy trim" },
  { id: "td", col: 3, y: 150, title: "Tundish", sub: "transition zone" },
  { id: "sl", col: 4, y: 150, title: "Slab S-8821", sub: "strand 2 cut", discrete: true },
  { id: "hb", col: 5, y: 150, title: "Hot band", sub: "HB-6041", discrete: true },
  { id: "cc", col: 6, y: 150, title: "Cold coil", sub: "CR-2190", discrete: true },
  { id: "hd", col: 7, y: 150, title: "Galv coil", sub: "HDG-884", discrete: true },
  { id: "s1", col: 8, y: 110, title: "Slit S-1", sub: "to OEM A", discrete: true },
  { id: "s2", col: 8, y: 190, title: "Slit S-2", sub: "to OEM B", discrete: true },
];

const gEdges: [string, string][] = [
  ["sc", "ht"],
  ["hm", "ht"],
  ["ht", "lf"],
  ["lf", "td"],
  ["td", "sl"],
  ["sl", "hb"],
  ["hb", "cc"],
  ["cc", "hd"],
  ["hd", "s1"],
  ["hd", "s2"],
];

export function SteelGenealogyDiagram() {
  const colX = (c: number) => 20 + c * 108;
  const w = 92;
  const h = 44;
  const byId = Object.fromEntries(gNodes.map((node) => [node.id, node]));
  const divider = colX(4) - 8;
  return (
    <Frame>
      <svg viewBox="0 0 1000 290" className="block h-auto w-full" role="img" aria-label="Steel material genealogy from scrap and hot metal to slit galvanized coil. Upstream melts blend in the furnace and tundish; from the cut slab on, each piece has its own ID.">
        <Arrow id="sgn-arrow" />
        <rect x={divider} y={20} width={1000 - divider - 10} height={260} fill={soft} />
        <path d={`M${divider},20 V280`} stroke={accent} strokeDasharray="5 4" />
        <Kicker x={30} y={38}>Liquid &amp; blended · heat / tundish mass balance</Kicker>
        <Kicker x={divider + 12} y={38} color="fill-accent">Discrete · every slab &amp; coil has an ID</Kicker>
        <g fill="none" strokeWidth="1.3" markerEnd="url(#sgn-arrow)">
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
            <rect x={colX(node.col)} y={node.y - h / 2} width={w} height={h} fill="#ffffff" stroke={node.discrete ? accent : ink} strokeDasharray={node.discrete ? undefined : node.col < 1 ? "4 3" : undefined} />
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

export function MeltshopControlDiagram() {
  return (
    <Frame>
      <svg viewBox="0 0 1000 450" className="block h-auto w-full" role="img" aria-label="Meltshop control loop: the EAF or BOF feeds power, oxygen, and temperature signals to Level 2 melt and alloy models; spectrometer samples go to LIMS; data flows to SCADA, historian, metals MES, and ERP.">
        <Arrow id="mc-arrow" />
        <Kicker x={40} y={150}>EAF / BOF vessel · ≈1,650 °C</Kicker>
        <rect x={40} y={160} width={250} height={170} fill="#ffffff" stroke={ink} />
        <rect x={52} y={172} width={226} height={146} fill="#e7e4e2" stroke={ink} />
        <rect x={60} y={240} width={210} height={24} fill={soft} stroke={accent} />
        <rect x={60} y={264} width={210} height={46} fill="#c8c4c2" stroke={ink} />
        {[110, 155, 200].map((x) => (
          <g key={x}>
            <rect x={x} y={156} width={14} height={92} fill="#5c5855" stroke={ink} />
          </g>
        ))}
        <text x={165} y={256} textAnchor="middle" className="fill-accent font-mono text-[9px] uppercase">foaming slag layer</text>
        <text x={165} y={291} textAnchor="middle" className="fill-foreground font-mono text-[9px] uppercase">liquid steel bath</text>
        <text x={165} y={344} textAnchor="middle" className="fill-faint font-mono text-[9px] uppercase">graphite electrodes / O2 lance · refractory shell</text>

        <Box x={370} y={150} w={230} h={100} title="Level 2 melt model" sub="charge, power, O2 & alloy" accentBox />
        <text x={384} y={210} className="fill-faint font-mono text-[10px]">tracks energy &amp; C, P, S, T</text>
        <text x={384} y={228} className="fill-faint font-mono text-[10px]">computes tap &amp; ladle trim</text>

        <Box x={370} y={350} w={230} h={60} title="Spectrometer · LIMS" sub="C, Mn, Si, P, S, Cu, N in 3 min" />

        <Box x={690} y={30} w={250} h={60} title="Meltshop SCADA" sub="arc, off-gas, crane, alarms" />
        <Box x={690} y={120} w={250} h={60} title="Historian" sub="MW, O2, T, caster mold tags" />
        <Box x={690} y={210} w={250} h={60} title="Metals MES" sub="heat ID, ladle pacing, slabs" />
        <Box x={690} y={300} w={250} h={60} title="ERP" sub="scrap, alloys, energy, cost/t" accentBox />

        <g fill="none" strokeWidth="1.6" markerEnd="url(#mc-arrow)">
          <path d="M290,190 H368" stroke={ink} />
          <path d="M370,230 H330 V290 H292" stroke={accent} />
          <path d="M290,320 H330 V380 H368" stroke={dash} strokeDasharray="5 4" />
          <path d="M600,170 H645 V60 H688" stroke={ink} />
          <path d="M815,90 V118" stroke={ink} />
          <path d="M815,180 V208" stroke={ink} />
          <path d="M815,270 V298" stroke={accent} />
          <path d="M600,380 H660 V250 H688" stroke={ink} />
        </g>
        <text x={296} y={182} className="fill-faint font-mono text-[9.5px]">MW, T</text>
        <text x={334} y={264} className="fill-accent font-mono text-[9.5px]">O2, tap</text>
        <text x={334} y={276} className="fill-accent font-mono text-[9.5px]">alloys</text>
        <text x={334} y={352} className="fill-faint font-mono text-[9.5px]">lollipop</text>
      </svg>
    </Frame>
  );
}
