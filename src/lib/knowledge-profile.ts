import {
  knowledgeKindOrder,
  nodeById,
  weightProfiles,
  type OntologyNode,
  type WeightProfile,
} from "@/lib/knowledge-ontology";

type Tilt = Partial<WeightProfile>;

const specialtyTilts: { pattern: RegExp; tilt: Tilt }[] = [
  { pattern: /\btheor|abstract|axiomat|foundational\b/i, tilt: { conceptual: 6, metacognitive: 2, procedural: -4, tacit: -2, episodic: -2 } },
  { pattern: /\bapplied|practical|practice\b/i, tilt: { procedural: 5, episodic: 2, conceptual: -4, metacognitive: -3 } },
  { pattern: /\bcomputational|informatics|simulation|modeling\b/i, tilt: { procedural: 4, conceptual: 3, tacit: -3, propositional: -2, episodic: -2 } },
  { pattern: /\bresearch|method|epistemol/i, tilt: { metacognitive: 4, conceptual: 2, procedural: -3, propositional: -3 } },
  { pattern: /\bclinical|patient|diagnos|therap(y|ist|eutic)\b/i, tilt: { tacit: 4, episodic: 4, procedural: 2, propositional: -4, conceptual: -4, metacognitive: -2 } },
  { pattern: /\bsurger(y|ical)|operat(ive|ions room)|anesthe|orthop|interventional\b/i, tilt: { tacit: 6, procedural: 4, episodic: 2, conceptual: -6, propositional: -4, metacognitive: -2 } },
  { pattern: /\bimaging|radiol|patholog|microsc/i, tilt: { tacit: 4, episodic: 3, propositional: -3, phronetic: -2, metacognitive: -2 } },
  { pattern: /\bhistor|ancient|medieval|early modern|classical|archaeol/i, tilt: { propositional: 4, episodic: 4, conceptual: -2, procedural: -4, tacit: -2 } },
  { pattern: /\bregional|area studies|sinology|egyptol|assyriol/i, tilt: { propositional: 3, episodic: 3, tacit: 2, procedural: -4, metacognitive: -2, conceptual: -2 } },
  { pattern: /\bethic|ethical/i, tilt: { phronetic: 6, metacognitive: 3, propositional: -4, procedural: -3, conceptual: -2 } },
  { pattern: /\bpolicy|policymak|governance\b/i, tilt: { phronetic: 4, conceptual: 2, metacognitive: 2, procedural: -4, propositional: -2, tacit: -2 } },
  { pattern: /\bpolitical theory|philosoph(y|ical) of\b/i, tilt: { conceptual: 4, metacognitive: 4, phronetic: 2, procedural: -6, episodic: -2, tacit: -2 } },
  { pattern: /\blitigation|trial|advocacy|judic(iary|ial)|civil & tort|tort\b/i, tilt: { phronetic: 5, episodic: 3, propositional: -3, procedural: -3, tacit: -2 } },
  { pattern: /\bcontract|transactional|securities|corporate &|due diligence\b/i, tilt: { procedural: 5, propositional: 3, phronetic: -4, episodic: -2, tacit: -2 } },
  { pattern: /\bcriminal\b/i, tilt: { phronetic: 3, episodic: 3, tacit: 2, propositional: -4, conceptual: -2, metacognitive: -2 } },
  { pattern: /\bstrategy|negotiat|diploma(cy|tic)|conflict resolution|peacebuild/i, tilt: { phronetic: 5, metacognitive: 2, propositional: -3, procedural: -2, conceptual: -2 } },
  { pattern: /\bleadership|management|change manage|organ(izational|isational) behav/i, tilt: { phronetic: 4, tacit: 3, episodic: 2, propositional: -4, conceptual: -3, procedural: -2 } },
  { pattern: /\bdesign|painting|sculpture|drawing|printmaking|installation|ceramic|textile|jewel|fashion|architecture\b/i, tilt: { tacit: 5, procedural: 3, episodic: 1, propositional: -4, conceptual: -3, metacognitive: -2 } },
  { pattern: /\bperformance|theatre|theater|dance|acting|directing\b/i, tilt: { tacit: 6, phronetic: 2, episodic: 2, propositional: -5, conceptual: -3, procedural: -2 } },
  { pattern: /\bmusic(al)? performance|composition|conducting|songwrit/i, tilt: { tacit: 5, conceptual: 2, episodic: 1, propositional: -4, procedural: -2, metacognitive: -2 } },
  { pattern: /\bengineer|construction|manufactur|fabric|metallurg|machining\b/i, tilt: { procedural: 5, conceptual: -2, propositional: -2, metacognitive: -1 } },
  { pattern: /\bnetwork|cloud|devops|sre|infrastructure|database|distributed systems|embedded\b/i, tilt: { procedural: 4, episodic: 1, conceptual: -2, propositional: -2, metacognitive: -1 } },
  { pattern: /\becolog|oceanograp|meteorol|climatol|hydrolog|glaciolog|paleontol|marine|botan|zoolog|geolog|seismol|volcan|wildlife\b/i, tilt: { episodic: 4, tacit: 3, propositional: 1, procedural: -3, conceptual: -3, metacognitive: -2 } },
  { pattern: /\bbehavi(or|our)|developmental psych|social psych|cognitive psych|forensic psych|counseling|psychotherap|psychoanal\b/i, tilt: { episodic: 3, tacit: 2, phronetic: 2, propositional: -3, procedural: -2, metacognitive: -2 } },
  { pattern: /\bteach|pedagog|tutor|curriculum|instructional/i, tilt: { phronetic: 4, procedural: 2, tacit: 2, propositional: -4, conceptual: -2, metacognitive: -2 } },
  { pattern: /\bphonet|morpholog|syntax|semantic|pragmatic|psycholinguist|sociolinguist|historical linguist\b/i, tilt: { conceptual: 4, propositional: 2, procedural: -3, tacit: -2, phronetic: -1 } },
  { pattern: /\balgorithm|complex(ity| theory)|automata|cryptograph|verification|type theor|programming language theor\b/i, tilt: { conceptual: 5, metacognitive: 2, procedural: -3, tacit: -2, episodic: -2 } },
  { pattern: /\bquantitative|statistic|econometric|bayesian|frequentist|causal infer|time series|regression\b/i, tilt: { conceptual: 3, procedural: 2, propositional: 1, tacit: -3, phronetic: -2, metacognitive: -1 } },
  { pattern: /\bfinance|finan(cial|cing)|account(ing|ancy)|audit|tax\b/i, tilt: { procedural: 4, propositional: 2, tacit: -2, phronetic: -2, metacognitive: -2 } },
  { pattern: /\bmarketing|brand|advertis|consumer|sales|negoti/i, tilt: { tacit: 3, phronetic: 3, episodic: 2, propositional: -3, conceptual: -3, metacognitive: -2 } },
];

