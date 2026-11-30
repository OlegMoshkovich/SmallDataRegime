// Pragmatic ontology of human knowledge for rubric development.
// Three-level hierarchy (domain -> field -> specialty) plus first-class
// cross-cutting fields with multi-parent links.

export type NodeType = "domain" | "field" | "specialty" | "cross_cutting";
export type Tier = "major" | "significant" | "pair";

export interface OntologyNode {
  id: string;
  name: string;
  type: NodeType;
  parents: string[];
  tier?: Tier;
  note?: string;
  // Areas where frontier AI labs (OpenAI, Anthropic, Google DeepMind, Meta,
  // xAI, Mistral, ...) are concentrating effort as of early 2026.
  frontier?: boolean;
  frontierNote?: string;
  // Well-known evaluation benchmarks used to measure model capability in
  // this area (illustrative, not exhaustive).
  benchmarks?: string[];
}

export const tierDescriptions: Record<Tier, string> = {
  major: "Bridges 4+ top-level domains; integration is the core skill",
  significant: "Bridges 3 top-level domains; established interdisciplinary field",
  pair: "Bridges 2 top-level domains; methodology fusion",
};

export const nodes: OntologyNode[] = [
  { id: "d.natural_sciences", name: "Natural sciences", type: "domain", parents: [] },
  { id: "d.formal_sciences", name: "Formal sciences", type: "domain", parents: [] },
  { id: "d.applied_sciences", name: "Applied sciences & engineering", type: "domain", parents: [] },
  { id: "d.health_medicine", name: "Health & medicine", type: "domain", parents: [] },
  { id: "d.technology_computing", name: "Technology & computing", type: "domain", parents: [] },
  { id: "d.social_sciences", name: "Social sciences", type: "domain", parents: [] },
  { id: "d.humanities", name: "Humanities", type: "domain", parents: [] },
  { id: "d.arts_design", name: "Arts & design", type: "domain", parents: [] },
  { id: "d.business_economics", name: "Business & economics (applied)", type: "domain", parents: [] },
  { id: "d.law_governance", name: "Law, governance & public affairs", type: "domain", parents: [] },
  { id: "d.education_knowledge", name: "Education & knowledge practices", type: "domain", parents: [] },
  { id: "d.trades_crafts", name: "Trades, crafts & practical skills", type: "domain", parents: [] },

  { id: "f.physics", name: "Physics", type: "field", parents: ["d.natural_sciences"] },
  { id: "s.physics.classical_mechanics", name: "Classical mechanics", type: "specialty", parents: ["f.physics"] },
  { id: "s.physics.electromagnetism", name: "Electromagnetism", type: "specialty", parents: ["f.physics"] },
  { id: "s.physics.thermodynamics_and_statistical_mechanics", name: "Thermodynamics & statistical mechanics", type: "specialty", parents: ["f.physics"] },
  { id: "s.physics.quantum_mechanics", name: "Quantum mechanics", type: "specialty", parents: ["f.physics"] },
  { id: "s.physics.relativity_and_gravitation", name: "Relativity & gravitation", type: "specialty", parents: ["f.physics"] },
  { id: "s.physics.particle_physics", name: "Particle physics", type: "specialty", parents: ["f.physics"] },
  { id: "s.physics.nuclear_physics", name: "Nuclear physics", type: "specialty", parents: ["f.physics"] },
  { id: "s.physics.condensed_matter_physics", name: "Condensed matter physics", type: "specialty", parents: ["f.physics"] },
  { id: "s.physics.atomic_molecular_and_optical_physics", name: "Atomic, molecular & optical physics", type: "specialty", parents: ["f.physics"] },
  { id: "s.physics.plasma_physics", name: "Plasma physics", type: "specialty", parents: ["f.physics"] },
  { id: "s.physics.astrophysics", name: "Astrophysics", type: "specialty", parents: ["f.physics"] },
  { id: "s.physics.cosmology", name: "Cosmology", type: "specialty", parents: ["f.physics"] },
  { id: "s.physics.biophysics", name: "Biophysics", type: "specialty", parents: ["f.physics"] },
  { id: "s.physics.geophysics", name: "Geophysics", type: "specialty", parents: ["f.physics"] },

  { id: "f.chemistry", name: "Chemistry", type: "field", parents: ["d.natural_sciences"] },
  { id: "s.chemistry.organic_chemistry", name: "Organic chemistry", type: "specialty", parents: ["f.chemistry"] },
  { id: "s.chemistry.inorganic_chemistry", name: "Inorganic chemistry", type: "specialty", parents: ["f.chemistry"] },
  { id: "s.chemistry.physical_chemistry", name: "Physical chemistry", type: "specialty", parents: ["f.chemistry"] },
  { id: "s.chemistry.analytical_chemistry", name: "Analytical chemistry", type: "specialty", parents: ["f.chemistry"] },
  { id: "s.chemistry.biochemistry", name: "Biochemistry", type: "specialty", parents: ["f.chemistry"] },
  { id: "s.chemistry.polymer_chemistry", name: "Polymer chemistry", type: "specialty", parents: ["f.chemistry"] },
  { id: "s.chemistry.materials_chemistry", name: "Materials chemistry", type: "specialty", parents: ["f.chemistry"] },
  { id: "s.chemistry.computational_chemistry", name: "Computational chemistry", type: "specialty", parents: ["f.chemistry"] },
  { id: "s.chemistry.electrochemistry", name: "Electrochemistry", type: "specialty", parents: ["f.chemistry"] },
  { id: "s.chemistry.photochemistry", name: "Photochemistry", type: "specialty", parents: ["f.chemistry"] },
  { id: "s.chemistry.nuclear_chemistry", name: "Nuclear chemistry", type: "specialty", parents: ["f.chemistry"] },
  { id: "s.chemistry.green_chemistry", name: "Green chemistry", type: "specialty", parents: ["f.chemistry"] },

  { id: "f.biology", name: "Biology", type: "field", parents: ["d.natural_sciences"] },
  { id: "s.biology.molecular_biology", name: "Molecular biology", type: "specialty", parents: ["f.biology"] },
  { id: "s.biology.cell_biology", name: "Cell biology", type: "specialty", parents: ["f.biology"] },
  { id: "s.biology.genetics_and_genomics", name: "Genetics & genomics", type: "specialty", parents: ["f.biology"] },
  { id: "s.biology.microbiology", name: "Microbiology", type: "specialty", parents: ["f.biology"] },
  { id: "s.biology.botany", name: "Botany", type: "specialty", parents: ["f.biology"] },
  { id: "s.biology.zoology", name: "Zoology", type: "specialty", parents: ["f.biology"] },
  { id: "s.biology.ecology", name: "Ecology", type: "specialty", parents: ["f.biology"] },
  { id: "s.biology.evolutionary_biology", name: "Evolutionary biology", type: "specialty", parents: ["f.biology"] },
  { id: "s.biology.developmental_biology", name: "Developmental biology", type: "specialty", parents: ["f.biology"] },
  { id: "s.biology.neuroscience_basic", name: "Neuroscience (basic)", type: "specialty", parents: ["f.biology"] },
  { id: "s.biology.immunology", name: "Immunology", type: "specialty", parents: ["f.biology"] },
  { id: "s.biology.physiology", name: "Physiology", type: "specialty", parents: ["f.biology"] },
  { id: "s.biology.marine_biology", name: "Marine biology", type: "specialty", parents: ["f.biology"] },
  { id: "s.biology.mycology", name: "Mycology", type: "specialty", parents: ["f.biology"] },
  { id: "s.biology.virology", name: "Virology", type: "specialty", parents: ["f.biology"] },
  { id: "s.biology.systems_biology", name: "Systems biology", type: "specialty", parents: ["f.biology"] },

  { id: "f.earth_sciences", name: "Earth sciences", type: "field", parents: ["d.natural_sciences"] },
  { id: "s.earth_sciences.geology", name: "Geology", type: "specialty", parents: ["f.earth_sciences"] },
  { id: "s.earth_sciences.mineralogy", name: "Mineralogy", type: "specialty", parents: ["f.earth_sciences"] },
  { id: "s.earth_sciences.petrology", name: "Petrology", type: "specialty", parents: ["f.earth_sciences"] },
  { id: "s.earth_sciences.seismology", name: "Seismology", type: "specialty", parents: ["f.earth_sciences"] },
  { id: "s.earth_sciences.volcanology", name: "Volcanology", type: "specialty", parents: ["f.earth_sciences"] },
  { id: "s.earth_sciences.oceanography", name: "Oceanography", type: "specialty", parents: ["f.earth_sciences"] },
  { id: "s.earth_sciences.meteorology", name: "Meteorology", type: "specialty", parents: ["f.earth_sciences"] },
  { id: "s.earth_sciences.climatology", name: "Climatology", type: "specialty", parents: ["f.earth_sciences"] },
  { id: "s.earth_sciences.hydrology", name: "Hydrology", type: "specialty", parents: ["f.earth_sciences"] },
  { id: "s.earth_sciences.glaciology", name: "Glaciology", type: "specialty", parents: ["f.earth_sciences"] },
  { id: "s.earth_sciences.paleontology", name: "Paleontology", type: "specialty", parents: ["f.earth_sciences"] },
  { id: "s.earth_sciences.soil_science", name: "Soil science", type: "specialty", parents: ["f.earth_sciences"] },
  { id: "s.earth_sciences.geomorphology", name: "Geomorphology", type: "specialty", parents: ["f.earth_sciences"] },

  { id: "f.space_astronomy", name: "Space & astronomy", type: "field", parents: ["d.natural_sciences"] },
  { id: "s.space_astronomy.observational_astronomy", name: "Observational astronomy", type: "specialty", parents: ["f.space_astronomy"] },
  { id: "s.space_astronomy.planetary_science", name: "Planetary science", type: "specialty", parents: ["f.space_astronomy"] },
  { id: "s.space_astronomy.stellar_astrophysics", name: "Stellar astrophysics", type: "specialty", parents: ["f.space_astronomy"] },
  { id: "s.space_astronomy.galactic_astronomy", name: "Galactic astronomy", type: "specialty", parents: ["f.space_astronomy"] },
  { id: "s.space_astronomy.cosmology_observational", name: "Cosmology (observational)", type: "specialty", parents: ["f.space_astronomy"] },
  { id: "s.space_astronomy.heliophysics", name: "Heliophysics", type: "specialty", parents: ["f.space_astronomy"] },
  { id: "s.space_astronomy.exoplanet_science", name: "Exoplanet science", type: "specialty", parents: ["f.space_astronomy"] },

  { id: "f.mathematics", name: "Mathematics", type: "field", parents: ["d.formal_sciences"], frontier: true, frontierNote: "Mathematical reasoning (olympiad-level, e.g. AlphaProof)", benchmarks: ["MATH", "GSM8K", "AIME", "HMMT", "FrontierMath", "Omni-MATH", "PutnamBench"] },
  { id: "s.mathematics.algebra", name: "Algebra", type: "specialty", parents: ["f.mathematics"] },
  { id: "s.mathematics.number_theory", name: "Number theory", type: "specialty", parents: ["f.mathematics"] },
  { id: "s.mathematics.geometry", name: "Geometry", type: "specialty", parents: ["f.mathematics"] },
  { id: "s.mathematics.topology", name: "Topology", type: "specialty", parents: ["f.mathematics"] },
  { id: "s.mathematics.analysis", name: "Analysis", type: "specialty", parents: ["f.mathematics"] },
  { id: "s.mathematics.differential_equations", name: "Differential equations", type: "specialty", parents: ["f.mathematics"] },
  { id: "s.mathematics.combinatorics", name: "Combinatorics", type: "specialty", parents: ["f.mathematics"] },
  { id: "s.mathematics.probability_theory", name: "Probability theory", type: "specialty", parents: ["f.mathematics"] },
  { id: "s.mathematics.mathematical_logic", name: "Mathematical logic", type: "specialty", parents: ["f.mathematics"] },
  { id: "s.mathematics.set_theory", name: "Set theory", type: "specialty", parents: ["f.mathematics"] },
  { id: "s.mathematics.category_theory", name: "Category theory", type: "specialty", parents: ["f.mathematics"] },
  { id: "s.mathematics.algebraic_geometry", name: "Algebraic geometry", type: "specialty", parents: ["f.mathematics"] },

  { id: "f.statistics", name: "Statistics", type: "field", parents: ["d.formal_sciences"] },
  { id: "s.statistics.bayesian_statistics", name: "Bayesian statistics", type: "specialty", parents: ["f.statistics"] },
  { id: "s.statistics.frequentist_inference", name: "Frequentist inference", type: "specialty", parents: ["f.statistics"] },
  { id: "s.statistics.experimental_design", name: "Experimental design", type: "specialty", parents: ["f.statistics"] },
  { id: "s.statistics.causal_inference", name: "Causal inference", type: "specialty", parents: ["f.statistics"] },
  { id: "s.statistics.time_series_analysis", name: "Time series analysis", type: "specialty", parents: ["f.statistics"] },
  { id: "s.statistics.multivariate_statistics", name: "Multivariate statistics", type: "specialty", parents: ["f.statistics"] },
  { id: "s.statistics.nonparametric_statistics", name: "Nonparametric statistics", type: "specialty", parents: ["f.statistics"] },

  { id: "f.logic", name: "Logic", type: "field", parents: ["d.formal_sciences"] },
  { id: "s.logic.propositional_logic", name: "Propositional logic", type: "specialty", parents: ["f.logic"] },
  { id: "s.logic.predicate_logic", name: "Predicate logic", type: "specialty", parents: ["f.logic"] },
  { id: "s.logic.modal_logic", name: "Modal logic", type: "specialty", parents: ["f.logic"] },
  { id: "s.logic.fuzzy_logic", name: "Fuzzy logic", type: "specialty", parents: ["f.logic"] },
  { id: "s.logic.computability_theory", name: "Computability theory", type: "specialty", parents: ["f.logic"] },
  { id: "s.logic.proof_theory", name: "Proof theory", type: "specialty", parents: ["f.logic"] },
  { id: "s.logic.model_theory", name: "Model theory", type: "specialty", parents: ["f.logic"] },

  { id: "f.theoretical_cs", name: "Theoretical computer science", type: "field", parents: ["d.formal_sciences"] },
  { id: "s.theoretical_cs.algorithms_and_complexity", name: "Algorithms & complexity", type: "specialty", parents: ["f.theoretical_cs"] },
  { id: "s.theoretical_cs.automata_theory", name: "Automata theory", type: "specialty", parents: ["f.theoretical_cs"] },
  { id: "s.theoretical_cs.formal_verification", name: "Formal verification", type: "specialty", parents: ["f.theoretical_cs"], frontier: true, frontierNote: "Automated theorem proving (Lean)", benchmarks: ["miniF2F", "ProofNet", "PutnamBench", "LeanDojo"] },
  { id: "s.theoretical_cs.cryptography_theory", name: "Cryptography (theory)", type: "specialty", parents: ["f.theoretical_cs"] },
  { id: "s.theoretical_cs.information_theory", name: "Information theory", type: "specialty", parents: ["f.theoretical_cs"] },
  { id: "s.theoretical_cs.quantum_computing_theory", name: "Quantum computing (theory)", type: "specialty", parents: ["f.theoretical_cs"] },
  { id: "s.theoretical_cs.type_theory", name: "Type theory", type: "specialty", parents: ["f.theoretical_cs"] },
  { id: "s.theoretical_cs.programming_language_theory", name: "Programming language theory", type: "specialty", parents: ["f.theoretical_cs"] },

  { id: "f.systems_decision", name: "Systems & decision theory", type: "field", parents: ["d.formal_sciences"] },
  { id: "s.systems_decision.operations_research", name: "Operations research", type: "specialty", parents: ["f.systems_decision"] },
  { id: "s.systems_decision.game_theory", name: "Game theory", type: "specialty", parents: ["f.systems_decision"] },
  { id: "s.systems_decision.control_theory", name: "Control theory", type: "specialty", parents: ["f.systems_decision"] },
  { id: "s.systems_decision.cybernetics", name: "Cybernetics", type: "specialty", parents: ["f.systems_decision"] },
  { id: "s.systems_decision.decision_theory", name: "Decision theory", type: "specialty", parents: ["f.systems_decision"] },

  { id: "f.mech_eng", name: "Mechanical engineering", type: "field", parents: ["d.applied_sciences"] },
  { id: "s.mech_eng.thermofluids", name: "Thermofluids", type: "specialty", parents: ["f.mech_eng"] },
  { id: "s.mech_eng.mechatronics", name: "Mechatronics", type: "specialty", parents: ["f.mech_eng"] },
  { id: "s.mech_eng.robotics", name: "Robotics", type: "specialty", parents: ["f.mech_eng"] },
  { id: "s.mech_eng.acoustics", name: "Acoustics", type: "specialty", parents: ["f.mech_eng"] },
  { id: "s.mech_eng.vibration_analysis", name: "Vibration analysis", type: "specialty", parents: ["f.mech_eng"] },
  { id: "s.mech_eng.manufacturing_engineering", name: "Manufacturing engineering", type: "specialty", parents: ["f.mech_eng"] },
  { id: "s.mech_eng.tribology", name: "Tribology", type: "specialty", parents: ["f.mech_eng"] },

  { id: "f.elec_eng", name: "Electrical engineering", type: "field", parents: ["d.applied_sciences"] },
  { id: "s.elec_eng.power_systems", name: "Power systems", type: "specialty", parents: ["f.elec_eng"] },
  { id: "s.elec_eng.signal_processing", name: "Signal processing", type: "specialty", parents: ["f.elec_eng"] },
  { id: "s.elec_eng.microelectronics", name: "Microelectronics", type: "specialty", parents: ["f.elec_eng"] },
  { id: "s.elec_eng.vlsi_design", name: "VLSI design", type: "specialty", parents: ["f.elec_eng"] },
  { id: "s.elec_eng.telecommunications", name: "Telecommunications", type: "specialty", parents: ["f.elec_eng"] },
  { id: "s.elec_eng.photonics", name: "Photonics", type: "specialty", parents: ["f.elec_eng"] },
  { id: "s.elec_eng.rf_engineering", name: "RF engineering", type: "specialty", parents: ["f.elec_eng"] },
  { id: "s.elec_eng.embedded_systems", name: "Embedded systems", type: "specialty", parents: ["f.elec_eng"] },

  { id: "f.civil_eng", name: "Civil engineering", type: "field", parents: ["d.applied_sciences"] },
  { id: "s.civil_eng.structural_engineering", name: "Structural engineering", type: "specialty", parents: ["f.civil_eng"] },
  { id: "s.civil_eng.geotechnical_engineering", name: "Geotechnical engineering", type: "specialty", parents: ["f.civil_eng"] },
  { id: "s.civil_eng.transportation_engineering", name: "Transportation engineering", type: "specialty", parents: ["f.civil_eng"] },
  { id: "s.civil_eng.hydraulic_engineering", name: "Hydraulic engineering", type: "specialty", parents: ["f.civil_eng"] },
  { id: "s.civil_eng.environmental_engineering", name: "Environmental engineering", type: "specialty", parents: ["f.civil_eng"] },
  { id: "s.civil_eng.construction_management", name: "Construction management", type: "specialty", parents: ["f.civil_eng"] },
  { id: "s.civil_eng.surveying", name: "Surveying", type: "specialty", parents: ["f.civil_eng"] },

  { id: "f.chem_eng", name: "Chemical engineering", type: "field", parents: ["d.applied_sciences"] },
  { id: "s.chem_eng.process_engineering", name: "Process engineering", type: "specialty", parents: ["f.chem_eng"] },
  { id: "s.chem_eng.petrochemical_engineering", name: "Petrochemical engineering", type: "specialty", parents: ["f.chem_eng"] },
  { id: "s.chem_eng.pharmaceutical_engineering", name: "Pharmaceutical engineering", type: "specialty", parents: ["f.chem_eng"] },
  { id: "s.chem_eng.biochemical_engineering", name: "Biochemical engineering", type: "specialty", parents: ["f.chem_eng"] },
  { id: "s.chem_eng.reaction_engineering", name: "Reaction engineering", type: "specialty", parents: ["f.chem_eng"] },

  { id: "f.aerospace_eng", name: "Aerospace engineering", type: "field", parents: ["d.applied_sciences"] },
  { id: "s.aerospace_eng.aerodynamics", name: "Aerodynamics", type: "specialty", parents: ["f.aerospace_eng"] },
  { id: "s.aerospace_eng.propulsion", name: "Propulsion", type: "specialty", parents: ["f.aerospace_eng"] },
  { id: "s.aerospace_eng.spacecraft_design", name: "Spacecraft design", type: "specialty", parents: ["f.aerospace_eng"] },
  { id: "s.aerospace_eng.avionics", name: "Avionics", type: "specialty", parents: ["f.aerospace_eng"] },
  { id: "s.aerospace_eng.astronautics", name: "Astronautics", type: "specialty", parents: ["f.aerospace_eng"] },

  { id: "f.materials_eng", name: "Materials engineering", type: "field", parents: ["d.applied_sciences"] },
  { id: "s.materials_eng.metallurgy", name: "Metallurgy", type: "specialty", parents: ["f.materials_eng"] },
  { id: "s.materials_eng.ceramics", name: "Ceramics", type: "specialty", parents: ["f.materials_eng"] },
  { id: "s.materials_eng.polymers", name: "Polymers", type: "specialty", parents: ["f.materials_eng"] },
  { id: "s.materials_eng.composites", name: "Composites", type: "specialty", parents: ["f.materials_eng"] },
  { id: "s.materials_eng.nanomaterials", name: "Nanomaterials", type: "specialty", parents: ["f.materials_eng"] },
  { id: "s.materials_eng.semiconductors", name: "Semiconductors", type: "specialty", parents: ["f.materials_eng"] },
  { id: "s.materials_eng.biomaterials", name: "Biomaterials", type: "specialty", parents: ["f.materials_eng"] },

  { id: "f.energy_env_eng", name: "Energy & environmental engineering", type: "field", parents: ["d.applied_sciences"] },
  { id: "s.energy_env_eng.renewable_energy", name: "Renewable energy", type: "specialty", parents: ["f.energy_env_eng"] },
  { id: "s.energy_env_eng.nuclear_engineering", name: "Nuclear engineering", type: "specialty", parents: ["f.energy_env_eng"] },
  { id: "s.energy_env_eng.petroleum_engineering", name: "Petroleum engineering", type: "specialty", parents: ["f.energy_env_eng"] },
  { id: "s.energy_env_eng.energy_storage", name: "Energy storage", type: "specialty", parents: ["f.energy_env_eng"] },
  { id: "s.energy_env_eng.environmental_remediation", name: "Environmental remediation", type: "specialty", parents: ["f.energy_env_eng"] },
  { id: "s.energy_env_eng.sustainability_engineering", name: "Sustainability engineering", type: "specialty", parents: ["f.energy_env_eng"] },

  { id: "f.industrial_eng", name: "Industrial & systems engineering", type: "field", parents: ["d.applied_sciences"] },
  { id: "s.industrial_eng.operations_research_applied", name: "Operations research (applied)", type: "specialty", parents: ["f.industrial_eng"] },
  { id: "s.industrial_eng.quality_engineering", name: "Quality engineering", type: "specialty", parents: ["f.industrial_eng"] },
  { id: "s.industrial_eng.human_factors___ergonomics", name: "Human factors / ergonomics", type: "specialty", parents: ["f.industrial_eng"] },
  { id: "s.industrial_eng.supply_chain_engineering", name: "Supply chain engineering", type: "specialty", parents: ["f.industrial_eng"] },
  { id: "s.industrial_eng.reliability_engineering", name: "Reliability engineering", type: "specialty", parents: ["f.industrial_eng"] },

  { id: "f.agricultural_eng", name: "Agricultural engineering", type: "field", parents: ["d.applied_sciences"] },
  { id: "s.agricultural_eng.irrigation_systems", name: "Irrigation systems", type: "specialty", parents: ["f.agricultural_eng"] },
  { id: "s.agricultural_eng.precision_agriculture", name: "Precision agriculture", type: "specialty", parents: ["f.agricultural_eng"] },
  { id: "s.agricultural_eng.food_engineering", name: "Food engineering", type: "specialty", parents: ["f.agricultural_eng"] },
  { id: "s.agricultural_eng.aquacultural_engineering", name: "Aquacultural engineering", type: "specialty", parents: ["f.agricultural_eng"] },

  { id: "f.clinical_med", name: "Clinical medicine", type: "field", parents: ["d.health_medicine"], frontier: true, frontierNote: "Medical reasoning & diagnosis (e.g. HealthBench evals)", benchmarks: ["MedQA (USMLE)", "MedMCQA", "PubMedQA", "HealthBench", "MultiMedQA", "MedXpertQA"] },
  { id: "s.clinical_med.internal_medicine", name: "Internal medicine", type: "specialty", parents: ["f.clinical_med"], frontier: true, frontierNote: "Clinical diagnosis & decision support", benchmarks: ["MedQA (USMLE)", "DDXPlus"] },
  { id: "s.clinical_med.surgery", name: "Surgery", type: "specialty", parents: ["f.clinical_med"] },
  { id: "s.clinical_med.pediatrics", name: "Pediatrics", type: "specialty", parents: ["f.clinical_med"] },
  { id: "s.clinical_med.obstetrics_and_gynecology", name: "Obstetrics & gynecology", type: "specialty", parents: ["f.clinical_med"] },
  { id: "s.clinical_med.cardiology", name: "Cardiology", type: "specialty", parents: ["f.clinical_med"] },
  { id: "s.clinical_med.oncology", name: "Oncology", type: "specialty", parents: ["f.clinical_med"] },
  { id: "s.clinical_med.neurology", name: "Neurology", type: "specialty", parents: ["f.clinical_med"] },
  { id: "s.clinical_med.psychiatry", name: "Psychiatry", type: "specialty", parents: ["f.clinical_med"] },
  { id: "s.clinical_med.dermatology", name: "Dermatology", type: "specialty", parents: ["f.clinical_med"] },
  { id: "s.clinical_med.ophthalmology", name: "Ophthalmology", type: "specialty", parents: ["f.clinical_med"] },
  { id: "s.clinical_med.orthopedics", name: "Orthopedics", type: "specialty", parents: ["f.clinical_med"] },
  { id: "s.clinical_med.anesthesiology", name: "Anesthesiology", type: "specialty", parents: ["f.clinical_med"] },
  { id: "s.clinical_med.emergency_medicine", name: "Emergency medicine", type: "specialty", parents: ["f.clinical_med"] },
  { id: "s.clinical_med.geriatrics", name: "Geriatrics", type: "specialty", parents: ["f.clinical_med"] },
  { id: "s.clinical_med.radiology", name: "Radiology", type: "specialty", parents: ["f.clinical_med"], frontier: true, frontierNote: "Medical imaging interpretation", benchmarks: ["MIMIC-CXR", "CheXpert", "RadQA"] },
  { id: "s.clinical_med.pathology", name: "Pathology", type: "specialty", parents: ["f.clinical_med"], frontier: true, frontierNote: "Computational pathology", benchmarks: ["PathVQA", "PatchCamelyon"] },
  { id: "s.clinical_med.family_medicine", name: "Family medicine", type: "specialty", parents: ["f.clinical_med"] },

  { id: "f.dental_med", name: "Dental medicine", type: "field", parents: ["d.health_medicine"] },
  { id: "s.dental_med.general_dentistry", name: "General dentistry", type: "specialty", parents: ["f.dental_med"] },
  { id: "s.dental_med.orthodontics", name: "Orthodontics", type: "specialty", parents: ["f.dental_med"] },
  { id: "s.dental_med.periodontics", name: "Periodontics", type: "specialty", parents: ["f.dental_med"] },
  { id: "s.dental_med.endodontics", name: "Endodontics", type: "specialty", parents: ["f.dental_med"] },
  { id: "s.dental_med.oral_surgery", name: "Oral surgery", type: "specialty", parents: ["f.dental_med"] },
  { id: "s.dental_med.prosthodontics", name: "Prosthodontics", type: "specialty", parents: ["f.dental_med"] },

  { id: "f.pharmacy", name: "Pharmacy & pharmacology", type: "field", parents: ["d.health_medicine"] },
  { id: "s.pharmacy.clinical_pharmacy", name: "Clinical pharmacy", type: "specialty", parents: ["f.pharmacy"] },
  { id: "s.pharmacy.pharmacokinetics", name: "Pharmacokinetics", type: "specialty", parents: ["f.pharmacy"] },
  { id: "s.pharmacy.toxicology", name: "Toxicology", type: "specialty", parents: ["f.pharmacy"] },
  { id: "s.pharmacy.pharmacogenomics", name: "Pharmacogenomics", type: "specialty", parents: ["f.pharmacy"] },
  { id: "s.pharmacy.drug_discovery", name: "Drug discovery", type: "specialty", parents: ["f.pharmacy"], frontier: true, frontierNote: "AI-driven drug discovery (e.g. Isomorphic Labs)", benchmarks: ["Therapeutics Data Commons", "MoleculeNet"] },

  { id: "f.allied_health", name: "Nursing & allied health", type: "field", parents: ["d.health_medicine"] },
  { id: "s.allied_health.nursing_practice", name: "Nursing practice", type: "specialty", parents: ["f.allied_health"] },
  { id: "s.allied_health.midwifery", name: "Midwifery", type: "specialty", parents: ["f.allied_health"] },
  { id: "s.allied_health.physical_therapy", name: "Physical therapy", type: "specialty", parents: ["f.allied_health"] },
  { id: "s.allied_health.occupational_therapy", name: "Occupational therapy", type: "specialty", parents: ["f.allied_health"] },
  { id: "s.allied_health.speech_language_pathology", name: "Speech-language pathology", type: "specialty", parents: ["f.allied_health"] },
  { id: "s.allied_health.respiratory_therapy", name: "Respiratory therapy", type: "specialty", parents: ["f.allied_health"] },
  { id: "s.allied_health.paramedicine", name: "Paramedicine", type: "specialty", parents: ["f.allied_health"] },
  { id: "s.allied_health.medical_imaging_tech", name: "Medical imaging tech", type: "specialty", parents: ["f.allied_health"] },

  { id: "f.veterinary", name: "Veterinary medicine", type: "field", parents: ["d.health_medicine"] },
  { id: "s.veterinary.small_animal_medicine", name: "Small animal medicine", type: "specialty", parents: ["f.veterinary"] },
  { id: "s.veterinary.large_animal_medicine", name: "Large animal medicine", type: "specialty", parents: ["f.veterinary"] },
  { id: "s.veterinary.veterinary_surgery", name: "Veterinary surgery", type: "specialty", parents: ["f.veterinary"] },
  { id: "s.veterinary.wildlife_and_zoo_medicine", name: "Wildlife & zoo medicine", type: "specialty", parents: ["f.veterinary"] },
  { id: "s.veterinary.veterinary_pathology", name: "Veterinary pathology", type: "specialty", parents: ["f.veterinary"] },

  { id: "f.nutrition", name: "Nutrition & dietetics", type: "field", parents: ["d.health_medicine"] },
  { id: "s.nutrition.clinical_nutrition", name: "Clinical nutrition", type: "specialty", parents: ["f.nutrition"] },
  { id: "s.nutrition.sports_nutrition", name: "Sports nutrition", type: "specialty", parents: ["f.nutrition"] },
  { id: "s.nutrition.community_nutrition", name: "Community nutrition", type: "specialty", parents: ["f.nutrition"] },
  { id: "s.nutrition.food_science_nutritional", name: "Food science (nutritional)", type: "specialty", parents: ["f.nutrition"] },

  { id: "f.mental_health", name: "Mental health & psychotherapy", type: "field", parents: ["d.health_medicine"] },
  { id: "s.mental_health.clinical_psychology", name: "Clinical psychology", type: "specialty", parents: ["f.mental_health"] },
  { id: "s.mental_health.counseling_psychology", name: "Counseling psychology", type: "specialty", parents: ["f.mental_health"] },
  { id: "s.mental_health.psychoanalysis", name: "Psychoanalysis", type: "specialty", parents: ["f.mental_health"] },
  { id: "s.mental_health.behavioral_therapy_cbt_dbt", name: "Behavioral therapy (CBT, DBT)", type: "specialty", parents: ["f.mental_health"] },
  { id: "s.mental_health.family_therapy", name: "Family therapy", type: "specialty", parents: ["f.mental_health"] },
  { id: "s.mental_health.addiction_medicine", name: "Addiction medicine", type: "specialty", parents: ["f.mental_health"] },

  { id: "f.software_eng", name: "Software engineering", type: "field", parents: ["d.technology_computing"], frontier: true, frontierNote: "Agentic coding a flagship product & benchmark (SWE-bench)", benchmarks: ["SWE-bench Verified", "SWE-bench Multimodal", "SWE-Lancer", "Terminal-Bench", "HumanEval", "LiveCodeBench", "Aider Polyglot", "BigCodeBench"] },
  { id: "s.software_eng.backend_systems", name: "Backend systems", type: "specialty", parents: ["f.software_eng"], frontier: true, frontierNote: "Autonomous coding agents", benchmarks: ["SWE-bench", "SWE-bench Pro", "RepoBench", "MBPP", "CodeContests"] },
  { id: "s.software_eng.frontend___ui_engineering", name: "Frontend / UI engineering", type: "specialty", parents: ["f.software_eng"], frontier: true, frontierNote: "Code & UI generation and GUI agents", benchmarks: ["WebArena", "Design2Code", "OSWorld", "AndroidWorld"] },
  { id: "s.software_eng.mobile_development", name: "Mobile development", type: "specialty", parents: ["f.software_eng"] },
  { id: "s.software_eng.game_development", name: "Game development", type: "specialty", parents: ["f.software_eng"] },
  { id: "s.software_eng.embedded_software", name: "Embedded software", type: "specialty", parents: ["f.software_eng"] },
  { id: "s.software_eng.devops_and_sre", name: "DevOps & SRE", type: "specialty", parents: ["f.software_eng"] },
  { id: "s.software_eng.distributed_systems", name: "Distributed systems", type: "specialty", parents: ["f.software_eng"] },
  { id: "s.software_eng.database_systems", name: "Database systems", type: "specialty", parents: ["f.software_eng"] },
  { id: "s.software_eng.software_architecture", name: "Software architecture", type: "specialty", parents: ["f.software_eng"] },

  { id: "f.ai_ml", name: "Artificial intelligence & ML", type: "field", parents: ["d.technology_computing"], frontier: true, frontierNote: "The central focus of today's frontier AI labs", benchmarks: ["MMLU", "MMLU-Pro", "ARC-AGI", "ARC-AGI-2", "GPQA", "Humanity's Last Exam", "SimpleQA", "GAIA"] },
  { id: "s.ai_ml.machine_learning", name: "Machine learning", type: "specialty", parents: ["f.ai_ml"] },
  { id: "s.ai_ml.deep_learning", name: "Deep learning", type: "specialty", parents: ["f.ai_ml"], frontier: true, frontierNote: "Scaling laws & transformer architectures", benchmarks: ["ImageNet", "WikiText-103", "LAMBADA", "Long Range Arena", "HellaSwag"] },
  { id: "s.ai_ml.natural_language_processing", name: "Natural language processing", type: "specialty", parents: ["f.ai_ml"], frontier: true, frontierNote: "Large language models, reasoning & agentic coding", benchmarks: ["MMLU-Pro", "GPQA", "BIG-Bench Hard", "IFEval", "MuSR", "SuperGLUE", "DROP", "LiveBench", "τ-bench", "τ²-bench", "BFCL"] },
  { id: "s.ai_ml.computer_vision", name: "Computer vision", type: "specialty", parents: ["f.ai_ml"], frontier: true, frontierNote: "Vision-language (multimodal) models", benchmarks: ["ImageNet", "COCO", "MMMU", "MMMU-Pro", "MathVista", "ChartQA", "DocVQA", "BLINK", "MMBench", "Video-MME"] },
  { id: "s.ai_ml.reinforcement_learning", name: "Reinforcement learning", type: "specialty", parents: ["f.ai_ml"], frontier: true, frontierNote: "RLHF & RL for reasoning / agents", benchmarks: ["Atari (ALE)", "MuJoCo", "ProcGen", "DeepMind Control Suite", "Meta-World", "D4RL"] },
  { id: "s.ai_ml.ai_safety_and_alignment", name: "AI safety & alignment", type: "specialty", parents: ["f.ai_ml"], frontier: true, frontierNote: "Alignment, interpretability & oversight", benchmarks: ["TruthfulQA", "HarmBench", "AgentHarm", "JailbreakBench", "StrongREJECT", "MACHIAVELLI"] },
  { id: "s.ai_ml.robotics_ai", name: "Robotics (AI)", type: "specialty", parents: ["f.ai_ml"], frontier: true, frontierNote: "Embodied agents & robot foundation models", benchmarks: ["Open X-Embodiment", "RLBench", "CALVIN", "BEHAVIOR"] },
  { id: "s.ai_ml.generative_models", name: "Generative models", type: "specialty", parents: ["f.ai_ml"], frontier: true, frontierNote: "Multimodal generation text, image, audio, video", benchmarks: ["GenEval", "T2I-CompBench", "FID", "HEIM", "VBench"] },
  { id: "s.ai_ml.mlops", name: "MLOps", type: "specialty", parents: ["f.ai_ml"], frontier: true, frontierNote: "Large-scale training & inference infrastructure", benchmarks: ["MLPerf Training", "MLPerf Inference"] },

  { id: "f.cybersecurity", name: "Cybersecurity", type: "field", parents: ["d.technology_computing"] },
  { id: "s.cybersecurity.network_security", name: "Network security", type: "specialty", parents: ["f.cybersecurity"] },
  { id: "s.cybersecurity.application_security", name: "Application security", type: "specialty", parents: ["f.cybersecurity"] },
  { id: "s.cybersecurity.cryptography_applied", name: "Cryptography (applied)", type: "specialty", parents: ["f.cybersecurity"] },
  { id: "s.cybersecurity.penetration_testing", name: "Penetration testing", type: "specialty", parents: ["f.cybersecurity"] },
  { id: "s.cybersecurity.threat_intelligence", name: "Threat intelligence", type: "specialty", parents: ["f.cybersecurity"] },
  { id: "s.cybersecurity.identity_and_access_management", name: "Identity & access management", type: "specialty", parents: ["f.cybersecurity"] },

  { id: "f.networks_infra", name: "Networks & infrastructure", type: "field", parents: ["d.technology_computing"] },
  { id: "s.networks_infra.cloud_computing", name: "Cloud computing", type: "specialty", parents: ["f.networks_infra"], frontier: true, frontierNote: "Training & serving clusters at scale", benchmarks: ["MLPerf Inference", "MLPerf Training", "CloudSuite", "TPCx-AI"] },
  { id: "s.networks_infra.network_engineering", name: "Network engineering", type: "specialty", parents: ["f.networks_infra"] },
  { id: "s.networks_infra.edge_and_iot", name: "Edge & IoT", type: "specialty", parents: ["f.networks_infra"] },
  { id: "s.networks_infra.telecommunications_systems", name: "Telecommunications systems", type: "specialty", parents: ["f.networks_infra"] },
  { id: "s.networks_infra.site_reliability", name: "Site reliability", type: "specialty", parents: ["f.networks_infra"] },

  { id: "f.hci", name: "Human-computer interaction", type: "field", parents: ["d.technology_computing"] },
  { id: "s.hci.ux_research", name: "UX research", type: "specialty", parents: ["f.hci"] },
  { id: "s.hci.interaction_design", name: "Interaction design", type: "specialty", parents: ["f.hci"] },
  { id: "s.hci.accessibility", name: "Accessibility", type: "specialty", parents: ["f.hci"] },
  { id: "s.hci.information_architecture", name: "Information architecture", type: "specialty", parents: ["f.hci"] },

  { id: "f.hardware", name: "Hardware & devices", type: "field", parents: ["d.technology_computing"] },
  { id: "s.hardware.computer_architecture", name: "Computer architecture", type: "specialty", parents: ["f.hardware"] },
  { id: "s.hardware.chip_design", name: "Chip design", type: "specialty", parents: ["f.hardware"], frontier: true, frontierNote: "AI accelerators (GPUs / TPUs / custom silicon)", benchmarks: ["MLPerf"] },
  { id: "s.hardware.fpga_engineering", name: "FPGA engineering", type: "specialty", parents: ["f.hardware"] },
  { id: "s.hardware.quantum_hardware", name: "Quantum hardware", type: "specialty", parents: ["f.hardware"] },
  { id: "s.hardware.wearables_and_sensors", name: "Wearables & sensors", type: "specialty", parents: ["f.hardware"] },

  { id: "f.info_systems", name: "Information systems", type: "field", parents: ["d.technology_computing"] },
  { id: "s.info_systems.enterprise_systems", name: "Enterprise systems", type: "specialty", parents: ["f.info_systems"] },
  { id: "s.info_systems.erp_crm", name: "ERP/CRM", type: "specialty", parents: ["f.info_systems"] },
  { id: "s.info_systems.knowledge_management_systems", name: "Knowledge management systems", type: "specialty", parents: ["f.info_systems"] },

  { id: "f.psychology", name: "Psychology", type: "field", parents: ["d.social_sciences"] },
  { id: "s.psychology.cognitive_psychology", name: "Cognitive psychology", type: "specialty", parents: ["f.psychology"] },
  { id: "s.psychology.developmental_psychology", name: "Developmental psychology", type: "specialty", parents: ["f.psychology"] },
  { id: "s.psychology.social_psychology", name: "Social psychology", type: "specialty", parents: ["f.psychology"] },
  { id: "s.psychology.personality_psychology", name: "Personality psychology", type: "specialty", parents: ["f.psychology"] },
  { id: "s.psychology.industrial_organizational_psychology", name: "Industrial-organizational psychology", type: "specialty", parents: ["f.psychology"] },
  { id: "s.psychology.educational_psychology", name: "Educational psychology", type: "specialty", parents: ["f.psychology"] },
  { id: "s.psychology.forensic_psychology", name: "Forensic psychology", type: "specialty", parents: ["f.psychology"] },

  { id: "f.sociology", name: "Sociology", type: "field", parents: ["d.social_sciences"] },
  { id: "s.sociology.theoretical_sociology", name: "Theoretical sociology", type: "specialty", parents: ["f.sociology"] },
  { id: "s.sociology.demography", name: "Demography", type: "specialty", parents: ["f.sociology"] },
  { id: "s.sociology.urban_sociology", name: "Urban sociology", type: "specialty", parents: ["f.sociology"] },
  { id: "s.sociology.rural_sociology", name: "Rural sociology", type: "specialty", parents: ["f.sociology"] },
  { id: "s.sociology.sociology_of_race_and_ethnicity", name: "Sociology of race & ethnicity", type: "specialty", parents: ["f.sociology"] },
  { id: "s.sociology.sociology_of_gender", name: "Sociology of gender", type: "specialty", parents: ["f.sociology"] },
  { id: "s.sociology.economic_sociology", name: "Economic sociology", type: "specialty", parents: ["f.sociology"] },
  { id: "s.sociology.sociology_of_religion", name: "Sociology of religion", type: "specialty", parents: ["f.sociology"] },
  { id: "s.sociology.criminology", name: "Criminology", type: "specialty", parents: ["f.sociology"] },

  { id: "f.anthropology", name: "Anthropology", type: "field", parents: ["d.social_sciences"] },
  { id: "s.anthropology.cultural_anthropology", name: "Cultural anthropology", type: "specialty", parents: ["f.anthropology"] },
  { id: "s.anthropology.physical___biological_anthropology", name: "Physical / biological anthropology", type: "specialty", parents: ["f.anthropology"] },
  { id: "s.anthropology.linguistic_anthropology", name: "Linguistic anthropology", type: "specialty", parents: ["f.anthropology"] },
  { id: "s.anthropology.archaeology", name: "Archaeology", type: "specialty", parents: ["f.anthropology"] },

  { id: "f.economics", name: "Economics", type: "field", parents: ["d.social_sciences"] },
  { id: "s.economics.microeconomics", name: "Microeconomics", type: "specialty", parents: ["f.economics"] },
  { id: "s.economics.macroeconomics", name: "Macroeconomics", type: "specialty", parents: ["f.economics"] },
  { id: "s.economics.development_economics", name: "Development economics", type: "specialty", parents: ["f.economics"] },
  { id: "s.economics.labor_economics", name: "Labor economics", type: "specialty", parents: ["f.economics"] },
  { id: "s.economics.public_economics", name: "Public economics", type: "specialty", parents: ["f.economics"] },
  { id: "s.economics.international_economics", name: "International economics", type: "specialty", parents: ["f.economics"] },
  { id: "s.economics.financial_economics", name: "Financial economics", type: "specialty", parents: ["f.economics"] },
  { id: "s.economics.environmental_economics", name: "Environmental economics", type: "specialty", parents: ["f.economics"] },

  { id: "f.political_science", name: "Political science", type: "field", parents: ["d.social_sciences"] },
  { id: "s.political_science.comparative_politics", name: "Comparative politics", type: "specialty", parents: ["f.political_science"] },
  { id: "s.political_science.international_relations_academic", name: "International relations (academic)", type: "specialty", parents: ["f.political_science"] },
  { id: "s.political_science.political_theory", name: "Political theory", type: "specialty", parents: ["f.political_science"] },
  { id: "s.political_science.public_opinion_and_voting", name: "Public opinion & voting", type: "specialty", parents: ["f.political_science"] },
  { id: "s.political_science.political_economy", name: "Political economy", type: "specialty", parents: ["f.political_science"] },
  { id: "s.political_science.conflict_studies", name: "Conflict studies", type: "specialty", parents: ["f.political_science"] },

  { id: "f.geography_human", name: "Geography (human)", type: "field", parents: ["d.social_sciences"] },
  { id: "s.geography_human.urban_geography", name: "Urban geography", type: "specialty", parents: ["f.geography_human"] },
  { id: "s.geography_human.economic_geography", name: "Economic geography", type: "specialty", parents: ["f.geography_human"] },
  { id: "s.geography_human.cultural_geography", name: "Cultural geography", type: "specialty", parents: ["f.geography_human"] },
  { id: "s.geography_human.political_geography", name: "Political geography", type: "specialty", parents: ["f.geography_human"] },

  { id: "f.communication", name: "Communication & media studies", type: "field", parents: ["d.social_sciences"] },
  { id: "s.communication.mass_communication", name: "Mass communication", type: "specialty", parents: ["f.communication"] },
  { id: "s.communication.media_effects", name: "Media effects", type: "specialty", parents: ["f.communication"] },
  { id: "s.communication.rhetoric", name: "Rhetoric", type: "specialty", parents: ["f.communication"] },
  { id: "s.communication.journalism_studies", name: "Journalism studies", type: "specialty", parents: ["f.communication"] },
  { id: "s.communication.digital_media_studies", name: "Digital media studies", type: "specialty", parents: ["f.communication"] },

  { id: "f.education_research", name: "Education research", type: "field", parents: ["d.social_sciences"] },
  { id: "s.education_research.learning_sciences", name: "Learning sciences", type: "specialty", parents: ["f.education_research"] },
  { id: "s.education_research.educational_measurement", name: "Educational measurement", type: "specialty", parents: ["f.education_research"] },
  { id: "s.education_research.comparative_education", name: "Comparative education", type: "specialty", parents: ["f.education_research"] },
  { id: "s.education_research.policy_research", name: "Policy research", type: "specialty", parents: ["f.education_research"] },

  { id: "f.philosophy", name: "Philosophy", type: "field", parents: ["d.humanities"] },
  { id: "s.philosophy.metaphysics", name: "Metaphysics", type: "specialty", parents: ["f.philosophy"] },
  { id: "s.philosophy.epistemology", name: "Epistemology", type: "specialty", parents: ["f.philosophy"] },
  { id: "s.philosophy.ethics", name: "Ethics", type: "specialty", parents: ["f.philosophy"] },
  { id: "s.philosophy.political_philosophy", name: "Political philosophy", type: "specialty", parents: ["f.philosophy"] },
  { id: "s.philosophy.logic_philosophical", name: "Logic (philosophical)", type: "specialty", parents: ["f.philosophy"] },
  { id: "s.philosophy.philosophy_of_mind", name: "Philosophy of mind", type: "specialty", parents: ["f.philosophy"] },
  { id: "s.philosophy.philosophy_of_science", name: "Philosophy of science", type: "specialty", parents: ["f.philosophy"] },
  { id: "s.philosophy.philosophy_of_language", name: "Philosophy of language", type: "specialty", parents: ["f.philosophy"] },
  { id: "s.philosophy.aesthetics", name: "Aesthetics", type: "specialty", parents: ["f.philosophy"] },
  { id: "s.philosophy.continental_philosophy", name: "Continental philosophy", type: "specialty", parents: ["f.philosophy"] },
  { id: "s.philosophy.analytic_philosophy", name: "Analytic philosophy", type: "specialty", parents: ["f.philosophy"] },
  { id: "s.philosophy.non_western_philosophies", name: "Non-Western philosophies", type: "specialty", parents: ["f.philosophy"] },

  { id: "f.history", name: "History", type: "field", parents: ["d.humanities"] },
  { id: "s.history.ancient_history", name: "Ancient history", type: "specialty", parents: ["f.history"] },
  { id: "s.history.medieval_history", name: "Medieval history", type: "specialty", parents: ["f.history"] },
  { id: "s.history.early_modern_history", name: "Early modern history", type: "specialty", parents: ["f.history"] },
  { id: "s.history.modern_history", name: "Modern history", type: "specialty", parents: ["f.history"] },
  { id: "s.history.economic_history", name: "Economic history", type: "specialty", parents: ["f.history"] },
  { id: "s.history.intellectual_history", name: "Intellectual history", type: "specialty", parents: ["f.history"] },
  { id: "s.history.military_history", name: "Military history", type: "specialty", parents: ["f.history"] },
  { id: "s.history.social_history", name: "Social history", type: "specialty", parents: ["f.history"] },
  { id: "s.history.regional_histories", name: "Regional histories", type: "specialty", parents: ["f.history"] },
  { id: "s.history.historiography", name: "Historiography", type: "specialty", parents: ["f.history"] },

  { id: "f.religious_studies", name: "Religious studies & theology", type: "field", parents: ["d.humanities"] },
  { id: "s.religious_studies.comparative_religion", name: "Comparative religion", type: "specialty", parents: ["f.religious_studies"] },
  { id: "s.religious_studies.biblical_studies", name: "Biblical studies", type: "specialty", parents: ["f.religious_studies"] },
  { id: "s.religious_studies.islamic_studies", name: "Islamic studies", type: "specialty", parents: ["f.religious_studies"] },
  { id: "s.religious_studies.buddhist_studies", name: "Buddhist studies", type: "specialty", parents: ["f.religious_studies"] },
  { id: "s.religious_studies.hindu_studies", name: "Hindu studies", type: "specialty", parents: ["f.religious_studies"] },
  { id: "s.religious_studies.jewish_studies", name: "Jewish studies", type: "specialty", parents: ["f.religious_studies"] },
  { id: "s.religious_studies.theology_denominational", name: "Theology (denominational)", type: "specialty", parents: ["f.religious_studies"] },
  { id: "s.religious_studies.religious_philosophy", name: "Religious philosophy", type: "specialty", parents: ["f.religious_studies"] },

  { id: "f.linguistics", name: "Linguistics", type: "field", parents: ["d.humanities"] },
  { id: "s.linguistics.phonetics_and_phonology", name: "Phonetics & phonology", type: "specialty", parents: ["f.linguistics"] },
  { id: "s.linguistics.morphology", name: "Morphology", type: "specialty", parents: ["f.linguistics"] },
  { id: "s.linguistics.syntax", name: "Syntax", type: "specialty", parents: ["f.linguistics"] },
  { id: "s.linguistics.semantics", name: "Semantics", type: "specialty", parents: ["f.linguistics"] },
  { id: "s.linguistics.pragmatics", name: "Pragmatics", type: "specialty", parents: ["f.linguistics"] },
  { id: "s.linguistics.historical_linguistics", name: "Historical linguistics", type: "specialty", parents: ["f.linguistics"] },
  { id: "s.linguistics.psycholinguistics", name: "Psycholinguistics", type: "specialty", parents: ["f.linguistics"] },

  { id: "f.literature", name: "Literature & literary studies", type: "field", parents: ["d.humanities"] },
  { id: "s.literature.classical_literature", name: "Classical literature", type: "specialty", parents: ["f.literature"] },
  { id: "s.literature.world_literatures", name: "World literatures", type: "specialty", parents: ["f.literature"] },
  { id: "s.literature.comparative_literature", name: "Comparative literature", type: "specialty", parents: ["f.literature"] },
  { id: "s.literature.literary_theory", name: "Literary theory", type: "specialty", parents: ["f.literature"] },
  { id: "s.literature.poetics", name: "Poetics", type: "specialty", parents: ["f.literature"] },
  { id: "s.literature.translation_studies", name: "Translation studies", type: "specialty", parents: ["f.literature"] },

  { id: "f.classics", name: "Classics & archaeology (humanistic)", type: "field", parents: ["d.humanities"] },
  { id: "s.classics.greco_roman_classics", name: "Greco-Roman classics", type: "specialty", parents: ["f.classics"] },
  { id: "s.classics.egyptology", name: "Egyptology", type: "specialty", parents: ["f.classics"] },
  { id: "s.classics.assyriology", name: "Assyriology", type: "specialty", parents: ["f.classics"] },
  { id: "s.classics.sinology", name: "Sinology", type: "specialty", parents: ["f.classics"] },
  { id: "s.classics.medieval_studies", name: "Medieval studies", type: "specialty", parents: ["f.classics"] },

  { id: "f.area_studies", name: "Cultural & area studies", type: "field", parents: ["d.humanities"] },
  { id: "s.area_studies.african_studies", name: "African studies", type: "specialty", parents: ["f.area_studies"] },
  { id: "s.area_studies.asian_studies", name: "Asian studies", type: "specialty", parents: ["f.area_studies"] },
  { id: "s.area_studies.latin_american_studies", name: "Latin American studies", type: "specialty", parents: ["f.area_studies"] },
  { id: "s.area_studies.middle_eastern_studies", name: "Middle Eastern studies", type: "specialty", parents: ["f.area_studies"] },
  { id: "s.area_studies.european_studies", name: "European studies", type: "specialty", parents: ["f.area_studies"] },
  { id: "s.area_studies.indigenous_studies", name: "Indigenous studies", type: "specialty", parents: ["f.area_studies"] },
  { id: "s.area_studies.gender_studies", name: "Gender studies", type: "specialty", parents: ["f.area_studies"] },
  { id: "s.area_studies.diaspora_studies", name: "Diaspora studies", type: "specialty", parents: ["f.area_studies"] },

  { id: "f.visual_arts", name: "Visual arts", type: "field", parents: ["d.arts_design"] },
  { id: "s.visual_arts.painting", name: "Painting", type: "specialty", parents: ["f.visual_arts"] },
  { id: "s.visual_arts.drawing", name: "Drawing", type: "specialty", parents: ["f.visual_arts"] },
  { id: "s.visual_arts.sculpture", name: "Sculpture", type: "specialty", parents: ["f.visual_arts"] },
  { id: "s.visual_arts.printmaking", name: "Printmaking", type: "specialty", parents: ["f.visual_arts"] },
  { id: "s.visual_arts.photography", name: "Photography", type: "specialty", parents: ["f.visual_arts"] },
  { id: "s.visual_arts.mixed_media", name: "Mixed media", type: "specialty", parents: ["f.visual_arts"] },
  { id: "s.visual_arts.installation_art", name: "Installation art", type: "specialty", parents: ["f.visual_arts"] },
  { id: "s.visual_arts.conceptual_art", name: "Conceptual art", type: "specialty", parents: ["f.visual_arts"] },

  { id: "f.performing_arts", name: "Performing arts", type: "field", parents: ["d.arts_design"] },
  { id: "s.performing_arts.acting_stage", name: "Acting (stage)", type: "specialty", parents: ["f.performing_arts"] },
  { id: "s.performing_arts.acting_screen", name: "Acting (screen)", type: "specialty", parents: ["f.performing_arts"] },
  { id: "s.performing_arts.directing", name: "Directing", type: "specialty", parents: ["f.performing_arts"] },
  { id: "s.performing_arts.dance_classical", name: "Dance (classical)", type: "specialty", parents: ["f.performing_arts"] },
  { id: "s.performing_arts.dance_contemporary", name: "Dance (contemporary)", type: "specialty", parents: ["f.performing_arts"] },
  { id: "s.performing_arts.choreography", name: "Choreography", type: "specialty", parents: ["f.performing_arts"] },
  { id: "s.performing_arts.opera", name: "Opera", type: "specialty", parents: ["f.performing_arts"] },
  { id: "s.performing_arts.musical_theater", name: "Musical theater", type: "specialty", parents: ["f.performing_arts"] },
  { id: "s.performing_arts.mime_and_physical_theater", name: "Mime & physical theater", type: "specialty", parents: ["f.performing_arts"] },
  { id: "s.performing_arts.circus_arts", name: "Circus arts", type: "specialty", parents: ["f.performing_arts"] },

  { id: "f.music", name: "Music", type: "field", parents: ["d.arts_design"] },
  { id: "s.music.composition", name: "Composition", type: "specialty", parents: ["f.music"] },
  { id: "s.music.performance_instrumental", name: "Performance (instrumental)", type: "specialty", parents: ["f.music"] },
  { id: "s.music.vocal_performance", name: "Vocal performance", type: "specialty", parents: ["f.music"] },
  { id: "s.music.conducting", name: "Conducting", type: "specialty", parents: ["f.music"] },
  { id: "s.music.music_theory", name: "Music theory", type: "specialty", parents: ["f.music"] },
  { id: "s.music.musicology", name: "Musicology", type: "specialty", parents: ["f.music"] },
  { id: "s.music.ethnomusicology", name: "Ethnomusicology", type: "specialty", parents: ["f.music"] },
  { id: "s.music.music_production_and_engineering", name: "Music production & engineering", type: "specialty", parents: ["f.music"] },
  { id: "s.music.songwriting", name: "Songwriting", type: "specialty", parents: ["f.music"] },

  { id: "f.literary_arts", name: "Literary arts", type: "field", parents: ["d.arts_design"] },
  { id: "s.literary_arts.fiction_novel", name: "Fiction (novel)", type: "specialty", parents: ["f.literary_arts"] },
  { id: "s.literary_arts.short_fiction", name: "Short fiction", type: "specialty", parents: ["f.literary_arts"] },
  { id: "s.literary_arts.poetry", name: "Poetry", type: "specialty", parents: ["f.literary_arts"] },
  { id: "s.literary_arts.creative_nonfiction", name: "Creative nonfiction", type: "specialty", parents: ["f.literary_arts"] },
  { id: "s.literary_arts.screenwriting", name: "Screenwriting", type: "specialty", parents: ["f.literary_arts"] },
  { id: "s.literary_arts.playwriting", name: "Playwriting", type: "specialty", parents: ["f.literary_arts"] },
  { id: "s.literary_arts.comics_and_graphic_novels", name: "Comics & graphic novels", type: "specialty", parents: ["f.literary_arts"] },

  { id: "f.film_media", name: "Film & media production", type: "field", parents: ["d.arts_design"] },
  { id: "s.film_media.cinematography", name: "Cinematography", type: "specialty", parents: ["f.film_media"] },
  { id: "s.film_media.editing", name: "Editing", type: "specialty", parents: ["f.film_media"] },
  { id: "s.film_media.sound_design", name: "Sound design", type: "specialty", parents: ["f.film_media"] },
  { id: "s.film_media.visual_effects", name: "Visual effects", type: "specialty", parents: ["f.film_media"] },
  { id: "s.film_media.animation", name: "Animation", type: "specialty", parents: ["f.film_media"] },
  { id: "s.film_media.documentary", name: "Documentary", type: "specialty", parents: ["f.film_media"] },

  { id: "f.design", name: "Design", type: "field", parents: ["d.arts_design"] },
  { id: "s.design.graphic_design", name: "Graphic design", type: "specialty", parents: ["f.design"] },
  { id: "s.design.fashion_design", name: "Fashion design", type: "specialty", parents: ["f.design"] },
  { id: "s.design.interior_design", name: "Interior design", type: "specialty", parents: ["f.design"] },
  { id: "s.design.type_design", name: "Type design", type: "specialty", parents: ["f.design"] },
  { id: "s.design.service_design", name: "Service design", type: "specialty", parents: ["f.design"] },
  { id: "s.design.information_design", name: "Information design", type: "specialty", parents: ["f.design"] },

  { id: "f.craft_arts", name: "Craft arts", type: "field", parents: ["d.arts_design"] },
  { id: "s.craft_arts.ceramics_and_pottery", name: "Ceramics & pottery", type: "specialty", parents: ["f.craft_arts"] },
  { id: "s.craft_arts.textile_arts", name: "Textile arts", type: "specialty", parents: ["f.craft_arts"] },
  { id: "s.craft_arts.glasswork", name: "Glasswork", type: "specialty", parents: ["f.craft_arts"] },
  { id: "s.craft_arts.woodworking_artisanal", name: "Woodworking (artisanal)", type: "specialty", parents: ["f.craft_arts"] },
  { id: "s.craft_arts.jewelry_and_metalsmithing", name: "Jewelry & metalsmithing", type: "specialty", parents: ["f.craft_arts"] },

  { id: "f.management", name: "Management & strategy", type: "field", parents: ["d.business_economics"] },
  { id: "s.management.corporate_strategy", name: "Corporate strategy", type: "specialty", parents: ["f.management"] },
  { id: "s.management.operations_management", name: "Operations management", type: "specialty", parents: ["f.management"] },
  { id: "s.management.project_management", name: "Project management", type: "specialty", parents: ["f.management"] },
  { id: "s.management.organizational_behavior", name: "Organizational behavior", type: "specialty", parents: ["f.management"] },
  { id: "s.management.change_management", name: "Change management", type: "specialty", parents: ["f.management"] },
  { id: "s.management.leadership", name: "Leadership", type: "specialty", parents: ["f.management"] },

  { id: "f.finance", name: "Finance", type: "field", parents: ["d.business_economics"] },
  { id: "s.finance.corporate_finance", name: "Corporate finance", type: "specialty", parents: ["f.finance"] },
  { id: "s.finance.investment_management", name: "Investment management", type: "specialty", parents: ["f.finance"] },
  { id: "s.finance.risk_management", name: "Risk management", type: "specialty", parents: ["f.finance"] },
  { id: "s.finance.banking", name: "Banking", type: "specialty", parents: ["f.finance"] },
  { id: "s.finance.real_estate_finance", name: "Real estate finance", type: "specialty", parents: ["f.finance"] },
  { id: "s.finance.insurance_and_actuarial_science", name: "Insurance & actuarial science", type: "specialty", parents: ["f.finance"] },

  { id: "f.accounting", name: "Accounting", type: "field", parents: ["d.business_economics"] },
  { id: "s.accounting.financial_accounting", name: "Financial accounting", type: "specialty", parents: ["f.accounting"] },
  { id: "s.accounting.managerial_accounting", name: "Managerial accounting", type: "specialty", parents: ["f.accounting"] },
  { id: "s.accounting.auditing", name: "Auditing", type: "specialty", parents: ["f.accounting"] },
  { id: "s.accounting.tax_accounting", name: "Tax accounting", type: "specialty", parents: ["f.accounting"] },
  { id: "s.accounting.forensic_accounting", name: "Forensic accounting", type: "specialty", parents: ["f.accounting"] },

  { id: "f.marketing", name: "Marketing", type: "field", parents: ["d.business_economics"] },
  { id: "s.marketing.brand_management", name: "Brand management", type: "specialty", parents: ["f.marketing"] },
  { id: "s.marketing.digital_marketing", name: "Digital marketing", type: "specialty", parents: ["f.marketing"] },
  { id: "s.marketing.market_research", name: "Market research", type: "specialty", parents: ["f.marketing"] },
  { id: "s.marketing.consumer_behavior", name: "Consumer behavior", type: "specialty", parents: ["f.marketing"] },
  { id: "s.marketing.advertising", name: "Advertising", type: "specialty", parents: ["f.marketing"] },
  { id: "s.marketing.public_relations", name: "Public relations", type: "specialty", parents: ["f.marketing"] },
  { id: "s.marketing.content_and_growth_marketing", name: "Content & growth marketing", type: "specialty", parents: ["f.marketing"] },

  { id: "f.entrepreneurship", name: "Entrepreneurship & innovation", type: "field", parents: ["d.business_economics"] },
  { id: "s.entrepreneurship.startup_founding", name: "Startup founding", type: "specialty", parents: ["f.entrepreneurship"] },
  { id: "s.entrepreneurship.venture_capital", name: "Venture capital", type: "specialty", parents: ["f.entrepreneurship"] },
  { id: "s.entrepreneurship.corporate_innovation", name: "Corporate innovation", type: "specialty", parents: ["f.entrepreneurship"] },
  { id: "s.entrepreneurship.social_entrepreneurship", name: "Social entrepreneurship", type: "specialty", parents: ["f.entrepreneurship"] },
  { id: "s.entrepreneurship.product_management", name: "Product management", type: "specialty", parents: ["f.entrepreneurship"] },

  { id: "f.hr", name: "Human resources", type: "field", parents: ["d.business_economics"] },
  { id: "s.hr.talent_acquisition", name: "Talent acquisition", type: "specialty", parents: ["f.hr"] },
  { id: "s.hr.compensation_and_benefits", name: "Compensation & benefits", type: "specialty", parents: ["f.hr"] },
  { id: "s.hr.learning_and_development", name: "Learning & development", type: "specialty", parents: ["f.hr"] },
  { id: "s.hr.employee_relations", name: "Employee relations", type: "specialty", parents: ["f.hr"] },
  { id: "s.hr.hr_analytics", name: "HR analytics", type: "specialty", parents: ["f.hr"] },

  { id: "f.supply_chain", name: "Supply chain & operations", type: "field", parents: ["d.business_economics"] },
  { id: "s.supply_chain.logistics", name: "Logistics", type: "specialty", parents: ["f.supply_chain"] },
  { id: "s.supply_chain.procurement", name: "Procurement", type: "specialty", parents: ["f.supply_chain"] },
  { id: "s.supply_chain.inventory_management", name: "Inventory management", type: "specialty", parents: ["f.supply_chain"] },
  { id: "s.supply_chain.manufacturing_operations", name: "Manufacturing operations", type: "specialty", parents: ["f.supply_chain"] },
  { id: "s.supply_chain.sustainability_in_operations", name: "Sustainability in operations", type: "specialty", parents: ["f.supply_chain"] },

  { id: "f.intl_business", name: "International business", type: "field", parents: ["d.business_economics"] },
  { id: "s.intl_business.trade_and_globalization", name: "Trade & globalization", type: "specialty", parents: ["f.intl_business"] },
  { id: "s.intl_business.cross_cultural_management", name: "Cross-cultural management", type: "specialty", parents: ["f.intl_business"] },
  { id: "s.intl_business.emerging_markets", name: "Emerging markets", type: "specialty", parents: ["f.intl_business"] },
  { id: "s.intl_business.foreign_direct_investment", name: "Foreign direct investment", type: "specialty", parents: ["f.intl_business"] },

  { id: "f.law", name: "Law", type: "field", parents: ["d.law_governance"], frontier: true, frontierNote: "Legal research, drafting & reasoning", benchmarks: ["LegalBench", "LexGLUE", "Bar Exam (MBE)", "CaseHOLD", "BigLaw Bench", "LegalAgentBench", "LegalBench-RAG"] },
  { id: "s.law.constitutional_law", name: "Constitutional law", type: "specialty", parents: ["f.law"] },
  { id: "s.law.criminal_law", name: "Criminal law", type: "specialty", parents: ["f.law"] },
  { id: "s.law.civil_and_tort_law", name: "Civil & tort law", type: "specialty", parents: ["f.law"] },
  { id: "s.law.contract_law", name: "Contract law", type: "specialty", parents: ["f.law"], frontier: true, frontierNote: "Contract review & drafting", benchmarks: ["CUAD", "ContractNLI"] },
  { id: "s.law.corporate_and_securities_law", name: "Corporate & securities law", type: "specialty", parents: ["f.law"], frontier: true, frontierNote: "Transactional & compliance work", benchmarks: ["MAUD"] },
  { id: "s.law.tax_law", name: "Tax law", type: "specialty", parents: ["f.law"] },
  { id: "s.law.intellectual_property", name: "Intellectual property", type: "specialty", parents: ["f.law"] },
  { id: "s.law.family_law", name: "Family law", type: "specialty", parents: ["f.law"] },
  { id: "s.law.immigration_law", name: "Immigration law", type: "specialty", parents: ["f.law"] },
  { id: "s.law.international_law", name: "International law", type: "specialty", parents: ["f.law"] },
  { id: "s.law.human_rights_law", name: "Human rights law", type: "specialty", parents: ["f.law"] },
  { id: "s.law.maritime___aviation_law", name: "Maritime / aviation law", type: "specialty", parents: ["f.law"] },

  { id: "f.public_policy", name: "Public policy", type: "field", parents: ["d.law_governance"] },
  { id: "s.public_policy.health_policy", name: "Health policy", type: "specialty", parents: ["f.public_policy"] },
  { id: "s.public_policy.education_policy", name: "Education policy", type: "specialty", parents: ["f.public_policy"] },
  { id: "s.public_policy.economic_policy", name: "Economic policy", type: "specialty", parents: ["f.public_policy"] },
  { id: "s.public_policy.tech_and_ai_policy", name: "Tech & AI policy", type: "specialty", parents: ["f.public_policy"] },
  { id: "s.public_policy.social_policy", name: "Social policy", type: "specialty", parents: ["f.public_policy"] },
  { id: "s.public_policy.foreign_policy", name: "Foreign policy", type: "specialty", parents: ["f.public_policy"] },

  { id: "f.public_admin", name: "Public administration", type: "field", parents: ["d.law_governance"] },
  { id: "s.public_admin.government_administration", name: "Government administration", type: "specialty", parents: ["f.public_admin"] },
  { id: "s.public_admin.nonprofit_management", name: "Nonprofit management", type: "specialty", parents: ["f.public_admin"] },
  { id: "s.public_admin.public_finance", name: "Public finance", type: "specialty", parents: ["f.public_admin"] },
  { id: "s.public_admin.emergency_management", name: "Emergency management", type: "specialty", parents: ["f.public_admin"] },

  { id: "f.intl_relations", name: "International relations & diplomacy", type: "field", parents: ["d.law_governance"] },
  { id: "s.intl_relations.diplomatic_practice", name: "Diplomatic practice", type: "specialty", parents: ["f.intl_relations"] },
  { id: "s.intl_relations.security_studies", name: "Security studies", type: "specialty", parents: ["f.intl_relations"] },
  { id: "s.intl_relations.international_organizations", name: "International organizations", type: "specialty", parents: ["f.intl_relations"] },
  { id: "s.intl_relations.conflict_resolution_and_peacebuilding", name: "Conflict resolution & peacebuilding", type: "specialty", parents: ["f.intl_relations"] },
  { id: "s.intl_relations.development_practice", name: "Development practice", type: "specialty", parents: ["f.intl_relations"] },

  { id: "f.criminal_justice", name: "Criminal justice", type: "field", parents: ["d.law_governance"] },
  { id: "s.criminal_justice.policing_and_law_enforcement", name: "Policing & law enforcement", type: "specialty", parents: ["f.criminal_justice"] },
  { id: "s.criminal_justice.corrections", name: "Corrections", type: "specialty", parents: ["f.criminal_justice"] },
  { id: "s.criminal_justice.judiciary_practice", name: "Judiciary practice", type: "specialty", parents: ["f.criminal_justice"] },

  { id: "f.military_defense", name: "Military & defense", type: "field", parents: ["d.law_governance"] },
  { id: "s.military_defense.strategy_and_doctrine", name: "Strategy & doctrine", type: "specialty", parents: ["f.military_defense"] },
  { id: "s.military_defense.operations_and_tactics", name: "Operations & tactics", type: "specialty", parents: ["f.military_defense"] },
  { id: "s.military_defense.intelligence", name: "Intelligence", type: "specialty", parents: ["f.military_defense"] },
  { id: "s.military_defense.logistics_military", name: "Logistics (military)", type: "specialty", parents: ["f.military_defense"] },
  { id: "s.military_defense.cyberwarfare", name: "Cyberwarfare", type: "specialty", parents: ["f.military_defense"] },
  { id: "s.military_defense.naval___air___ground_specialization", name: "Naval / air / ground specialization", type: "specialty", parents: ["f.military_defense"] },

  { id: "f.teaching", name: "Teaching", type: "field", parents: ["d.education_knowledge"] },
  { id: "s.teaching.early_childhood_education", name: "Early childhood education", type: "specialty", parents: ["f.teaching"] },
  { id: "s.teaching.primary_education", name: "Primary education", type: "specialty", parents: ["f.teaching"] },
  { id: "s.teaching.secondary_education", name: "Secondary education", type: "specialty", parents: ["f.teaching"] },
  { id: "s.teaching.higher_education_teaching", name: "Higher education teaching", type: "specialty", parents: ["f.teaching"] },
  { id: "s.teaching.vocational_teaching", name: "Vocational teaching", type: "specialty", parents: ["f.teaching"] },
  { id: "s.teaching.special_education", name: "Special education", type: "specialty", parents: ["f.teaching"] },
  { id: "s.teaching.adult_and_continuing_education", name: "Adult & continuing education", type: "specialty", parents: ["f.teaching"] },

  { id: "f.curriculum", name: "Curriculum & instruction", type: "field", parents: ["d.education_knowledge"] },
  { id: "s.curriculum.curriculum_design", name: "Curriculum design", type: "specialty", parents: ["f.curriculum"] },
  { id: "s.curriculum.instructional_design", name: "Instructional design", type: "specialty", parents: ["f.curriculum"] },
  { id: "s.curriculum.assessment_design", name: "Assessment design", type: "specialty", parents: ["f.curriculum"] },
  { id: "s.curriculum.educational_technology", name: "Educational technology", type: "specialty", parents: ["f.curriculum"], frontier: true, frontierNote: "AI tutoring & personalized learning", benchmarks: ["MathDial", "MathTutorBench", "EduBench", "MRBench"] },

  { id: "f.knowledge_mgmt", name: "Knowledge management", type: "field", parents: ["d.education_knowledge"] },
  { id: "s.knowledge_mgmt.organizational_learning", name: "Organizational learning", type: "specialty", parents: ["f.knowledge_mgmt"] },
  { id: "s.knowledge_mgmt.documentation_practice", name: "Documentation practice", type: "specialty", parents: ["f.knowledge_mgmt"] },
  { id: "s.knowledge_mgmt.technical_writing", name: "Technical writing", type: "specialty", parents: ["f.knowledge_mgmt"] },
  { id: "s.knowledge_mgmt.taxonomy_and_ontology_design", name: "Taxonomy & ontology design", type: "specialty", parents: ["f.knowledge_mgmt"] },

  { id: "f.coaching_training", name: "Coaching & training", type: "field", parents: ["d.education_knowledge"] },
  { id: "s.coaching_training.executive_coaching", name: "Executive coaching", type: "specialty", parents: ["f.coaching_training"] },
  { id: "s.coaching_training.life_coaching", name: "Life coaching", type: "specialty", parents: ["f.coaching_training"] },
  { id: "s.coaching_training.skills_training", name: "Skills training", type: "specialty", parents: ["f.coaching_training"] },
  { id: "s.coaching_training.mentorship_practice", name: "Mentorship practice", type: "specialty", parents: ["f.coaching_training"] },

  { id: "f.construction", name: "Construction trades", type: "field", parents: ["d.trades_crafts"] },
  { id: "s.construction.carpentry", name: "Carpentry", type: "specialty", parents: ["f.construction"] },
  { id: "s.construction.masonry", name: "Masonry", type: "specialty", parents: ["f.construction"] },
  { id: "s.construction.plumbing", name: "Plumbing", type: "specialty", parents: ["f.construction"] },
  { id: "s.construction.electrical_trade", name: "Electrical (trade)", type: "specialty", parents: ["f.construction"] },
  { id: "s.construction.hvac", name: "HVAC", type: "specialty", parents: ["f.construction"] },
  { id: "s.construction.roofing", name: "Roofing", type: "specialty", parents: ["f.construction"] },
  { id: "s.construction.welding", name: "Welding", type: "specialty", parents: ["f.construction"] },
  { id: "s.construction.heavy_equipment_operation", name: "Heavy equipment operation", type: "specialty", parents: ["f.construction"] },

  { id: "f.mech_repair", name: "Mechanical & repair trades", type: "field", parents: ["d.trades_crafts"] },
  { id: "s.mech_repair.automotive_repair", name: "Automotive repair", type: "specialty", parents: ["f.mech_repair"] },
  { id: "s.mech_repair.aircraft_maintenance", name: "Aircraft maintenance", type: "specialty", parents: ["f.mech_repair"] },
  { id: "s.mech_repair.marine_mechanics", name: "Marine mechanics", type: "specialty", parents: ["f.mech_repair"] },
  { id: "s.mech_repair.industrial_machinery_repair", name: "Industrial machinery repair", type: "specialty", parents: ["f.mech_repair"] },
  { id: "s.mech_repair.small_engine_repair", name: "Small engine repair", type: "specialty", parents: ["f.mech_repair"] },
  { id: "s.mech_repair.locksmithing", name: "Locksmithing", type: "specialty", parents: ["f.mech_repair"] },

  { id: "f.culinary", name: "Culinary arts", type: "field", parents: ["d.trades_crafts"] },
  { id: "s.culinary.cuisine_regional_traditions", name: "Cuisine (regional traditions)", type: "specialty", parents: ["f.culinary"] },
  { id: "s.culinary.pastry_and_baking", name: "Pastry & baking", type: "specialty", parents: ["f.culinary"] },
  { id: "s.culinary.butchery_and_charcuterie", name: "Butchery & charcuterie", type: "specialty", parents: ["f.culinary"] },
  { id: "s.culinary.sommelier___beverage", name: "Sommelier / beverage", type: "specialty", parents: ["f.culinary"] },
  { id: "s.culinary.food_styling", name: "Food styling", type: "specialty", parents: ["f.culinary"] },
  { id: "s.culinary.restaurant_operations", name: "Restaurant operations", type: "specialty", parents: ["f.culinary"] },

  { id: "f.agriculture", name: "Agriculture & food production", type: "field", parents: ["d.trades_crafts"] },
  { id: "s.agriculture.crop_farming", name: "Crop farming", type: "specialty", parents: ["f.agriculture"] },
  { id: "s.agriculture.livestock_husbandry", name: "Livestock husbandry", type: "specialty", parents: ["f.agriculture"] },
  { id: "s.agriculture.aquaculture", name: "Aquaculture", type: "specialty", parents: ["f.agriculture"] },
  { id: "s.agriculture.forestry", name: "Forestry", type: "specialty", parents: ["f.agriculture"] },
  { id: "s.agriculture.beekeeping", name: "Beekeeping", type: "specialty", parents: ["f.agriculture"] },
  { id: "s.agriculture.viticulture", name: "Viticulture", type: "specialty", parents: ["f.agriculture"] },
  { id: "s.agriculture.organic_and_regenerative_farming", name: "Organic & regenerative farming", type: "specialty", parents: ["f.agriculture"] },

  { id: "f.personal_services", name: "Personal services", type: "field", parents: ["d.trades_crafts"] },
  { id: "s.personal_services.hairdressing_and_barbering", name: "Hairdressing & barbering", type: "specialty", parents: ["f.personal_services"] },
  { id: "s.personal_services.cosmetology_and_esthetics", name: "Cosmetology & esthetics", type: "specialty", parents: ["f.personal_services"] },
  { id: "s.personal_services.tattoo_and_body_art", name: "Tattoo & body art", type: "specialty", parents: ["f.personal_services"] },
  { id: "s.personal_services.massage_therapy", name: "Massage therapy", type: "specialty", parents: ["f.personal_services"] },
  { id: "s.personal_services.personal_training", name: "Personal training", type: "specialty", parents: ["f.personal_services"] },

  { id: "f.hospitality", name: "Hospitality & tourism", type: "field", parents: ["d.trades_crafts"] },
  { id: "s.hospitality.hotel_management", name: "Hotel management", type: "specialty", parents: ["f.hospitality"] },
  { id: "s.hospitality.event_planning", name: "Event planning", type: "specialty", parents: ["f.hospitality"] },
  { id: "s.hospitality.tour_guiding", name: "Tour guiding", type: "specialty", parents: ["f.hospitality"] },
  { id: "s.hospitality.bartending_and_mixology", name: "Bartending & mixology", type: "specialty", parents: ["f.hospitality"] },

  { id: "f.transportation", name: "Transportation & logistics", type: "field", parents: ["d.trades_crafts"] },
  { id: "s.transportation.commercial_driving", name: "Commercial driving", type: "specialty", parents: ["f.transportation"] },
  { id: "s.transportation.piloting_aviation", name: "Piloting (aviation)", type: "specialty", parents: ["f.transportation"] },
  { id: "s.transportation.maritime_navigation", name: "Maritime navigation", type: "specialty", parents: ["f.transportation"] },
  { id: "s.transportation.rail_operations", name: "Rail operations", type: "specialty", parents: ["f.transportation"] },
  { id: "s.transportation.dispatch_and_coordination", name: "Dispatch & coordination", type: "specialty", parents: ["f.transportation"] },

  { id: "f.sports", name: "Sports & physical performance", type: "field", parents: ["d.trades_crafts"] },
  { id: "s.sports.team_sports", name: "Team sports", type: "specialty", parents: ["f.sports"] },
  { id: "s.sports.individual_sports", name: "Individual sports", type: "specialty", parents: ["f.sports"] },
  { id: "s.sports.combat_sports___martial_arts", name: "Combat sports / martial arts", type: "specialty", parents: ["f.sports"] },
  { id: "s.sports.coaching", name: "Coaching", type: "specialty", parents: ["f.sports"] },
  { id: "s.sports.athletic_training_and_conditioning", name: "Athletic training & conditioning", type: "specialty", parents: ["f.sports"] },
  { id: "s.sports.officiating", name: "Officiating", type: "specialty", parents: ["f.sports"] },
  { id: "s.sports.esports", name: "Esports", type: "specialty", parents: ["f.sports"] },

  { id: "f.outdoor_survival", name: "Outdoor & survival skills", type: "field", parents: ["d.trades_crafts"] },
  { id: "s.outdoor_survival.wilderness_guiding", name: "Wilderness guiding", type: "specialty", parents: ["f.outdoor_survival"] },
  { id: "s.outdoor_survival.mountaineering_and_climbing", name: "Mountaineering & climbing", type: "specialty", parents: ["f.outdoor_survival"] },
  { id: "s.outdoor_survival.hunting_and_tracking", name: "Hunting & tracking", type: "specialty", parents: ["f.outdoor_survival"] },
  { id: "s.outdoor_survival.fishing", name: "Fishing", type: "specialty", parents: ["f.outdoor_survival"] },
  { id: "s.outdoor_survival.search_and_rescue", name: "Search & rescue", type: "specialty", parents: ["f.outdoor_survival"] },

  { id: "f.public_safety", name: "Public safety & first response", type: "field", parents: ["d.trades_crafts"] },
  { id: "s.public_safety.firefighting", name: "Firefighting", type: "specialty", parents: ["f.public_safety"] },
  { id: "s.public_safety.emergency_medical_services", name: "Emergency medical services", type: "specialty", parents: ["f.public_safety"] },
  { id: "s.public_safety.lifeguarding", name: "Lifeguarding", type: "specialty", parents: ["f.public_safety"] },
  { id: "s.public_safety.hazmat_response", name: "Hazmat response", type: "specialty", parents: ["f.public_safety"] },

  // Cross-cutting fields (multi-parent)
  { id: "x.bioinformatics", name: "Bioinformatics", type: "cross_cutting", tier: "major", parents: ["f.biology", "f.software_eng", "f.statistics", "f.clinical_med"], note: "Genomic data analysis, computational biology", frontier: true, frontierNote: "AI for science protein structure & biology", benchmarks: ["CASP", "ProteinGym"] },
  { id: "x.data_science", name: "Data science", type: "cross_cutting", tier: "major", parents: ["f.statistics", "f.software_eng", "f.ai_ml", "f.management", "f.sociology"], note: "Inference and prediction over real-world data" },
  { id: "x.cognitive_science", name: "Cognitive science", type: "cross_cutting", tier: "major", parents: ["f.psychology", "f.biology", "f.linguistics", "f.philosophy", "f.ai_ml"], note: "Mind, brain, and intelligence across substrates", frontier: true, frontierNote: "Understanding reasoning & intelligence", benchmarks: ["ARC-AGI", "RAVEN", "BigToM", "SocialIQa"] },
  { id: "x.environmental_studies", name: "Environmental studies", type: "cross_cutting", tier: "major", parents: ["f.earth_sciences", "f.biology", "f.public_policy", "f.energy_env_eng", "f.economics"], note: "Climate, ecology, sustainability" },
  { id: "x.public_health", name: "Public health", type: "cross_cutting", tier: "major", parents: ["f.clinical_med", "f.statistics", "f.public_policy", "f.sociology"], note: "Population health and intervention" },
  { id: "x.digital_humanities", name: "Digital humanities", type: "cross_cutting", tier: "major", parents: ["f.history", "f.literature", "f.software_eng", "f.knowledge_mgmt", "f.visual_arts"], note: "Computational methods for cultural inquiry" },
  { id: "x.ai_ethics_policy", name: "AI ethics & policy", type: "cross_cutting", tier: "major", parents: ["f.ai_ml", "f.philosophy", "f.law", "f.public_policy"], note: "Governance and ethics of AI systems", frontier: true, frontierNote: "Evals, governance & safety policy", benchmarks: ["BBQ", "DecodingTrust", "TruthfulQA"] },

  { id: "x.neuroscience", name: "Neuroscience (integrative)", type: "cross_cutting", tier: "significant", parents: ["f.biology", "f.clinical_med", "f.psychology"], note: "Sits between basic and clinical" },
  { id: "x.behavioral_econ", name: "Behavioral economics", type: "cross_cutting", tier: "significant", parents: ["f.economics", "f.psychology", "f.management"], note: "Decisions under real human conditions" },
  { id: "x.computational_ling", name: "Computational linguistics", type: "cross_cutting", tier: "significant", parents: ["f.linguistics", "f.software_eng", "f.ai_ml"], note: "NLP and language modeling", frontier: true, frontierNote: "Foundations of modern language modeling", benchmarks: ["GLUE", "SuperGLUE", "XTREME", "FLORES"] },
  { id: "x.forensic_science", name: "Forensic science", type: "cross_cutting", tier: "significant", parents: ["f.chemistry", "f.biology", "f.law"], note: "Scientific evidence for legal use" },
  { id: "x.health_informatics", name: "Health informatics", type: "cross_cutting", tier: "significant", parents: ["f.clinical_med", "f.software_eng", "f.info_systems"], note: "Clinical data and EHR systems" },
  { id: "x.gis", name: "Geographic information science", type: "cross_cutting", tier: "significant", parents: ["f.geography_human", "f.software_eng", "f.earth_sciences"], note: "Spatial analysis and mapping" },
  { id: "x.urban_planning", name: "Urban planning", type: "cross_cutting", tier: "significant", parents: ["f.civil_eng", "f.public_policy", "f.sociology"], note: "City design and governance" },
  { id: "x.materials_science", name: "Materials science", type: "cross_cutting", tier: "significant", parents: ["f.chemistry", "f.physics", "f.materials_eng"], note: "Cross-cutting between chemistry, physics, engineering" },
  { id: "x.quant_finance", name: "Quantitative finance", type: "cross_cutting", tier: "significant", parents: ["f.mathematics", "f.finance", "f.software_eng"], note: "Stochastic modeling for markets" },
  { id: "x.game_design", name: "Game design", type: "cross_cutting", tier: "significant", parents: ["f.software_eng", "f.visual_arts", "f.psychology"], note: "Systems, narrative, and player experience" },
  { id: "x.industrial_design", name: "Industrial design", type: "cross_cutting", tier: "significant", parents: ["f.design", "f.mech_eng", "f.management"], note: "Form, function, manufacturability" },
  { id: "x.architecture", name: "Architecture", type: "cross_cutting", tier: "significant", parents: ["f.design", "f.civil_eng", "f.construction"], note: "Aesthetic, structural, constructible" },
  { id: "x.library_info_science", name: "Library & information science", type: "cross_cutting", tier: "significant", parents: ["f.knowledge_mgmt", "f.software_eng", "f.literature"], note: "Organizing and retrieving knowledge" },
  { id: "x.sports_science", name: "Sports science", type: "cross_cutting", tier: "significant", parents: ["f.clinical_med", "f.biology", "f.sports"], note: "Performance, physiology, training" },
  { id: "x.science_communication", name: "Science communication", type: "cross_cutting", tier: "significant", parents: ["f.communication", "f.literary_arts", "f.education_research"], note: "Translating expertise for public" },

  { id: "x.biomedical_eng", name: "Biomedical engineering", type: "cross_cutting", tier: "pair", parents: ["f.mech_eng", "f.clinical_med"], note: "Devices, prosthetics, imaging" },
  { id: "x.mathematical_biology", name: "Mathematical biology", type: "cross_cutting", tier: "pair", parents: ["f.mathematics", "f.biology"], note: "Modeling biological systems" },
  { id: "x.econometrics", name: "Econometrics", type: "cross_cutting", tier: "pair", parents: ["f.economics", "f.statistics"], note: "Empirical methods for economics" },
  { id: "x.medical_anthropology", name: "Medical anthropology", type: "cross_cutting", tier: "pair", parents: ["f.anthropology", "f.clinical_med"], note: "Culture and medicine" },
  { id: "x.environmental_law", name: "Environmental law", type: "cross_cutting", tier: "pair", parents: ["f.law", "f.earth_sciences"], note: "Regulating ecological systems" },
  { id: "x.sociolinguistics", name: "Sociolinguistics", type: "cross_cutting", tier: "pair", parents: ["f.linguistics", "f.sociology"], note: "Language in social context" },
  { id: "x.mathematical_physics", name: "Mathematical physics", type: "cross_cutting", tier: "pair", parents: ["f.mathematics", "f.physics"], note: "Rigorous foundations of physical theory" },
  { id: "x.astrobiology", name: "Astrobiology", type: "cross_cutting", tier: "pair", parents: ["f.biology", "f.space_astronomy"], note: "Life beyond Earth" },
  { id: "x.music_technology", name: "Music technology", type: "cross_cutting", tier: "pair", parents: ["f.music", "f.elec_eng"], note: "Instruments, recording, audio software" },
  { id: "x.culinary_science", name: "Culinary science", type: "cross_cutting", tier: "pair", parents: ["f.culinary", "f.chemistry"], note: "Modernist cuisine, food chemistry" },
];

