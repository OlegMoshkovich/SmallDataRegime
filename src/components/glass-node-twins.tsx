"use client";

import { useMemo, useState } from "react";
import {
  batchAlerts,
  batchEvents,
  buildBatchPlan,
  buildColdPlan,
  buildFinishPlan,
  buildFloatPlan,
  buildFurnacePlan,
  coldAlerts,
  coldEvents,
  defaultBatchScenario,
  defaultColdScenario,
  defaultFinishScenario,
  defaultFloatScenario,
  defaultFurnaceScenario,
  finishAlerts,
  finishEvents,
  floatAlerts,
  floatEvents,
  furnaceAlerts,
  furnaceEvents,
  type BatchScenario,
  type ColdScenario,
  type FinishScenario,
  type FloatScenario,
  type FurnaceScenario,
} from "@/lib/glass-day-sims";
import { buildBatch3D, buildCold3D, buildFinish3D, buildFloat3D, buildFurnace3D } from "@/components/glass-node-3d";
import { Plant3D } from "@/components/plant-3d";
import { Lever, Stat, Swatch, Toggle, buttonBase } from "@/components/twin-kit";
import { ACCENT, AMBER, AlertsCard, ArrowDefs, BoxText, ClockBar, DayTimeline, DetailPanel, INK, RED, UnitBox, clock, runs, ton, useDayClock, type Box, type UnitDetail } from "@/components/plant-twin-kit";