function applyTilts(profile: WeightProfile, name: string): WeightProfile {
  const result: WeightProfile = { ...profile };
  let touched = false;
  for (const { pattern, tilt } of specialtyTilts) {
    if (!pattern.test(name)) continue;
    touched = true;
    for (const kind of knowledgeKindOrder) {
      const delta = tilt[kind];
      if (delta != null) result[kind] = Math.max(0, result[kind] + delta);
    }
  }
  if (!touched) return profile;
  const total = knowledgeKindOrder.reduce((sum, kind) => sum + result[kind], 0);
  if (total === 0) return profile;
  const scale = 100 / total;
  let running = 0;
  const out: Partial<WeightProfile> = {};
  for (let i = 0; i < knowledgeKindOrder.length - 1; i++) {
    const kind = knowledgeKindOrder[i];
    out[kind] = Math.round(result[kind] * scale);
    running += out[kind] ?? 0;
  }
  const last = knowledgeKindOrder[knowledgeKindOrder.length - 1];
  out[last] = Math.max(0, 100 - running);
  return out as WeightProfile;
}

export function resolveProfile(
  id: string,
): { profile: WeightProfile; sourceId: string; inherited: boolean } | null {
  if (weightProfiles[id]) return { profile: weightProfiles[id], sourceId: id, inherited: false };
  const path: OntologyNode[] = [];
  let current: OntologyNode | undefined = nodeById[id];
  while (current && current.parents.length) {
    path.push(current);
    const parent: string = current.parents[0];
    if (weightProfiles[parent]) {
      let profile = weightProfiles[parent];
      for (let i = path.length - 1; i >= 0; i--) {
        profile = applyTilts(profile, path[i].name);
      }
      return { profile, sourceId: parent, inherited: true };
    }
    current = nodeById[parent];
  }
  return null;
}

export function ancestorChain(id: string): OntologyNode[] {
  const chain: OntologyNode[] = [];
  let current: OntologyNode | undefined = nodeById[id];
  while (current) {
    chain.unshift(current);
    current = current.parents[0] ? nodeById[current.parents[0]] : undefined;
  }
  return chain;
}
