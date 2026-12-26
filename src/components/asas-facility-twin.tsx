"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useDayClock } from "@/components/plant-twin-kit";
import { Plant3D } from "@/components/plant-3d";
import { buildAsas3D } from "@/components/asas-facility-3d";
import { Lever, Stat, Toggle, buttonBase } from "@/components/twin-kit";
import {
  ACCENT,
  AMBER,
  AlertsCard,
  ArrowDefs,
  BoxText,
  ClockBar,
  DayTimeline,
  DetailPanel,
  INK,
  RED,
  UnitBox,
  clock,
  runs,
  type Cadence,
  type UnitDetail,
} from "@/components/plant-twin-kit";
import {
  AGE_MIN,
  DIE_CHANGE_MIN,
  FOIL_ANNEAL_MIN,
  HOMOGENIZE_MIN,
  PLATE_ANNEAL_MIN,
  YIELD,
  asasAlerts,
  asasEvents,
  buildAsasPlan,
  capacity,
  casters,
  dayTonnes,
  defaultAsasScenario,
  inches,
  presses,
  type AsasScenario,
} from "@/lib/asas-facility-sim";

type UnitId = string;

const t = (n: number) => `${Math.round(n).toLocaleString()} t`;

const units: Record<string, UnitDetail> = {
  sap: {
    name: "SAP",
    sub: "orders, inventory, finance",
    does: ["Holds sales orders, stock, and shipping", "Receives the flat-rolled route from PSImetals Order Dressing", "Closes metal and finished-goods inventory"],
    inputs: "Customer orders, quality release, dispatch confirmations",
    outputs: "Order book, stock, invoices",
    watch: "Open orders, blocked stock, on-time delivery",
    coordinates: "PSI Order Dressing turns the SAP sales order into a route. Milltec and the plant lines run that route.",
    systems: "SAP ERP",
  },
  psi: {
    name: "PSImetals",
    sub: "Order Dressing · production · quality · logistics",
    does: ["Builds the flat-rolled route from the sales order", "Sends the cold-mill route to Milltec", "Updates the route when Level 2 changes the pass count", "Tracks yard and coil moves"],
    inputs: "SAP sales orders, Level 2 feedback, quality results",
    outputs: "Production orders, routings, quality holds, transport orders",
    watch: "Infeasible orders, route changes, yard congestion",
    coordinates: "The PSI case study is about the flat-rolled plant. Extrusion still depends on die, billet diameter, and press sequence.",
    systems: "PSImetals Production, Order Dressing, Quality, Logistics",
  },
  lab: {
    name: "Laboratory",
    sub: "chemistry, mechanical tests, certificates",
    does: ["Releases casts against alloy windows", "Checks anodize, paint, foil, and mechanical properties", "Holds coils and profiles that miss the spec"],
    inputs: "Samples from cast, press, mill, and finish lines",
    outputs: "Release, hold, certificate data",
    watch: "Release delay, off-chemistry casts",
    coordinates: "A cast that is not released stays out of the press and mill feed.",
    systems: "LIMS, spectrometer",
  },
  energy: {
    name: "Trigeneration",
    sub: "power, steam, hot water",
    does: ["Supplies part of the site electricity", "Recovers steam and hot water", "The 2024 report counts nearly 5,000 t of steam"],
    inputs: "Fuel and recovered heat",
    outputs: "Power, steam, hot water",
    watch: "Steam demand from ageing, anodize, and paint",
    coordinates: "Shown as a campus utility. It is outside the metal balance. ENERMAN aimed at energy monitoring on this plant.",
    systems: "Energy management",
  },
  water: {
    name: "Water and recovery",
    sub: "anodize water · acid · oil",
    does: ["Treats process water", "Reclaims anodizing acids", "Recovers thinner and rolling oil"],
    inputs: "Anodize rinse, paint thinner, mill oil mist",
    outputs: "Treated water, reclaimed acid, recovered oil",
    watch: "Anodize water use, membrane condition",
    coordinates: "The 2024 report names Akyazı anodizing as the largest water user, and a membrane change at the flat-rolled raw-water plant.",
    systems: "Treatment plant, ISO 14001 controls",
  },
  yard: {
    name: "Metal yard",
    sub: "ingot, butts, returns",
    does: ["Receives primary ingot", "Takes extrusion butts, foil returns, and painted scrap", "Feeds the profile and flat furnaces by alloy family"],
    inputs: "Purchased metal and internal returns",
    outputs: "Charge to the melting furnaces",
    watch: "Scrap share, painted-scrap readiness",
    coordinates: "Scrap share changes the yard note. It does not change a published furnace rate.",
    systems: "Charge plan, PSImetals Logistics",
  },
  delacquer: {
    name: "Delacquering",
    sub: "painted scrap",
    does: ["Prepares painted scrap for remelt", "Works with the oxygen equipment named in the RETROFEED retrofit"],
    inputs: "Painted profile and sheet scrap",
    outputs: "Delacquered scrap to the furnace",
    watch: "Coating left on the scrap, furnace charge mix",
    coordinates: "The 2024 report says painted scrap is used in melting. It does not say the RETROFEED furnace twin is still in daily use.",
    systems: "Scrap preparation, furnace charge",
  },
  meltP: {
    name: "Profile melting",
    sub: "Akyazı casthouse",
    does: ["Melts ingot and returns for 1xxx, 6xxx, 7xxx, and 9xxx billets", "Holds metal for the vertical DC casters"],
    inputs: "Charge from the yard and the delacquering line",
    outputs: "Liquid metal to billet casting",
    watch: "Furnace availability, alloy change, dross",
    coordinates: `Planning rate is the billet capacity used here, ${capacity.billetKt},000 t/year, spread over ${350} days. The 2024 report lists 100,000 t.`,
    systems: "Furnace PLC, casthouse practice",
  },
  castB: {
    name: "Vertical DC billet casting",
    sub: "6, 7, 8, 9, 10 and 14 inch",
    does: ["Casts the six published billet diameters", "Splits the day's cast toward the press that uses each diameter", "Sends logs on to homogenizing"],
    inputs: "Liquid metal from the profile furnaces",
    outputs: "As-cast billet by diameter",
    watch: "Diameter mix, cracks, cast speed",
    coordinates: "The mix follows each press's planning billet demand. ASAŞ does not publish the diameter split. No public source names a casting FEM on this line.",
    systems: "Caster PLC, cast tracking",
  },
  homo: {
    name: "Homogenizing",
    sub: "billet heat treatment",
    does: ["Homogenizes billets before extrusion", `Planning hold is ${HOMOGENIZE_MIN / 60} hours. ASAŞ does not publish the cycle.`],
    inputs: "As-cast billet",
    outputs: "Homogenized billet",
    watch: "Furnace load, soak time",
    coordinates: "A furnace hold shows up later as a short diameter in the billet store.",
    systems: "Homogenizing furnace control",
  },
  ut: {
    name: "Ultrasonic billet inspection",
    sub: "100% automatic control",
    does: ["Inspects every billet", "Rejects internal defects before a press can take the billet"],
    inputs: "Homogenized billet",
    outputs: "Released billet, rejects back to remelt",
    watch: "Reject rate",
    coordinates: "The extrusion page states automatic 100% ultrasonic control. The twin rejects 0.5% as a planning assumption.",
    systems: "Ultrasonic inspection, quality system",
  },
  store: {
    name: "Billet store",
    sub: "six diameter bays",
    does: ["Holds released billet by inch size", "Feeds only the press whose container matches that diameter"],
    inputs: "Released billet",
    outputs: "Billet to the seven production presses",
    watch: "Cover by diameter",
    coordinates: "A full store of 6 inch billet does not feed the 5,500 t press. That press takes 14 inch.",
    systems: "Warehouse, extrusion schedule",
  },
  dieShop: {
    name: "Die shop",
    sub: "SolidWorks · QForm · CNC",
    does: ["Designs the die in CAD", "Runs QForm flow analysis before the steel is cut", "Machines the die on CNC", "Corrects dies after trial production"],
    inputs: "Profile drawing, alloy, press",
    outputs: "A die released for the press",
    watch: "Dies ready, correction, die life",
    coordinates: "ASAŞ says QForm before manufacture removed die trials. The April 2026 die-shop posting still lists QForm and correction after trial production.",
    systems: "SolidWorks, QForm, CNC, die records",
  },
  autoPress: {
    name: "45 MN automotive presses",
    sub: "commissioned in 2024 · count not published",
    does: ["The 2024 sustainability report says 45 MN presses were commissioned for automotive bodies, batteries, and chassis", "The extrusion facility page still lists seven presses, from 1,250 t to 5,500 t"],
    inputs: "Not published",
    outputs: "Automotive profile",
    watch: "Not in the day balance",
    coordinates: "Shown on the campus and left out of the tonne balance, because the report gives neither a press count nor a capacity.",
    systems: "Not published",
  },
  stretch: {
    name: "Stretch, saw, rack",
    sub: "after the press runout",
    does: ["Stretches the profile", "Saws to length", "Builds racks for ageing"],
    inputs: "Extruded profile",
    outputs: "Racks for the ageing ovens",
    watch: "Straightness, length, rack queues",
    coordinates: "This is the common line sequence after extrusion. ASAŞ does not publish the stretcher or saw models.",
    systems: "Press line PLC, MES",
  },
  age: {
    name: "Ageing",
    sub: "temper ovens",
    does: ["Holds racks for the planned age", `Planning cycle is ${AGE_MIN / 60} hours. ASAŞ does not publish the recipes.`, "Releases aged profile to anodize, powder, fabrication, or mill finish"],
    inputs: "Racks from the saw",
    outputs: "Aged profile",
    watch: "Oven load, hardness release",
    coordinates: "Metal inside the oven is not yet available to the finish lines.",
    systems: "Oven control, MES",
  },
  anodize1: {
    name: "Anodizing line 1",
    sub: "one of two facilities · up to 15 m",
    does: ["Anodizes profiles in a range of colours and surface effects", "Profiles up to 15 m", "The disruption stops this line only"],
    inputs: "Aged profile",
    outputs: "Anodized profile",
    watch: "Line availability, colour, film thickness, water",
    coordinates: "ASAŞ publishes two anodizing facilities and about 40,000 t/year, about 13.3 million m². The split between the two lines is a planning assumption of half each.",
    systems: "Anodize line control, QUALANOD checks",
  },
  anodize2: {
    name: "Anodizing line 2",
    sub: "second facility · up to 15 m",
    does: ["Runs the second published anodizing facility", "Keeps half the planning capacity when line 1 is down"],
    inputs: "Aged profile",
    outputs: "Anodized profile",
    watch: "Queue shared with line 1",
    coordinates: "Akyazı anodizing is the largest water user named in the 2024 report. Acids are reclaimed.",
    systems: "Anodize line control, quality",
  },
  powder: {
    name: "Powder coating",
    sub: "vertical electrostatic · up to 8 m",
    does: ["Paints profiles and accessories in RAL colours", `Planning capacity ${capacity.powderKt},000 t/year`, "The older extrusion page listed 25,000 t and 8.5 million m²"],
    inputs: "Aged profile and accessories",
    outputs: "Powder-coated profile",
    watch: "Colour change, film, oven cure",
    coordinates: "QUALICOAT is listed among the site specifications. Thinner is recovered.",
    systems: "Coating line control, quality",
  },
  fab: {
    name: "Mechanical treatment",
    sub: "5-axis CNC up to 15 m",
    does: ["Cuts, trims, and completes lengths", "Runs 5-axis CNC up to 15 m", "Punches, bonds, rivets, welds, bolts, and bends"],
    inputs: "Mill-finish, anodized, or coated profile",
    outputs: "Machined parts",
    watch: "CNC load",
    coordinates: "The extrusion page lists these operations in the mechanical treatment facility.",
    systems: "CNC programs, MES",
  },
  assembly: {
    name: "Assembly",
    sub: "machined and finished profile",
    does: ["Assembles machined and surface-treated profiles into end products", "Feeds architectural and industrial kits"],
    inputs: "Fabricated and finished profile",
    outputs: "Assemblies",
    watch: "Kit completeness",
    coordinates: "Assembly sits in the same Akyazı complex as extrusion, on the published facility page.",
    systems: "Assembly MES",
  },
  shipP: {
    name: "Profile dispatch",
    sub: "Akyazı",
    does: ["Packs released profiles, parts, and assemblies", "Ships architectural, automotive, rail, and industrial orders"],
    inputs: "Released finished profile",
    outputs: "Shipments",
    watch: "Ready stock, late orders",
    coordinates: "Dispatch waits on lab release and the finish route named on the order.",
    systems: "SAP shipping",
  },
  meltF: {
    name: "Flat-product melting",
    sub: "Karapürçek · induction",
    does: ["The 2022 foil EPD starts the flat route with induction melting", "Melts charge for 1xxx, 3xxx, 5xxx, 7xxx, and 8xxx strip"],
    inputs: "Primary metal, secondary metal, and pre-consumer returns",
    outputs: "Liquid metal to the casting lines",
    watch: "Alloy campaign, furnace availability",
    coordinates: `Planning rate follows the published casting capacity of ${capacity.flatCastKt},000 t/year.`,
    systems: "Furnace PLC, cast plan",
  },
  mixF: {
    name: "Charge carts and mixing",
    sub: "contactless mixing",
    does: ["Loads the casting lines with the special raw-material carts", "Mixes the liquid metal without contact", "Sends metal on to degassing and filtration at each caster"],
    inputs: "Liquid metal",
    outputs: "Mixed metal for the eight casters",
    watch: "Cart cycle, alloy change",
    coordinates: "The flat-rolled facility page names the loading carts and the contactless mixing system.",
    systems: "Casthouse automation",
  },
  coil: {
    name: "Cast coil store",
    sub: "buffer before the cold mill",
    does: ["Holds coils of about 26 t and up to 2,600 mm outside diameter", "Releases coils by alloy and width"],
    inputs: "Coils from the eight casters",
    outputs: "Coils to cold rolling",
    watch: "Coil cover, crane moves",
    coordinates: "ASAŞ describes continuous casting of 2,200 mm rolls. PAE names the wide lines at 2,250 mm.",
    systems: "PSImetals Logistics",
  },
  cold: {
    name: "Cold mill",
    sub: "6-high CVC · Milltec Level 2",
    does: ["Rolls hard alloys, including 5000, 6000, and 7000", "Measures gauge at entry and exit", "Uses CVC, work-roll and intermediate-roll bending, an ABB flatness roll, and edge hot-oil lubrication", "Recovers mill oil with Dry Strip and cleans exhaust with Air-wash", "Milltec can change the number of passes from model updates"],
    inputs: "Cast coil",
    outputs: "Cold-rolled coil for anneal, foil, paint, or shipment",
    watch: "Gauge, flatness, pass count, roll change",
    coordinates: `Published cold-rolling capacity on the 2024 report is ${capacity.coldRollKt},000 t/year. The facility page quotes 120,000 t of flat products, of which 45,000 t coated.`,
    systems: "Milltec Level 2, PSImetals",
  },
  annealP: {
    name: "Plate annealing",
    sub: "after cold rolling",
    does: ["Softens cold-rolled sheet", `Planning hold is ${PLATE_ANNEAL_MIN / 60} hours. The cycle is not published.`],
    inputs: "Cold-rolled coil",
    outputs: "Annealed coil",
    watch: "Oven load, temper",
    coordinates: "The 2022 foil EPD names plate annealing after cold rolling.",
    systems: "Anneal furnace control",
  },
  stretchP: {
    name: "Plate stretching",
    sub: "before cutting",
    does: ["Stretches the coil to improve flatness", "The last named step before cutting on the foil EPD"],
    inputs: "Annealed coil",
    outputs: "Stretched coil",
    watch: "Flatness",
    coordinates: "Named in the 2022 ASAŞ foil EPD.",
    systems: "Stretch line",
  },
  cutF: {
    name: "Flat cutting",
    sub: "sheet and strip",
    does: ["Cuts plate after stretching", "Sends foil stock on to the foil mill"],
    inputs: "Stretched coil",
    outputs: "Cut sheet, strip, and foil feedstock",
    watch: "Width, edge",
    coordinates: "The EPD places cutting after plate stretching and before foil rolling.",
    systems: "Cut-to-length, PSImetals",
  },
  foil: {
    name: "Foil mill",
    sub: "2,170 mm · to 6 µm",
    does: ["Rolls foil down to 6 microns", "Published line: 2,170 mm wide at 2,000 m/min", "Uses VCR backup rolls and a hot-oil system", "Foil alloys are mainly 1xxx, 3xxx, and 8xxx"],
    inputs: "Cold-rolled feedstock",
    outputs: "Foil for cutting and annealing",
    watch: "Gauge, pinholes, breaks",
    coordinates: `Published foil capacity is ${capacity.foilKt},000 t/year. The EPD gives a foil range of 6.35 µm to 0.2 mm.`,
    systems: "Foil mill Level 2, quality",
  },
  foilCut: {
    name: "Foil cutting",
    sub: "after the foil mill",
    does: ["Cuts rolled foil", "Sends cut foil to the foil anneal"],
    inputs: "Foil from the mill",
    outputs: "Cut foil",
    watch: "Edge, width",
    coordinates: "Named in the 2022 foil EPD.",
    systems: "Foil slitting",
  },
  foilAnneal: {
    name: "Foil annealing",
    sub: "last foil heat treatment",
    does: ["Anneals cut foil", `Planning hold is ${FOIL_ANNEAL_MIN / 60} hours. The cycle is not published.`],
    inputs: "Cut foil",
    outputs: "Annealed foil for packing",
    watch: "Temper, oven load",
    coordinates: "The EPD names foil annealing after foil cutting.",
    systems: "Foil anneal ovens",
  },
  paint: {
    name: "Coil paint line",
    sub: "up to 2,100 mm",
    does: ["Paints coil", "Embosses", "Laminates hot or cold", "Applies static lubrication"],
    inputs: "Cold-rolled coil",
    outputs: "Pre-painted, embossed, or laminated sheet",
    watch: "Colour, film, laminate bond",
    coordinates: `The 2024 report lists painted sheet at ${capacity.paintKt},000 t/year. The facility page lists 45,000 t of coated flat product.`,
    systems: "Paint line control, quality",
  },
  shipF: {
    name: "Flat dispatch",
    sub: "Karapürçek",
    does: ["Packs coil, sheet, foil, and painted product", "Ships packaging, automotive, building, and industrial orders"],
    inputs: "Released flat products",
    outputs: "Shipments",
    watch: "Ready stock, export documents",
    coordinates: "Flat dispatch is at Karapürçek, Fabrikalar Street, separate from the Akyazı profile plant.",
    systems: "SAP, PSImetals Logistics",
  },
  composite: {
    name: "Composite panel",
    sub: "Akyazı",
    does: [`2024 report capacity ${capacity.compositeM2.toLocaleString()} m²/year`, "Takes aluminium sheet into facade panel"],
    inputs: "Aluminium sheet and core",
    outputs: "Composite panel",
    watch: "Line rate, bond",
    coordinates: "A separate Akyazı facility. An earlier corporate figure was 12 million m². This twin does not put the panel line in the metal balance.",
    systems: "Plant MES",
  },
  pvc: {
    name: "PVC profile",
    sub: "Akyazı",
    does: [`Published capacity ${capacity.pvcKt},000 t/year`, "Makes door, window, and curtain-wall profile"],
    inputs: "PVC compound and moulds",
    outputs: "PVC profile",
    watch: "Extruder rate",
    coordinates: "PVC and shutter production share the Akyazı address with the profile plant, and sit outside the aluminium mass balance.",
    systems: "ASAŞ Vision traceability, plant MES",
  },
  shutter: {
    name: "Roller shutters",
    sub: "Akyazı",
    does: [`Slatted shutters ${capacity.shutterM.toLocaleString()} m/year`, "Makes shutters, slats, and accessories"],
    inputs: "Profile and components",
    outputs: "Shutter systems",
    watch: "Assembly kits",
    coordinates: "Shown so the Akyazı campus is complete. Not in the aluminium day balance.",
    systems: "Assembly MES",
  },
  joinery: {
    name: "Joinery",
    sub: "project joinery",
    does: [`2024 report: ${capacity.joinery.toLocaleString()} pieces/year`],
    inputs: "Profile and hardware",
    outputs: "Project joinery",
    watch: "Kit completeness",
    coordinates: "Listed beside the shutter facility in the 2024 report.",
    systems: "Assembly MES",
  },
};