export function GlassBatchTwin() {
  const [scenario, setScenario] = useState<BatchScenario>(defaultBatchScenario);
  const plan = useMemo(() => buildBatchPlan(scenario), [scenario]);
  const clk = useDayClock(6 * 60, 1, { live: true });
  const { t, m, setT } = clk;
  const [selected, setSelected] = useState<string | null>(null);
  const toggle = (id: string) => setSelected((cur) => (cur === id ? null : id));
  const set = <K extends keyof BatchScenario>(key: K, value: BatchScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));

  const units: Record<string, UnitDetail> = {
    mes: { name: "Batch MES", sub: "Level 3 · recipe and weigh list", does: ["Releases the batch recipe", "Calls raw materials and cullet", "Watches silo cover"], inputs: "Furnace pull and cullet share", outputs: "Weigh list and mixer schedule", watch: "Silo cover, recipe holds", coordinates: "The batch house feeds a furnace that keeps melting. A hold is absorbed by the day bin.", systems: "Batch MES, LIMS" },
    sand: { name: "Raw silos", sub: "sand, soda, lime", does: ["Hold weighed raw materials"], inputs: "Receipts from the raw-material desk", outputs: "Raw batch to the mixer", watch: "Days of cover", coordinates: "Cover is what lets a late delivery pass without cutting the furnace.", systems: "Silo level, ERP" },
    cullet: { name: "Cullet bay", sub: "return and external cullet", does: ["Blend return cullet with purchased cullet"], inputs: "Cold-end returns and external cullet", outputs: "Cullet to the mixer", watch: "Cullet stock", coordinates: "A cullet hold shorts the recipe. The furnace can keep pulling for a time on the day bin.", systems: "Cullet handling" },
    mixer: { name: "Weigh and mix", sub: "one batch at a time", does: ["Weigh the recipe", "Mix and release to the day bin"], inputs: "Raw materials and cullet", outputs: "Mixed batch", watch: "Mixer status", coordinates: "A mixer hold stops new batch. The furnace draws the day bin.", systems: "Weighing control" },
    bin: { name: "Day bin", sub: "mixed batch ahead of the furnace", does: ["Hold mixed batch", "Feed the doghouse"], inputs: "Mixer releases", outputs: "Batch to the furnace", watch: "Bin level", coordinates: "The day bin is the buffer between a batch upset and the furnace.", systems: "Batch feed control" },
    furnace: { name: "Melting furnace", sub: "planning pull 700 t/day", does: ["Melt the batch continuously"], inputs: "Mixed batch and cullet", outputs: "Glass to the canal", watch: "Pull", coordinates: "The furnace is downstream of the batch house and does not wait for a mixer cycle.", systems: "Furnace DCS" },
  };

  const boxes: Record<string, Box> = {
    mes: { x: 180, y: 10, w: 840, h: 36 },
    sand: { x: 20, y: 72, w: 160, h: 120 },
    cullet: { x: 210, y: 72, w: 160, h: 120 },
    mixer: { x: 400, y: 72, w: 170, h: 120 },
    bin: { x: 600, y: 72, w: 170, h: 120 },
    furnace: { x: 800, y: 72, w: 180, h: 120 },
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ClockBar clockState={clk} note="24-hour batch day · live clock" />
      <Plant3D build={buildBatch3D} state={{ plan, t }} selected={selected} onPick={toggle} target={[46, -1]} plantWidth={116} ground={[128, 60]} reach={74} />
      <div className="min-w-0 max-w-full overflow-x-auto border border-line bg-[#f9f9f9]">
        <svg viewBox="0 0 1000 220" className="block h-auto w-full min-w-[56rem]" role="img" aria-label="Batch house twin: silos, cullet, mixer, day bin, and furnace">
          <ArrowDefs id="batch-arrow" />
          <UnitBox b={boxes.mes} on={selected === "mes"} onClick={() => toggle("mes")} name="Batch MES · recipe and weigh list" sub="pull, cullet share, silo cover" />
          {([[180, 210], [370, 400], [570, 600], [770, 800]] as const).map(([a, b]) => (
            <path key={a} d={`M${a},132 H${b}`} stroke="#8a8582" markerEnd="url(#batch-arrow)" />
          ))}
          <UnitBox b={boxes.sand} on={selected === "sand"} onClick={() => toggle("sand")} name="Raw silos" sub="sand · soda · lime">
            <BoxText b={boxes.sand} y={56} tone="accent" size={10}>{ton(plan.batch[m])} in the silos</BoxText>
          </UnitBox>
          <UnitBox b={boxes.cullet} on={selected === "cullet"} onClick={() => toggle("cullet")} name="Cullet bay" sub={`${scenario.culletShare}% of the batch`} alarm={plan.feeding[m] === 0 && scenario.culletHold}>
            <BoxText b={boxes.cullet} y={56}>{ton(plan.cullet[m])} cullet</BoxText>
          </UnitBox>
          <UnitBox b={boxes.mixer} on={selected === "mixer"} onClick={() => toggle("mixer")} name="Weigh and mix" sub="recipe" alarm={plan.feeding[m] === 0}>
            <BoxText b={boxes.mixer} y={56} tone={plan.feeding[m] ? "accent" : "red"}>{plan.feeding[m] ? "mixing" : "held"}</BoxText>
          </UnitBox>
          <UnitBox b={boxes.bin} on={selected === "bin"} onClick={() => toggle("bin")} name="Day bin" sub="ahead of the furnace">
            <BoxText b={boxes.bin} y={56} tone={plan.silo[m] < 120 ? "red" : "accent"}>{ton(plan.silo[m])}</BoxText>
          </UnitBox>
          <UnitBox b={boxes.furnace} on={selected === "furnace"} onClick={() => toggle("furnace")} name="Melting furnace" sub="continuous" dashed>
            <BoxText b={boxes.furnace} y={56}>{ton(plan.mixed[m])} batch so far</BoxText>
          </UnitBox>
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>batch moving</Swatch>
        <Swatch color={RED}>mixer or cullet held</Swatch>
        <span className="ml-auto text-muted normal-case">Click any unit</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <DetailPanel detail={selected ? units[selected] : null} backLabel="Back to the batch house" onBack={() => setSelected(null)} title="How a batch day is coordinated" intro="The batch house weighs and mixes ahead of a furnace that does not stop. The day bin is what lets a mixer hold pass without cutting the pull." cadence={[["Daily", "Batch MES", "Recipe, cullet share, silo cover"], ["Each mix", "Weigh and mix", "One batch to the day bin"], ["Seconds", "Feed control", "Batch into the doghouse"]]} />
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={ton(plan.mixed[m])} label="batch so far" />
            <Stat value={plan.feeding[m] ? "Mixing" : "Held"} label="mixer" accent={plan.feeding[m] === 0} />
            <Stat value={ton(plan.silo[m])} label="day bin" accent={plan.silo[m] < 120} />
            <Stat value={ton(plan.cullet[m])} label="cullet" />
          </div>
          <AlertsCard heading={`${clock(m)} · what the batch shift sees`} alerts={batchAlerts(plan, m)} calm="On plan: the mixer is releasing batch, and the day bin is feeding the furnace." />
          <DayTimeline title="Batch day" legend={[[INK, "mixing"], [RED, "held"]]} rows={[{ label: "Feed", segs: runs(plan.feeding, (v) => (v ? INK : RED)) }]} t={t} onSeek={setT} />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.mixerHold} onChange={(v) => set("mixerHold", v)}>Mixer held · {clock(batchEvents.mixer[0])}–{clock(batchEvents.mixer[1])}</Toggle>
          <Toggle checked={scenario.culletHold} onChange={(v) => set("culletHold", v)}>Cullet feed held · {clock(batchEvents.cullet[0])}–{clock(batchEvents.cullet[1])}</Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Cullet share" value={scenario.culletShare} min={10} max={50} unit="%" onChange={(v) => set("culletShare", v)} />
          <button type="button" onClick={() => setScenario(defaultBatchScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>Reset scenario</button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={ton(plan.kpis.batch)} label="batch in the day" />
            <Stat value={`${plan.kpis.heldMin} min`} label="feed held" accent={plan.kpis.heldMin > 0} />
            <Stat value={ton(plan.kpis.minSilo)} label="lowest day bin" />
          </div>
          <p className="text-sm leading-relaxed text-faint">Planning model of one batch day, not a named plant. The 700 t/day pull and the cullet share are planning assumptions so the day bin can be watched.</p>
        </div>
      </div>
    </div>
  );
}

