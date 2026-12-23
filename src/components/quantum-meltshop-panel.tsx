"use client";

import { C, bottleneck, held, type MeltState } from "@/lib/meltshop-twin";
import { Lever, Stat, Toggle } from "@/components/twin-kit";

const kt = (v: number) => `${(v / 1000).toFixed(1)} kt`;

export function QuantumMeltshopPanel({
  shop,
  onParam,
  onFault,
  onReset,
}: {
  shop: MeltState;
  onParam: <K extends keyof MeltState["P"]>(key: K, value: MeltState["P"][K]) => void;
  onFault: (key: keyof MeltState["fault"], value: boolean) => void;
  onReset: () => void;
}) {
  const hours = Math.floor(shop.t / 60);
  const minutes = Math.floor(shop.t % 60);
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat value={`${hours} h ${String(minutes).padStart(2, "0")} min`} label="meltshop clock" />
        <Stat value={`${Math.round(shop.rate * 60).toLocaleString()} t/h`} label="caster rate" accent={!shop.casting} />
        <Stat value={`${Math.round(shop.power || 0)} MW`} label="furnace power" />
        <Stat value={bottleneck(shop)} label="bottleneck" accent={bottleneck(shop) !== "Balanced"} />
        <Stat value={kt(shop.scrap)} label="scrap yard" accent={shop.scrap < 8_000} />
        <Stat value={kt(shop.slabs)} label="slab yard" accent={shop.slabs <= 0} />
        <Stat value={`${Math.round(held(shop))} t`} label="liquid steel held" />
        <Stat value={`${shop.F[0].heats + shop.F[1].heats}`} label="heats tapped" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-3 border border-line bg-surface p-4">
          <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">Quantum meltshop · minutes and tonnes</p>
          <p className="text-sm leading-relaxed text-foreground">
            Two 150 t furnaces, six ladles, and a two-strand caster. Tap-to-tap, power-on time, kWh/t, and oxygen are the supplier’s 150 t class figures. The other timings are planning assumptions.
          </p>
          <div className="grid gap-1 font-mono text-[0.72rem] text-foreground">
            {shop.F.map((f, i) => (
              <p key={i}>
                Furnace {i + 1} · {f.st} · {Math.round(f.p * 100)}% · {f.heats} heats
              </p>
            ))}
            <p>Caster · {shop.casting ? "casting" : `restart in ${Math.ceil(shop.prep)} min`} · tundish {Math.round(shop.tun)} t</p>
            <p>
              Ladles · {shop.L.filter((l) => l.st !== "empty").length} in circuit · {shop.reheats} reheats
            </p>
          </div>
          <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-accent uppercase">Faults</p>
          <Toggle checked={shop.fault.f1} onChange={(v) => onFault("f1", v)}>Furnace 1 tripped</Toggle>
          <Toggle checked={shop.fault.f2} onChange={(v) => onFault("f2", v)}>Furnace 2 tripped</Toggle>
          <Toggle checked={shop.fault.caster} onChange={(v) => onFault("caster", v)}>Caster stopped</Toggle>
          <Toggle checked={shop.fault.scrap} onChange={(v) => onFault("scrap", v)}>Scrap receipts held</Toggle>
          <Toggle checked={shop.fault.oxygen} onChange={(v) => onFault("oxygen", v)}>Oxygen limited</Toggle>
          <Toggle checked={shop.P.pace} onChange={(v) => onParam("pace", v)}>Caster paced to the furnaces</Toggle>
          <Lever label="Casting speed" value={shop.P.speed} min={0.8} max={1.8} step={0.05} unit=" m/min" onChange={(v) => onParam("speed", v)} />
          <Lever label="Slab width" value={shop.P.width} min={1000} max={1900} step={50} unit=" mm" onChange={(v) => onParam("width", v)} />
          <Lever label="Scrap receipts" value={shop.P.scrapIn} min={4000} max={16000} step={100} unit=" t/d" onChange={(v) => onParam("scrapIn", v)} />
          <Lever label="Flat mill" value={shop.P.mill} min={4000} max={14000} step={100} unit=" t/d" onChange={(v) => onParam("mill", v)} />
          <Lever label="Tap to tap" value={shop.P.ttt} min={28} max={48} unit=" min" onChange={(v) => onParam("ttt", v)} />
          <Lever label="Ladles" value={shop.P.ladles} min={3} max={8} unit="" onChange={(v) => onParam("ladles", v)} />
          <button type="button" onClick={onReset} className="h-[31px] border border-line bg-surface px-3.5 font-mono text-[0.75rem] tracking-[-0.015rem] text-muted uppercase hover:border-foreground hover:text-foreground">
            Reset meltshop
          </button>
        </div>
        <div className="border border-line bg-surface p-4">
          <p className="font-mono text-[0.7rem] tracking-[-0.015rem] text-muted uppercase">What the meltshop sees</p>
          {shop.log.length ? (
            <ul className="mt-2 grid gap-1.5 text-sm text-foreground">
              {shop.log.slice(0, 8).map((entry) => (
                <li key={`${entry.t}-${entry.msg}`} className="flex gap-2">
                  <span className={`mt-2 size-1 shrink-0 ${entry.hot ? "bg-[#d11a1a]" : "bg-accent"}`} aria-hidden />
                  <span>
                    <span className="font-mono text-[0.68rem] text-muted">{Math.floor(entry.t)} min · </span>
                    {entry.msg}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-faint">The furnaces, ladles, and caster are running. A hold, a cold ladle, or a dry tundish will show up here.</p>
          )}
          <p className="mt-4 text-sm leading-relaxed text-faint">
            Slab thickness {C.THICK} m and two strands are supplier figures. Cast yield 0.97 and scrap yield 0.90 are assumed. The flat mill draws the slab yard at the set daily rate.
          </p>
        </div>
      </div>
    </div>
  );
}
