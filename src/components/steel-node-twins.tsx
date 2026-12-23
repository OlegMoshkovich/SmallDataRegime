"use client";

import { useMemo, useState } from "react";
import {
  bfAlerts,
  bfEvents,
  buildBfPlan,
  buildCastPlan,
  buildFinishPlan,
  buildHsmPlan,
  buildMeltPlan,
  castAlerts,
  castEvents,
  defaultBfScenario,
  defaultCastScenario,
  defaultFinishScenario,
  defaultHsmScenario,
  defaultMeltScenario,
  finishAlerts,
  finishEvents,
  hsmAlerts,
  hsmEvents,
  meltAlerts,
  meltEvents,
  type BfScenario,
  type CastScenario,
  type FinishScenario,
  type HsmScenario,
  type MeltScenario,
} from "@/lib/steel-day-sims";
import { buildBf3D, buildCast3D, buildFinish3D, buildHsm3D, buildMelt3D } from "@/components/steel-node-3d";
import { Plant3D } from "@/components/plant-3d";
import { Lever, Stat, Swatch, Toggle, buttonBase } from "@/components/twin-kit";
import { ACCENT, AMBER, AlertsCard, ArrowDefs, BoxGauge, BoxText, ClockBar, DayTimeline, DetailPanel, INK, RED, UnitBox, clock, runs, ton, useDayClock, type Box, type UnitDetail } from "@/components/plant-twin-kit";

