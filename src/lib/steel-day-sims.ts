export const DAY_MIN = 1440;

const series = () => new Float32Array(DAY_MIN);
const inWindow = (m: number, span: readonly [number, number], on: boolean) => on && m >= span[0] && m < span[1];

export const bfEvents = { stove: [9 * 60, 12 * 60] as const, runner: [15 * 60, 17 * 60] as const };
export type BfScenario = { cokeRate: number; stoveOut: boolean; runnerHold: boolean };
export const defaultBfScenario: BfScenario = { cokeRate: 380, stoveOut: false, runnerHold: false };

export type BfPlan = {
  scenario: BfScenario;
  hotMetal: Float32Array;
  hmMade: Float32Array;
  torpedo: Float32Array;
  stove: Float32Array;
  tapping: Float32Array;
  kpis: { hotMetal: number; tapsHeld: number; minTorpedo: number };
};

export function buildBfPlan(s: BfScenario): BfPlan {
  const plan: BfPlan = {
    scenario: s,
    hotMetal: series(),
    hmMade: series(),
    torpedo: series(),
    stove: series(),
    tapping: series(),
    kpis: { hotMetal: 0, tapsHeld: 0, minTorpedo: 999 },
  };
  const base = 4500 / DAY_MIN;
  let made = 0;
  let ladle = 80;
  let held = 0;
  for (let m = 0; m < DAY_MIN; m += 1) {
    const stove = inWindow(m, bfEvents.stove, s.stoveOut) ? 0.7 : 1;
    const coke = Math.min(1.08, Math.max(0.85, s.cokeRate / 380));
    const rate = base * stove * coke;
    made += rate;
    const hold = inWindow(m, bfEvents.runner, s.runnerHold);
    plan.stove[m] = stove;
    plan.tapping[m] = hold ? 0 : 1;
    if (hold) {
      ladle += rate;
      held += 1;
    } else {
      ladle = Math.max(40, ladle - 1.4);
      ladle += rate * 0.15;
    }
    plan.hotMetal[m] = ladle;
    plan.hmMade[m] = made;
    plan.torpedo[m] = Math.min(250, 40 + (m % 80) * (hold ? 0.4 : 2.4));
    plan.kpis.minTorpedo = Math.min(plan.kpis.minTorpedo, plan.torpedo[m]);
  }
  plan.kpis.hotMetal = made;
  plan.kpis.tapsHeld = held;
  return plan;
}

export function bfAlerts(plan: BfPlan, m: number) {
  const out: string[] = [];
  if (plan.stove[m] < 1) out.push("One hot-blast stove is out. Blast temperature drops and the furnace is slowed, not stopped.");
  if (plan.tapping[m] === 0) out.push("Casthouse runner is held. Hot metal stays in the hearth until the tap can restart.");
  if (plan.hotMetal[m] > 220) out.push("Hearth and casthouse buffer is high.");
  return out;
}

export const meltEvents = { bof: [10 * 60, 13 * 60] as const, crane: [16 * 60, 17 * 60] as const };
export type MeltScenario = { tapToTap: number; scrapShare: number; bofDown: boolean; craneHold: boolean };
export const defaultMeltScenario: MeltScenario = { tapToTap: 42, scrapShare: 18, bofDown: false, craneHold: false };

export type MeltPlan = {
  scenario: MeltScenario;
  bof: Float32Array;
  lf: Float32Array;
  hm: Float32Array;
  steel: Float32Array;
  heats: Float32Array;
  kpis: { heats: number; steel: number; starvedMin: number };
};

export function buildMeltPlan(s: MeltScenario): MeltPlan {
  const plan: MeltPlan = {
    scenario: s,
    bof: series(),
    lf: series(),
    hm: series(),
    steel: series(),
    heats: series(),
    kpis: { heats: 0, steel: 0, starvedMin: 0 },
  };
  let hm = 900;
  let steel = 0;
  let heats = 0;
  let bofLeft = 0;
  let lfLeft = 0;
  let starved = 0;
  const hmNeed = 150 * (1 - s.scrapShare / 100);
  for (let m = 0; m < DAY_MIN; m += 1) {
    hm = Math.min(1400, hm + 4500 / DAY_MIN);
    const down = inWindow(m, meltEvents.bof, s.bofDown) || inWindow(m, meltEvents.crane, s.craneHold);
    if (bofLeft > 0) bofLeft -= 1;
    else if (down) {
      /* held */
    } else if (hm < hmNeed) starved += 1;
    else {
      hm -= hmNeed;
      bofLeft = s.tapToTap;
      heats += 1;
      lfLeft = 32;
    }
    if (lfLeft > 0) {
      lfLeft -= 1;
      if (lfLeft === 0) steel += 150 * 0.98;
    }
    plan.bof[m] = down ? 0 : bofLeft > 0 ? 1 : 0.2;
    plan.lf[m] = lfLeft > 0 ? 1 : 0;
    plan.hm[m] = hm;
    plan.steel[m] = steel;
    plan.heats[m] = heats;
  }
  plan.kpis.heats = heats;
  plan.kpis.steel = steel;
  plan.kpis.starvedMin = starved;
  return plan;
}