export function GlassFurnaceTwin() {
  const [scenario, setScenario] = useState<FurnaceScenario>(defaultFurnaceScenario);
  const plan = useMemo(() => buildFurnacePlan(scenario), [scenario]);
  const clk = useDayClock(6 * 60, 1, { live: true });
  const { t, m, setT } = clk;
  const [selected, setSelected] = useState<string | null>(null);
  const toggle = (id: string) => setSelected((cur) => (cur === id ? null : id));
  const set = <K extends keyof FurnaceScenario>(key: K, value: FurnaceScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));

  const units: Record<string, UnitDetail> = {
    mes: { name: "Furnace DCS", sub: "Level 2 · firing and pull", does: ["Sets the firing pattern", "Watches crown temperature", "Trims pull"], inputs: "Works pull and batch recipe", outputs: "Firing, boost, and pull", watch: "Crown temperature, pull", coordinates: "The furnace is continuous. The DCS changes rate; it does not schedule the tank like a batch heat.", systems: "Furnace DCS, historian" },
    doghouse: { name: "Doghouse", sub: "batch in", does: ["Charge batch onto the melt"], inputs: "Mixed batch from the day bin", outputs: "Batch blanket", watch: "Charge rate", coordinates: "Charge follows pull. A slower furnace takes less batch.", systems: "Batch charger" },
    tank: { name: "Melting tank", sub: "planning pull 700 t/day", does: ["Melt and refine the glass", "Hold glass for the canal"], inputs: "Batch, fuel, boost", outputs: "Conditioned glass", watch: "Crown temperature, pull", coordinates: "Everything downstream is paced to the pull.", systems: "Furnace DCS" },
    regenerators: { name: "Regenerators", sub: "preheat the combustion air", does: ["Store heat and release it to the firing side"], inputs: "Waste gas", outputs: "Preheated air", watch: "Reversal cycle", coordinates: "A held reversal eases crown temperature. The furnace is slowed, not stopped.", systems: "Combustion control" },
    boost: { name: "Electric boost", sub: "heat in the melt", does: ["Add electrical heat under the batch and at the hot spot"], inputs: "Electrical power", outputs: "Heat in the glass", watch: "Boost power", coordinates: "Boost out drops pull a little. The tank keeps melting on fuel.", systems: "Boost transformers" },
    canal: { name: "Working canal", sub: "glass to the spout", does: ["Condition glass for forming"], inputs: "Glass from the tank", outputs: "Glass at the spout", watch: "Canal temperature", coordinates: "The canal carries the pull to the tin bath.", systems: "Canal control" },
    bath: { name: "Tin bath", sub: "forming", does: ["Receive conditioned glass"], inputs: "Canal glass", outputs: "Ribbon", watch: "Pull to the bath", coordinates: "If the bath cannot take glass, the furnace pull is trimmed.", systems: "Bath control" },
  };

  const boxes: Record<string, Box> = {
    mes: { x: 180, y: 10, w: 840, h: 36 },
    doghouse: { x: 20, y: 72, w: 140, h: 120 },
    tank: { x: 180, y: 72, w: 180, h: 120 },
    regenerators: { x: 380, y: 72, w: 160, h: 120 },
    boost: { x: 560, y: 72, w: 150, h: 120 },
    canal: { x: 730, y: 72, w: 140, h: 120 },
    bath: { x: 890, y: 72, w: 140, h: 120 },
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ClockBar clockState={clk} note="24-hour furnace day · live clock" />
      <Plant3D build={buildFurnace3D} state={{ plan, t }} selected={selected} onPick={toggle} target={[52, 0]} plantWidth={128} ground={[138, 64]} reach={80} />
      <div className="min-w-0 max-w-full overflow-x-auto border border-line bg-[#f9f9f9]">
        <svg viewBox="0 0 1060 220" className="block h-auto w-full min-w-[56rem]" role="img" aria-label="Furnace twin: doghouse, tank, regenerators, boost, canal, and tin bath">
          <ArrowDefs id="furnace-arrow" />
          <UnitBox b={boxes.mes} on={selected === "mes"} onClick={() => toggle("mes")} name="Furnace DCS · firing and pull" sub="crown, boost, reversal, canal" />
          <UnitBox b={boxes.doghouse} on={selected === "doghouse"} onClick={() => toggle("doghouse")} name="Doghouse" sub="batch in">
            <BoxText b={boxes.doghouse} y={56}>{ton(plan.made[m])} so far</BoxText>
          </UnitBox>
          <UnitBox b={boxes.tank} on={selected === "tank"} onClick={() => toggle("tank")} name="Melting tank" sub="continuous" alarm={plan.pull[m] < scenario.pull * 0.98}>
            <BoxText b={boxes.tank} y={56} tone="accent">{Math.round(plan.crown[m])} °C crown</BoxText>
          </UnitBox>
          <UnitBox b={boxes.regenerators} on={selected === "regenerators"} onClick={() => toggle("regenerators")} name="Regenerators" sub="reversal cycle" alarm={plan.firing[m] < 1}>
            <BoxText b={boxes.regenerators} y={56} tone={plan.firing[m] < 1 ? "red" : "accent"}>{plan.firing[m] < 1 ? "reversal held" : "firing"}</BoxText>
          </UnitBox>
          <UnitBox b={boxes.boost} on={selected === "boost"} onClick={() => toggle("boost")} name="Electric boost" sub="in the melt" alarm={plan.boost[m] === 0}>
            <BoxText b={boxes.boost} y={56} tone={plan.boost[m] ? "accent" : "red"}>{plan.boost[m] ? "on" : "out"}</BoxText>
          </UnitBox>
          <UnitBox b={boxes.canal} on={selected === "canal"} onClick={() => toggle("canal")} name="Working canal" sub="to the spout">
            <BoxText b={boxes.canal} y={56}>{Math.round(plan.pull[m])} t/d</BoxText>
          </UnitBox>
          <UnitBox b={boxes.bath} on={selected === "bath"} onClick={() => toggle("bath")} name="Tin bath" sub="forming" dashed />
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>glass moving</Swatch>
        <Swatch color={RED}>boost out or reversal held</Swatch>
        <span className="ml-auto text-muted normal-case">Click any unit</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <DetailPanel detail={selected ? units[selected] : null} backLabel="Back to the furnace" onBack={() => setSelected(null)} title="How a furnace day is coordinated" intro="The melting tank is the continuous heart of the float works. Regenerators, boost, and the canal are what let the pull keep moving when one piece of that circuit is held." cadence={[["Daily", "Furnace DCS", "Pull, firing, boost"], ["Each reversal", "Regenerators", "Preheat to the firing side"], ["Seconds", "Combustion control", "Fuel, air, crown temperature"]]} />
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={ton(plan.made[m])} label="glass so far" />
            <Stat value={`${Math.round(plan.pull[m])} t/d`} label="pull now" accent={plan.pull[m] < scenario.pull * 0.98} />
            <Stat value={plan.boost[m] ? "On" : "Out"} label="boost" accent={plan.boost[m] === 0} />
            <Stat value={`${Math.round(plan.crown[m])} °C`} label="crown" />
          </div>
          <AlertsCard heading={`${clock(m)} · what the furnace shift sees`} alerts={furnaceAlerts(plan, m)} calm="On plan: boost is on, the reversal cycle is running, and glass is moving to the canal." />
          <DayTimeline title="Furnace day" legend={[[INK, "on pull"], [RED, "slowed"]]} rows={[{ label: "Boost", segs: runs(plan.boost, (v) => (v ? null : RED)) }, { label: "Firing", segs: runs(plan.firing, (v) => (v < 1 ? RED : null)) }]} t={t} onSeek={setT} />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.boostOut} onChange={(v) => set("boostOut", v)}>Electric boost out · {clock(furnaceEvents.boost[0])}–{clock(furnaceEvents.boost[1])}</Toggle>
          <Toggle checked={scenario.reversalHold} onChange={(v) => set("reversalHold", v)}>Reversal held · {clock(furnaceEvents.reverse[0])}–{clock(furnaceEvents.reverse[1])}</Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Furnace pull" value={scenario.pull} min={520} max={900} step={20} unit=" t/d" onChange={(v) => set("pull", v)} />
          <button type="button" onClick={() => setScenario(defaultFurnaceScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>Reset scenario</button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={ton(plan.kpis.glass)} label="glass in the day" />
            <Stat value={`${plan.kpis.slowMin} min`} label="pull trimmed" accent={plan.kpis.slowMin > 0} />
            <Stat value={`${Math.round(plan.kpis.minCrown)} °C`} label="lowest crown" />
          </div>
          <p className="text-sm leading-relaxed text-faint">Planning model of one furnace day, not a named furnace. The 700 t/day pull, crown temperature, and the slowdown are planning assumptions so the pull can be watched.</p>
        </div>
      </div>
    </div>
  );
}