export function SteelBfTwin() {
  const [scenario, setScenario] = useState<BfScenario>(defaultBfScenario);
  const plan = useMemo(() => buildBfPlan(scenario), [scenario]);
  const clk = useDayClock(6 * 60, 1, { live: true });
  const { t, m, setT } = clk;
  const [selected, setSelected] = useState<string | null>(null);
  const toggle = (id: string) => setSelected((cur) => (cur === id ? null : id));
  const set = <K extends keyof BfScenario>(key: K, value: BfScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));

  const units: Record<string, UnitDetail> = {
    mes: { name: "Ironmaking MES", sub: "Level 3 · burden and tap plan", does: ["Sets the burden and the coke rate", "Plans taps into torpedo ladles", "Watches stove cycles"], inputs: "Works hot-metal rate, ore and coke stock", outputs: "Burden, tap list, stove schedule", watch: "Hot-metal tonnes, silicon, hearth level", coordinates: "The furnace is continuous. The MES changes rate; it does not schedule the furnace like a batch heat.", systems: "Ironmaking MES, burden L2, historian" },
    yard: { name: "Burden yard", sub: "ore, pellet, coke", does: ["Holds blended burden", "Feeds the skip or belt"], inputs: "Receipts from the raw-material desk", outputs: "Burden to the furnace", watch: "Days of cover", coordinates: "Cover is the buffer that lets a late cargo pass without cutting the furnace.", systems: "Yard system, LIMS" },
    ovens: { name: "Coke ovens", sub: "coal to coke", does: ["Carbonize coal", "Push coke on a fixed cycle"], inputs: "Coking coal", outputs: "Coke for the furnace", watch: "Oven cycle, coke stock", coordinates: "Coke stock sits between the ovens and the furnace.", systems: "Oven control" },
    stoves: { name: "Hot-blast stoves", sub: "heat the blast", does: ["Store heat and release it as hot blast"], inputs: "Blast-furnace gas", outputs: "Hot blast", watch: "Blast temperature", coordinates: "One stove out drops blast temperature. The furnace is slowed, not stopped.", systems: "Stove combustion control" },
    furnace: { name: "Blast furnace", sub: "planning rate 4,500 t/day", does: ["Reduce ore to hot metal", "Run for years between relines"], inputs: "Burden, coke, hot blast", outputs: "Hot metal and slag", watch: "Hearth level, silicon, blast", coordinates: "Everything downstream is paced to the tap, not the other way around.", systems: "Furnace L2, casthouse control" },
    casthouse: { name: "Casthouse", sub: "runners and taps", does: ["Open the taphole", "Run hot metal to the ladles"], inputs: "Hot metal from the hearth", outputs: "Filled torpedo ladles", watch: "Tap duration, runner condition", coordinates: "A held runner keeps metal in the hearth until the tap can restart.", systems: "Casthouse control, tap log" },
    torpedo: { name: "Torpedo ladles", sub: "hot metal to the meltshop", does: ["Carry hot metal", "Hold a tap if the mixer is full"], inputs: "Casthouse taps", outputs: "Hot metal at the mixer", watch: "Ladles in circuit, temperature", coordinates: "The ladle fleet is the moving buffer between ironmaking and the BOF.", systems: "Ladle tracking" },
    meltshop: { name: "Meltshop", sub: "BOF", does: ["Take hot metal into the mixer"], inputs: "Torpedo ladles", outputs: "Charge for the next heat", watch: "Mixer level", coordinates: "If the meltshop stops, ladles fill and the casthouse eventually holds a tap.", systems: "Meltshop MES" },
  };

  const boxes: Record<string, Box> = {
    mes: { x: 180, y: 10, w: 840, h: 36 },
    yard: { x: 20, y: 72, w: 150, h: 120 },
    ovens: { x: 190, y: 72, w: 150, h: 120 },
    stoves: { x: 360, y: 72, w: 150, h: 120 },
    furnace: { x: 530, y: 72, w: 180, h: 120 },
    casthouse: { x: 730, y: 72, w: 150, h: 120 },
    torpedo: { x: 900, y: 72, w: 140, h: 120 },
    meltshop: { x: 1060, y: 72, w: 120, h: 120 },
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ClockBar clockState={clk} note="24-hour ironmaking day · live clock" />
      <Plant3D build={buildBf3D} state={{ plan, t }} selected={selected} onPick={toggle} target={[48, 0]} plantWidth={120} ground={[130, 70]} />
      <div className="overflow-x-auto border border-line bg-[#f9f9f9]">
        <svg viewBox="0 0 1200 220" className="block h-auto w-full min-w-[64rem]" role="img" aria-label="Blast furnace twin: burden yard, coke ovens, stoves, furnace, casthouse, and torpedo ladles">
          <ArrowDefs id="bf-arrow" />
          <UnitBox b={boxes.mes} on={selected === "mes"} onClick={() => toggle("mes")} name="Ironmaking MES · burden and tap plan" sub="rate, coke, stove cycle, torpedo list" />
          {([[170, 190], [340, 360], [510, 530], [710, 730], [880, 900], [1040, 1060]] as const).map(([a, b]) => (
            <path key={a} d={`M${a},132 H${b}`} stroke="#8a8582" markerEnd="url(#bf-arrow)" />
          ))}
          <UnitBox b={boxes.yard} on={selected === "yard"} onClick={() => toggle("yard")} name="Burden yard" sub="ore · pellet · coke">
            <BoxText b={boxes.yard} y={56} tone="accent" size={10}>{ton(plan.hmMade[m])} hot metal so far</BoxText>
          </UnitBox>
          <UnitBox b={boxes.ovens} on={selected === "ovens"} onClick={() => toggle("ovens")} name="Coke ovens" sub={`${scenario.cokeRate} kg/t planning`}>
            <BoxText b={boxes.ovens} y={56}>coke to the furnace</BoxText>
          </UnitBox>
          <UnitBox b={boxes.stoves} on={selected === "stoves"} onClick={() => toggle("stoves")} name="Hot-blast stoves" sub="blast temperature" alarm={plan.stove[m] < 1}>
            <BoxText b={boxes.stoves} y={56} tone={plan.stove[m] < 1 ? "red" : "accent"}>{plan.stove[m] < 1 ? "one stove out" : "on blast"}</BoxText>
          </UnitBox>
          <UnitBox b={boxes.furnace} on={selected === "furnace"} onClick={() => toggle("furnace")} name="Blast furnace" sub="continuous">
            <BoxText b={boxes.furnace} y={56} tone="accent" size={10}>{ton(plan.hotMetal[m])} in hearth buffer</BoxText>
            <BoxGauge b={boxes.furnace} value={plan.hotMetal[m]} cap={280} label="casthouse buffer" warn={plan.hotMetal[m] > 220} />
          </UnitBox>
          <UnitBox b={boxes.casthouse} on={selected === "casthouse"} onClick={() => toggle("casthouse")} name="Casthouse" sub="taps" alarm={plan.tapping[m] === 0}>
            <BoxText b={boxes.casthouse} y={56} tone={plan.tapping[m] ? "accent" : "red"}>{plan.tapping[m] ? "tapping" : "runner held"}</BoxText>
          </UnitBox>
          <UnitBox b={boxes.torpedo} on={selected === "torpedo"} onClick={() => toggle("torpedo")} name="Torpedo ladles" sub="to the mixer">
            <BoxText b={boxes.torpedo} y={56} tone="accent" size={10}>{Math.round(plan.torpedo[m])} t</BoxText>
          </UnitBox>
          <UnitBox b={boxes.meltshop} on={selected === "meltshop"} onClick={() => toggle("meltshop")} name="Meltshop" sub="BOF mixer" dashed />
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>hot metal · tapping</Swatch>
        <Swatch color={RED}>stove out or runner held</Swatch>
        <span className="ml-auto text-muted normal-case">Click any unit</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <DetailPanel
          detail={selected ? units[selected] : null}
          backLabel="Back to ironmaking"
          onBack={() => setSelected(null)}
          title="How an ironmaking day is coordinated"
          intro="The blast furnace is the continuous heart of the integrated works. Stoves, the casthouse, and the torpedo fleet are what let taps keep moving when one piece of that circuit is held."
          cadence={[
            ["Daily", "Ironmaking MES", "Burden, coke rate, tap list"],
            ["Each stove cycle", "Stoves", "Hot blast to the furnace"],
            ["Each tap", "Casthouse", "Hot metal into torpedo ladles"],
            ["Seconds", "Furnace L2", "Blast, burden, thermal state"],
          ]}
        />
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={ton(plan.hmMade[m])} label="hot metal so far" />
            <Stat value={plan.tapping[m] ? "Tapping" : "Held"} label="casthouse" accent={plan.tapping[m] === 0} />
            <Stat value={plan.stove[m] < 1 ? "Slowed" : "On blast"} label="stoves" accent={plan.stove[m] < 1} />
            <Stat value={`${Math.round(plan.torpedo[m])} t`} label="ladle in circuit" />
          </div>
          <AlertsCard heading={`${clock(m)} · what the ironmaking shift sees`} alerts={bfAlerts(plan, m)} calm="On plan: stoves on blast, the casthouse tapping, and ladles moving to the meltshop." />
          <DayTimeline
            title="Ironmaking day"
            legend={[[INK, "tapping"], [RED, "held or slowed"]]}
            rows={[
              { label: "Taps", segs: runs(plan.tapping, (v) => (v ? INK : RED)) },
              { label: "Stoves", segs: runs(plan.stove, (v) => (v < 1 ? RED : null)) },
            ]}
            t={t}
            onSeek={setT}
          />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.stoveOut} onChange={(v) => set("stoveOut", v)}>One stove out · {clock(bfEvents.stove[0])}–{clock(bfEvents.stove[1])}</Toggle>
          <Toggle checked={scenario.runnerHold} onChange={(v) => set("runnerHold", v)}>Casthouse runner held · {clock(bfEvents.runner[0])}–{clock(bfEvents.runner[1])}</Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Coke rate" value={scenario.cokeRate} min={340} max={430} step={5} unit=" kg/t" onChange={(v) => set("cokeRate", v)} />
          <button type="button" onClick={() => setScenario(defaultBfScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>Reset scenario</button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={ton(plan.kpis.hotMetal)} label="hot metal in the day" />
            <Stat value={`${plan.kpis.tapsHeld} min`} label="tap held" accent={plan.kpis.tapsHeld > 0} />
            <Stat value={`${Math.round(plan.kpis.minTorpedo)} t`} label="lowest ladle fill" />
          </div>
          <p className="text-sm leading-relaxed text-faint">Planning model of one ironmaking day, not a named furnace. The 4,500 t/day rate, coke rate, and stove slowdown are planning assumptions so the buffers can be watched.</p>
        </div>
      </div>
    </div>
  );
}