// Lookup helpers built once from the flat node list.
export const nodeById: Record<string, OntologyNode> = Object.fromEntries(
  nodes.map((n) => [n.id, n])
);

// Ids of nodes flagged as a current frontier-lab focus area.
export const frontierIds: Set<string> = new Set(
  nodes.filter((n) => n.frontier).map((n) => n.id)
);

// Ids of nodes that have at least one named evaluation benchmark.
export const benchmarkIds: Set<string> = new Set(
  nodes.filter((n) => n.benchmarks && n.benchmarks.length > 0).map((n) => n.id)
);

// Total count of distinct benchmark names across the ontology.
export const benchmarkCount: number = new Set(
  nodes.flatMap((n) => n.benchmarks ?? [])
).size;

// Where to read more about each benchmark (paper / leaderboard / repo).
// Names not listed fall back to a web search via benchmarkUrl().
export const benchmarkUrls: Record<string, string> = {
  // General / reasoning
  MMLU: "https://github.com/hendrycks/test",
  "MMLU-Pro": "https://github.com/TIGER-AI-Lab/MMLU-Pro",
  "ARC-AGI": "https://arcprize.org/",
  GPQA: "https://github.com/idavidrein/gpqa",
  "Humanity's Last Exam": "https://lastexam.ai/",
  GAIA: "https://huggingface.co/datasets/gaia-benchmark/GAIA",
  "BIG-Bench Hard": "https://github.com/suzgunmirac/BIG-Bench-Hard",
  GLUE: "https://gluebenchmark.com/",
  SuperGLUE: "https://super.gluebenchmark.com/",
  DROP: "https://allenai.org/data/drop",
  LiveBench: "https://livebench.ai/",
  "τ-bench": "https://github.com/sierra-research/tau-bench",
  "τ²-bench": "https://github.com/sierra-research/tau2-bench",
  BFCL: "https://gorilla.cs.berkeley.edu/leaderboard.html",
  OSWorld: "https://os-world.github.io/",
  AndroidWorld: "https://github.com/google-research/android_world",
  XTREME: "https://sites.research.google/xtreme/",
  FLORES: "https://github.com/facebookresearch/flores",
  // Vision / multimodal
  ImageNet: "https://www.image-net.org/",
  COCO: "https://cocodataset.org/",
  MMMU: "https://mmmu-benchmark.github.io/",
  MathVista: "https://mathvista.github.io/",
  DocVQA: "https://www.docvqa.org/",
  "Video-MME": "https://video-mme.github.io/",
  MMBench: "https://github.com/open-compass/MMBench",
  // RL / robotics
  "Atari (ALE)": "https://github.com/Farama-Foundation/Arcade-Learning-Environment",
  MuJoCo: "https://mujoco.org/",
  ProcGen: "https://github.com/openai/procgen",
  "Open X-Embodiment": "https://robotics-transformer-x.github.io/",
  RLBench: "https://sites.google.com/view/rlbench",
  CALVIN: "https://github.com/mees/calvin",
  BEHAVIOR: "https://behavior.stanford.edu/",
  // Safety / ethics
  TruthfulQA: "https://github.com/sylinrl/TruthfulQA",
  HarmBench: "https://www.harmbench.org/",
  AgentHarm: "https://huggingface.co/datasets/ai-safety-institute/AgentHarm",
  MACHIAVELLI: "https://aypan17.github.io/machiavelli/",
  BBQ: "https://github.com/nyu-mll/BBQ",
  DecodingTrust: "https://decodingtrust.github.io/",
  // Generative
  GenEval: "https://github.com/djghosh13/geneval",
  FID: "https://arxiv.org/abs/1706.08500",
  HEIM: "https://crfm.stanford.edu/heim/latest/",
  VBench: "https://vchitect.github.io/VBench-project/",
  // Infra
  MLPerf: "https://mlcommons.org/benchmarks/",
  "MLPerf Training": "https://mlcommons.org/benchmarks/training/",
  "MLPerf Inference": "https://mlcommons.org/benchmarks/inference-datacenter/",
  // Coding
  "SWE-bench": "https://www.swebench.com/",
  "SWE-bench Verified": "https://www.swebench.com/",
  "SWE-bench Multimodal": "https://www.swebench.com/multimodal.html",
  HumanEval: "https://github.com/openai/human-eval",
  LiveCodeBench: "https://livecodebench.github.io/",
  "Aider Polyglot": "https://aider.chat/docs/leaderboards/",
  BigCodeBench: "https://bigcode-bench.github.io/",
  MBPP: "https://github.com/google-research/google-research/tree/master/mbpp",
  CodeContests: "https://github.com/google-deepmind/code_contests",
  WebArena: "https://webarena.dev/",
  Design2Code: "https://salt-nlp.github.io/Design2Code/",
  // Medicine
  "MedQA (USMLE)": "https://github.com/jind11/MedQA",
  MedMCQA: "https://medmcqa.github.io/",
  PubMedQA: "https://pubmedqa.github.io/",
  HealthBench: "https://openai.com/index/healthbench/",
  MultiMedQA: "https://arxiv.org/abs/2212.13138",
  MedXpertQA: "https://medxpertqa.github.io/",
  DDXPlus: "https://github.com/mila-iqia/ddxplus",
  "MIMIC-CXR": "https://physionet.org/content/mimic-cxr/",
  CheXpert: "https://stanfordmlgroup.github.io/competitions/chexpert/",
  RadQA: "https://paperswithcode.com/dataset/radqa",
  PathVQA: "https://github.com/UCSD-AI4H/PathVQA",
  PatchCamelyon: "https://github.com/basveeling/pcam",
  "Therapeutics Data Commons": "https://tdcommons.ai/",
  MoleculeNet: "https://moleculenet.org/",
  // Law
  LegalBench: "https://hazyresearch.stanford.edu/legalbench/",
  "LegalBench-RAG": "https://github.com/zeroentropy-ai/legalbenchrag",
  LexGLUE: "https://github.com/coastalcph/lex-glue",
  "Bar Exam (MBE)": "https://arxiv.org/abs/2212.14402",
  CaseHOLD: "https://github.com/reglab/casehold",
  "BigLaw Bench": "https://github.com/harveyai/biglaw-bench",
  LegalAgentBench: "https://github.com/CSHaitao/LegalAgentBench",
  CUAD: "https://www.atticusprojectai.org/cuad",
  ContractNLI: "https://stanfordnlp.github.io/contract-nli/",
  MAUD: "https://github.com/TheAtticusProject/maud",
  // Mathematics / formal
  MATH: "https://github.com/hendrycks/math",
  GSM8K: "https://github.com/openai/grade-school-math",
  AIME: "https://maa.org/math-competitions/american-invitational-mathematics-examination-aime",
  FrontierMath: "https://epoch.ai/frontiermath",
  PutnamBench: "https://github.com/trishullab/PutnamBench",
  miniF2F: "https://github.com/openai/miniF2F",
  ProofNet: "https://github.com/zhangir-azerbayev/ProofNet",
  // Science
  CASP: "https://predictioncenter.org/",
  ProteinGym: "https://proteingym.org/",
};

