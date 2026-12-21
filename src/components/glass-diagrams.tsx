import { Arrow, Box, Frame, Kicker, Lines, accent, dash, ink, line, paper, soft } from "@/components/diagram-kit";

const stages = [
  {
    name: "Batch house",
    sub: "weigh, mix, cullet",
    out: "out: dosed glass batch",
    mes: ["Recipe & redox target", "Silo lot & moisture log", "Lab: XRF sand & cullet", "Historian: AVEVA PI"],
    control: ["Scale & mixer PLCs", "Cullet ratio & color sort", "Batch charger feed"],
    inputs: ["silica sand, soda ash,", "limestone, cullet, fining"],
  },
  {
    name: "Furnace",
    sub: "1,500–1,600 °C continuous",
    out: "out: refined molten glass",
    mes: ["Pull rate, campaign age", "Fuel & electric boost", "Seed & stone lab log", "APC model supervision"],
    control: ["DCS: Honeywell, ABB,", "Siemens, Eurotherm", "Burner reversal, crown T"],
    inputs: ["natural gas / O2, power,", "24–48 h residence time"],
  },
  {
    name: "Forming",
    sub: "tin bath or IS machine",
    out: "out: ribbon or container",
    mes: ["Ribbon width & thickness", "Job change & mold log", "Mold life & swabbing", "Hot-end reject counter"],
    control: ["Top rollers, tin bath DCS", "IS machine timing PLCs", "Gob weight & shear"],
    inputs: ["nitrogen / H2 (float),", "compressed air, molds"],
  },
  {
    name: "Anneal & inspect",
    sub: "lehr, cold-end vision",
    out: "out: graded glass",
    mes: ["Vision defect map", "Pack-to-melt yield", "Optical & stress lab", "Defect-to-furnace link"],
    control: ["Annealing lehr zones", "Online optical scanners", "Auto-reject & diverters"],
    inputs: ["cooling curve, laser", "scanners, cameras"],
  },
  {
    name: "Coat, cut & pack",
    sub: "Low-E, laminate, pallet",
    out: "out: jumbo, lite, pallet",
    mes: ["Cutting optimizer", "MES: stillage & pack ID", "Coating & cert records", "Warehouse & dispatch"],
    control: ["Magnetron coater DCS", "CNC cutters & robots", "Palletizers, stretch wrap"],
    inputs: ["Ag/TiO2 targets, PVB,", "customer cut lists"],
  },
] as const;