export function meltAlerts(plan: MeltPlan, m: number) {
  const out: string[] = [];
  if (plan.scenario.bofDown && m >= meltEvents.bof[0] && m < meltEvents.bof[1]) out.push("BOF is down. Hot metal waits in the mixer and the caster loses its next heat.");
  if (plan.scenario.craneHold && m >= meltEvents.crane[0] && m < meltEvents.crane[1]) out.push("Charging crane is held. The converter cannot start the next heat.");
  if (plan.hm[m] < 180) out.push("Hot-metal mixer is low. The BOF is waiting on the blast furnace.");
  return out;
}

export const castEvents = { breakout: [14 * 60, 16 * 60] as const };
export type CastScenario = { castMin: number; sequence: number; breakout: boolean };
export const defaultCastScenario: CastScenario = { castMin: 48, sequence: 8, breakout: false };

export type CastPlan = {
  scenario: CastScenario;
  casting: Float32Array;
  tundish: Float32Array;
  slabs: Float32Array;
  yard: Float32Array;
  kpis: { slabs: number; tonnes: number; changes: number; lostMin: number };
};

export function buildCastPlan(s: CastScenario): CastPlan {
  const plan: CastPlan = {
    scenario: s,
    casting: series(),
    tundish: series(),
    slabs: series(),
    yard: series(),
    kpis: { slabs: 0, tonnes: 0, changes: 0, lostMin: 0 },
  };
  let left = s.castMin;
  let heatsOnTundish = 0;
  let change = 0;
  let slabs = 0;
  let yard = 40;
  let changes = 0;
  let lost = 0;
  for (let m = 0; m < DAY_MIN; m += 1) {
    const stop = inWindow(m, castEvents.breakout, s.breakout);
    if (stop) {
      lost += 1;
      plan.casting[m] = 0;
    } else if (change > 0) {
      change -= 1;
      plan.casting[m] = 0;
      plan.tundish[m] = 1;
    } else {
      plan.casting[m] = 1;
      left -= 1;
      if (left <= 0) {
        slabs += 6;
        yard += 6;
        left = s.castMin;
        heatsOnTundish += 1;
        if (heatsOnTundish >= s.sequence) {
          heatsOnTundish = 0;
          change = 35;
          changes += 1;
        }
      }
    }
    const pulled = m % 18 === 0 && yard > 8 ? 1 : 0;
    yard -= pulled;
    plan.slabs[m] = slabs;
    plan.yard[m] = yard;
    if (!plan.tundish[m]) plan.tundish[m] = 0;
  }
  plan.kpis.slabs = slabs;
  plan.kpis.tonnes = slabs * 25;
  plan.kpis.changes = changes;
  plan.kpis.lostMin = lost;
  return plan;
}

export function castAlerts(plan: CastPlan, m: number) {
  const out: string[] = [];
  if (plan.scenario.breakout && m >= castEvents.breakout[0] && m < castEvents.breakout[1]) out.push("Strand stopped after a breakout alarm. The mould is checked before the cast restarts.");
  if (plan.tundish[m] === 1) out.push("Tundish change. The sequence pauses, then the next heats cast back to back.");
  if (plan.yard[m] > 90) out.push("Slab yard is filling. The hot mill is not pulling slabs fast enough.");
  return out;
}

export const hsmEvents = { cobble: [11 * 60, 13 * 60] as const };
export type HsmScenario = { soakMin: number; campaign: number; cobble: boolean };
export const defaultHsmScenario: HsmScenario = { soakMin: 140, campaign: 36, cobble: false };

export type HsmPlan = {
  scenario: HsmScenario;
  furnace: Float32Array;
  mill: Float32Array;
  coils: Float32Array;
  yard: Float32Array;
  kpis: { coils: number; rollChanges: number; cobbleMin: number };
};