// Link for a benchmark name; falls back to a web search when not curated.
export function benchmarkUrl(name: string): string {
  return (
    benchmarkUrls[name] ??
    `https://www.google.com/search?q=${encodeURIComponent(`${name} benchmark`)}`
  );
}

// ---------------------------------------------------------------------------
// Axis B knowledge kinds & weight profiles (schema v1.1)
// Each profile is a 7-way split (summing to 100) describing what kind of
// knowing a domain/field demands. Only domains and cross-cutting fields carry
// profiles; cross-cutting ones are a tier-weighted blend of their parent
// domains plus an integration bonus toward conceptual & metacognitive.
// ---------------------------------------------------------------------------

export type KnowledgeKind =
  | "propositional"
  | "conceptual"
  | "procedural"
  | "tacit"
  | "phronetic"
  | "episodic"
  | "metacognitive";

export type WeightProfile = Record<KnowledgeKind, number>;

export const knowledgeKindOrder: KnowledgeKind[] = [
  "propositional",
  "conceptual",
  "procedural",
  "tacit",
  "phronetic",
  "episodic",
  "metacognitive",
];

// How readily a (largely text-trained) AI acquires a kind of knowing.
export type AiCaptureLevel = "well" | "partial" | "resists";
export const aiCaptureLabels: Record<AiCaptureLevel, string> = {
  well: "Captured well",
  partial: "Captured partially",
  resists: "Resists capture",
};
export const aiCaptureColors: Record<AiCaptureLevel, string> = {
  well: "#5B7B6F",
  partial: "#C9A227",
  resists: "#C4562A",
};