export function GlassFloatTwin() {
  const [scenario, setScenario] = useState<FloatScenario>(defaultFloatScenario);
  const plan = useMemo(() => buildFloatPlan(scenario), [scenario]);
  const clk = useDayClock(6 * 60, 1, { live: true });
  const { t, m, setT } = clk;
  const [selected, setSelected] = useState<string | null>(null);
  const toggle = (id: string) => setSelected((cur) => (cur === id ? null : id));
  const set = <K extends keyof FloatScenario>(key: K, value: FloatScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));

  const units: Record<string, UnitDetail> = {
    mes: { name: "Forming MES", sub: "Level 3 · thickness campaign", does: ["Sets thickness and ribbon speed", "Plans lehr curve"], inputs: "Order book and furnace pull", outputs: "Thickness, speed, lehr setpoints", watch: "Ribbon speed, thickness", coordinates: "Speed follows pull, thickness, ribbon width, and glass density.", systems: "Forming MES" },
    canal: { name: "Canal and spout", sub: "glass onto the tin", does: ["Meter glass onto the bath"], inputs: "Conditioned glass", outputs: "Glass on the tin", watch: "Spout flow", coordinates: "The spout is where furnace pull becomes a ribbon.", systems: "Canal control" },
    bath: { name: "Tin bath", sub: "float and stretch", does: ["Float the glass", "Set width and thickness with top rollers"], inputs: "Glass from the spout", outputs: "Ribbon at the bath exit", watch: "Bath temperature, ribbon", coordinates: "A broken ribbon stops forming. Glass that cannot be restrung goes to cullet.", systems: "Bath control" },
    lehr: { name: "Annealing lehr", sub: "controlled cooling", does: ["Cool the ribbon on a set curve"], inputs: "Ribbon from the bath", outputs: "Annealed ribbon", watch: "Lehr curve", coordinates: "A held lehr cuts ribbon speed so the cooling curve can recover.", systems: "Lehr control" },
    cold: { name: "Cold end", sub: "inspect and cut", does: ["Take the annealed ribbon"], inputs: "Annealed ribbon", outputs: "Plates", watch: "Ribbon arrival", coordinates: "The cold end can only cut glass the lehr has released.", systems: "Cold-end MES" },
  };

  const boxes: Record<string, Box> = {
    mes: { x: 160, y: 10, w: 760, h: 36 },
    canal: { x: 20, y: 72, w: 160, h: 120 },
    bath: { x: 220, y: 72, w: 200, h: 120 },
    lehr: { x: 460, y: 72, w: 180, h: 120 },
    cold: { x: 680, y: 72, w: 160, h: 120 },
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ClockBar clockState={clk} note="24-hour forming day · live clock" />
      <Plant3D build={buildFloat3D} state={{ plan, t }} selected={selected} onPick={toggle} target={[54, -1]} plantWidth={130} ground={[140, 58]} reach={78} />
      <div className="min-w-0 max-w-full overflow-x-auto border border-line bg-[#f9f9f9]">
        <svg viewBox="0 0 880 220" className="block h-auto w-full min-w-[52rem]" role="img" aria-label="Float forming twin: canal, tin bath, lehr, and cold end">
          <ArrowDefs id="float-arrow" />
          <UnitBox b={boxes.mes} on={selected === "mes"} onClick={() => toggle("mes")} name="Forming MES · thickness and speed" sub="pull, thickness, lehr curve" />
          {([[180, 220], [420, 460], [640, 680]] as const).map(([a, b]) => (
            <path key={a} d={`M${a},132 H${b}`} stroke="#8a8582" markerEnd="url(#float-arrow)" />
          ))}
          <UnitBox b={boxes.canal} on={selected === "canal"} onClick={() => toggle("canal")} name="Canal and spout" sub="onto the tin">
            <BoxText b={boxes.canal} y={56}>{scenario.thickness.toFixed(1)} mm</BoxText>
          </UnitBox>
          <UnitBox b={boxes.bath} on={selected === "bath"} onClick={() => toggle("bath")} name="Tin bath" sub="float" alarm={plan.ribbon[m] === 0}>
            <BoxText b={boxes.bath} y={56} tone={plan.ribbon[m] ? "accent" : "red"}>{plan.ribbon[m] ? `${plan.speed[m].toFixed(1)} m/min` : "ribbon broken"}</BoxText>
          </UnitBox>
          <UnitBox b={boxes.lehr} on={selected === "lehr"} onClick={() => toggle("lehr")} name="Annealing lehr" sub="cooling curve" alarm={plan.lehr[m] < 1 && plan.ribbon[m] === 1}>
            <BoxText b={boxes.lehr} y={56} tone={plan.lehr[m] < 1 ? "red" : "accent"}>{plan.lehr[m] < 1 ? "held" : "on curve"}</BoxText>
          </UnitBox>
          <UnitBox b={boxes.cold} on={selected === "cold"} onClick={() => toggle("cold")} name="Cold end" sub="inspect and cut" dashed>
            <BoxText b={boxes.cold} y={56}>{ton(plan.formed[m])} ribbon so far</BoxText>
          </UnitBox>
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>ribbon moving</Swatch>
        <Swatch color={RED}>ribbon broken or lehr held</Swatch>
        <Swatch color={AMBER}>slowed</Swatch>
        <span className="ml-auto text-muted normal-case">Click any unit</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <DetailPanel detail={selected ? units[selected] : null} backLabel="Back to forming" onBack={() => setSelected(null)} title="How a forming day is coordinated" intro="The tin bath turns a continuous pull into a ribbon. Thickness, speed, and the lehr curve are what keep that ribbon inside the cutting plan." cadence={[["Daily", "Forming MES", "Thickness campaign and speed"], ["Each thickness change", "Bath and lehr", "Speed and cooling curve"], ["Seconds", "Bath control", "Tin temperature and top rollers"]]} />
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={ton(plan.formed[m])} label="ribbon so far" />
            <Stat value={plan.ribbon[m] ? `${plan.speed[m].toFixed(1)} m/min` : "Broken"} label="ribbon" accent={plan.ribbon[m] === 0} />
            <Stat value={plan.lehr[m] < 1 ? "Held" : "On curve"} label="lehr" accent={plan.lehr[m] < 1} />
            <Stat value={`${scenario.thickness.toFixed(1)} mm`} label="thickness" />
          </div>
          <AlertsCard heading={`${clock(m)} · what the forming shift sees`} alerts={floatAlerts(plan, m)} calm="On plan: the ribbon is on the bath and the lehr is on its cooling curve." />
          <DayTimeline title="Forming day" legend={[[INK, "ribbon"], [RED, "broken or held"]]} rows={[{ label: "Ribbon", segs: runs(plan.ribbon, (v) => (v ? INK : RED)) }, { label: "Lehr", segs: runs(plan.lehr, (v) => (v < 1 ? RED : null)) }]} t={t} onSeek={setT} />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.ribbonBreak} onChange={(v) => set("ribbonBreak", v)}>Ribbon broken · {clock(floatEvents.ribbon[0])}–{clock(floatEvents.ribbon[1])}</Toggle>
          <Toggle checked={scenario.lehrHold} onChange={(v) => set("lehrHold", v)}>Lehr held · {clock(floatEvents.lehr[0])}–{clock(floatEvents.lehr[1])}</Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Ribbon thickness" value={scenario.thickness} min={2} max={12} step={0.5} unit=" mm" onChange={(v) => set("thickness", v)} />
          <button type="button" onClick={() => setScenario(defaultFloatScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>Reset scenario</button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={ton(plan.kpis.ribbon)} label="ribbon in the day" />
            <Stat value={`${plan.kpis.lostMin} min`} label="ribbon down" accent={plan.kpis.lostMin > 0} />
            <Stat value={`${plan.kpis.speed.toFixed(1)} m/min`} label="planning speed" />
          </div>
          <p className="text-sm leading-relaxed text-faint">Planning model of one forming day, not a named line. Speed uses a 700 t/day pull, a 3.21 m ribbon, and glass at 2.5 t/m³. Those figures are planning assumptions.</p>
        </div>
      </div>
    </div>
  );
}