export function GlassValueChainDiagram() {
  const colX = (i: number) => 20 + i * 220;
  const w = 180;
  return (
    <Frame>
      <svg viewBox="0 0 1100 520" className="block h-auto w-full" role="img" aria-label="Glass value chain from batch house to coated and packed glass, showing ERP at Level 4 and the operations and control systems at each stage.">
        <Arrow id="gvc-arrow" />
        <rect x="20" y="20" width="1060" height="56" fill="#ffffff" stroke={accent} />
        <Kicker x={36} y={42} color="fill-accent">Level 4 · one ERP across every site</Kicker>
        <text x="36" y="62" className="fill-faint font-mono text-[10px]">
          SAP S/4HANA or Oracle: finance, raw-material &amp; gas procurement, sales, furnace rebuild EAM, inventory, consolidation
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
                <path d={`M${x + w + 4},143 H${colX(i + 1) - 4}`} stroke={ink} strokeWidth="1.6" fill="none" markerEnd="url(#gvc-arrow)" />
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
  { level: "L4", name: "Business planning and logistics", systems: "ERP · EAM · APS · BI · energy & cullet procurement", time: "days to months" },
  { level: "L3.5", name: "IT / OT DMZ", systems: "historian replica · patch server · jump hosts", time: "firewall pair", dmz: true },
  { level: "L3", name: "Manufacturing operations", systems: "Plant MES · historian · LIMS · cutting optimizer · vision DB", time: "shifts to hours" },
  { level: "L2", name: "Supervisory & APC", systems: "Furnace DCS · MPC / APC · tin bath & lehr SCADA", time: "seconds to minutes" },
  { level: "L1", name: "Basic control", systems: "PLC · batch scales · burner loops · IS timing · cutters", time: "milliseconds" },
  { level: "L0", name: "Physical process", systems: "furnace · regenerators · tin bath · IS molds · scanners", time: "continuous" },
] as const;

export function GlassPurdueDiagram() {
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
      <svg viewBox={`0 0 1000 ${top + total + 30}`} className="block h-auto w-full" role="img" aria-label="Purdue model for a glass plant, from furnace and forming equipment at Level 0 to ERP at Level 4 with an IT/OT DMZ.">
        <Arrow id="gpd-arrow" />
        <g fill="none" strokeWidth="1.6" markerEnd="url(#gpd-arrow)">
          <path d={`M26,${top + 4} V${top + total - 4}`} stroke={ink} />
          <path d={`M974,${top + total - 4} V${top + 4}`} stroke={accent} />
        </g>
        <text transform={`translate(44 ${top + total / 2}) rotate(-90)`} textAnchor="middle" className="fill-foreground font-mono text-[10px] uppercase">
          pull, recipes, cut lists go down
        </text>
        <text transform={`translate(962 ${top + total / 2}) rotate(90)`} textAnchor="middle" className="fill-accent font-mono text-[10px] uppercase">
          yield, defects, energy come up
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

const glassSwimlaneSteps = [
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

const lanes = ["Sales · ERP", "Planning · APS", "Plant MES", "DCS · APC", "PLC · Vision", "Historian · LIMS", "Finance · ERP"] as const;

export function GlassSwimlaneDiagram() {
  const laneH = 52;
  const y0 = 20;
  const stepX = (i: number) => 230 + i * 92;
  const laneY = (i: number) => y0 + i * laneH + laneH / 2;
  const r = 11;
  return (
    <Frame>
      <svg viewBox={`0 0 1000 ${y0 * 2 + lanes.length * laneH}`} className="block h-auto w-full" role="img" aria-label="Batch-to-pack flow in a glass plant across ERP, planning, plant MES, DCS/APC, PLC and vision, historian and LIMS, and finance.">
        <Arrow id="gsw-arrow" />
        {lanes.map((lane, i) => (
          <g key={lane}>
            <rect x={20} y={y0 + i * laneH} width={960} height={laneH} fill={i % 2 ? paper : "#ffffff"} stroke={line} />
            <text x={34} y={laneY(i) + 4} className={`${i === 0 || i === 6 ? "fill-accent" : "fill-foreground"} font-mono text-[10px] tracking-tight uppercase`}>
              {lane}
            </text>
          </g>
        ))}
        <path d={`M200,${y0} V${y0 + lanes.length * laneH}`} stroke={line} />
        <g fill="none" strokeWidth="1.6" markerEnd="url(#gsw-arrow)">
          {glassSwimlaneSteps.slice(0, -1).map((step, i) => {
            const next = glassSwimlaneSteps[i + 1];
            const x1 = stepX(i) + r;
            const y1 = laneY(step.lane);
            const x2 = stepX(i + 1);
            const y2 = laneY(next.lane);
            const d = y1 === y2 ? `M${x1},${y1} H${x2 - r}` : `M${x1},${y1} H${x2} V${y2 + (y2 > y1 ? -r : r)}`;
            return <path key={i} d={d} stroke={i < 4 ? ink : accent} />;
          })}
        </g>
        {glassSwimlaneSteps.map((step, i) => (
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
  { id: "sd", col: 0, y: 110, title: "Sand & soda", sub: "silos S-1..S-4" },
  { id: "cu", col: 0, y: 190, title: "Cullet", sub: "internal + ext" },
  { id: "bm", col: 1, y: 150, title: "Batch mix", sub: "redox target" },
  { id: "fn", col: 2, y: 150, title: "Furnace melt", sub: "24–48 h lag" },
  { id: "rb", col: 3, y: 150, title: "Tin ribbon", sub: "continuous" },
  { id: "jb", col: 4, y: 150, title: "Jumbo J-3104", sub: "6 × 3.21 m", discrete: true },
  { id: "ct", col: 5, y: 150, title: "Coated sheet", sub: "Low-E run 18", discrete: true },
  { id: "lt", col: 6, y: 150, title: "Cut lites", sub: "defect-avoided", discrete: true },
  { id: "p1", col: 7, y: 110, title: "Stillage A", sub: "to facade job", discrete: true },
  { id: "p2", col: 7, y: 190, title: "Stillage B", sub: "to auto line", discrete: true },
];

const gEdges: [string, string][] = [
  ["sd", "bm"],
  ["cu", "bm"],
  ["bm", "fn"],
  ["fn", "rb"],
  ["rb", "jb"],
  ["jb", "ct"],
  ["ct", "lt"],
  ["lt", "p1"],
  ["lt", "p2"],
];

export function GlassGenealogyDiagram() {
  const colX = (c: number) => 24 + c * 120;
  const w = 100;
  const h = 44;
  const byId = Object.fromEntries(gNodes.map((node) => [node.id, node]));
  const divider = colX(4) - 10;
  return (
    <Frame>
      <svg viewBox="0 0 1000 290" className="block h-auto w-full" role="img" aria-label="Glass material genealogy from raw silos and cullet to packed stillages. Upstream material blends through a 24 to 48 hour furnace residence time; from the cut jumbo sheet on, each unit has its own ID.">
        <Arrow id="ggn-arrow" />
        <rect x={divider} y={20} width={1000 - divider - 10} height={260} fill={soft} />
        <path d={`M${divider},20 V280`} stroke={accent} strokeDasharray="5 4" />
        <Kicker x={30} y={38}>Continuous melt · 24–48 h residence lag</Kicker>
        <Kicker x={divider + 12} y={38} color="fill-accent">Discrete · every jumbo &amp; pack has an ID</Kicker>
        <g fill="none" strokeWidth="1.3" markerEnd="url(#ggn-arrow)">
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

export function FurnaceControlDiagram() {
  return (
    <Frame>
      <svg viewBox="0 0 1000 450" className="block h-auto w-full" role="img" aria-label="Glass furnace control loop: crown temperature, glass level, and combustion signals go to the furnace DCS and APC; batch and seed samples go to LIMS; cold-end vision, historian, plant MES, and ERP complete the loop.">
        <Arrow id="fc-arrow" />
        <Kicker x={40} y={150}>Regenerative glass furnace · 1,550 °C</Kicker>
        <rect x={40} y={160} width={250} height={170} fill="#ffffff" stroke={ink} />
        <rect x={52} y={172} width={226} height={146} fill="#e7e4e2" stroke={ink} />
        <rect x={60} y={180} width={210} height={54} fill="#ffffff" stroke={line} />
        <rect x={60} y={234} width={90} height={24} fill={soft} stroke={accent} />
        <rect x={60} y={258} width={210} height={52} fill="#c8c4c2" stroke={ink} />
        {[95, 145, 195, 240].map((x) => (
          <path key={x} d={`M${x},184 V216`} stroke={accent} strokeWidth="2" />
        ))}
        <text x={165} y={197} textAnchor="middle" className="fill-accent font-mono text-[9px] uppercase">cross-fired burners</text>
        <text x={105} y={250} textAnchor="middle" className="fill-accent font-mono text-[8.5px] uppercase">batch blanket</text>
        <text x={165} y={288} textAnchor="middle" className="fill-foreground font-mono text-[9px] uppercase">molten glass · 24–48 h</text>
        <text x={165} y={344} textAnchor="middle" className="fill-faint font-mono text-[9px] uppercase">batch charger left · tin bath / forehearth right</text>

        <Box x={370} y={150} w={230} h={100} title="Furnace DCS & APC" sub="crown T, glass level, O2" accentBox />
        <text x={384} y={210} className="fill-faint font-mono text-[10px]">20-min burner reversal</text>
        <text x={384} y={228} className="fill-faint font-mono text-[10px]">fuel, air &amp; electric boost</text>

        <Box x={370} y={350} w={230} h={60} title="Glass lab · LIMS" sub="redox, seed count, density" />

        <Box x={690} y={30} w={250} h={60} title="Cold-end vision" sub="bubbles, stones, tin drips" />
        <Box x={690} y={120} w={250} h={60} title="Historian" sub="crown, bottom, level, fuel" />
        <Box x={690} y={210} w={250} h={60} title="Plant MES" sub="pack-to-melt yield, cuts" />
        <Box x={690} y={300} w={250} h={60} title="ERP" sub="batch, gas, tonnes packed" accentBox />

        <g fill="none" strokeWidth="1.6" markerEnd="url(#fc-arrow)">
          <path d="M290,190 H368" stroke={ink} />
          <path d="M370,230 H330 V290 H292" stroke={accent} />
          <path d="M290,320 H330 V380 H368" stroke={dash} strokeDasharray="5 4" />
          <path d="M600,170 H645 V60 H688" stroke={ink} />
          <path d="M815,90 V118" stroke={ink} />
          <path d="M815,180 V208" stroke={ink} />
          <path d="M815,270 V298" stroke={accent} />
          <path d="M600,380 H660 V250 H688" stroke={ink} />
        </g>
        <text x={296} y={182} className="fill-faint font-mono text-[9.5px]">T, lvl</text>
        <text x={334} y={264} className="fill-accent font-mono text-[9.5px]">fuel</text>
        <text x={334} y={276} className="fill-accent font-mono text-[9.5px]">boost</text>
        <text x={334} y={352} className="fill-faint font-mono text-[9.5px]">sample</text>
      </svg>
    </Frame>
  );
}
