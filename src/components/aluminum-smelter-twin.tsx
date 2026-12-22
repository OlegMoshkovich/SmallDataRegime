"use client";

import { useMemo, useState } from "react";
import { ALUMINA_PER_METAL, BATH_NORMAL, BATH_RISK, POTS, POTS_PER_LINE, buildSmeltPlan, currentFactor, defaultSmeltScenario, smeltAlerts, smeltEvents, type SmeltScenario } from "@/lib/aluminum-smelter-sim";
import { buildSmelter3D } from "@/components/aluminum-smelter-3d";
import { Plant3D, ViewSwitch } from "@/components/plant-3d";
import { Lever, Stat, Swatch, Toggle, buttonBase } from "@/components/twin-kit";
import { ACCENT, AMBER, AlertsCard, ArrowDefs, BoxGauge, BoxText, ClockBar, DayTimeline, DetailPanel, INK, RED, SEA, UnitBox, clock, polyAlong, runs, ton, useDayClock, type Box, type Cadence, type UnitDetail } from "@/components/plant-twin-kit";

type UnitId = "mes" | "silo" | "scrubber" | "carbon" | "rectifiers" | "potlineA" | "potlineB" | "lab" | "tapping" | "casthouse" | "grid";

const units: Record<UnitId, UnitDetail> = {
  mes: {
    name: "Potroom MES · L2 pot control",
    sub: "Level 2 and 3 · every pot has its own controller",
    does: ["Pot controllers read cell voltage every few seconds and dose alumina", "Detect anode effects and kill them automatically", "Schedule anode changes and tapping for every pot", "Track metal purity per pot and build the tapping list"],
    inputs: "Cell voltage and current, bath samples, metal purity, crew reports",
    outputs: "Feed and beam moves per pot, the anode change schedule, the tapping list",
    watch: "Anode effect frequency, pot noise, current efficiency, purity",
    coordinates: "The link between three planners: the casthouse (tapping list and metal grade), the carbon plant (anodes needed per shift), and the energy desk (line current).",
    systems: "Pot control L2 (in-house or vendor), potroom MES, historian, LIMS",
  },
  silo: {
    name: "Alumina silo",
    sub: "fed by ship from the port",
    does: ["Stores smelter-grade alumina, counted in days of cover", "Sends fresh alumina to the dry scrubbers"],
    inputs: "Alumina from the vessel unloader",
    outputs: "About 1.9 t of alumina per tonne of metal",
    watch: "Days of cover, alumina quality (fines, moisture)",
    coordinates: "Its level is the number the logistics desk and S&OP watch in the whole-chain twin.",
    systems: "Silo level sensors, ERP stock, logistics control tower",
  },
  scrubber: {
    name: "Dry scrubber",
    sub: "fume treatment plant",
    does: ["Pulls the fumes from every pot", "Fresh alumina adsorbs the fluoride", "The fluorided alumina is fed back to the pots"],
    inputs: "Pot fumes and fresh alumina",
    outputs: "Clean air, fluorided alumina for the pot feeders",
    watch: "Fluoride emissions, fan suction, alumina flow",
    coordinates: "Every tonne of alumina passes through it on the way to the pots, so it ties environmental compliance to production.",
    systems: "Scrubber DCS, emissions monitoring",
  },
  carbon: {
    name: "Carbon plant",
    sub: "anodes · baking and rodding",
    does: ["Bakes carbon anodes over about two weeks", "Rods them to aluminum stems", "Takes back spent anode butts for recycling"],
    inputs: "Coke, pitch, returned butts",
    outputs: "About 200 rodded anodes a day",
    watch: "Anode stock, baking quality, butt returns",
    coordinates: "Anode demand follows the change schedule from the potroom MES. Shorter anode life means more anodes per day than the baking furnace can make.",
    systems: "Baking furnace control, anode tracking, MES",
  },
  rectifiers: {
    name: "Rectifiers",
    sub: "AC to DC · one series circuit",
    does: ["Turn grid AC into one DC current for every pot in series", "Hold line current steady to a fraction of a percent"],
    inputs: "Power from the grid or a captive plant",
    outputs: "About 420 kA DC through 300 pots in series",
    watch: "Line current, total voltage, power",
    coordinates: "Line current is the smelter's production rate. The energy desk changes it when the grid operator calls for curtailment.",
    systems: "Rectifier control, energy management system",
  },
  potlineA: {
    name: "Potline A",
    sub: "150 Hall-Héroult cells in series",
    does: ["Each cell dissolves alumina in molten cryolite at about 960 °C", "DC current reduces it to liquid aluminum on the cathode", "Carbon anodes burn off and are changed every few weeks"],
    inputs: "Alumina, anodes, DC power",
    outputs: "About 3.2 t of aluminum per pot per day",
    watch: "Cell voltage, bath temperature and chemistry, anode effects",
    coordinates: "The pots cannot stop: if the current is off for more than a few hours, the bath freezes and relining costs months and millions. Every other plan protects this line.",
    systems: "Pot control L2, potroom MES, crane (PTM) control",
  },
  potlineB: {
    name: "Potline B",
    sub: "150 Hall-Héroult cells in series",
    does: ["Same series circuit as potline A", "Some pots are out for relining at any time"],
    inputs: "Alumina, anodes, DC power",
    outputs: "About 3.2 t of aluminum per pot per day",
    watch: "Cell voltage, bath temperature and chemistry, anode effects",
    coordinates: "Shares the current with potline A, so a problem on one pot changes the voltage of the whole line.",
    systems: "Pot control L2, potroom MES, crane (PTM) control",
  },
  lab: {
    name: "Metal and bath lab",
    sub: "purity per pot",
    does: ["Samples metal from each pot for iron and silicon", "Samples bath chemistry for the pot controllers"],
    inputs: "Metal and bath samples",
    outputs: "Purity class per pot, bath ratio",
    watch: "Fe and Si trend per pot, bath ratio",
    coordinates: "Purity results decide which pots are tapped together, so the casthouse gets the right metal grade in each crucible.",
    systems: "LIMS, spectrometers, potroom MES",
  },
  tapping: {
    name: "Tapping",
    sub: "crews and 8 t crucibles",
    does: ["Siphon metal from about two or three pots per crucible", "Weigh and drive crucibles to the casthouse"],
    inputs: "Liquid metal from the pots",
    outputs: "About 120 crucibles a day to the casthouse",
    watch: "Tapping weights per pot, crucible temperature",
    coordinates: "Runs to the tapping list, the handshake with the casthouse cast plan.",
    systems: "Crucible tracking, weighbridge, potroom MES",
  },
  casthouse: {
    name: "Casthouse",
    sub: "next step · twin below",
    does: ["Takes every crucible into a holding furnace"],
    inputs: "Crucibles of liquid metal",
    outputs: "Slab and billet",
    watch: "Furnace availability",
    coordinates: "Has to take whatever the potroom taps. See the casthouse twin below.",
    systems: "Casthouse MES",
  },
  grid: {
    name: "Grid operator · energy desk",
    sub: "power contract and dispatch",
    does: ["Agrees the power contract and demand response", "Calls curtailments at peak hours"],
    inputs: "Grid conditions, prices",
    outputs: "Line current setpoint",
    watch: "Load, price, curtailment requests",
    coordinates: "Power is 30–40% of smelter cost. A curtailment turns straight into less metal, and a full outage puts the potline at risk.",
    systems: "Energy management system, grid dispatch",
  },
};