export function GlassColdTwin() {
  const [scenario, setScenario] = useState<ColdScenario>(defaultColdScenario);
  const plan = useMemo(() => buildColdPlan(scenario), [scenario]);
  const clk = useDayClock(6 * 60, 1, { live: true });
  const { t, m, setT } = clk;
  const [selected, setSelected] = useState<string | null>(null);
  const toggle = (id: string) => setSelected((cur) => (cur === id ? null : id));
  const set = <K extends keyof ColdScenario>(key: K, value: ColdScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));

  const units: Record<string, UnitDetail> = {
    mes: { name: "Cold-end MES", sub: "Level 3 · cutting plan", does: ["Release the cutting pattern", "Hold plates the scanner rejects"], inputs: "Order book and ribbon", outputs: "Cut list and stack plan", watch: "Yield, cutter status", coordinates: "The cold end can stop. The furnace keeps pulling, and uncut glass returns as cullet.", systems: "Cold-end MES" },
    scanner: { name: "Defect scanner", sub: "optical inspection", does: ["Mark defects on the ribbon"], inputs: "Annealed ribbon", outputs: "Cut marks and reject plates", watch: "Defect rate", coordinates: "A scanner hold drops yield until the scan is released.", systems: "Vision inspection" },
    cutter: { name: "Cutting bridge", sub: "cross and length cuts", does: ["Snap the ribbon into plates"], inputs: "Scanned ribbon", outputs: "Plates", watch: "Cutter status", coordinates: "A cutter stop sends ribbon to the cullet crusher.", systems: "Cutter control" },
    stacker: { name: "Jumbo stacker", sub: "prime packs", does: ["Stack prime plates"], inputs: "Accepted plates", outputs: "Jumbo packs", watch: "Packs made", coordinates: "Prime packs wait for coating, laminating, or dispatch.", systems: "Stacker control" },
    cullet: { name: "Return cullet", sub: "back to the batch", does: ["Crush edges and rejects"], inputs: "Edges, rejects, uncut ribbon", outputs: "Cullet to the batch house", watch: "Cullet tonnes", coordinates: "Return cullet is part of the batch, not waste leaving the works.", systems: "Cullet handling" },
    finish: { name: "Finishing", sub: "coat or laminate", does: ["Take jumbo packs"], inputs: "Prime packs", outputs: "Finished glass", watch: "Jumbo waiting", coordinates: "Finishing draws the jumbo store. A coater stop fills that store.", systems: "Finishing MES" },
  };

  const boxes: Record<string, Box> = {
    mes: { x: 180, y: 10, w: 840, h: 36 },
    scanner: { x: 20, y: 72, w: 160, h: 120 },
    cutter: { x: 210, y: 72, w: 170, h: 120 },
    stacker: { x: 410, y: 72, w: 160, h: 120 },
    cullet: { x: 600, y: 72, w: 160, h: 120 },
    finish: { x: 790, y: 72, w: 160, h: 120 },
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ClockBar clockState={clk} note="24-hour cold-end day · live clock" />
      <Plant3D build={buildCold3D} state={{ plan, t }} selected={selected} onPick={toggle} target={[48, 2]} plantWidth={122} ground={[132, 62]} reach={74} />
      <div className="min-w-0 max-w-full overflow-x-auto border border-line bg-[#f9f9f9]">
        <svg viewBox="0 0 980 220" className="block h-auto w-full min-w-[56rem]" role="img" aria-label="Cold end twin: scanner, cutter, stacker, cullet, and finishing">
          <ArrowDefs id="cold-arrow" />
          <UnitBox b={boxes.mes} on={selected === "mes"} onClick={() => toggle("mes")} name="Cold-end MES · cutting plan" sub="yield, rejects, jumbo packs" />
          <UnitBox b={boxes.scanner} on={selected === "scanner"} onClick={() => toggle("scanner")} name="Defect scanner" sub="optical" alarm={plan.yield[m] < scenario.yieldPct}>
            <BoxText b={boxes.scanner} y={56}>{Math.round(plan.yield[m])}% yield</BoxText>
          </UnitBox>
          <UnitBox b={boxes.cutter} on={selected === "cutter"} onClick={() => toggle("cutter")} name="Cutting bridge" sub="plates" alarm={plan.cutting[m] === 0}>
            <BoxText b={boxes.cutter} y={56} tone={plan.cutting[m] ? "accent" : "red"}>{plan.cutting[m] ? "cutting" : "stopped"}</BoxText>
          </UnitBox>
          <UnitBox b={boxes.stacker} on={selected === "stacker"} onClick={() => toggle("stacker")} name="Jumbo stacker" sub="prime packs">
            <BoxText b={boxes.stacker} y={56}>{ton(plan.prime[m])} prime</BoxText>
          </UnitBox>
          <UnitBox b={boxes.cullet} on={selected === "cullet"} onClick={() => toggle("cullet")} name="Return cullet" sub="to the batch">
            <BoxText b={boxes.cullet} y={56}>{ton(plan.cullet[m])}</BoxText>
          </UnitBox>
          <UnitBox b={boxes.finish} on={selected === "finish"} onClick={() => toggle("finish")} name="Finishing" sub="coat or laminate" dashed />
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>prime moving</Swatch>
        <Swatch color={RED}>cutter stopped or yield down</Swatch>
        <span className="ml-auto text-muted normal-case">Click any unit</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <DetailPanel detail={selected ? units[selected] : null} backLabel="Back to the cold end" onBack={() => setSelected(null)} title="How a cold-end day is coordinated" intro="The cold end turns a continuous ribbon into plates. The scanner, the cutter, and the cullet return are what keep prime yield visible while the furnace keeps pulling." cadence={[["Daily", "Cold-end MES", "Cutting plan and yield"], ["Each plate", "Scanner and cutter", "Accept, reject, or recut"], ["Seconds", "Vision", "Defect marks on the ribbon"]]} />
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={ton(plan.prime[m])} label="prime so far" />
            <Stat value={plan.cutting[m] ? "Cutting" : "Stopped"} label="cutter" accent={plan.cutting[m] === 0} />
            <Stat value={`${Math.round(plan.yield[m])}%`} label="yield now" accent={plan.yield[m] < scenario.yieldPct} />
            <Stat value={ton(plan.cullet[m])} label="cullet so far" />
          </div>
          <AlertsCard heading={`${clock(m)} · what the cold-end shift sees`} alerts={coldAlerts(plan, m)} calm="On plan: the scanner is releasing plates and the cutter is making jumbo packs." />
          <DayTimeline title="Cold-end day" legend={[[INK, "cutting"], [RED, "stopped or yield down"]]} rows={[{ label: "Cutter", segs: runs(plan.cutting, (v) => (v ? INK : RED)) }, { label: "Yield", segs: runs(plan.yield, (v) => (v < scenario.yieldPct ? RED : null)) }]} t={t} onSeek={setT} />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.cutterStop} onChange={(v) => set("cutterStop", v)}>Cutter stopped · {clock(coldEvents.cutter[0])}–{clock(coldEvents.cutter[1])}</Toggle>
          <Toggle checked={scenario.scannerHold} onChange={(v) => set("scannerHold", v)}>Scanner hold · {clock(coldEvents.scanner[0])}–{clock(coldEvents.scanner[1])}</Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Cold-end yield" value={scenario.yieldPct} min={60} max={94} unit="%" onChange={(v) => set("yieldPct", v)} />
          <button type="button" onClick={() => setScenario(defaultColdScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>Reset scenario</button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={ton(plan.kpis.prime)} label="prime in the day" />
            <Stat value={ton(plan.kpis.cullet)} label="cullet in the day" />
            <Stat value={`${plan.kpis.stopMin} min`} label="cutter stopped" accent={plan.kpis.stopMin > 0} />
          </div>
          <p className="text-sm leading-relaxed text-faint">Planning model of one cold-end day, not a named line. The 84% yield and the 700 t/day ribbon are planning assumptions so prime and cullet can be watched.</p>
        </div>
      </div>
    </div>
  );
}

