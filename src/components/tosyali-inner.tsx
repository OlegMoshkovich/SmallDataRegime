"use client";

import type { TosyaliDay, TosyaliScenario } from "@/lib/tosyali-chain-sim";
import { ALG_DRI, ALG_MELT, FLAT_CAP, ISK_RATE, OSM_RATE, PIPE_CAP, TOYO_CAP } from "@/lib/tosyali-chain-sim";

export type TosyaliFacilityId =
  | "erp"
  | "logistics"
  | "scrap"
  | "pellet"
  | "dri"
  | "algeria"
  | "algalgav"
  | "iskenderun"
  | "flatmill"
  | "osmaniye"
  | "toyo"
  | "spain"
  | "solar"
  | "libya"
  | "senegal"
  | "customers";

type Box = { x: number; y: number; w: number; h: number };

export type InnerProcess = {
  id: string;
  name: string;
  sub: string;
  process: string;
  box: Box;
  control?: boolean;
  happens: string;
  inputs: string;
  outputs: string;
  rate?: (day: TosyaliDay) => string;
};

type InnerFlow = {
  id: string;
  points: [number, number][];
  label: string;
  color: string;
  amount?: (day: TosyaliDay) => number;
  ref?: number;
};

type InnerMap = {
  height: number;
  note: string;
  nodes: InnerProcess[];
  flows: InnerFlow[];
};

const ACCENT = "#FF5C00";
const INK = "#101010";
const LINE = "#bdb8b5";

const td = (v: number) => `${Math.round(v).toLocaleString()} t/d`;
const kt = (v: number) => `${(v / 1000).toFixed(v >= 100_000 ? 0 : 1)} kt`;

function card(id: string, name: string, sub: string, process: string, x: number, y: number, w: number, rest: Omit<InnerProcess, "id" | "name" | "sub" | "process" | "box">, h = 118): InnerProcess {
  return { id, name, sub, process, box: { x, y, w, h }, ...rest };
}

function bar(id: string, name: string, sub: string, happens: string, inputs: string, outputs: string): InnerProcess {
  return {
    id,
    name,
    sub,
    process: "",
    box: { x: 16, y: 14, w: 1208, h: 36 },
    control: true,
    happens,
    inputs,
    outputs,
  };
}

function link(id: string, points: [number, number][], label: string, color: string, amount?: (day: TosyaliDay) => number, ref?: number): InnerFlow {
  return { id, points, label, color, amount, ref };
}