const B = {
  mes: { x: 160, y: 10, w: 1020, h: 36 },
  silo: { x: 20, y: 62, w: 120, h: 84 },
  scrubber: { x: 20, y: 158, w: 120, h: 72 },
  carbon: { x: 20, y: 242, w: 120, h: 84 },
  rectifiers: { x: 20, y: 338, w: 120, h: 96 },
  potlineA: { x: 170, y: 62, w: 720, h: 180 },
  potlineB: { x: 170, y: 254, w: 720, h: 180 },
  lab: { x: 920, y: 62, w: 260, h: 76 },
  tapping: { x: 920, y: 150, w: 120, h: 176 },
  casthouse: { x: 1060, y: 150, w: 120, h: 176 },
  grid: { x: 920, y: 338, w: 260, h: 96 },
} satisfies Record<UnitId, Box>;

const COLS = 50;
const CELL_W = 11;
const STEP = 13.6;
const potXY = (p: number): [number, number] => {
  const line = Math.floor(p / POTS_PER_LINE);
  const q = p % POTS_PER_LINE;
  const row = Math.floor(q / COLS);
  const col = q % COLS;
  const box = line ? B.potlineB : B.potlineA;
  return [box.x + 22 + col * STEP, box.y + 44 + row * 40];
};

const cadence: Cadence = [
  ["Seconds", "Pot controller", "Reads voltage, doses alumina, moves the anode beam"],
  ["Every 15 min", "Anode change", "The crane swaps a pair of spent anodes on the next pot in the schedule"],
  ["Every 5 min", "Tapping", "A crew taps the next pot on the list; every few pots fill a crucible"],
  ["Shift", "Potroom supervisor", "Reviews anode effects, noisy pots, and pots to cut out for relining"],
  ["Daily", "Energy and metal plan", "Line current with the energy desk, metal grade with the casthouse"],
];