for (const p of presses) {
  units[p.id] = {
    name: `${p.label} press`,
    sub: `${p.mn} MN · ${p.inch} inch billet`,
    does: [
      `Extrudes on the ${p.label} line`,
      p.id === "p5500" ? "Widest published line: profiles up to 600 mm and 70 kg/m" : `Takes ${p.inch} inch billet`,
      "The line sequence used here is heat, extrude, quench, and pull. ASAŞ does not publish those machine names.",
      `Planning cycle ${p.cycleMin} min and ${p.billetKg} kg billet. ASAŞ does not publish these.`,
      `Changes die after the planned run. A die change is modelled at ${DIE_CHANGE_MIN} min.`,
    ],
    inputs: `${p.inch} inch homogenized billet and a released die`,
    outputs: "Profile to stretch, saw, and age",
    watch: "Exit temperature, breakthrough pressure, die life",
    coordinates: "The press runs only when its own diameter bay has billet and the die shop has released the die.",
    systems: "Press PLC, die records, extrusion schedule",
  };
}

for (const c of casters) {
  units[c.id] = {
    name: c.label,
    sub: `Jumbo 3CM · ${c.roll} · phase ${c.phase}`,
    does: [
      "Receives mixed metal from the loading cart",
      "Degasses on an Alpur unit and filters through a PDBF filter, as named by PAE",
      `Casts a Jumbo 3CM roll, published family ${c.roll}`,
      "Measures plate profile automatically",
    ],
    inputs: "Mixed and filtered liquid metal",
    outputs: "Cast coil to the coil store",
    watch: "Width, surface, cast speed",
    coordinates: "PAE reports eight casters, all on a level 3 MES. The equal share of the 240,000 t casting capacity is a planning assumption. ASAŞ does not publish a rate per caster.",
    systems: "Caster HMI, level 3 MES",
  };
}