export function buildHsmPlan(s: HsmScenario): HsmPlan {
  const plan: HsmPlan = {
    scenario: s,
    furnace: series(),
    mill: series(),
    coils: series(),
    yard: series(),
    kpis: { coils: 0, rollChanges: 0, cobbleMin: 0 },
  };
  let ready = 10;
  let heating = 14;
  let soak = 8;
  let rollLeft = 3;
  let inCampaign = 0;
  let change = 0;
  let coils = 0;
  let changes = 0;
  let yard = 30;
  let cobbleMin = 0;
  for (let m = 0; m < DAY_MIN; m += 1) {
    yard += m % 7 === 0 ? 1 : 0;
    soak -= 1;
    if (soak <= 0 && heating > 0) {
      heating -= 1;
      ready += 1;
      soak = Math.max(6, Math.round(s.soakMin / 18));
    }
    if (yard > 0 && heating < 16) {
      yard -= 1;
      heating += 1;
    }
    const cobble = inWindow(m, hsmEvents.cobble, s.cobble);
    if (cobble) {
      cobbleMin += 1;
      plan.mill[m] = 0;
    } else if (change > 0) {
      change -= 1;
      plan.mill[m] = 0.3;
    } else if (ready <= 0) plan.mill[m] = 0;
    else {
      plan.mill[m] = 1;
      rollLeft -= 1;
      if (rollLeft <= 0) {
        ready -= 1;
        coils += 1;
        rollLeft = 3;
        inCampaign += 1;
        if (inCampaign >= s.campaign) {
          inCampaign = 0;
          change = 22;
          changes += 1;
        }
      }
    }
    plan.furnace[m] = heating;
    plan.coils[m] = coils;
    plan.yard[m] = yard;
  }
  plan.kpis.coils = coils;
  plan.kpis.rollChanges = changes;
  plan.kpis.cobbleMin = cobbleMin;
  return plan;
}

export function hsmAlerts(plan: HsmPlan, m: number) {
  const out: string[] = [];
  if (plan.scenario.cobble && m >= hsmEvents.cobble[0] && m < hsmEvents.cobble[1]) out.push("Cobble on the finishing train. The strip is cleared before the mill restarts.");
  if (plan.mill[m] === 0.3) out.push("Work-roll change. The mill is stopped for the campaign turn.");
  if (plan.mill[m] === 0 && plan.furnace[m] < 2) out.push("Reheat furnace has no soaked slab. The mill is starved.");
  return out;
}

export const finishEvents = { cold: [9 * 60, 12 * 60] as const, galv: [15 * 60, 17 * 60] as const };
export type FinishScenario = { galvShare: number; coldDown: boolean; galvDown: boolean };
export const defaultFinishScenario: FinishScenario = { galvShare: 45, coldDown: false, galvDown: false };

export type FinishPlan = {
  scenario: FinishScenario;
  pickle: Float32Array;
  cold: Float32Array;
  galv: Float32Array;
  shipped: Float32Array;
  hrc: Float32Array;
  kpis: { pickled: number; cold: number; galv: number; shipped: number };
};

export function buildFinishPlan(s: FinishScenario): FinishPlan {
  const plan: FinishPlan = {
    scenario: s,
    pickle: series(),
    cold: series(),
    galv: series(),
    shipped: series(),
    hrc: series(),
    kpis: { pickled: 0, cold: 0, galv: 0, shipped: 0 },
  };
  let hrc = 36;
  let pickled = 0;
  let coldQ = 10;
  let coldN = 0;
  let galvQ = 6;
  let galvN = 0;
  let ship = 0;
  let pickleAcc = 0;
  let coldAcc = 0;
  let galvAcc = 0;
  for (let m = 0; m < DAY_MIN; m += 1) {
    hrc += m % 6 === 0 ? 1 : 0;
    pickleAcc += 1;
    if (pickleAcc >= 5 && hrc > 0) {
      hrc -= 1;
      pickled += 1;
      coldQ += 1;
      pickleAcc = 0;
    }
    const coldDown = inWindow(m, finishEvents.cold, s.coldDown);
    coldAcc += coldDown ? 0 : 1;
    if (coldAcc >= 8 && coldQ > 0) {
      coldQ -= 1;
      coldN += 1;
      if ((coldN * 17) % 100 < s.galvShare) galvQ += 1;
      else ship += 1;
      coldAcc = 0;
    }
    const galvDown = inWindow(m, finishEvents.galv, s.galvDown);
    galvAcc += galvDown ? 0 : 1;
    if (galvAcc >= 10 && galvQ > 0) {
      galvQ -= 1;
      galvN += 1;
      ship += 1;
      galvAcc = 0;
    }
    plan.pickle[m] = hrc > 0 ? 1 : 0;
    plan.cold[m] = coldDown ? 0 : 1;
    plan.galv[m] = galvDown ? 0 : 1;
    plan.shipped[m] = ship;
    plan.hrc[m] = hrc;
  }
  plan.kpis.pickled = pickled;
  plan.kpis.cold = coldN;
  plan.kpis.galv = galvN;
  plan.kpis.shipped = ship;
  return plan;
}

export function finishAlerts(plan: FinishPlan, m: number) {
  const out: string[] = [];
  if (plan.cold[m] === 0) out.push("Cold mill is down. Pickled coil waits, and the galvanizing line will run down its queue.");
  if (plan.galv[m] === 0) out.push("Galvanizing line is down. Cold-rolled coil that needs zinc is held.");
  if (plan.hrc[m] < 4) out.push("Hot-rolled coil stock is low. Finishing is waiting on the hot mill.");
  return out;
}