export const knowledgeKinds: Record<
  KnowledgeKind,
  {
    label: string;
    description: string;
    definition: string;
    color: string;
    aiCapture: { level: AiCaptureLevel; note: string };
  }
> = {
  propositional: {
    label: "Propositional",
    description: "Facts, claims, theorems.",
    definition:
      "Stating true claims “the atomic number of carbon is 6.” Writable, testable, lookup-able. Necessary but rarely sufficient; the kind a base language model picks up most easily from text.",
    color: "#C4562A",
    aiCapture: {
      level: "well",
      note: "Lives in text and transfers almost for free during pre-training facts are what LLMs are best at.",
    },
  },
  conceptual: {
    label: "Conceptual",
    description: "Models, theories, classifications.",
    definition:
      "The structure that organizes propositions models, theories, taxonomies. It lets you generate new propositions rather than recall them. A few good concepts replace thousands of facts; top experts almost always score high here.",
    color: "#7A8450",
    aiCapture: {
      level: "well",
      note: "Models and theories live in text too among the things LLMs capture best.",
    },
  },
  procedural: {
    label: "Procedural",
    description: "Know-how. Techniques and methods.",
    definition:
      "Know-how you can articulate and teach titrating a medication, doing a Fourier transform, laying a brick course straight. Procedures can be written into manuals, but they handle the typical case, not the edge case.",
    color: "#3F6F8F",
    aiCapture: {
      level: "well",
      note: "Articulable step-by-step methods can be written down and increasingly executed by tool-using agents.",
    },
  },
  tacit: {
    label: "Tacit",
    description: "Embodied, inarticulable judgment.",
    definition:
      "The part you know but cannot fully say the chef tasting a sauce, the radiologist’s eye drawn to a shadow before they can explain why. Polanyi: “we know more than we can tell.” It transfers through apprenticeship, not text.",
    color: "#B8742F",
    aiCapture: {
      level: "resists",
      note: "Not in the text tacit feel forms through embodied practice. Needs grounding beyond text.",
    },
  },
  phronetic: {
    label: "Phronetic",
    description: "Practical wisdom in particulars.",
    definition:
      "Aristotle’s phronesis practical wisdom about what to do here, now, given everything at stake. A constitutional judge, a senior diplomat, a great teacher running a classroom. Weighing values and competing goods with no algorithm.",
    color: "#FF5C00",
    aiCapture: {
      level: "resists",
      note: "Phronesis forms through consequential judgment under real stakes the hard frontier for text-trained models.",
    },
  },
  episodic: {
    label: "Episodic",
    description: "Specific remembered cases.",
    definition:
      "The bank of specific remembered instances an expert reasons from. Doctors who’ve seen ten thousand patients; a lawyer recalling that this fact pattern was like a 2014 case. Underweighted in academic accounts, enormous in practice.",
    color: "#C9A227",
    aiCapture: {
      level: "partial",
      note: "Approximated via retrieval and large context windows but only for the cases actually written down.",
    },
  },
  metacognitive: {
    label: "Metacognitive",
    description: "Knowing about your own knowing.",
    definition:
      "Knowing about your own knowing what you know, what you don’t, when to trust intuition, when to slow down, when to ask for help. The single best predictor of top vs. merely competent: top experts know their edges.",
    color: "#5B7B6F",
    aiCapture: {
      level: "resists",
      note: "Needs calibrated self-knowledge built from feedback not present in the text.",
    },
  },
};