const cadence: Cadence = [
  ["Order receipt", "SAP and PSImetals", "Order Dressing builds the flat-rolled route"],
  ["Before the die is cut", "Die shop", "QForm flow analysis"],
  ["Each billet", "Press line", "Heat, extrude, quench, stretch, saw"],
  ["Each cast coil", "Caster", "Degas, filter, cast, profile check"],
  ["Each cold-mill coil", "Milltec", "Pass count, gauge, flatness"],
  ["Each foil lot", "Foil route", "Roll, cut, anneal"],
  ["Each finish lot", "Lab", "Release before dispatch"],
];

export function AsasFacilityTwin() {
  const [scenario, setScenario] = useState<AsasScenario>(defaultAsasScenario);
  const plan = useMemo(() => buildAsasPlan(scenario), [scenario]);
  const clk = useDayClock(6 * 60, 0.1);
  const { t: time, m, setT } = clk;
  const [selected, setSelected] = useState<UnitId | null>(null);
  const set = <K extends keyof AsasScenario>(key: K, value: AsasScenario[K]) => setScenario((prev) => ({ ...prev, [key]: value }));
  const toggle = (id: UnitId) => setSelected((cur) => (cur === id ? null : id));
  const running = presses.filter((_, i) => plan.press[i][m] === "extruding").length;
  const casterDown = scenario.casterDown && m >= asasEvents.casterDown[0] && m < asasEvents.casterDown[1];
  const anodizeDown = scenario.anodizeDown && m >= asasEvents.anodizeDown[0] && m < asasEvents.anodizeDown[1];

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4" onClick={(event) => event.stopPropagation()}>
      <ClockBar
        clockState={clk}
        note="ASAŞ Sakarya campus · one day"
        trail={
          <Link href="/aluminum/steel/detail" className={`${buttonBase} inline-flex items-center bg-foreground text-background hover:border-accent hover:bg-accent`}>
            Detail view
          </Link>
        }
      />
      <Plant3D build={buildAsas3D} state={{ plan, t: time }} selected={selected} onPick={(id) => toggle(id)} target={[94, 14]} plantWidth={300} ground={[240, 190]} />

      <div className="min-w-0 max-w-full overflow-x-auto border border-line bg-[#f9f9f9]">
        <svg viewBox="0 0 1560 1080" className="block h-auto w-full min-w-[84rem]" role="img" aria-label="ASAŞ campus twin: Akyazı profile plant, Karapürçek flat-rolled plant, and the other Akyazı facilities">
          <ArrowDefs id="asas-arrow" />
          <text x={24} y={28} className="fill-accent font-mono text-[11px] uppercase">Systems and utilities</text>
          {(
            [
              ["sap", 24, 40, "SAP", "orders and stock"],
              ["psi", 150, 40, "PSImetals", "flat-rolled routes"],
              ["lab", 276, 40, "Laboratory", "release"],
              ["energy", 402, 40, "Trigeneration", "steam and power"],
              ["water", 528, 40, "Water", "anodize and oil"],
            ] as const
          ).map(([id, x, y, name, sub]) => (
            <UnitBox key={id} b={{ x, y, w: 116, h: 52 }} on={selected === id} onClick={() => toggle(id)} name={name} sub={sub} />
          ))}

          <text x={24} y={118} className="fill-foreground font-mono text-[11px] uppercase">Akyazı · billet, from ingot to the diameter bays</text>
          {(
            [
              ["yard", 24, 130, "Metal yard", `${scenario.scrapShare}% scrap`],
              ["delacquer", 150, 130, "Delacquer", "painted scrap"],
              ["meltP", 276, 130, "Profile melt", plan.meltProfile[m] ? "furnace running" : "furnace down"],
              ["castB", 402, 130, "Billet DC", "6–14 inch"],
              ["homo", 528, 130, "Homogenize", `${t(plan.homoLoad[m])} in soak`],
              ["ut", 654, 130, "Ultrasonic", "100% inspection"],
              ["store", 780, 130, "Billet store", t(plan.billetStore[m])],
            ] as const
          ).map(([id, x, y, name, sub]) => (
            <UnitBox key={id} b={{ x, y, w: 116, h: 62 }} on={selected === id} alarm={id === "meltP" && !plan.meltProfile[m]} onClick={() => toggle(id)} name={name} sub={sub} />
          ))}
          {[140, 266, 392, 518, 644, 770].map((x) => (
            <path key={x} d={`M${x},161 H${x + 10}`} stroke="#8a8582" markerEnd="url(#asas-arrow)" />
          ))}
          {inches.map((inch, i) => (
            <g key={inch}>
              <rect x={780 + i * 0} y={200} width={0} height={0} fill="none" />
              <text x={24 + i * 92} y={214} className="fill-muted font-mono text-[10px]">
                {inch} in · {t(plan.store[inch][m])}
              </text>
            </g>
          ))}

          <UnitBox b={{ x: 24, y: 228, w: 150, h: 58 }} on={selected === "dieShop"} onClick={() => toggle("dieShop")} name="Die shop" sub="QForm before the cut">
            <BoxText b={{ x: 24, y: 228, w: 150, h: 58 }} y={48}>{plan.kpis.dieChanges} die changes today</BoxText>
          </UnitBox>
          <UnitBox b={{ x: 186, y: 228, w: 168, h: 58 }} on={selected === "autoPress"} dashed onClick={() => toggle("autoPress")} name="45 MN presses" sub="2024 · count unpublished" />

          <text x={24} y={314} className="fill-foreground font-mono text-[11px] uppercase">Seven published press lines · each line heats, extrudes, quenches, and pulls</text>
          {presses.map((p, i) => {
            const b = { x: 24 + i * 168, y: 326, w: 156, h: 78 };
            const state = plan.press[i][m];
            return (
              <UnitBox key={p.id} b={b} on={selected === p.id} alarm={state === "down" || state === "starved"} onClick={() => toggle(p.id)} name={`${p.label} · ${p.inch} in`} sub={state}>
                <BoxText b={b} y={52} tone={state === "extruding" ? "accent" : "muted"}>
                  heat · press · quench
                </BoxText>
                <BoxText b={b} y={66}>{`${p.billetKg} kg plan`}</BoxText>
              </UnitBox>
            );
          })}

          <text x={24} y={432} className="fill-foreground font-mono text-[11px] uppercase">Akyazı · finish</text>
          {(
            [
              ["stretch", 24, 444, "Stretch · saw", "to racks"],
              ["age", 150, 444, "Ageing", `${t(plan.ageOven[m])} in oven`],
              ["anodize1", 276, 444, "Anodize 1", anodizeDown ? "line down" : `${t(plan.anodize1[m])} today`],
              ["anodize2", 402, 444, "Anodize 2", `${t(plan.anodize2[m])} today`],
              ["powder", 528, 444, "Powder", `${t(plan.powder[m])} today`],
              ["fab", 654, 444, "CNC · fab", `${t(plan.fab[m])} today`],
              ["assembly", 780, 444, "Assembly", "kits"],
              ["shipP", 906, 444, "Profile ship", t(plan.shippedProfile[m])],
            ] as const
          ).map(([id, x, y, name, sub]) => (
            <UnitBox key={id} b={{ x, y, w: 116, h: 62 }} on={selected === id} alarm={id === "anodize1" && anodizeDown} onClick={() => toggle(id)} name={name} sub={sub} />
          ))}

          <text x={24} y={534} className="fill-foreground font-mono text-[11px] uppercase">Karapürçek · melt, mix, and eight Jumbo 3CM casters</text>
          <UnitBox b={{ x: 24, y: 546, w: 130, h: 62 }} on={selected === "meltF"} onClick={() => toggle("meltF")} name="Flat melt" sub="induction" />
          <UnitBox b={{ x: 166, y: 546, w: 130, h: 62 }} on={selected === "mixF"} onClick={() => toggle("mixF")} name="Mix · carts" sub="contactless" />
          <path d="M154,577 H166" stroke="#8a8582" markerEnd="url(#asas-arrow)" />
          {casters.map((c, i) => {
            const b = { x: 310 + i * 118, y: 546, w: 110, h: 62 };
            const down = casterDown && c.id === "c8";
            return (
              <UnitBox key={c.id} b={b} on={selected === c.id} alarm={down} onClick={() => toggle(c.id)} name={c.label} sub={down ? "down" : c.roll} />
            );
          })}
          <UnitBox b={{ x: 1254, y: 546, w: 130, h: 62 }} on={selected === "coil"} onClick={() => toggle("coil")} name="Coil store" sub={t(plan.coilStore[m])} />

          <text x={24} y={636} className="fill-foreground font-mono text-[11px] uppercase">Karapürçek · cold mill, anneal, stretch, cut</text>
          {(
            [
              ["cold", 24, 648, "6-high CVC", scenario.millDown && m >= asasEvents.millDown[0] && m < asasEvents.millDown[1] ? "roll change" : "Milltec L2"],
              ["annealP", 160, 648, "Plate anneal", `${t(plan.annealWip[m])} in hold`],
              ["stretchP", 296, 648, "Plate stretch", "flatness"],
              ["cutF", 432, 648, "Cutting", t(plan.plateReady[m])],
            ] as const
          ).map(([id, x, y, name, sub]) => (
            <UnitBox key={id} b={{ x, y, w: 124, h: 62 }} on={selected === id} alarm={id === "cold" && scenario.millDown && m >= asasEvents.millDown[0] && m < asasEvents.millDown[1]} onClick={() => toggle(id)} name={name} sub={sub} />
          ))}

          <text x={24} y={738} className="fill-foreground font-mono text-[11px] uppercase">Karapürçek · foil and paint</text>
          {(
            [
              ["foil", 24, 750, "Foil mill", scenario.foilDown && m >= asasEvents.foilDown[0] && m < asasEvents.foilDown[1] ? "stopped" : `${t(plan.foil[m])} today`],
              ["foilCut", 160, 750, "Foil cut", "after rolling"],
              ["foilAnneal", 296, 750, "Foil anneal", `${t(plan.foilAnneal[m])} in hold`],
              ["paint", 432, 750, "Paint line", `${t(plan.paint[m])} today`],
              ["shipF", 568, 750, "Flat ship", t(plan.shippedFlat[m])],
            ] as const
          ).map(([id, x, y, name, sub]) => (
            <UnitBox key={id} b={{ x, y, w: 124, h: 62 }} on={selected === id} alarm={id === "foil" && scenario.foilDown && m >= asasEvents.foilDown[0] && m < asasEvents.foilDown[1]} onClick={() => toggle(id)} name={name} sub={sub} />
          ))}

          <text x={24} y={840} className="fill-muted font-mono text-[11px] uppercase">Other Akyazı facilities · shown, not in the metal balance</text>
          {(
            [
              ["composite", 24, 854, "Composite panel", "7.5 million m²/y"],
              ["pvc", 180, 854, "PVC profile", "40,000 t/y"],
              ["shutter", 336, 854, "Shutters", "30 million m/y"],
              ["joinery", 492, 854, "Joinery", "40,000 pcs/y"],
            ] as const
          ).map(([id, x, y, name, sub]) => (
            <UnitBox key={id} b={{ x, y, w: 144, h: 58 }} on={selected === id} dashed onClick={() => toggle(id)} name={name} sub={sub} />
          ))}
          <text x={660} y={878} className="fill-muted font-mono text-[10px]">
            Press yield {Math.round(YIELD * 100)}% is a planning assumption. Butts and ultrasonic rejects return {t(plan.returns[m])} so far today.
          </text>
          <text x={24} y={940} className="fill-muted font-mono text-[10px]">
            Diameter mix today: {inches.map((inch) => `${inch} in ${Math.round(plan.mix[inch] * 100)}%`).join(" · ")}
          </text>
          <text x={24} y={962} className="fill-muted font-mono text-[10px]">
            Aged and released, not yet finished: {t(plan.ageReady[m])}. Anodize queue {t(plan.anodizeQueue[m])}. Powder queue {t(plan.powderQueue[m])}.
          </text>
          <text x={24} y={984} className="fill-faint font-mono text-[10px]">
            Sites: Akyazı, Kışla Alanı Street, profile, composite, PVC, and shutter. Karapürçek, Fabrikalar Street, flat rolled. About 1.3 million m² across the sites.
          </text>
        </svg>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <DetailPanel
          detail={selected ? (units[selected] ?? null) : null}
          backLabel="Campus"
          onBack={() => setSelected(null)}
          title="ASAŞ Sakarya, one day"
          intro="Akyazı casts billet by diameter, runs seven published presses, and finishes profile on two anodize lines, powder, and fabrication. Karapürçek melts, casts on eight Jumbo 3CM lines, cold-rolls, anneals, and makes foil and painted sheet. Click a unit for the published equipment and the planning assumptions."
          cadence={cadence}
        />
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat value={`${running} / 7`} label="presses extruding" accent={running < 5} />
            <Stat value={t(plan.billetStore[m])} label="billet in store" accent={plan.billetStore[m] < 15} />
            <Stat value={`${plan.castersOn[m]} / 8`} label="casters running" accent={plan.castersOn[m] < 8} />
            <Stat value={t(plan.coilStore[m])} label="cast coil waiting" accent={plan.coilStore[m] > 900} />
          </div>
          <AlertsCard heading={`${clock(m)} · what the campus sees`} alerts={asasAlerts(plan, m)} calm="Both sites are running: each press has its diameter, and cast coil is covering the cold mill." />
          <DayTimeline
            title="Campus day"
            legend={[
              [INK, "running"],
              [AMBER, "die change"],
              [RED, "down or starved"],
              [ACCENT, "finish"],
            ]}
            rows={[
              { label: "Profile melt", segs: runs(Array.from(plan.meltProfile), (v) => (v ? INK : RED)) },
              ...plan.press.map((p, i) => ({
                label: presses[i].label,
                segs: runs(p, (v) => (v === "extruding" ? INK : v === "dieChange" ? AMBER : RED)),
              })),
              {
                label: "Casters",
                segs: runs(Array.from(plan.castersOn), (v) => (v === 8 ? ACCENT : RED)),
              },
              {
                label: "Cold mill",
                segs: runs(
                  Array.from({ length: 1440 }, (_, i) => (scenario.millDown && i >= asasEvents.millDown[0] && i < asasEvents.millDown[1] ? "down" : "run")),
                  (v) => (v === "run" ? INK : RED),
                ),
              },
              {
                label: "Foil",
                segs: runs(
                  Array.from({ length: 1440 }, (_, i) => (scenario.foilDown && i >= asasEvents.foilDown[0] && i < asasEvents.foilDown[1] ? "down" : "run")),
                  (v) => (v === "run" ? ACCENT : RED),
                ),
              },
            ]}
            t={time}
            onSeek={setT}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-4 border border-line bg-surface p-4">
          <p className="font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Disruptions</p>
          <Toggle checked={scenario.meltDown} onChange={(v) => set("meltDown", v)}>
            Profile melt down · {clock(asasEvents.meltDown[0])}–{clock(asasEvents.meltDown[1])}
          </Toggle>
          <Toggle checked={scenario.pressDown} onChange={(v) => set("pressDown", v)}>
            5,500 t press die crack · {clock(asasEvents.pressDown[0])}–{clock(asasEvents.pressDown[1])}
          </Toggle>
          <Toggle checked={scenario.anodizeDown} onChange={(v) => set("anodizeDown", v)}>
            Anodize line 1 down · {clock(asasEvents.anodizeDown[0])}–{clock(asasEvents.anodizeDown[1])}
          </Toggle>
          <Toggle checked={scenario.casterDown} onChange={(v) => set("casterDown", v)}>
            Caster 8 down · {clock(asasEvents.casterDown[0])}–{clock(asasEvents.casterDown[1])}
          </Toggle>
          <Toggle checked={scenario.millDown} onChange={(v) => set("millDown", v)}>
            Cold mill roll-change hold · {clock(asasEvents.millDown[0])}–{clock(asasEvents.millDown[1])}
          </Toggle>
          <Toggle checked={scenario.foilDown} onChange={(v) => set("foilDown", v)}>
            Foil mill stop · {clock(asasEvents.foilDown[0])}–{clock(asasEvents.foilDown[1])}
          </Toggle>
          <p className="mt-2 font-mono text-[0.75rem] tracking-[-0.015rem] text-accent uppercase">Planning levers</p>
          <Lever label="Scrap share of the charge" value={scenario.scrapShare} min={10} max={70} unit=" %" onChange={(v) => set("scrapShare", v)} />
          <Lever label="Billets per die run" value={scenario.dieRun} min={12} max={80} step={2} unit="" onChange={(v) => set("dieRun", v)} />
          <Lever label="Profile sent to anodize" value={scenario.anodizeShare} min={10} max={50} unit=" %" onChange={(v) => set("anodizeShare", v)} />
          <Lever label="Profile sent to powder" value={scenario.powderShare} min={5} max={30} unit=" %" onChange={(v) => set("powderShare", v)} />
          <Lever label="Rolled coil sent to foil" value={scenario.foilShare} min={20} max={70} unit=" %" onChange={(v) => set("foilShare", v)} />
          <button type="button" onClick={() => setScenario(defaultAsasScenario)} className={`${buttonBase} bg-surface text-muted hover:border-foreground hover:text-foreground`}>
            Reset scenario
          </button>
        </div>
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat value={t(plan.kpis.billetT)} label={`billet cast · plan ${t(dayTonnes(capacity.billetKt))}/day`} />
            <Stat value={t(plan.kpis.profileT)} label="profile extruded" />
            <Stat value={`${Math.round(plan.kpis.pressUtil * 100)}%`} label="press time extruding" />
            <Stat value={`${plan.kpis.dieChanges}`} label="die changes" />
            <Stat value={`${(plan.kpis.starvedPressMin / 60).toFixed(1)} h`} label="press-hours without billet" accent={plan.kpis.starvedPressMin > 60} />
            <Stat value={t(plan.kpis.anodizeT)} label="anodized" />
            <Stat value={t(plan.kpis.powderT)} label="powder coated" />
            <Stat value={t(plan.kpis.flatCastT)} label="flat coil cast" />
            <Stat value={t(plan.kpis.coldRollT)} label="cold rolled" />
            <Stat value={`${t(plan.kpis.foilT)} · ${t(plan.kpis.paintT)}`} label="foil · painted" />
            <Stat value={t(plan.kpis.returnsT)} label="returns to remelt" />
          </div>
          <p className="text-sm leading-relaxed text-faint">
            Day rates use the corporate capacity table already on this twin: billet and profile 130,000 t, anodize 40,000 t, powder 15,000 t, flat cast 240,000 t, cold roll 150,000 t, foil 120,000 t, paint 100,000 t, divided by 350 days. The 2024 sustainability report lists billet 100,000 t, profile 90,000 t, powder 15,000 t, composite 7.5 million m², and 400,000 m² covered. The extrusion facility page still lists profile at 75,000 t, powder at 25,000 t, and seven presses. The flat-rolled page lists 120,000 t of flat product, of which 45,000 t coated. PAE names eight Jumbo 3CM casters. The 2024 report says 45 MN presses were commissioned and does not say how many. Press cycle, billet mass, diameter mix, heat-treatment times, die-change time, and yields are planning assumptions.
          </p>
        </div>
      </div>
    </div>
  );
}