export function GlassFinishTwin() {
  const [scenario, setScenario] = useState<FinishScenario>(defaultFinishScenario);
  const plan = useMemo(() => buildFinishPlan(scenario), [scenario]);
  const clk = useDayClock(6 * 60, 1, { live: true });
  const { t, m, setT } = clk;
  const [selected, setSelected] = useState<string | null>(null);
  const toggle = (id: string) => setSelected((cur) => (cur === id ? null : id));
  const set = <K extends keyof FinishScenario>(key: K, value: FinishScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));

  const units: Record<string, UnitDetail> = {
    mes: { name: "Finishing MES", sub: "Level 3 · coat and laminate", does: ["Release jumbo packs to the coater and the laminating line"], inputs: "Order book and jumbo stock", outputs: "Coating and laminating schedule", watch: "Line status", coordinates: "Finishing draws prime packs. A line stop holds that share.", systems: "Finishing MES" },
    store: { name: "Jumbo store", sub: "prime packs", does: ["Hold packs from the cold end"], inputs: "Prime jumbo", outputs: "Packs to finishing or dispatch", watch: "Stock", coordinates: "The store is the buffer between the cold end and finishing.", systems: "WMS" },
    coater: { name: "Coater", sub: "Low-E or solar control", does: ["Coat the share of the book that needs it"], inputs: "Clear jumbo", outputs: "Coated glass", watch: "Coater status", coordinates: "A coater stop holds coated packs. Clear glass can still ship.", systems: "Coater control" },
    laminate: { name: "Laminating line", sub: "glass and interlayer", does: ["Assemble laminated packs"], inputs: "Glass and interlayer", outputs: "Laminated packs to the autoclave", watch: "Line status", coordinates: "Laminating waits on the autoclave cycle.", systems: "Laminating MES" },
    autoclave: { name: "Autoclave", sub: "pressure and heat", does: ["Bond the laminate"], inputs: "Assembled packs", outputs: "Finished laminate", watch: "Cycle status", coordinates: "A held cycle keeps packs in the cleanroom.", systems: "Autoclave control" },
    yard: { name: "Dispatch yard", sub: "packs out", does: ["Ship clear, coated, and laminated glass"], inputs: "Finished packs", outputs: "Shipments", watch: "Packs shipped", coordinates: "Dispatch follows what finishing released.", systems: "WMS, ERP" },
  };

  const boxes: Record<string, Box> = {
    mes: { x: 180, y: 10, w: 840, h: 36 },
    store: { x: 20, y: 72, w: 150, h: 120 },
    coater: { x: 200, y: 72, w: 160, h: 120 },
    laminate: { x: 390, y: 72, w: 170, h: 120 },
    autoclave: { x: 590, y: 72, w: 160, h: 120 },
    yard: { x: 780, y: 72, w: 160, h: 120 },
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ClockBar clockState={clk} note="24-hour finishing day · live clock" />
      <Plant3D build={buildFinish3D} state={{ plan, t }} selected={selected} onPick={toggle} target={[48, 2]} plantWidth={122} ground={[132, 62]} reach={74} />
      <div className="min-w-0 max-w-full overflow-x-auto border border-line bg-[#f9f9f9]">
        <svg viewBox="0 0 980 220" className="block h-auto w-full min-w-[56rem]" role="img" aria-label="Finishing twin: jumbo store, coater, laminating line, autoclave, and yard">
          <ArrowDefs id="finish-arrow" />
          <UnitBox b={boxes.mes} on={selected === "mes"} onClick={() => toggle("mes")} name="Finishing MES · coat and laminate" sub="coated share, autoclave cycle" />
          <UnitBox b={boxes.store} on={selected === "store"} onClick={() => toggle("store")} name="Jumbo store" sub="prime packs" />
          <UnitBox b={boxes.coater} on={selected === "coater"} onClick={() => toggle("coater")} name="Coater" sub={`${scenario.coatedShare}% of prime`} alarm={plan.coater[m] === 0}>
            <BoxText b={boxes.coater} y={56} tone={plan.coater[m] ? "accent" : "red"}>{plan.coater[m] ? ton(plan.coated[m]) : "stopped"}</BoxText>
          </UnitBox>
          <UnitBox b={boxes.laminate} on={selected === "laminate"} onClick={() => toggle("laminate")} name="Laminating line" sub="20% of prime">
            <BoxText b={boxes.laminate} y={56}>{ton(plan.laminated[m])}</BoxText>
          </UnitBox>
          <UnitBox b={boxes.autoclave} on={selected === "autoclave"} onClick={() => toggle("autoclave")} name="Autoclave" sub="bond cycle" alarm={plan.autoclave[m] === 0}>
            <BoxText b={boxes.autoclave} y={56} tone={plan.autoclave[m] ? "accent" : "red"}>{plan.autoclave[m] ? "cycling" : "held"}</BoxText>
          </UnitBox>
          <UnitBox b={boxes.yard} on={selected === "yard"} onClick={() => toggle("yard")} name="Dispatch yard" sub="packs out">
            <BoxText b={boxes.yard} y={56}>{ton(plan.shipped[m])}</BoxText>
          </UnitBox>
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>packs moving</Swatch>
        <Swatch color={RED}>coater stopped or autoclave held</Swatch>
        <span className="ml-auto text-muted normal-case">Click any unit</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <DetailPanel detail={selected ? units[selected] : null} backLabel="Back to finishing" onBack={() => setSelected(null)} title="How a finishing day is coordinated" intro="Finishing takes the share of prime glass that needs coating or laminating. The jumbo store is what lets a coater stop pass without stopping the furnace." cadence={[["Daily", "Finishing MES", "Coated and laminated share"], ["Each cycle", "Autoclave", "Bond the laminate"], ["Seconds", "Coater control", "Chamber and coating"]]} />
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={ton(plan.coated[m])} label="coated so far" />
            <Stat value={plan.coater[m] ? "Running" : "Stopped"} label="coater" accent={plan.coater[m] === 0} />
            <Stat value={plan.autoclave[m] ? "Cycling" : "Held"} label="autoclave" accent={plan.autoclave[m] === 0} />
            <Stat value={ton(plan.shipped[m])} label="shipped so far" />
          </div>
          <AlertsCard heading={`${clock(m)} · what the finishing shift sees`} alerts={finishAlerts(plan, m)} calm="On plan: the coater is running and the autoclave is cycling." />
          <DayTimeline title="Finishing day" legend={[[INK, "running"], [RED, "stopped or held"]]} rows={[{ label: "Coater", segs: runs(plan.coater, (v) => (v ? INK : RED)) }, { label: "Autoclave", segs: runs(plan.autoclave, (v) => (v ? null : RED)) }]} t={t} onSeek={setT} />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.coaterStop} onChange={(v) => set("coaterStop", v)}>Coater stopped · {clock(finishEvents.coater[0])}–{clock(finishEvents.coater[1])}</Toggle>
          <Toggle checked={scenario.autoclaveHold} onChange={(v) => set("autoclaveHold", v)}>Autoclave held · {clock(finishEvents.autoclave[0])}–{clock(finishEvents.autoclave[1])}</Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Coated share" value={scenario.coatedShare} min={10} max={70} step={5} unit="%" onChange={(v) => set("coatedShare", v)} />
          <button type="button" onClick={() => setScenario(defaultFinishScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>Reset scenario</button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={ton(plan.kpis.coated)} label="coated in the day" />
            <Stat value={ton(plan.kpis.laminated)} label="laminated in the day" />
            <Stat value={ton(plan.kpis.shipped)} label="shipped in the day" />
          </div>
          <p className="text-sm leading-relaxed text-faint">Planning model of one finishing day, not a named line. The coated share and the 20% laminated share are planning assumptions so the finishing lines can be watched.</p>
        </div>
      </div>
    </div>
  );
}