export function AluminumSmelterTwin() {
  const [scenario, setScenario] = useState<SmeltScenario>(defaultSmeltScenario);
  const plan = useMemo(() => buildSmeltPlan(scenario), [scenario]);
  const clk = useDayClock();
  const { t, m, setT } = clk;
  const [selected, setSelected] = useState<UnitId | null>(null);
  const [view, setView] = useState<"2d" | "3d">("3d");
  const set = <K extends keyof SmeltScenario>(key: K, value: SmeltScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const toggle = (id: UnitId) => setSelected((cur) => (cur === id ? null : id));

  const f = currentFactor(scenario, m);
  const kA = plan.current[m];
  const bath = plan.bath[m];
  const cold = bath < BATH_NORMAL - 3;
  const aeNow = new Set(plan.anodeEffects.filter((e) => e.start <= m && e.end > m).map((e) => e.pot));
  const changeNow = plan.anodeChanges.find((e) => e.start <= m && e.end > m);
  const tapNow = plan.taps.find((e) => e.start <= m && e.end > m);
  const coverDays = plan.alumina[m] / (plan.kpis.planned * ALUMINA_PER_METAL);
  const aeHour = plan.anodeEffects.filter((e) => e.start <= m && e.start > m - 60).length;
  const crucibleCount = plan.crucibles.filter((c) => c.at <= m).length;
  const travelling = plan.crucibles.filter((c) => c.at <= t && c.at > t - 10);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ClockBar clockState={clk} note="24-hour potline day · 300 pots" lead={<ViewSwitch view={view} onChange={setView} />} />

      {view === "3d" ? (
        <Plant3D build={buildSmelter3D} state={{ plan, t }} selected={selected} onPick={(id) => toggle(id as UnitId)} target={[52, 0]} plantWidth={116} ground={[150, 80]} />
      ) : (
        <div className="overflow-x-auto border border-line bg-[#f9f9f9]">
          <svg viewBox="0 0 1200 446" className="block h-auto w-full min-w-[64rem]" role="img" aria-label="Smelter twin: alumina, carbon, and power feeding two potlines of 300 pots, tapping into crucibles for the casthouse">
            <ArrowDefs id="smt-arrow" />

            <g className="cursor-pointer" onClick={() => toggle("mes")}>
              <rect x={B.mes.x} y={B.mes.y} width={B.mes.w} height={B.mes.h} fill={selected === "mes" ? "#fff1e8" : "#ffffff"} stroke={ACCENT} strokeWidth={selected === "mes" ? 1.8 : 1} />
              <text x={B.mes.x + 12} y={B.mes.y + 15} className="fill-accent font-mono text-[10px] uppercase">
                Potroom MES · L2 pot control
              </text>
              <text x={B.mes.x + 12} y={B.mes.y + 28} className="fill-muted font-mono text-[9px]">
                anode change schedule · tapping list · feed and voltage control on every pot
              </text>
            </g>
            {[530, 980, 1120].map((x) => (
              <path key={x} d={`M${x},46 V62`} stroke={ACCENT} strokeDasharray="3 3" opacity={0.45} />
            ))}
            <path d="M160,28 H150 V250 H140" stroke={ACCENT} strokeDasharray="3 3" opacity={0.45} fill="none" />

            <path d="M80,146 V158" stroke="#8a8582" markerEnd="url(#smt-arrow)" />
            <path d="M140,194 H156 V152 H170 M156,194 V344 H170" stroke="#8a8582" fill="none" />
            <path d="M156,152 H170" stroke="#8a8582" markerEnd="url(#smt-arrow)" />
            <path d="M156,344 H170" stroke="#8a8582" markerEnd="url(#smt-arrow)" />
            <path d="M140,284 H164 V230 H170 M164,284 V410 H170" stroke={INK} fill="none" opacity={0.6} />
            <path d="M140,400 H150 V220 M150,400 V420 H170" stroke={ACCENT} fill="none" opacity={0.7} />
            <path d="M890,238 H905 V238 H920" stroke="#8a8582" markerEnd="url(#smt-arrow)" />
            <path d="M890,300 H905 V260 H920" stroke="#8a8582" fill="none" />
            <path d="M1040,238 H1060" stroke="#8a8582" markerEnd="url(#smt-arrow)" />
            <path d="M1050,338 V326" stroke={ACCENT} strokeDasharray="3 3" opacity={0.5} />
            <path d="M920,386 H160 V400 H140" stroke={ACCENT} strokeDasharray="3 3" opacity={0.35} fill="none" />

            {f > 0
              ? Array.from({ length: 10 }, (_, k) => {
                  const [x, y] = polyAlong(
                    [
                      [80, 146],
                      [80, 158],
                      [80, 194],
                      [156, 194],
                      [156, 152],
                      [170, 152],
                    ],
                    (((t / 20 + k / 10) % 1) + 1) % 1,
                  );
                  return <circle key={`al-${k}`} cx={x} cy={y} r={2.2} fill={SEA} />;
                })
              : null}
            {f > 0
              ? Array.from({ length: 8 }, (_, k) => {
                  const [x, y] = polyAlong(
                    [
                      [140, 400],
                      [150, 400],
                      [150, 220],
                    ],
                    (((t / 8 + k / 8) % 1) + 1) % 1,
                  );
                  return <circle key={`dc-${k}`} cx={x} cy={y} r={2.2} fill={ACCENT} opacity={f < 1 ? 0.5 : 1} />;
                })
              : null}

            <UnitBox b={B.silo} on={selected === "silo"} onClick={() => toggle("silo")} name="Alumina silo" sub="from the port">
              <BoxText b={B.silo} y={50} tone="accent" size={10}>
                {ton(plan.alumina[m])}
              </BoxText>
              <BoxGauge b={B.silo} value={coverDays} cap={20} label={`${coverDays.toFixed(1)} days cover`} warn={coverDays < 5} color={SEA} />
            </UnitBox>
            <UnitBox b={B.scrubber} on={selected === "scrubber"} onClick={() => toggle("scrubber")} name="Dry scrubber" sub="fume treatment">
              <BoxText b={B.scrubber} y={52} tone={f > 0 ? "muted" : "faint"}>
                {f > 0 ? "fans on · feeding pots" : "no fume, no feed"}
              </BoxText>
            </UnitBox>
            <UnitBox b={B.carbon} on={selected === "carbon"} onClick={() => toggle("carbon")} name="Carbon plant" sub="rodded anodes">
              <BoxText b={B.carbon} y={50} tone="accent" size={10}>
                {Math.round(plan.anodeStock[m])} anodes
              </BoxText>
              <BoxGauge b={B.carbon} value={plan.anodeStock[m]} cap={200} label="anode stock" warn={plan.anodeStock[m] < 40} />
            </UnitBox>
            <UnitBox b={B.rectifiers} on={selected === "rectifiers"} onClick={() => toggle("rectifiers")} name="Rectifiers" sub="AC → DC" alarm={f === 0}>
              <BoxText b={B.rectifiers} y={52} tone={f === 0 ? "red" : f < 1 ? "ink" : "accent"} size={11}>
                {Math.round(kA)} kA
              </BoxText>
              <BoxText b={B.rectifiers} y={68}>
                {Math.round(plan.power[m])} MW
              </BoxText>
              <BoxText b={B.rectifiers} y={84} tone={f === 0 ? "red" : f < 1 ? "ink" : "faint"}>
                {f === 0 ? "no power" : f < 1 ? "curtailed −15%" : "full current"}
              </BoxText>
            </UnitBox>

            {(["potlineA", "potlineB"] as const).map((id, line) => {
              const b = B[id];
              const on = selected === id;
              return (
                <g key={id} className="cursor-pointer" onClick={() => toggle(id)}>
                  <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={on ? "#fff1e8" : "#ffffff"} stroke={on ? ACCENT : "#bdb8b5"} strokeWidth={on ? 1.8 : 1} />
                  <text x={b.x + 12} y={b.y + 18} className="fill-foreground text-[11px]">
                    {line ? "Potline B" : "Potline A"}
                  </text>
                  <text x={b.x + 80} y={b.y + 18} className="fill-muted font-mono text-[8.5px]">
                    pots {line * POTS_PER_LINE + 1}–{(line + 1) * POTS_PER_LINE} · bath {bath.toFixed(0)} °C
                  </text>
                  <text x={b.x + b.w - 12} y={b.y + 18} textAnchor="end" className={`font-mono text-[8.5px] ${f === 0 ? "fill-[#d11a1a]" : "fill-muted"}`}>
                    {f === 0 ? "current off" : `${Math.round(kA)} kA →`}
                  </text>
                </g>
              );
            })}

            {Array.from({ length: POTS }, (_, p) => {
              const [x, y] = potXY(p);
              const out = plan.out.has(p);
              const ae = aeNow.has(p);
              const change = changeNow?.pot === p;
              const tap = tapNow?.pot === p;
              const fill = out ? "#ffffff" : ae ? RED : change ? INK : tap ? ACCENT : cold ? "#9fc3d6" : "#d8d3cf";
              return (
                <rect
                  key={p}
                  x={x}
                  y={y}
                  width={CELL_W}
                  height={26}
                  fill={fill}
                  stroke={out ? "#bdb8b5" : "none"}
                  strokeDasharray={out ? "2 2" : undefined}
                  onClick={() => toggle(p < POTS_PER_LINE ? "potlineA" : "potlineB")}
                  className="cursor-pointer"
                />
              );
            })}
            {changeNow
              ? (() => {
                  const [x, y] = potXY(changeNow.pot);
                  return (
                    <g pointerEvents="none">
                      <path d={`M${x - 8},${y - 10} H${x + CELL_W + 8}`} stroke={INK} strokeWidth={3} />
                      <path d={`M${x + CELL_W / 2},${y - 10} V${y - 2}`} stroke={INK} strokeWidth={1.2} />
                      <text x={x + CELL_W / 2} y={y - 13} textAnchor="middle" className="fill-foreground font-mono text-[7px] uppercase">
                        crane · anode change
                      </text>
                    </g>
                  );
                })()
              : null}
            {tapNow
              ? (() => {
                  const [x, y] = potXY(tapNow.pot);
                  return (
                    <g pointerEvents="none" transform={`translate(${x + CELL_W / 2},${y + 34})`}>
                      <path d="M-5,-4 L5,-4 L4,4 L-4,4 Z" fill={ACCENT} stroke={INK} strokeWidth={0.8} />
                    </g>
                  );
                })()
              : null}

            <UnitBox b={B.lab} on={selected === "lab"} onClick={() => toggle("lab")} name="Metal and bath lab" sub="Fe · Si per pot · bath ratio">
              <BoxText b={B.lab} y={52}>
                purity classes feed the tapping list
              </BoxText>
            </UnitBox>
            <UnitBox b={B.tapping} on={selected === "tapping"} onClick={() => toggle("tapping")} name="Tapping" sub="8 t crucibles">
              <BoxText b={B.tapping} y={56} tone="accent" size={10}>
                {crucibleCount} crucibles
              </BoxText>
              <BoxText b={B.tapping} y={72}>
                {ton(plan.tapped[m])} tapped
              </BoxText>
              <BoxText b={B.tapping} y={88} tone={tapNow ? "ink" : "faint"}>
                {tapNow ? `tapping pot ${tapNow.pot + 1}` : f === 0 ? "tapping paused" : "crew moving"}
              </BoxText>
            </UnitBox>
            <UnitBox b={B.casthouse} on={selected === "casthouse"} onClick={() => toggle("casthouse")} name="Casthouse" sub="holding furnaces" dashed>
              <BoxText b={B.casthouse} y={56} tone="faint">
                casthouse twin below ↓
              </BoxText>
            </UnitBox>
            {travelling.map((c) => {
              const [x, y] = polyAlong(
                [
                  [1000, 238],
                  [1040, 238],
                  [1070, 238],
                ],
                (t - c.at) / 10,
              );
              return <path key={c.at} transform={`translate(${x},${y - 12})`} d="M-6,-6 L6,-6 L4.5,5 L-4.5,5 Z" fill={ACCENT} stroke={INK} strokeWidth={0.8} />;
            })}
            <UnitBox b={B.grid} on={selected === "grid"} onClick={() => toggle("grid")} name="Grid operator · energy desk" sub="contract · dispatch · demand response" dashed alarm={f === 0}>
              <BoxText b={B.grid} y={54} tone="accent" size={10}>
                load {Math.round(plan.power[m])} MW
              </BoxText>
              <BoxText b={B.grid} y={72} tone={f < 1 ? "red" : "muted"}>
                {f === 0 ? "outage on the supply line" : f < 1 ? "curtailment request active" : scenario.curtail ? `curtailment booked ${clock(smeltEvents.curtail[0])}–${clock(smeltEvents.curtail[1])}` : "no requests"}
              </BoxText>
            </UnitBox>
          </svg>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color="#d8d3cf" round={false}>
          pot running
        </Swatch>
        <Swatch color={INK} round={false}>
          anode change
        </Swatch>
        <Swatch color={ACCENT} round={false}>
          tapping · DC power
        </Swatch>
        <Swatch color={RED} round={false}>
          anode effect
        </Swatch>
        <Swatch color="#9fc3d6" round={false}>
          bath cooling
        </Swatch>
        <Swatch color={SEA}>alumina</Swatch>
        <span className="ml-auto text-muted normal-case">Click any unit</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <DetailPanel
          detail={selected ? units[selected] : null}
          backLabel="Back to the whole smelter"
          onBack={() => setSelected(null)}
          title="How a potline day is coordinated"
          intro="Three hundred pots sit in one electrical series and run around the clock. The potroom MES schedules anode changes and tapping on every pot, the carbon plant and alumina silo keep them fed, and the energy desk sets the current."
          cadence={cadence}
        />
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={ton(plan.metal[m])} label="metal made so far" />
            <Stat value={`${Math.round(kA)} kA`} label="line current" accent={f < 1} />
            <Stat value={`${bath.toFixed(0)} °C`} label="average bath temperature" accent={bath < BATH_RISK + 5} />
            <Stat value={`${aeHour}`} label="anode effects, last hour" accent={aeHour >= 4} />
          </div>
          <AlertsCard heading={`${clock(m)} · what the potroom supervisor sees`} alerts={smeltAlerts(plan, m)} calm="Steady: full current, normal bath, anode changes and tapping on schedule." />
          <DayTimeline
            title="Potline day"
            legend={[
              [INK, "full current"],
              [AMBER, "curtailed"],
              [RED, "outage · anode effect"],
              [SEA, "bath cooling"],
              [ACCENT, "crucible"],
            ]}
            rows={[
              { label: "Line current", segs: runs(plan.current, (v) => (v === 0 ? RED : v < scenario.amperage ? AMBER : INK)) },
              { label: "Bath < 958 °C", segs: runs(plan.bath, (v) => (v < BATH_NORMAL - 2 ? SEA : null)) },
              { label: "Anode effects", segs: plan.anodeEffects.map((e) => ({ a: e.start, b: e.end, color: RED })) },
              { label: "Anode changes", segs: plan.anodeChanges.map((e) => ({ a: e.start, b: e.start + 3, color: INK })) },
              { label: "Crucibles out", segs: plan.crucibles.map((c) => ({ a: c.at, b: c.at + 3, color: ACCENT })) },
            ]}
            t={t}
            onSeek={setT}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.outage} onChange={(v) => set("outage", v)}>
            Power interruption · {clock(smeltEvents.outage[0])}–{clock(smeltEvents.outage[1])}
          </Toggle>
          <Toggle checked={scenario.feederFault} onChange={(v) => set("feederFault", v)}>
            Alumina feeders blocked · {clock(smeltEvents.feeder[0])}–{clock(smeltEvents.feeder[1])}
          </Toggle>
          <Toggle checked={scenario.curtail} onChange={(v) => set("curtail", v)}>
            Grid curtailment 15% · {clock(smeltEvents.curtail[0])}–{clock(smeltEvents.curtail[1])}
          </Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Line current" value={scenario.amperage} min={380} max={440} step={5} unit=" kA" onChange={(v) => set("amperage", v)} />
          <Lever label="Pots out for relining" value={scenario.potsOut} min={0} max={20} unit="" onChange={(v) => set("potsOut", v)} />
          <Lever label="Anode life" value={scenario.anodeLife} min={24} max={34} unit=" days" onChange={(v) => set("anodeLife", v)} />
          <button type="button" onClick={() => setScenario(defaultSmeltScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>
            Reset scenario
          </button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={ton(plan.kpis.metal)} label="metal made today" />
            <Stat value={ton(Math.max(0, plan.kpis.planned - plan.kpis.metal))} label="metal lost vs. plan" accent={plan.kpis.planned - plan.kpis.metal > 1} />
            <Stat value={`${plan.kpis.mwhPerT.toFixed(1)} MWh/t`} label="energy per tonne" />
            <Stat value={`${plan.kpis.anodeEffects}`} label="anode effects today" accent={plan.kpis.anodeEffects > 40} />
            <Stat value={`${plan.kpis.anodeChanges}`} label="anode changes today" />
            <Stat value={`${plan.kpis.minBath.toFixed(0)} °C`} label="lowest bath temperature" accent={plan.kpis.minBath < BATH_RISK + 1} />
          </div>
          <p className="text-sm leading-relaxed text-faint">
            Line current is the production rate: every kA adds metal, but also heat and anode wear. The power interruption shows why the smelter sits at the center of every plan: with the current off, the bath loses heat by the minute, and after it
            is restored the pots burst into anode effects while feeding catches up. Shorter anode life asks the carbon plant for more anodes than it bakes.
          </p>
        </div>
      </div>
    </div>
  );
}