const maps: Record<TosyaliFacilityId, InnerMap> = {
  erp: {
    height: 280,
    note: "Orders, capacity, and stock become one monthly envelope. Each works then plans heats, casts, and campaigns inside it.",
    nodes: [
      bar("erp-sap", "SAP S/4HANA · group record", "production planning · variant pricing · quality records", "SAP S/4HANA went live at the start of 2023. It holds the order book, inventory, and the quality record the monthly plan is built from.", "Orders, stock, and quality records from every works", "One group record for the monthly envelope"),
      card("erp-orders", "Sales orders", "coil · bar · pipe · coating", "order book", 40, 110, 250, {
        happens: "Domestic and export orders are read by product: hot band, cold, galvanized, and tin sheet, bar, rebar, wire rod, and pipe.",
        inputs: "Customer orders from Türkiye, Algeria, and Spain",
        outputs: "The finishing and export mix",
      }),
      card("erp-stock", "Capacity and stock", "every works", "rate · stock", 360, 110, 250, {
        happens: "Site capacities and stock at every works set what the monthly rate can actually be.",
        inputs: "Melt capacity, yard cover, and finished stock",
        outputs: "A feasible rate for İskenderun, Osmaniye, and Algeria",
      }),
      card("erp-envelope", "Monthly envelope", "S&OP", "rate · mix", 680, 110, 250, {
        happens: "S&OP turns orders, capacity, and stock into one envelope: melt rate per site, DRI share, and the finishing and export mix.",
        inputs: "Orders, capacities, and stock",
        outputs: "Melt rate per site, DRI share, finishing and export mix",
      }),
      card("erp-works", "Works plans", "heats · casts · campaigns", "inside the envelope", 1000, 110, 200, {
        happens: "Each works plans its own heats, casts, and campaigns inside the envelope. Exceptions come back when a yard gets thin.",
        inputs: "The monthly envelope",
        outputs: "Heat lists, cast sequences, and campaigns",
      }),
    ],
    flows: [
      link("erp-a", [[290, 169], [360, 169]], "orders", INK),
      link("erp-b", [[610, 169], [680, 169]], "cover", INK),
      link("erp-c", [[930, 169], [1000, 169]], "envelope", ACCENT),
    ],
  },
  logistics: {
    height: 380,
    note: "The desk calls off scrap, pellet, and finished dispatch against the envelope, and watches days of scrap cover.",
    nodes: [
      bar("log-desk", "Raw-material and shipping desk", "weekly call-offs against the melt plan", "A held cargo does not stop the EAFs at once. The yard is drawn down, and only then is the charge cut.", "Melt plan, yard cover, finishing orders", "Daily receipts and dispatch"),
      card("log-scrap", "Scrap nominations", "Türkiye yards", "vessels", 40, 96, 250, {
        happens: "Scrap vessels are nominated for the Turkish yards against the melt plan.",
        inputs: "Melt plan and yard cover",
        outputs: "Scrap cargoes for İskenderun and Osmaniye",
        rate: (d) => (d.scrapIn ? `${Math.round(d.scrapIn).toLocaleString()} t in` : "cargoes held"),
      }),
      card("log-pellet", "Pellet and ore", "Algeria DRI", "feed", 40, 230, 250, {
        happens: "Pellet and ore feed is called off for the Algeria DRI modules.",
        inputs: "DRI plan",
        outputs: "Pellet feed into the Algeria yard",
        rate: (d) => td(d.pelletIn),
      }),
      card("log-yards", "Yard receipts", "scrap and pellet", "days of cover", 420, 160, 280, {
        happens: "Receipts land in the scrap and pellet yards. Cover under a few days is the signal back to this desk.",
        inputs: "Scrap cargoes and pellet feed",
        outputs: "Stock the meltshops can draw",
        rate: (d) => `scrap ${kt(d.scrapStock)}`,
      }),
      card("log-ship", "Dispatch", "coil · bar · pipe", "including EU exports", 860, 160, 300, {
        happens: "Coil, bar, and pipe are shipped against the order book, including EU sheet exports from Algeria.",
        inputs: "Finished steel at each works",
        outputs: "Deliveries",
        rate: (d) => td(d.shipped),
      }),
    ],
    flows: [
      link("log-a", [[290, 155], [420, 200]], "scrap", INK, (d) => d.scrapIn, 30000),
      link("log-b", [[290, 289], [420, 250]], "pellet", INK, (d) => d.pelletIn, ALG_DRI * 1.45),
      link("log-c", [[700, 219], [860, 219]], "dispatch", INK, (d) => d.shipped, 20000),
    ],
  },
  pellet: {
    height: 300,
    note: "Iron ore is held and made into pellets, then conveyed to the MIDREX shafts.",
    nodes: [
      bar("pel-ctl", "Pellet plant control · yard · LIMS", "steady feed for the DRI modules", "A pellet shortfall shows up as a slower shaft, then as less hot DRI at the EAF.", "Ore receipts and shaft demand", "Pellet release to the modules"),
      card("pel-ore", "Ore receipt", "iron ore", "in", 48, 120, 240, {
        happens: "Iron ore and pellet feed are received for the DRI route.",
        inputs: "Ore and pellet feed",
        outputs: "Feed for the pellet plant",
      }),
      card("pel-plant", "Pellet plant", "ore to pellet", "pellet", 368, 120, 240, {
        happens: "Ore is formed into pellets so the reduction shafts get an even feed that gas can pass through.",
        inputs: "Iron ore",
        outputs: "Pellets",
        rate: (d) => td(d.pelletIn),
      }),
      card("pel-stock", "Pellet stock", "ahead of the shafts", "buffer", 688, 120, 240, {
        happens: "Pellet stock is what keeps the MIDREX modules on a steady feed.",
        inputs: "Pellets from the plant",
        outputs: "Feed released to the shafts",
        rate: (d) => `stock ${kt(d.pelletStock)}`,
      }),
      card("pel-conv", "Conveying", "to the DRI modules", "pellets out", 1000, 120, 192, {
        happens: "Pellets are conveyed to the MIDREX modules.",
        inputs: "Pellets from stock",
        outputs: "Pellet feed for the shafts",
        rate: (d) => td(d.dri * 1.45),
      }),
    ],
    flows: [
      link("pel-a", [[288, 179], [368, 179]], "ore", INK, (d) => d.pelletIn, ALG_DRI * 1.45),
      link("pel-b", [[608, 179], [688, 179]], "pellet", INK, (d) => d.pelletIn, ALG_DRI * 1.45),
      link("pel-c", [[928, 179], [1000, 179]], "to shafts", ACCENT, (d) => d.dri * 1.45, ALG_DRI * 1.45),
    ],
  },
  dri: {
    height: 390,
    note: "Pellets and reducing gas pass through the MIDREX shafts. Hot DRI is conveyed to the Algeria EAF and held only briefly.",
    nodes: [
      bar("dri-ctl", "MIDREX Level 2 · Paul Wurth", "shaft rate and hot-DRI handling", "Module 2 produced 2.43 million tonnes in 2025. When the shaft slows, the meltshop raises the scrap share.", "Pellet feed, gas, and EAF demand", "Hot DRI discharge"),
      card("dri-pellet", "Pellet feed", "from the pellet plant", "pellets", 40, 118, 200, {
        happens: "Pellets arrive from the Algeria pellet plant as the shaft feed.",
        inputs: "Pellets",
        outputs: "Charged pellets",
        rate: (d) => td(d.dri * 1.45),
      }),
      card("dri-gas", "Reducing gas", "reformed natural gas", "gas", 40, 250, 200, {
        happens: "MIDREX reduces the pellets with reformed natural gas, without melting the iron.",
        inputs: "Natural gas",
        outputs: "Reducing gas to the shafts",
      }),
      card("dri-shaft", "MIDREX shafts", "Paul Wurth", "shaft · gas", 360, 168, 230, {
        happens: "The shafts turn pellets into DRI. The planning rate is taken from the 2025 module-2 output.",
        inputs: "Pellets and reducing gas",
        outputs: "DRI",
        rate: (d) => (d.dri ? td(d.dri) : "slowed"),
      }),
      card("dri-hot", "Hot DRI", "conveyed, not stocked long", "hot DRI", 680, 168, 230, {
        happens: "Hot DRI is conveyed into the EAF. It is held only briefly.",
        inputs: "DRI from the shafts",
        outputs: "Hot DRI for the Algeria EAF",
        rate: (d) => td(d.dri),
      }),
      card("dri-stock", "DRI stock", "short shaft upset", "buffer", 1000, 168, 192, {
        happens: "A short stock covers a brief shaft upset. If it runs thin, the EAF waits on the next discharge.",
        inputs: "Hot DRI",
        outputs: "DRI the EAF can draw",
        rate: (d) => `stock ${kt(d.driStock)}`,
      }),
    ],
    flows: [
      link("dri-a", [[240, 177], [360, 200]], "pellet", INK, (d) => d.dri * 1.45, ALG_DRI * 1.45),
      link("dri-b", [[240, 309], [360, 254]], "gas", INK),
      link("dri-c", [[590, 227], [680, 227]], "DRI", ACCENT, (d) => d.dri, ALG_DRI),
      link("dri-d", [[910, 227], [1000, 227]], "hot DRI", ACCENT, (d) => d.dri, ALG_DRI),
    ],
  },
  algeria: {
    height: 430,
    note: "The EAF is charged with hot DRI and scrap. Ladle furnaces trim the heat, then long and flat mills roll it.",
    nodes: [
      bar("alg-ctl", "Meltshop Level 2 · caster and mill control", "charge mix sets yield, kWh/t, and chemistry", "EU exports of finished sheet started from this works in 2026. The charge mix is hot DRI and scrap.", "Hot DRI, scrap, power, and the finishing book", "Long products and hot-rolled coil"),
      card("alg-dri", "Hot DRI", "from MIDREX", "DRI", 36, 96, 180, {
        happens: "Hot DRI is the virgin share of the Algeria charge.",
        inputs: "Hot DRI from the shafts",
        outputs: "DRI to the EAF",
        rate: (d) => td(d.dri),
      }),
      card("alg-scrap", "Scrap", "balance of the charge", "scrap", 36, 250, 180, {
        happens: "Scrap makes up the rest of the charge. If the shaft slows, this share rises.",
        inputs: "Scrap",
        outputs: "Scrap to the EAF",
      }),
      card("alg-eaf", "Algeria EAF", "DRI-EAF", "EAF", 280, 168, 190, {
        happens: "The furnace melts hot DRI and scrap. The mix sets metallic yield, power use, and chemistry.",
        inputs: "Hot DRI, scrap, power",
        outputs: "Liquid steel",
        rate: (d) => td(d.algSteel),
      }),
      card("alg-lf", "Ladle furnaces", "chemistry and temperature", "ladle", 530, 168, 190, {
        happens: "Ladle furnaces trim the heat before casting.",
        inputs: "Liquid steel",
        outputs: "Steel ready to cast",
      }),
      card("alg-cast", "Casting", "long and flat feed", "cast", 780, 168, 180, {
        happens: "The cast steel is the feed for the long and flat mills.",
        inputs: "Refined steel",
        outputs: "Cast feed for the mills",
      }),
      card("alg-long", "Long rolling", "long products", "roll", 1020, 96, 184, {
        happens: "The long mill rolls merchant products from the Algeria works.",
        inputs: "Cast feed",
        outputs: "Long products",
      }),
      card("alg-flat", "Flat rolling", "hot-rolled coil", "roll", 1020, 250, 184, {
        happens: "The flat mill rolls hot-rolled coil. Part of that coil goes on to galvanizing.",
        inputs: "Cast feed",
        outputs: "Hot-rolled coil",
        rate: (d) => td(d.algCoil),
      }),
    ],
    flows: [
      link("alg-a", [[216, 155], [280, 200]], "hot DRI", ACCENT, (d) => d.dri, ALG_DRI),
      link("alg-b", [[216, 309], [280, 250]], "scrap", INK, (d) => d.algSteel, ALG_MELT),
      link("alg-c", [[470, 227], [530, 227]], "steel", ACCENT, (d) => d.algSteel, ALG_MELT),
      link("alg-d", [[720, 227], [780, 227]], "heat", ACCENT, (d) => d.algSteel, ALG_MELT),
      link("alg-e", [[960, 200], [1020, 155]], "longs", INK, (d) => d.algSteel, ALG_MELT),
      link("alg-f", [[960, 250], [1020, 309]], "coil", INK, (d) => d.algCoil, ALG_MELT),
    ],
  },
  algalgav: {
    height: 300,
    note: "Coil from the Algeria mills is galvanized against the export book. When the line stops, more uncoated coil ships.",
    nodes: [
      bar("gal-ctl", "Coating Level 2 · quality · ERP shipping", "line started 2026", "The line pulls coil against the export book, including EU sheet.", "Substrate from the Algeria mills", "Galvanized sheet"),
      card("gal-in", "Mill coil", "cold or hot substrate", "coil", 48, 120, 240, {
        happens: "The galvanizing line takes cold or hot substrate from the Algeria mills.",
        inputs: "Coil from the Algeria mills",
        outputs: "Substrate for the line",
        rate: (d) => td(d.algCoil),
      }),
      card("gal-line", "Galvanizing line", "zinc coating", "galv", 368, 120, 250, {
        happens: "The line coats the sheet so the finished surface resists corrosion. It started in 2026.",
        inputs: "Mill substrate",
        outputs: "Galvanized sheet",
        rate: (d) => td(d.algGalv),
      }),
      card("gal-store", "Finished-coil store", "before dispatch", "coil store", 698, 120, 230, {
        happens: "Finished coil waits in store before it is prepared for export.",
        inputs: "Galvanized coil",
        outputs: "Coil ready to ship",
      }),
      card("gal-exp", "Export preparation", "EU export book", "export", 1000, 120, 192, {
        happens: "Export preparation releases galvanized sheet, including the EU book. If the line stops, Algeria ships more uncoated coil.",
        inputs: "Finished coil and the export book",
        outputs: "Galvanized sheet for dispatch",
        rate: (d) => td(d.algGalv),
      }),
    ],
    flows: [
      link("gal-a", [[288, 179], [368, 179]], "coil", INK, (d) => d.algCoil, ALG_MELT),
      link("gal-b", [[618, 179], [698, 179]], "galv coil", ACCENT, (d) => d.algGalv, ALG_MELT),
      link("gal-c", [[928, 179], [1000, 179]], "export", INK, (d) => d.algGalv, ALG_MELT),
    ],
  },
  scrap: {
    height: 390,
    note: "Imported and domestic scrap is sorted and graded, then held in bays for İskenderun and Osmaniye.",
    nodes: [
      bar("scr-ctl", "Scrap-yard management · ERP purchasing", "days of melt cover", "Cover under a few days is the signal back to the raw-material desk. The yard feeds both Turkish melt routes.", "Scrap cargoes against the melt plan", "Graded scrap to the furnaces"),
      card("scr-imp", "Imported scrap", "cargoes", "scrap", 40, 110, 220, {
        happens: "Imported scrap arrives against the melt plan.",
        inputs: "Scrap vessels",
        outputs: "Scrap to sorting",
        rate: (d) => (d.scrapIn ? `${Math.round(d.scrapIn).toLocaleString()} t in` : "no receipts"),
      }),
      card("scr-dom", "Domestic scrap", "local receipts", "scrap", 40, 242, 220, {
        happens: "Domestic scrap is received into the same yards.",
        inputs: "Domestic scrap",
        outputs: "Scrap to sorting",
      }),
      card("scr-grade", "Sorting and grading", "by grade", "grade", 360, 168, 240, {
        happens: "Scrap is sorted and graded before it is charged. Grade is what the furnaces can melt to the order.",
        inputs: "Imported and domestic scrap",
        outputs: "Graded scrap",
      }),
      card("scr-isk", "İskenderun bay", "Quantum furnaces", "bay", 720, 110, 230, {
        happens: "Graded scrap for the İskenderun Quantum furnaces is held in its own bay.",
        inputs: "Graded scrap",
        outputs: "Scrap to Quantum",
        rate: (d) => td(d.iskSteel),
      }),
      card("scr-osm", "Osmaniye bay", "long-product melt", "bay", 720, 242, 230, {
        happens: "Graded scrap for Osmaniye is held separately from the flat-works bay.",
        inputs: "Graded scrap",
        outputs: "Scrap to Osmaniye",
        rate: (d) => td(d.osmSteel),
      }),
      card("scr-cover", "Yard cover", "days of melt", "buffer", 1010, 168, 190, {
        happens: "The yard is counted in days of melt cover for both Turkish works.",
        inputs: "Receipts and melt draw",
        outputs: "Cover the desk watches",
        rate: (d) => `stock ${kt(d.scrapStock)}`,
      }),
    ],
    flows: [
      link("scr-a", [[260, 169], [360, 210]], "imported", INK, (d) => d.scrapIn, 30000),
      link("scr-b", [[260, 301], [360, 250]], "domestic", INK),
      link("scr-c", [[600, 210], [720, 169]], "to Quantum", INK, (d) => d.iskSteel, ISK_RATE),
      link("scr-d", [[600, 250], [720, 301]], "to Osmaniye", INK, (d) => d.osmSteel, OSM_RATE),
      link("scr-e", [[950, 169], [1010, 210]], "", INK),
      link("scr-f", [[950, 301], [1010, 250]], "", INK),
    ],
  },
  iskenderun: {
    height: 300,
    note: "Quantum furnaces melt scrap. The caster cuts slabs. A caster stop leaves liquid steel with nowhere to go.",
    nodes: [
      bar("isk-ctl", "Primetals Level 2 · charging · oxygen", "flat works commissioned 2023 · 4 Mt/y rated", "The Quantum furnaces set the flat-works rate. Charging and oxygen injection sit on the same Level 2.", "Graded scrap, power, oxygen", "Slabs for the flat mill"),
      card("isk-scrap", "Scrap charge", "from the yard bay", "scrap", 40, 120, 210, {
        happens: "Graded scrap is charged to the Quantum furnaces.",
        inputs: "Scrap from the İskenderun bay",
        outputs: "The furnace charge",
        rate: (d) => td(d.iskSteel),
      }),
      card("isk-eaf", "Quantum furnaces", "arc furnaces", "EAF · oxygen", 330, 120, 230, {
        happens: "Quantum arc furnaces melt the scrap. This flat works is rated at 4 million tonnes a year.",
        inputs: "Scrap, power, oxygen",
        outputs: "Liquid steel",
        rate: (d) => td(d.iskSteel),
      }),
      card("isk-cast", "Caster", "cuts slabs", "slab", 640, 120, 220, {
        happens: "The caster cuts slabs. If it stops, liquid steel has nowhere to go and the slab yard stops filling.",
        inputs: "Liquid steel",
        outputs: "Slabs",
        rate: (d) => (d.slab ? td(d.slab) : "stopped"),
      }),
      card("isk-slab", "Slabs out", "to the flat mill", "slab yard", 940, 120, 240, {
        happens: "Slabs leave for the İskenderun flat mill. The yard between caster and mill is what fills if the mill stops.",
        inputs: "Slabs from the caster",
        outputs: "Slabs for reheating and rolling",
        rate: (d) => `yard ${kt(d.slabStock)}`,
      }),
    ],
    flows: [
      link("isk-a", [[250, 179], [330, 179]], "scrap", INK, (d) => d.iskSteel, ISK_RATE),
      link("isk-b", [[560, 179], [640, 179]], "liquid steel", ACCENT, (d) => d.iskSteel, ISK_RATE),
      link("isk-c", [[860, 179], [940, 179]], "slab", ACCENT, (d) => d.slab, ISK_RATE),
    ],
  },
  flatmill: {
    height: 300,
    note: "Slabs are reheated and rolled on the hot strip mill. A mill stop fills the slab yard, because the furnaces cannot simply pause.",
    nodes: [
      bar("flt-ctl", "Mill Level 2 · rolling MES", "pulls slabs against the flat book", "The mill pulls slabs against the flat book. Hot coil then goes to Toyo, the Spain pipe mill, or dispatch.", "Slabs from the caster", "Hot-rolled coil"),
      card("flt-yard", "Slab yard", "between caster and mill", "buffer", 36, 120, 200, {
        happens: "The slab yard is the buffer. A mill stop fills it.",
        inputs: "Slabs from the caster",
        outputs: "Slabs to reheat",
        rate: (d) => `yard ${kt(d.slabStock)}`,
      }),
      card("flt-heat", "Reheat", "slabs to rolling temperature", "reheat", 292, 120, 200, {
        happens: "Slabs are reheated before the hot strip mill.",
        inputs: "Slabs from the yard",
        outputs: "Hot slabs",
        rate: (d) => (d.flatCoil ? td(d.flatCoil) : "caster stopped"),
      }),
      card("flt-mill", "Hot strip mill", "stands", "stands", 548, 120, 220, {
        happens: "The stands roll the slab into strip. This is the flat-works finishing rate.",
        inputs: "Reheated slabs",
        outputs: "Hot strip",
        rate: (d) => td(d.flatCoil),
      }),
      card("flt-coil", "Coil", "hot-rolled", "coil", 824, 120, 170, {
        happens: "Strip is wound as hot-rolled coil.",
        inputs: "Hot strip",
        outputs: "Hot-rolled coil",
        rate: (d) => td(d.flatCoil),
      }),
      card("flt-store", "Coil store", "Toyo · pipe · dispatch", "store", 1050, 120, 154, {
        happens: "The coil store feeds Toyo, the Spain pipe mill, and dispatch of hot band.",
        inputs: "Hot-rolled coil",
        outputs: "Coil to finishing and dispatch",
        rate: (d) => `stock ${kt(d.coilStock)}`,
      }),
    ],
    flows: [
      link("flt-a", [[236, 179], [292, 179]], "slab", ACCENT, (d) => d.flatCoil, FLAT_CAP),
      link("flt-b", [[492, 179], [548, 179]], "hot slab", INK, (d) => d.flatCoil, FLAT_CAP),
      link("flt-c", [[768, 179], [824, 179]], "strip", INK, (d) => d.flatCoil, FLAT_CAP),
      link("flt-d", [[994, 179], [1050, 179]], "coil", INK, (d) => d.flatCoil, FLAT_CAP),
    ],
  },
  osmaniye: {
    height: 430,
    note: "Osmaniye melts and rolls long products. Sarıseki runs three ladle furnaces and a seven-strand caster.",
    nodes: [
      bar("osm-ctl", "SMS Level 2 · ladle control · long-product MES", "electrode regulation · temperature · slice-by-slice quality", "Sarıseki runs SMS Level 2 on three ladle furnaces and a seven-strand caster.", "Scrap and power", "Bar, rebar, wire rod, and pipe feedstock"),
      card("osm-scrap", "Scrap charge", "from the Osmaniye bay", "scrap", 36, 168, 180, {
        happens: "Graded scrap is charged for the long-product melt.",
        inputs: "Scrap from the Osmaniye bay",
        outputs: "The melt charge",
        rate: (d) => td(d.osmSteel),
      }),
      card("osm-melt", "Osmaniye melt", "long-product route", "EAF", 270, 168, 190, {
        happens: "Osmaniye melts scrap for bar, rebar, wire rod, and pipe feedstock.",
        inputs: "Scrap and power",
        outputs: "Liquid steel",
        rate: (d) => td(d.osmSteel),
      }),
      card("osm-lf", "Sarıseki ladles", "three ladle furnaces", "LF", 514, 168, 200, {
        happens: "Three ladle furnaces at Sarıseki reheat the steel and hit chemistry and temperature before casting.",
        inputs: "Liquid steel",
        outputs: "Steel ready to cast",
      }),
      card("osm-cast", "Seven-strand caster", "SMS Level 2", "strand", 768, 168, 200, {
        happens: "The seven-strand caster solidifies the heat into billet.",
        inputs: "Refined steel",
        outputs: "Billet",
      }),
      card("osm-billet", "Billet stock", "buffer", "billet", 1020, 96, 184, {
        happens: "Billet is the buffer between the caster and the long mills.",
        inputs: "Cast billet",
        outputs: "Billet to rolling",
        rate: (d) => `stock ${kt(d.billetStock)}`,
      }),
      card("osm-roll", "Long rolling", "bar · rebar · rod", "roll", 1020, 250, 184, {
        happens: "Long rolling makes merchant bar, rebar, and wire rod. Pipe feedstock also leaves this route.",
        inputs: "Billet",
        outputs: "Bar, rebar, wire rod, and pipe feedstock",
        rate: (d) => td(d.longs),
      }),
    ],
    flows: [
      link("osm-a", [[216, 227], [270, 227]], "scrap", INK, (d) => d.osmSteel, OSM_RATE),
      link("osm-b", [[460, 227], [514, 227]], "steel", ACCENT, (d) => d.osmSteel, OSM_RATE),
      link("osm-c", [[714, 227], [768, 227]], "heat", ACCENT, (d) => d.osmSteel, OSM_RATE),
      link("osm-d", [[968, 200], [1020, 155]], "billet", INK, (d) => d.osmSteel, OSM_RATE),
      link("osm-e", [[1112, 214], [1112, 250]], "to mill", INK, (d) => d.longs, OSM_RATE),
    ],
  },
  toyo: {
    height: 400,
    note: "Only the finished share of the flat book comes here. The rest ships as hot band.",
    nodes: [
      bar("toy-ctl", "Cold-mill and coating Level 2 · quality · MES", "Osmaniye finishing", "An outage stops coated sheet and leaves hot coil in the store. Hot band can still ship.", "Hot-rolled coil and the finishing share", "Cold-rolled, galvanized, and tinned sheet"),
      card("toy-in", "Hot-coil store", "from the flat mill", "coil", 36, 168, 190, {
        happens: "Hot-rolled coil waits here for the finished share of the flat book.",
        inputs: "Hot-rolled coil",
        outputs: "Coil to pickling",
        rate: (d) => `stock ${kt(d.coilStock)}`,
      }),
      card("toy-pickle", "Pickling", "scale removal", "pickle", 280, 168, 180, {
        happens: "Pickling removes oxide scale from the hot strip before cold rolling.",
        inputs: "Hot-rolled coil",
        outputs: "Clean strip",
      }),
      card("toy-cold", "Cold rolling", "thinner gauge", "mill", 514, 168, 190, {
        happens: "The cold mill rolls the strip to a thinner gauge and a smoother surface.",
        inputs: "Pickled strip",
        outputs: "Cold-rolled sheet",
        rate: (d) => (d.toyo ? td(d.toyo) : "outage"),
      }),
      card("toy-galv", "Galvanizing", "zinc coating", "coat", 780, 100, 200, {
        happens: "Galvanizing coats sheet for corrosion resistance.",
        inputs: "Cold-rolled sheet",
        outputs: "Galvanized sheet",
      }),
      card("toy-tin", "Tinplate", "tin coating", "coat", 780, 236, 200, {
        happens: "Tinplate is the tinned sheet from this finishing works.",
        inputs: "Cold-rolled sheet",
        outputs: "Tinned sheet",
      }),
      card("toy-out", "Finished store", "cold · galv · tin", "dispatch", 1040, 168, 164, {
        happens: "Finished sheet leaves for customers. An outage stops this store filling with coated product.",
        inputs: "Cold, galvanized, and tinned sheet",
        outputs: "Finished sheet",
        rate: (d) => (d.toyo ? td(d.toyo) : "outage"),
      }),
    ],
    flows: [
      link("toy-a", [[226, 227], [280, 227]], "hot coil", INK, (d) => d.toyo, TOYO_CAP),
      link("toy-b", [[460, 227], [514, 227]], "strip", INK, (d) => d.toyo, TOYO_CAP),
      link("toy-c", [[704, 200], [780, 159]], "galv", ACCENT, (d) => d.toyo, TOYO_CAP),
      link("toy-d", [[704, 250], [780, 295]], "tin", ACCENT, (d) => d.toyo, TOYO_CAP),
      link("toy-e", [[980, 159], [1040, 210]], "sheet", INK, (d) => d.toyo, TOYO_CAP),
      link("toy-f", [[980, 295], [1040, 245]], "sheet", INK, (d) => d.toyo, TOYO_CAP),
    ],
  },
  spain: {
    height: 300,
    note: "The spiral-pipe mill is separate from the Turkish and Algerian works. It pulls coil against its own pipe orders.",
    nodes: [
      bar("sp-ctl", "Pipe-mill control · ERP", "Spain mill", "This mill does not sit inside the Turkish or Algerian melt. It pulls coil against its own pipe orders.", "Coil or strip", "Spiral pipe"),
      card("sp-coil", "Coil feed", "ahead of the mill", "coil", 80, 120, 280, {
        happens: "Coil or strip is held ahead of the spiral mill.",
        inputs: "Coil for pipe",
        outputs: "Feed to the mill",
        rate: (d) => td(d.pipe),
      }),
      card("sp-mill", "Spiral-pipe mill", "coil to pipe", "spiral", 460, 120, 300, {
        happens: "The mill forms spiral pipe from coil or strip.",
        inputs: "Coil or strip",
        outputs: "Spiral pipe",
        rate: (d) => td(d.pipe),
      }),
      card("sp-out", "Pipe dispatch", "against pipe orders", "pipe", 860, 120, 280, {
        happens: "Pipe is dispatched against the mill's own orders.",
        inputs: "Spiral pipe",
        outputs: "Pipe to customers",
        rate: (d) => td(d.pipe),
      }),
    ],
    flows: [
      link("sp-a", [[360, 179], [460, 179]], "coil", INK, (d) => d.pipe, PIPE_CAP),
      link("sp-b", [[760, 179], [860, 179]], "pipe", INK, (d) => d.pipe, PIPE_CAP),
    ],
  },
  customers: {
    height: 400,
    note: "Deliveries from Türkiye, Algeria, and Spain. Those orders set the finishing share and, through S&OP, the melt rate.",
    nodes: [
      bar("cu-ctl", "ERP shipping · customer orders", "domestic and export", "Orders set the finishing share and the melt rate at each works.", "Finished steel", "Deliveries"),
      card("cu-flat", "Flat sheet", "hot band · cold · galv · tin", "coil", 48, 110, 260, {
        happens: "Flat deliveries include hot band, cold-rolled, galvanized, and tin sheet.",
        inputs: "Finished flat steel",
        outputs: "Sheet deliveries",
      }),
      card("cu-long", "Long products", "bar · rebar · wire rod", "bar", 48, 250, 260, {
        happens: "Long deliveries are merchant bar, rebar, and wire rod from Osmaniye and the Algeria long mill.",
        inputs: "Finished long products",
        outputs: "Bar and rod deliveries",
        rate: (d) => td(d.longs),
      }),
      card("cu-pipe", "Pipe and EU sheet", "Spain pipe · Algeria export", "pipe · export", 420, 168, 280, {
        happens: "Pipe comes from Spain. EU sheet exports started from the Algerian works.",
        inputs: "Spiral pipe and export sheet",
        outputs: "Pipe and export deliveries",
        rate: (d) => td(d.pipe),
      }),
      card("cu-book", "Order book", "sets the mix", "orders", 820, 168, 360, {
        happens: "The order book is what S&OP reads when it sets the finishing share and the melt rate.",
        inputs: "Customer demand",
        outputs: "The mix the works plan against",
        rate: (d) => td(d.shipped),
      }),
    ],
    flows: [
      link("cu-a", [[308, 169], [420, 210]], "sheet", INK, (d) => d.shipped, 20000),
      link("cu-b", [[308, 309], [420, 250]], "bar", INK, (d) => d.longs, OSM_RATE),
      link("cu-c", [[700, 227], [820, 227]], "orders", ACCENT, (d) => d.shipped, 20000),
    ],
  },
  solar: {
    height: 400,
    note: "Solar does not replace the grid. The planning problem is matching melt windows to solar output and the tariff.",
    nodes: [
      bar("sol-ctl", "Energy management · meltshop power control", "235 MWp in 2023 · path to 1.5 GWp by 2027", "Melt power is used as it is generated. A low solar day trims the twin's melt rate slightly while the grid covers the rest.", "Solar generation and grid power", "Power for the meltshops"),
      card("sol-roof", "Rooftop solar", "235 MWp", "solar", 60, 108, 250, {
        happens: "Rooftop solar reached 235 MWp in 2023, with a stated path to 1.5 GWp by 2027.",
        inputs: "Sun",
        outputs: "Solar power",
        rate: (d) => (d.solarFactor < 1 ? "below plan" : "on plan"),
      }),
      card("sol-grid", "Grid power", "Türkiye and Algeria", "grid", 60, 250, 250, {
        happens: "The grid covers the melt load that solar does not.",
        inputs: "Grid supply and the tariff",
        outputs: "Power for the EAFs",
      }),
      card("sol-match", "Melt windows", "against solar and tariff", "match", 460, 168, 280, {
        happens: "The planning job is matching melt windows to solar output and the tariff, not treating solar as a full replacement.",
        inputs: "Solar output, grid, tariff",
        outputs: "A melt window the furnaces can run",
      }),
      card("sol-eaf", "EAF load", "meltshops", "EAF", 880, 168, 280, {
        happens: "The EAFs draw the power. Solar and grid together feed that load.",
        inputs: "Matched power",
        outputs: "Melt power",
        rate: (d) => td(d.iskSteel + d.algSteel + d.osmSteel),
      }),
    ],
    flows: [
      link("sol-a", [[310, 167], [460, 210]], "solar", ACCENT),
      link("sol-b", [[310, 309], [460, 250]], "grid", INK),
      link("sol-c", [[740, 227], [880, 227]], "power", ACCENT, (d) => d.iskSteel + d.algSteel, ISK_RATE + ALG_MELT),
    ],
  },
  libya: {
    height: 300,
    note: "The Benghazi DRI complex is under construction. It makes no tonnes in this 60-day plan.",
    nodes: [
      bar("lib-ctl", "Project controls", "first steel targeted 2028", "Shown so the group chain is complete. It does not feed the EAFs inside this horizon.", "Construction and commissioning plan", "No tonnes yet"),
      card("lib-build", "Construction", "Benghazi", "project", 80, 120, 300, {
        happens: "The DRI complex at Benghazi is under construction.",
        inputs: "Project plan",
        outputs: "A plant still being built",
        rate: () => "not producing",
      }),
      card("lib-comm", "Commissioning plan", "before first steel", "project", 470, 120, 300, {
        happens: "Commissioning sits between construction and first production. First steel is targeted for 2028.",
        inputs: "The built complex",
        outputs: "A works ready to start",
        rate: () => "2028",
      }),
      card("lib-dri", "DRI complex", "not in this horizon", "DRI", 860, 120, 300, {
        happens: "Once it runs, this complex is a DRI route. In this 60-day plan it makes no tonnes and feeds no EAF.",
        inputs: "Future pellet and gas",
        outputs: "No DRI in this horizon",
        rate: () => "not producing",
      }),
    ],
    flows: [
      link("lib-a", [[380, 179], [470, 179]], "build", INK),
      link("lib-b", [[770, 179], [860, 179]], "start-up", INK),
    ],
  },
  senegal: {
    height: 300,
    note: "A rebar and wire-rod project designed for 750 thousand tonnes a year. It is not part of the running balance.",
    nodes: [
      bar("sen-ctl", "Project controls", "design rate 750 kt/y", "A designed long-product works, not part of the running 60-day balance.", "Project plan", "No tonnes yet"),
      card("sen-plan", "Project plan", "Senegal mill", "project", 60, 120, 260, {
        happens: "The Senegal mill is still a project. It makes no tonnes in this horizon.",
        inputs: "Project plan",
        outputs: "The designed works",
        rate: () => "not producing",
      }),
      card("sen-rebar", "Rebar mill", "designed route", "rebar", 400, 120, 260, {
        happens: "The project is designed to make rebar.",
        inputs: "Future billet",
        outputs: "No rebar in this horizon",
      }),
      card("sen-rod", "Wire-rod mill", "designed route", "rod", 740, 120, 260, {
        happens: "The project is also designed to make wire rod.",
        inputs: "Future billet",
        outputs: "No wire rod in this horizon",
      }),
      card("sen-rate", "Design rate", "750 kt/y", "design", 1060, 120, 140, {
        happens: "The design rate is 750 thousand tonnes a year. That rate is not in the running plan.",
        inputs: "Project design",
        outputs: "No tonnes in this horizon",
        rate: () => "750 kt/y design",
      }),
    ],
    flows: [
      link("sen-a", [[320, 179], [400, 179]], "design", INK),
      link("sen-b", [[660, 179], [740, 179]], "design", INK),
      link("sen-c", [[1000, 179], [1060, 179]], "rate", INK),
    ],
  },
};