export const crosscuttingStrategy = {
  name: "blend_plus_integration_bonus_v1",
  description:
    "Average parent-domain profiles, then redistribute a tier-scaled bonus from propositional/procedural/tacit/episodic toward conceptual & metacognitive.",
  tierBonuses: { major: 8, significant: 5, pair: 3 } as Record<Tier, number>,
};

// Profiles keyed by node id (12 domains + 32 cross-cutting fields).
export const weightProfiles: Record<string, WeightProfile> = {
  "d.natural_sciences": { propositional: 18, conceptual: 28, procedural: 14, tacit: 6, phronetic: 6, episodic: 8, metacognitive: 20 },
  "d.formal_sciences": { propositional: 14, conceptual: 36, procedural: 12, tacit: 4, phronetic: 4, episodic: 6, metacognitive: 24 },
  "d.applied_sciences": { propositional: 14, conceptual: 18, procedural: 28, tacit: 12, phronetic: 10, episodic: 8, metacognitive: 10 },
  "d.health_medicine": { propositional: 14, conceptual: 16, procedural: 22, tacit: 14, phronetic: 16, episodic: 12, metacognitive: 6 },
  "d.technology_computing": { propositional: 10, conceptual: 22, procedural: 30, tacit: 10, phronetic: 8, episodic: 8, metacognitive: 12 },
  "d.social_sciences": { propositional: 14, conceptual: 32, procedural: 14, tacit: 6, phronetic: 10, episodic: 8, metacognitive: 16 },
  "d.humanities": { propositional: 16, conceptual: 30, procedural: 8, tacit: 10, phronetic: 12, episodic: 10, metacognitive: 14 },
  "d.arts_design": { propositional: 6, conceptual: 14, procedural: 22, tacit: 24, phronetic: 14, episodic: 12, metacognitive: 8 },
  "d.business_economics": { propositional: 10, conceptual: 18, procedural: 18, tacit: 12, phronetic: 22, episodic: 14, metacognitive: 6 },
  "d.law_governance": { propositional: 16, conceptual: 18, procedural: 14, tacit: 8, phronetic: 24, episodic: 14, metacognitive: 6 },
  "d.education_knowledge": { propositional: 10, conceptual: 18, procedural: 22, tacit: 14, phronetic: 16, episodic: 10, metacognitive: 10 },
  "d.trades_crafts": { propositional: 6, conceptual: 8, procedural: 32, tacit: 28, phronetic: 12, episodic: 10, metacognitive: 4 },

  "x.bioinformatics": { propositional: 12, conceptual: 31, procedural: 16, tacit: 7, phronetic: 8, episodic: 7, metacognitive: 19 },
  "x.data_science": { propositional: 10, conceptual: 31, procedural: 17, tacit: 7, phronetic: 10, episodic: 8, metacognitive: 17 },
  "x.cognitive_science": { propositional: 13, conceptual: 33, procedural: 12, tacit: 7, phronetic: 10, episodic: 7, metacognitive: 18 },
  "x.environmental_studies": { propositional: 13, conceptual: 30, procedural: 14, tacit: 7, phronetic: 11, episodic: 8, metacognitive: 17 },
  "x.public_health": { propositional: 12, conceptual: 30, procedural: 13, tacit: 7, phronetic: 14, episodic: 8, metacognitive: 16 },
  "x.digital_humanities": { propositional: 10, conceptual: 27, procedural: 15, tacit: 12, phronetic: 12, episodic: 9, metacognitive: 15 },
  "x.ai_ethics_policy": { propositional: 12, conceptual: 27, procedural: 13, tacit: 8, phronetic: 17, episodic: 10, metacognitive: 13 },
  "x.neuroscience": { propositional: 13, conceptual: 28, procedural: 16, tacit: 8, phronetic: 11, episodic: 8, metacognitive: 16 },
  "x.behavioral_econ": { propositional: 12, conceptual: 30, procedural: 13, tacit: 7, phronetic: 14, episodic: 9, metacognitive: 15 },
  "x.computational_ling": { propositional: 11, conceptual: 27, procedural: 21, tacit: 9, phronetic: 9, episodic: 8, metacognitive: 15 },
  "x.forensic_science": { propositional: 15, conceptual: 28, procedural: 13, tacit: 6, phronetic: 12, episodic: 9, metacognitive: 17 },
  "x.health_informatics": { propositional: 10, conceptual: 23, procedural: 26, tacit: 10, phronetic: 11, episodic: 8, metacognitive: 12 },
  "x.gis": { propositional: 13, conceptual: 31, procedural: 17, tacit: 6, phronetic: 8, episodic: 7, metacognitive: 18 },
  "x.urban_planning": { propositional: 14, conceptual: 24, procedural: 17, tacit: 8, phronetic: 15, episodic: 9, metacognitive: 13 },
  "x.materials_science": { propositional: 15, conceptual: 27, procedural: 18, tacit: 7, phronetic: 7, episodic: 7, metacognitive: 19 },
  "x.quant_finance": { propositional: 10, conceptual: 29, procedural: 18, tacit: 8, phronetic: 11, episodic: 8, metacognitive: 16 },
  "x.game_design": { propositional: 9, conceptual: 26, procedural: 20, tacit: 12, phronetic: 11, episodic: 8, metacognitive: 14 },
  "x.industrial_design": { propositional: 9, conceptual: 20, procedural: 21, tacit: 15, phronetic: 15, episodic: 10, metacognitive: 10 },
  "x.architecture": { propositional: 8, conceptual: 16, procedural: 27, tacit: 19, phronetic: 12, episodic: 9, metacognitive: 9 },
  "x.library_info_science": { propositional: 11, conceptual: 27, procedural: 18, tacit: 10, phronetic: 12, episodic: 8, metacognitive: 14 },
  "x.sports_science": { propositional: 12, conceptual: 20, procedural: 21, tacit: 15, phronetic: 11, episodic: 9, metacognitive: 12 },
  "x.science_communication": { propositional: 10, conceptual: 30, procedural: 15, tacit: 11, phronetic: 11, episodic: 8, metacognitive: 15 },
  "x.biomedical_eng": { propositional: 13, conceptual: 19, procedural: 24, tacit: 12, phronetic: 13, episodic: 10, metacognitive: 9 },
  "x.mathematical_biology": { propositional: 15, conceptual: 34, procedural: 12, tacit: 5, phronetic: 5, episodic: 6, metacognitive: 23 },
  "x.econometrics": { propositional: 13, conceptual: 36, procedural: 12, tacit: 5, phronetic: 7, episodic: 6, metacognitive: 21 },
  "x.medical_anthropology": { propositional: 13, conceptual: 26, procedural: 18, tacit: 9, phronetic: 13, episodic: 9, metacognitive: 12 },
  "x.environmental_law": { propositional: 16, conceptual: 25, procedural: 13, tacit: 7, phronetic: 15, episodic: 10, metacognitive: 14 },
  "x.sociolinguistics": { propositional: 15, conceptual: 33, procedural: 10, tacit: 7, phronetic: 11, episodic: 8, metacognitive: 16 },
  "x.mathematical_physics": { propositional: 15, conceptual: 34, procedural: 12, tacit: 5, phronetic: 5, episodic: 6, metacognitive: 23 },
  "x.astrobiology": { propositional: 17, conceptual: 30, procedural: 13, tacit: 6, phronetic: 6, episodic: 7, metacognitive: 21 },
  "x.music_technology": { propositional: 10, conceptual: 18, procedural: 23, tacit: 17, phronetic: 12, episodic: 10, metacognitive: 10 },
  "x.culinary_science": { propositional: 11, conceptual: 20, procedural: 22, tacit: 16, phronetic: 9, episodic: 9, metacognitive: 13 },
};