export function SteelMeltTwin() {
  const [scenario, setScenario] = useState<MeltScenario>(defaultMeltScenario);
  const plan = useMemo(() => buildMeltPlan(scenario), [scenario]);
  const clk = useDayClock(6 * 60, 1, { live: true });
  const { t, m, setT } = clk;
  const [selected, setSelected] = useState<string | null>(null);
  const toggle = (id: string) => setSelected((cur) => (cur === id ? null : id));
  const set = <K extends keyof MeltScenario>(key: K, value: MeltScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const units: Record<string, UnitDetail> = {
    mes: { name: "Meltshop MES", sub: "Level 3 · heat list", does: ["Sequences heats", "Matches ladles to the caster", "Tracks chemistry"], inputs: "Cast plan, hot-metal arrivals, scrap", outputs: "Heat schedule", watch: "Tap-to-tap, heats waiting", coordinates: "A heat that misses the caster window cools in the ladle and the sequence slips.", systems: "Meltshop MES, spectrometer LIMS" },
    mixer: { name: "Hot-metal mixer", sub: "from the blast furnace", does: ["Hold hot metal", "Feed the BOF"], inputs: "Torpedo ladles", outputs: "Hot metal for the charge", watch: "Mixer tonnes", coordinates: "The mixer is the buffer that covers a late tap or a held converter.", systems: "Mixer level, meltshop MES" },
    scrap: { name: "Scrap bay", sub: "coolant and yield", does: ["Prepare scrap charges"], inputs: "Purchased and home scrap", outputs: "Scrap into the converter", watch: "Scrap share", coordinates: "Scrap share stretches hot metal into more steel.", systems: "Scrap yard system" },
    bof: { name: "BOF", sub: "150 t planning heat", does: ["Blow oxygen", "Tap steel"], inputs: "Hot metal, scrap, oxygen, fluxes", outputs: "Liquid steel", watch: "Blow time, end temperature, carbon", coordinates: "Tap-to-tap sets how many heats the caster can see in a day.", systems: "BOF blow L2" },
    crane: { name: "Charging crane", sub: "hot metal and scrap", does: ["Charge the converter"], inputs: "Mixer and scrap bay", outputs: "A charged heat", watch: "Crane availability", coordinates: "A crane hold stops the next heat even if the converter is free.", systems: "Crane control" },
    lf: { name: "Ladle furnace", sub: "trim and temperature", does: ["Alloy, stir, and heat the ladle"], inputs: "Tapped steel", outputs: "Steel at cast temperature", watch: "Time at the LF, chemistry", coordinates: "The LF is the last correction before the caster.", systems: "LF L2, LIMS" },
    lab: { name: "Spectrometer", sub: "release the heat", does: ["Check chemistry"], inputs: "Samples", outputs: "Release or trim", watch: "Out-of-spec heats", coordinates: "A failed sample holds the ladle at the LF.", systems: "LIMS" },
    caster: { name: "Caster", sub: "next heat", does: ["Cast the released ladle"], inputs: "Steel from the LF", outputs: "Slabs", watch: "Ladle arrival", coordinates: "The caster pulls the meltshop. A late heat opens a gap in the sequence.", systems: "Caster MES" },
  };
  const B: Record<string, Box> = {
    mes: { x: 160, y: 10, w: 880, h: 36 },
    mixer: { x: 20, y: 72, w: 150, h: 120 },
    scrap: { x: 190, y: 72, w: 130, h: 120 },
    crane: { x: 340, y: 72, w: 130, h: 120 },
    bof: { x: 490, y: 72, w: 160, h: 120 },
    lf: { x: 670, y: 72, w: 150, h: 120 },
    lab: { x: 840, y: 72, w: 140, h: 120 },
    caster: { x: 1000, y: 72, w: 160, h: 120 },
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ClockBar clockState={clk} note="24-hour meltshop day · live clock" />
      <Plant3D build={buildMelt3D} state={{ plan, t }} selected={selected} onPick={toggle} target={[36, 0]} plantWidth={100} ground={[110, 64]} />
      <div className="overflow-x-auto border border-line bg-[#f9f9f9]">
        <svg viewBox="0 0 1200 220" className="block h-auto w-full min-w-[64rem]" role="img" aria-label="Meltshop twin: mixer, scrap, crane, BOF, ladle furnace, and caster">
          <ArrowDefs id="melt-arrow" />
          <UnitBox b={B.mes} on={selected === "mes"} onClick={() => toggle("mes")} name="Meltshop MES · heat list" sub="tap-to-tap, ladle timing, caster window" />
          {([[170, 190], [320, 340], [470, 490], [650, 670], [820, 840], [980, 1000]] as const).map(([a, b]) => (
            <path key={a} d={`M${a},132 H${b}`} stroke="#8a8582" markerEnd="url(#melt-arrow)" />
          ))}
          <UnitBox b={B.mixer} on={selected === "mixer"} onClick={() => toggle("mixer")} name="Hot-metal mixer" sub="from the furnace" alarm={plan.hm[m] < 180}>
            <BoxText b={B.mixer} y={56} tone="accent" size={10}>{ton(plan.hm[m])}</BoxText>
            <BoxGauge b={B.mixer} value={plan.hm[m]} cap={1400} label="mixer" warn={plan.hm[m] < 180} />
          </UnitBox>
          <UnitBox b={B.scrap} on={selected === "scrap"} onClick={() => toggle("scrap")} name="Scrap bay" sub={`${scenario.scrapShare}% of charge`}>
            <BoxText b={B.scrap} y={56}>planning share</BoxText>
          </UnitBox>
          <UnitBox b={B.crane} on={selected === "crane"} onClick={() => toggle("crane")} name="Charging crane" sub="hot metal · scrap" alarm={plan.scenario.craneHold && m >= meltEvents.crane[0] && m < meltEvents.crane[1]}>
            <BoxText b={B.crane} y={56}>{plan.scenario.craneHold && m >= meltEvents.crane[0] && m < meltEvents.crane[1] ? "held" : "available"}</BoxText>
          </UnitBox>
          <UnitBox b={B.bof} on={selected === "bof"} onClick={() => toggle("bof")} name="BOF" sub={`${scenario.tapToTap} min tap-to-tap`} alarm={plan.bof[m] === 0}>
            <BoxText b={B.bof} y={56} tone={plan.bof[m] === 0 ? "red" : "accent"}>{plan.bof[m] === 0 ? "down" : plan.bof[m] > 0.5 ? "blowing" : "waiting"}</BoxText>
            <BoxText b={B.bof} y={74}>{Math.round(plan.heats[m])} heats</BoxText>
          </UnitBox>
          <UnitBox b={B.lf} on={selected === "lf"} onClick={() => toggle("lf")} name="Ladle furnace" sub="trim · temperature">
            <BoxText b={B.lf} y={56} tone={plan.lf[m] ? "accent" : "muted"}>{plan.lf[m] ? "treating" : "idle"}</BoxText>
          </UnitBox>
          <UnitBox b={B.lab} on={selected === "lab"} onClick={() => toggle("lab")} name="Spectrometer" sub="release">
            <BoxText b={B.lab} y={56}>chemistry</BoxText>
          </UnitBox>
          <UnitBox b={B.caster} on={selected === "caster"} onClick={() => toggle("caster")} name="To the caster" sub="released heats" dashed>
            <BoxText b={B.caster} y={56} tone="accent" size={10}>{ton(plan.steel[m])} steel</BoxText>
          </UnitBox>
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>blowing · treating</Swatch>
        <Swatch color={RED}>BOF down or mixer low</Swatch>
        <span className="ml-auto text-muted normal-case">Click any unit</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <DetailPanel detail={selected ? units[selected] : null} backLabel="Back to the meltshop" onBack={() => setSelected(null)} title="How a meltshop day is coordinated" intro="The BOF turns continuous hot metal into discrete heats. The mixer, the crane, and the ladle furnace are what keep those heats arriving at the caster on time." cadence={[["Each heat", "BOF", "Charge, blow, tap"], ["After tap", "Ladle furnace", "Alloy and temperature"], ["Caster window", "MES", "Ladle arrival"]]} />
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={`${Math.round(plan.heats[m])}`} label="heats tapped" />
            <Stat value={ton(plan.steel[m])} label="steel released" />
            <Stat value={ton(plan.hm[m])} label="hot metal in the mixer" accent={plan.hm[m] < 180} />
            <Stat value={plan.bof[m] === 0 ? "Down" : "Up"} label="BOF" accent={plan.bof[m] === 0} />
          </div>
          <AlertsCard heading={`${clock(m)} · what the meltshop sees`} alerts={meltAlerts(plan, m)} calm="On plan: hot metal in the mixer, the BOF on its cycle, and ladles leaving the ladle furnace." />
          <DayTimeline title="Meltshop day" legend={[[ACCENT, "blowing or treating"], [RED, "down"]]} rows={[{ label: "BOF", segs: runs(plan.bof, (v) => (v === 0 ? RED : v > 0.5 ? ACCENT : null)) }, { label: "Ladle furnace", segs: runs(plan.lf, (v) => (v ? INK : null)) }]} t={t} onSeek={setT} />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.bofDown} onChange={(v) => set("bofDown", v)}>BOF down · {clock(meltEvents.bof[0])}–{clock(meltEvents.bof[1])}</Toggle>
          <Toggle checked={scenario.craneHold} onChange={(v) => set("craneHold", v)}>Charging crane held · {clock(meltEvents.crane[0])}–{clock(meltEvents.crane[1])}</Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Tap-to-tap" value={scenario.tapToTap} min={36} max={55} unit=" min" onChange={(v) => set("tapToTap", v)} />
          <Lever label="Scrap share" value={scenario.scrapShare} min={8} max={30} unit="%" onChange={(v) => set("scrapShare", v)} />
          <button type="button" onClick={() => setScenario(defaultMeltScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>Reset scenario</button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={`${plan.kpis.heats}`} label="heats in the day" />
            <Stat value={ton(plan.kpis.steel)} label="steel released" />
            <Stat value={`${plan.kpis.starvedMin} min`} label="waiting on hot metal" accent={plan.kpis.starvedMin > 0} />
          </div>
          <p className="text-sm leading-relaxed text-faint">Planning model: 150 t heats, a default 42 minute tap-to-tap, and an 18% scrap share. These are planning assumptions for a mid-size BOF shop, not a named plant.</p>
        </div>
      </div>
    </div>
  );
}

export function SteelCastTwin() {
  const [scenario, setScenario] = useState<CastScenario>(defaultCastScenario);
  const plan = useMemo(() => buildCastPlan(scenario), [scenario]);
  const clk = useDayClock(6 * 60, 1, { live: true });
  const { t, m, setT } = clk;
  const [selected, setSelected] = useState<string | null>(null);
  const toggle = (id: string) => setSelected((cur) => (cur === id ? null : id));
  const set = <K extends keyof CastScenario>(key: K, value: CastScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const units: Record<string, UnitDetail> = {
    mes: { name: "Caster MES", sub: "sequence and genealogy", does: ["Build the cast sequence", "Track each slab to its heat"], inputs: "Meltshop heat list, mill width plan", outputs: "Cast sequence, slab IDs", watch: "Sequence length, breaks", coordinates: "A long sequence is efficient until a grade change or a breakout forces a stop.", systems: "Caster MES" },
    ladle: { name: "Steel ladle", sub: "from the LF", does: ["Feed the tundish"], inputs: "Released heat", outputs: "Steel to the tundish", watch: "Arrival, temperature", coordinates: "The next ladle has to arrive before the tundish runs dry.", systems: "Ladle tracking" },
    tundish: { name: "Tundish", sub: "sequence buffer", does: ["Distribute steel to the mould", "Allow a ladle change"], inputs: "Ladles", outputs: "Steady flow to the mould", watch: "Tundish weight", coordinates: "A tundish change ends the sequence.", systems: "Tundish control" },
    mould: { name: "Mould", sub: "strand starts here", does: ["Form the shell"], inputs: "Steel, mould powder, cooling", outputs: "Partly solid strand", watch: "Mould level, breakout risk", coordinates: "A breakout alarm stops the strand.", systems: "Mould-level control, breakout detection" },
    strand: { name: "Strand", sub: "secondary cooling", does: ["Solidify the slab"], inputs: "Strand from the mould", outputs: "Solid slab", watch: "Cast speed, spray", coordinates: "Cast speed is paced to the heat arrival.", systems: "Caster L2" },
    torch: { name: "Cut-off", sub: "numbered slabs", does: ["Cut and mark slabs"], inputs: "Solid strand", outputs: "Slabs", watch: "Length, mark", coordinates: "Each slab carries its heat ID into the yard.", systems: "Cut-off control, marking" },
    yard: { name: "Slab yard", sub: "buffer for the mill", does: ["Hold slabs", "Feed the hot mill"], inputs: "Cut slabs", outputs: "Slabs to reheat", watch: "Yard count", coordinates: "The yard is what lets the caster and the mill run on different clocks.", systems: "Yard management" },
    mill: { name: "Hot mill", sub: "pulls slabs", does: ["Take slabs for reheating"], inputs: "Yard slabs", outputs: "Coil", watch: "Pull rate", coordinates: "If the mill stops, the yard fills.", systems: "Rolling MES" },
  };
  const B: Record<string, Box> = {
    mes: { x: 160, y: 10, w: 880, h: 36 },
    ladle: { x: 20, y: 72, w: 130, h: 120 },
    tundish: { x: 170, y: 72, w: 130, h: 120 },
    mould: { x: 320, y: 72, w: 130, h: 120 },
    strand: { x: 470, y: 72, w: 160, h: 120 },
    torch: { x: 650, y: 72, w: 130, h: 120 },
    yard: { x: 800, y: 72, w: 180, h: 120 },
    mill: { x: 1000, y: 72, w: 160, h: 120 },
  };
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ClockBar clockState={clk} note="24-hour caster day · live clock" />
      <Plant3D build={buildCast3D} state={{ plan, t }} selected={selected} onPick={toggle} target={[50, 0]} plantWidth={120} ground={[130, 64]} />
      <div className="overflow-x-auto border border-line bg-[#f9f9f9]">
        <svg viewBox="0 0 1200 220" className="block h-auto w-full min-w-[64rem]" role="img" aria-label="Caster twin: ladle, tundish, mould, strand, cut-off, and slab yard">
          <ArrowDefs id="cast-arrow" />
          <UnitBox b={B.mes} on={selected === "mes"} onClick={() => toggle("mes")} name="Caster MES · sequence" sub="heat order, tundish changes, slab genealogy" />
          {([[150, 170], [300, 320], [450, 470], [630, 650], [780, 800], [980, 1000]] as const).map(([a, b]) => (
            <path key={a} d={`M${a},132 H${b}`} stroke="#8a8582" markerEnd="url(#cast-arrow)" />
          ))}
          <UnitBox b={B.ladle} on={selected === "ladle"} onClick={() => toggle("ladle")} name="Steel ladle" sub="from the LF" />
          <UnitBox b={B.tundish} on={selected === "tundish"} onClick={() => toggle("tundish")} name="Tundish" sub={`${scenario.sequence} heats`} alarm={plan.tundish[m] === 1}>
            <BoxText b={B.tundish} y={56} tone={plan.tundish[m] ? "red" : "muted"}>{plan.tundish[m] ? "changing" : "feeding"}</BoxText>
          </UnitBox>
          <UnitBox b={B.mould} on={selected === "mould"} onClick={() => toggle("mould")} name="Mould" sub="shell" alarm={plan.casting[m] === 0 && plan.tundish[m] !== 1}>
            <BoxText b={B.mould} y={56} tone={plan.casting[m] ? "accent" : "red"}>{plan.casting[m] ? "casting" : "stopped"}</BoxText>
          </UnitBox>
          <UnitBox b={B.strand} on={selected === "strand"} onClick={() => toggle("strand")} name="Strand" sub={`${scenario.castMin} min per heat`}>
            <BoxText b={B.strand} y={56}>{plan.casting[m] ? "strand moving" : "strand stopped"}</BoxText>
          </UnitBox>
          <UnitBox b={B.torch} on={selected === "torch"} onClick={() => toggle("torch")} name="Cut-off" sub="slab marks" />
          <UnitBox b={B.yard} on={selected === "yard"} onClick={() => toggle("yard")} name="Slab yard" sub="mill buffer" alarm={plan.yard[m] > 90}>
            <BoxText b={B.yard} y={56} tone="accent" size={10}>{Math.round(plan.yard[m])} slabs</BoxText>
            <BoxGauge b={B.yard} value={plan.yard[m]} cap={120} label={`${Math.round(plan.slabs[m])} cut today`} warn={plan.yard[m] > 90} />
          </UnitBox>
          <UnitBox b={B.mill} on={selected === "mill"} onClick={() => toggle("mill")} name="Hot mill" sub="pulls the yard" dashed />
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>casting</Swatch>
        <Swatch color={AMBER}>tundish change</Swatch>
        <Swatch color={RED}>breakout stop</Swatch>
        <span className="ml-auto text-muted normal-case">Click any unit</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <DetailPanel detail={selected ? units[selected] : null} backLabel="Back to the caster" onBack={() => setSelected(null)} title="How a caster day is coordinated" intro="The caster turns a sequence of heats into a continuous strand. The tundish covers a ladle change; a breakout does not." cadence={[["Each heat", "Caster", "Cast, cut, mark"], ["Each sequence", "Tundish", "Change and restart"], ["Continuous", "Slab yard", "Hold slabs for the mill"]]} />
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={plan.casting[m] ? "Casting" : "Stopped"} label="strand" accent={plan.casting[m] === 0} />
            <Stat value={`${Math.round(plan.slabs[m])}`} label="slabs cut" />
            <Stat value={`${Math.round(plan.yard[m])}`} label="slabs in the yard" accent={plan.yard[m] > 90} />
            <Stat value={plan.tundish[m] ? "Change" : "In sequence"} label="tundish" />
          </div>
          <AlertsCard heading={`${clock(m)} · what the caster sees`} alerts={castAlerts(plan, m)} calm="On plan: the strand is casting and the slab yard is feeding the mill." />
          <DayTimeline title="Caster day" legend={[[INK, "casting"], [AMBER, "tundish change"], [RED, "stopped"]]} rows={[{ label: "Strand", segs: runs(Array.from(plan.casting, (v, i) => (plan.tundish[i] ? 2 : v)), (v) => (v === 1 ? INK : v === 2 ? AMBER : RED)) }]} t={t} onSeek={setT} />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.breakout} onChange={(v) => set("breakout", v)}>Breakout stop · {clock(castEvents.breakout[0])}–{clock(castEvents.breakout[1])}</Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Cast time per heat" value={scenario.castMin} min={40} max={60} unit=" min" onChange={(v) => set("castMin", v)} />
          <Lever label="Heats per tundish" value={scenario.sequence} min={4} max={12} unit="" onChange={(v) => set("sequence", v)} />
          <button type="button" onClick={() => setScenario(defaultCastScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>Reset scenario</button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={`${plan.kpis.slabs}`} label="slabs cut" />
            <Stat value={ton(plan.kpis.tonnes)} label="slab tonnes" />
            <Stat value={`${plan.kpis.changes}`} label="tundish changes" />
            <Stat value={`${plan.kpis.lostMin} min`} label="breakout stop" accent={plan.kpis.lostMin > 0} />
          </div>
          <p className="text-sm leading-relaxed text-faint">Planning model: about 25 t per slab, six slabs a heat, and a tundish change of about 35 minutes. Not a named caster.</p>
        </div>
      </div>
    </div>
  );
}

export function SteelHsmTwin() {
  const [scenario, setScenario] = useState<HsmScenario>(defaultHsmScenario);
  const plan = useMemo(() => buildHsmPlan(scenario), [scenario]);
  const clk = useDayClock(6 * 60, 1, { live: true });
  const { t, m, setT } = clk;
  const [selected, setSelected] = useState<string | null>(null);
  const toggle = (id: string) => setSelected((cur) => (cur === id ? null : id));
  const set = <K extends keyof HsmScenario>(key: K, value: HsmScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const units: Record<string, UnitDetail> = {
    mes: { name: "Mill MES", sub: "campaigns", does: ["Build the rolling campaign", "Plan roll changes"], inputs: "Slab yard, order book", outputs: "Rolling sequence", watch: "Campaign position, cobbles", coordinates: "Wide to narrow, then a roll change.", systems: "Rolling MES, mill L2" },
    yard: { name: "Slab yard", sub: "from the caster", does: ["Hold slabs"], inputs: "Caster slabs", outputs: "Slabs to reheat", watch: "Slabs on hand", coordinates: "The yard covers a caster gap.", systems: "Yard management" },
    furnace: { name: "Reheat furnace", sub: "soak to rolling temperature", does: ["Heat and soak slabs"], inputs: "Cold or warm slabs", outputs: "Slabs ready to roll", watch: "Soak, discharge temperature", coordinates: "A slab charged now rolls after the soak. Longer soaks make the furnace the bottleneck.", systems: "Furnace L2" },
    rough: { name: "Roughing mill", sub: "slab to transfer bar", does: ["Reduce the slab"], inputs: "Hot slab", outputs: "Transfer bar", watch: "Temperature, thickness", coordinates: "Feeds the finishing train.", systems: "Mill L2" },
    finish: { name: "Finishing train", sub: "gauge and shape", does: ["Roll to coil gauge"], inputs: "Transfer bar", outputs: "Hot strip", watch: "Gauge, cobble", coordinates: "A cobble stops the train until the strip is cleared.", systems: "AGC, mill L2" },
    coiler: { name: "Downcoiler", sub: "hot coil", does: ["Coil the strip"], inputs: "Hot strip", outputs: "Hot-rolled coil", watch: "Coil count", coordinates: "Each rolled slab becomes one coil in this model.", systems: "Coiler control" },
    rollShop: { name: "Roll shop", sub: "campaign turns", does: ["Grind and change work rolls"], inputs: "Worn rolls", outputs: "Roll sets", watch: "Roll inventory", coordinates: "Campaign length sets how often the mill stops.", systems: "Roll shop" },
    store: { name: "Coil store", sub: "to finishing or dispatch", does: ["Hold hot coils"], inputs: "Coils", outputs: "Coil for pickle or sale as hot band", watch: "Coils on hand", coordinates: "Finishing lives off this store for a while if the hot mill stops.", systems: "Coil yard" },
  };
  const B: Record<string, Box> = {
    mes: { x: 160, y: 10, w: 880, h: 36 },
    yard: { x: 20, y: 72, w: 140, h: 120 },
    furnace: { x: 180, y: 72, w: 170, h: 120 },
    rough: { x: 370, y: 72, w: 140, h: 120 },
    finish: { x: 530, y: 72, w: 180, h: 120 },
    coiler: { x: 730, y: 72, w: 140, h: 120 },
    store: { x: 890, y: 72, w: 140, h: 120 },
    rollShop: { x: 1050, y: 72, w: 130, h: 120 },
  };
  const millState = plan.mill[m];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ClockBar clockState={clk} note="24-hour hot mill day · live clock" />
      <Plant3D build={buildHsm3D} state={{ plan, t }} selected={selected} onPick={toggle} target={[46, 0]} plantWidth={120} ground={[130, 70]} />
      <div className="overflow-x-auto border border-line bg-[#f9f9f9]">
        <svg viewBox="0 0 1200 220" className="block h-auto w-full min-w-[64rem]" role="img" aria-label="Hot strip mill twin: slab yard, reheat furnace, roughing, finishing train, coiler, and roll shop">
          <ArrowDefs id="hsm-arrow" />
          <UnitBox b={B.mes} on={selected === "mes"} onClick={() => toggle("mes")} name="Mill MES · rolling campaign" sub="soak, pass schedule, roll change" />
          {([[160, 180], [350, 370], [510, 530], [710, 730], [870, 890]] as const).map(([a, b]) => (
            <path key={a} d={`M${a},132 H${b}`} stroke="#8a8582" markerEnd="url(#hsm-arrow)" />
          ))}
          <UnitBox b={B.yard} on={selected === "yard"} onClick={() => toggle("yard")} name="Slab yard" sub="from the caster">
            <BoxText b={B.yard} y={56} tone="accent" size={10}>{Math.round(plan.yard[m])} slabs</BoxText>
          </UnitBox>
          <UnitBox b={B.furnace} on={selected === "furnace"} onClick={() => toggle("furnace")} name="Reheat furnace" sub={`${scenario.soakMin} min planning soak`}>
            <BoxText b={B.furnace} y={56}>{Math.round(plan.furnace[m])} slabs heating</BoxText>
          </UnitBox>
          <UnitBox b={B.rough} on={selected === "rough"} onClick={() => toggle("rough")} name="Roughing mill" sub="transfer bar" />
          <UnitBox b={B.finish} on={selected === "finish"} onClick={() => toggle("finish")} name="Finishing train" sub="gauge" alarm={millState === 0}>
            <BoxText b={B.finish} y={56} tone={millState === 0 ? "red" : millState === 1 ? "accent" : "ink"}>{millState === 1 ? "rolling" : millState === 0.3 ? "roll change" : "stopped"}</BoxText>
          </UnitBox>
          <UnitBox b={B.coiler} on={selected === "coiler"} onClick={() => toggle("coiler")} name="Downcoiler" sub="hot coil">
            <BoxText b={B.coiler} y={56} tone="accent" size={10}>{Math.round(plan.coils[m])} coils</BoxText>
          </UnitBox>
          <UnitBox b={B.store} on={selected === "store"} onClick={() => toggle("store")} name="Coil store" sub="hot band" dashed />
          <UnitBox b={B.rollShop} on={selected === "rollShop"} onClick={() => toggle("rollShop")} name="Roll shop" sub={`${scenario.campaign} slabs`}>
            <BoxText b={B.rollShop} y={56}>{millState === 0.3 ? "changing" : "grinding"}</BoxText>
          </UnitBox>
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>rolling</Swatch>
        <Swatch color={AMBER}>roll change</Swatch>
        <Swatch color={RED}>cobble or starved</Swatch>
        <span className="ml-auto text-muted normal-case">Click any unit</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <DetailPanel detail={selected ? units[selected] : null} backLabel="Back to the hot mill" onBack={() => setSelected(null)} title="How a hot mill day is coordinated" intro="The hot strip mill rolls slabs that have been soaked, in campaigns that end with a work-roll change. The slab yard and the coil store are the buffers on either side." cadence={[["Each slab", "Furnace and mill", "Soak, roll, coil"], ["Each campaign", "Roll shop", "Work-roll change"], ["Shift", "Mill MES", "Campaign and holds"]]} />
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={`${Math.round(plan.coils[m])}`} label="coils so far" />
            <Stat value={`${Math.round(plan.yard[m])}`} label="slabs in the yard" />
            <Stat value={`${Math.round(plan.furnace[m])}`} label="slabs heating" />
            <Stat value={millState === 1 ? "Rolling" : millState === 0.3 ? "Roll change" : "Stopped"} label="mill" accent={millState === 0} />
          </div>
          <AlertsCard heading={`${clock(m)} · what the mill sees`} alerts={hsmAlerts(plan, m)} calm="On plan: soaked slabs are ready and the finishing train is rolling." />
          <DayTimeline title="Hot mill day" legend={[[INK, "rolling"], [AMBER, "roll change"], [RED, "stopped"]]} rows={[{ label: "Mill", segs: runs(plan.mill, (v) => (v === 1 ? INK : v === 0.3 ? AMBER : RED)) }]} t={t} onSeek={setT} />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.cobble} onChange={(v) => set("cobble", v)}>Cobble on the finishing train · {clock(hsmEvents.cobble[0])}–{clock(hsmEvents.cobble[1])}</Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Planning soak" value={scenario.soakMin} min={90} max={200} step={10} unit=" min" onChange={(v) => set("soakMin", v)} />
          <Lever label="Slabs per campaign" value={scenario.campaign} min={16} max={60} unit="" onChange={(v) => set("campaign", v)} />
          <button type="button" onClick={() => setScenario(defaultHsmScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>Reset scenario</button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={`${plan.kpis.coils}`} label="coils in the day" />
            <Stat value={`${plan.kpis.rollChanges}`} label="roll changes" />
            <Stat value={`${plan.kpis.cobbleMin} min`} label="cobble stop" accent={plan.kpis.cobbleMin > 0} />
          </div>
          <p className="text-sm leading-relaxed text-faint">Planning model of one hot mill day. Soak, campaign length, and a three-minute roll are planning assumptions, not a named mill schedule.</p>
        </div>
      </div>
    </div>
  );
}

export function SteelFinishTwin() {
  const [scenario, setScenario] = useState<FinishScenario>(defaultFinishScenario);
  const plan = useMemo(() => buildFinishPlan(scenario), [scenario]);
  const clk = useDayClock(6 * 60, 1, { live: true });
  const { t, m, setT } = clk;
  const [selected, setSelected] = useState<string | null>(null);
  const toggle = (id: string) => setSelected((cur) => (cur === id ? null : id));
  const set = <K extends keyof FinishScenario>(key: K, value: FinishScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const units: Record<string, UnitDetail> = {
    mes: { name: "Finishing MES", sub: "coil route", does: ["Route coils to pickle, cold mill, and coating", "Release coils for dispatch"], inputs: "Hot-coil store, order book", outputs: "Line schedules", watch: "Queue at each line", coordinates: "Only the cold and coated share of the book comes through these lines.", systems: "Finishing MES" },
    hrc: { name: "Hot-coil store", sub: "from the hot mill", does: ["Hold hot-rolled coil"], inputs: "Hot mill coils", outputs: "Coil to the pickle line", watch: "Coils on hand", coordinates: "A low store means finishing is waiting on the hot mill.", systems: "Coil yard" },
    pickle: { name: "Pickle line", sub: "descale", does: ["Remove scale"], inputs: "Hot-rolled coil", outputs: "Pickled coil", watch: "Line speed, acid", coordinates: "Feeds the cold mill.", systems: "Line control" },
    cold: { name: "Cold mill", sub: "final gauge", does: ["Cold roll pickled coil"], inputs: "Pickled coil", outputs: "Cold-rolled coil", watch: "Gauge, flatness", coordinates: "A cold mill stop fills the pickled queue and starves galvanizing.", systems: "Cold mill L2" },
    anneal: { name: "Anneal", sub: "properties", does: ["Anneal cold-rolled coil"], inputs: "Cold-rolled coil", outputs: "Annealed coil", watch: "Cycle", coordinates: "Sits between cold rolling and coating or dispatch.", systems: "Anneal control" },
    galv: { name: "Galvanizing", sub: "zinc coat", does: ["Coat coil with zinc"], inputs: "Cold-rolled coil", outputs: "Galvanized coil", watch: "Coating weight", coordinates: "The galvanized share of the book waits here if the line stops.", systems: "Coating L2" },
    ship: { name: "Dispatch", sub: "customers", does: ["Ship hot band, cold coil, and galvanized coil"], inputs: "Released coils", outputs: "Deliveries", watch: "On-time coils", coordinates: "Dispatch is the end of the works chain.", systems: "ERP shipping" },
  };
  const B: Record<string, Box> = {
    mes: { x: 160, y: 10, w: 880, h: 36 },
    hrc: { x: 20, y: 72, w: 150, h: 120 },
    pickle: { x: 190, y: 72, w: 160, h: 120 },
    cold: { x: 370, y: 72, w: 160, h: 120 },
    anneal: { x: 550, y: 72, w: 140, h: 120 },
    galv: { x: 710, y: 72, w: 180, h: 120 },
    ship: { x: 910, y: 72, w: 180, h: 120 },
  };
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <ClockBar clockState={clk} note="24-hour finishing day · live clock" />
      <Plant3D build={buildFinish3D} state={{ plan, t }} selected={selected} onPick={toggle} target={[44, 0]} plantWidth={110} ground={[120, 64]} />
      <div className="overflow-x-auto border border-line bg-[#f9f9f9]">
        <svg viewBox="0 0 1120 220" className="block h-auto w-full min-w-[60rem]" role="img" aria-label="Finishing twin: hot-coil store, pickle line, cold mill, anneal, galvanizing, and dispatch">
          <ArrowDefs id="fin-arrow" />
          <UnitBox b={B.mes} on={selected === "mes"} onClick={() => toggle("mes")} name="Finishing MES · coil route" sub="pickle, cold roll, zinc, dispatch" />
          {([[170, 190], [350, 370], [530, 550], [690, 710], [890, 910]] as const).map(([a, b]) => (
            <path key={a} d={`M${a},132 H${b}`} stroke="#8a8582" markerEnd="url(#fin-arrow)" />
          ))}
          <UnitBox b={B.hrc} on={selected === "hrc"} onClick={() => toggle("hrc")} name="Hot-coil store" sub="from the hot mill" alarm={plan.hrc[m] < 4}>
            <BoxText b={B.hrc} y={56} tone="accent" size={10}>{Math.round(plan.hrc[m])} coils</BoxText>
          </UnitBox>
          <UnitBox b={B.pickle} on={selected === "pickle"} onClick={() => toggle("pickle")} name="Pickle line" sub="descale">
            <BoxText b={B.pickle} y={56} tone={plan.pickle[m] ? "accent" : "muted"}>{plan.pickle[m] ? "running" : "waiting"}</BoxText>
          </UnitBox>
          <UnitBox b={B.cold} on={selected === "cold"} onClick={() => toggle("cold")} name="Cold mill" sub="final gauge" alarm={plan.cold[m] === 0}>
            <BoxText b={B.cold} y={56} tone={plan.cold[m] ? "accent" : "red"}>{plan.cold[m] ? "rolling" : "down"}</BoxText>
          </UnitBox>
          <UnitBox b={B.anneal} on={selected === "anneal"} onClick={() => toggle("anneal")} name="Anneal" sub="properties" />
          <UnitBox b={B.galv} on={selected === "galv"} onClick={() => toggle("galv")} name="Galvanizing" sub={`${scenario.galvShare}% of cold coil`} alarm={plan.galv[m] === 0}>
            <BoxText b={B.galv} y={56} tone={plan.galv[m] ? "accent" : "red"}>{plan.galv[m] ? "coating" : "down"}</BoxText>
          </UnitBox>
          <UnitBox b={B.ship} on={selected === "ship"} onClick={() => toggle("ship")} name="Dispatch" sub="released coils">
            <BoxText b={B.ship} y={56} tone="accent" size={10}>{Math.round(plan.shipped[m])} coils</BoxText>
          </UnitBox>
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.7rem] tracking-[-0.015rem] text-faint uppercase">
        <Swatch color={ACCENT}>line running</Swatch>
        <Swatch color={RED}>line down or store low</Swatch>
        <span className="ml-auto text-muted normal-case">Click any unit</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <DetailPanel detail={selected ? units[selected] : null} backLabel="Back to finishing" onBack={() => setSelected(null)} title="How a finishing day is coordinated" intro="Finishing pulls hot coil, pickles it, cold rolls the share that needs a thinner gauge, and coats the share that needs zinc. Each line has a short queue, so a stop shows up quickly downstream." cadence={[["Each coil", "Pickle and cold mill", "Descale and roll"], ["Coated orders", "Galvanizing", "Zinc coat"], ["Dispatch", "Shipping", "Certificates and call-offs"]]} />
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={`${Math.round(plan.hrc[m])}`} label="hot coils waiting" accent={plan.hrc[m] < 4} />
            <Stat value={plan.cold[m] ? "Rolling" : "Down"} label="cold mill" accent={plan.cold[m] === 0} />
            <Stat value={plan.galv[m] ? "Coating" : "Down"} label="galvanizing" accent={plan.galv[m] === 0} />
            <Stat value={`${Math.round(plan.shipped[m])}`} label="coils shipped" />
          </div>
          <AlertsCard heading={`${clock(m)} · what finishing sees`} alerts={finishAlerts(plan, m)} calm="On plan: hot coil is available and the cold mill and galvanizing line are running." />
          <DayTimeline title="Finishing day" legend={[[INK, "running"], [RED, "down"]]} rows={[{ label: "Cold mill", segs: runs(plan.cold, (v) => (v ? INK : RED)) }, { label: "Galvanizing", segs: runs(plan.galv, (v) => (v ? INK : RED)) }]} t={t} onSeek={setT} />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.coldDown} onChange={(v) => set("coldDown", v)}>Cold mill down · {clock(finishEvents.cold[0])}–{clock(finishEvents.cold[1])}</Toggle>
          <Toggle checked={scenario.galvDown} onChange={(v) => set("galvDown", v)}>Galvanizing down · {clock(finishEvents.galv[0])}–{clock(finishEvents.galv[1])}</Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Galvanized share" value={scenario.galvShare} min={10} max={80} step={5} unit="%" onChange={(v) => set("galvShare", v)} />
          <button type="button" onClick={() => setScenario(defaultFinishScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>Reset scenario</button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={`${plan.kpis.pickled}`} label="coils pickled" />
            <Stat value={`${plan.kpis.cold}`} label="coils cold rolled" />
            <Stat value={`${plan.kpis.galv}`} label="coils galvanized" />
            <Stat value={`${plan.kpis.shipped}`} label="coils shipped" />
          </div>
          <p className="text-sm leading-relaxed text-faint">Planning model counted in coils, not a named finishing department. Line times and the galvanized share are planning assumptions.</p>
        </div>
      </div>
    </div>
  );
}