export function innerMap(id: TosyaliFacilityId) {
  return maps[id];
}

export function innerProcess(id: TosyaliFacilityId, processId: string) {
  return maps[id].nodes.find((n) => n.id === processId) ?? null;
}

function pathLength(points: [number, number][]) {
  return points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
}

function along(points: [number, number][], f: number): [number, number] {
  const segs = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let left = f * segs.reduce((a, b) => a + b, 0);
  for (let i = 0; i < segs.length; i += 1) {
    if (left <= segs[i]) {
      const k = segs[i] ? left / segs[i] : 0;
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * k, points[i][1] + (points[i + 1][1] - points[i][1]) * k];
    }
    left -= segs[i];
  }
  return points[points.length - 1];
}

const FLOW_PX_PER_DAY = 64;
const FLOW_DOT_SPACING = 10;

export function TosyaliInnerDiagram({
  facilityId,
  facilityName,
  day,
  t,
  selected,
  onSelect,
}: {
  facilityId: TosyaliFacilityId;
  facilityName: string;
  day: TosyaliDay;
  t: number;
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  const map = maps[facilityId];
  const marker = `tct-inner-${facilityId}`;
  return (
    <div className="min-w-0 max-w-full overflow-x-auto border border-line bg-[#f9f9f9]">
      <svg viewBox={`0 0 1240 ${map.height}`} className="block h-auto w-full min-w-[64rem]" role="img" aria-label={`Processes inside ${facilityName}`}>
        <defs>
          <marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="#8a8582" />
          </marker>
        </defs>
        {map.nodes
          .filter((n) => n.control)
          .map((n) => {
            const on = selected === n.id;
            return (
              <g key={n.id} className="cursor-pointer" onClick={() => onSelect(on ? null : n.id)}>
                <rect x={n.box.x} y={n.box.y} width={n.box.w} height={n.box.h} fill={on ? "#fff1e8" : "#ffffff"} stroke={ACCENT} strokeWidth={on ? 1.8 : 1} />
                <text x={n.box.x + 12} y={n.box.y + 16} className="fill-accent font-mono text-[10px] uppercase">
                  {n.name}
                </text>
                <text x={n.box.x + 12} y={n.box.y + 29} className="fill-muted font-mono text-[9px]">
                  {n.sub}
                </text>
              </g>
            );
          })}
        <path d="M16,62 H1224" stroke={ACCENT} strokeDasharray="3 3" opacity={0.28} />
        {map.nodes
          .filter((n) => !n.control && n.box.y <= 180)
          .map((n) => (
            <path key={`drop-${n.id}`} d={`M${n.box.x + n.box.w / 2},62 V${n.box.y}`} stroke={ACCENT} strokeDasharray="3 3" opacity={0.35} />
          ))}
        {map.flows.map((f) => (
          <polyline key={f.id} points={f.points.map((p) => p.join(",")).join(" ")} fill="none" stroke="#8a8582" strokeWidth={1.2} markerEnd={`url(#${marker})`} />
        ))}
        {map.flows.map((f) => {
          if (!f.amount || !f.ref) return null;
          const amount = f.amount(day);
          const length = pathLength(f.points);
          const n = amount <= 1 ? 0 : Math.max(1, Math.round((amount / f.ref) * (length / FLOW_DOT_SPACING)));
          return Array.from({ length: n }, (_, i) => {
            const [x, y] = along(f.points, ((t * FLOW_PX_PER_DAY) / length + i / n) % 1);
            return <circle key={`${f.id}-${i}`} cx={x} cy={y} r={2.6} fill={f.color} />;
          });
        })}
        {map.nodes
          .filter((n) => !n.control)
          .map((n) => {
            const on = selected === n.id;
            const rate = n.rate?.(day) ?? "";
            return (
              <g key={n.id} className="cursor-pointer" onClick={() => onSelect(on ? null : n.id)}>
                <rect x={n.box.x} y={n.box.y} width={n.box.w} height={n.box.h} fill={on ? INK : "#ffffff"} stroke={on ? INK : LINE} strokeWidth={1} />
                <text x={n.box.x + 10} y={n.box.y + 20} className={`text-[12px] ${on ? "fill-white" : "fill-foreground"}`}>
                  {n.name}
                </text>
                <text x={n.box.x + 10} y={n.box.y + 36} className={`font-mono text-[8.5px] ${on ? "fill-white/70" : "fill-muted"}`}>
                  {n.sub}
                </text>
                <text x={n.box.x + 10} y={n.box.y + 54} className={`font-mono text-[8px] uppercase ${on ? "fill-white/60" : "fill-muted"}`}>
                  {n.process}
                </text>
                {rate ? (
                  <text x={n.box.x + 10} y={n.box.y + 76} className={`font-mono text-[10px] ${on ? "fill-white" : "fill-accent"}`}>
                    {rate}
                  </text>
                ) : null}
              </g>
            );
          })}
        {map.flows
          .filter((f) => f.label)
          .map((f) => {
            const [x, y] = along(f.points, 0.5);
            const horizontal = Math.abs(f.points[0][1] - f.points[f.points.length - 1][1]) < 8;
            return (
              <text key={`l-${f.id}`} x={x} y={y + (horizontal ? -8 : 12)} textAnchor="middle" className="fill-muted font-mono text-[7px] uppercase">
                {f.label}
              </text>
            );
          })}
      </svg>
    </div>
  );
}
