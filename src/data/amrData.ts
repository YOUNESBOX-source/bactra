import type {
  AntifungalAgent,
  AntiviralAgent,
  QuizQuestion,
  ResistanceGene,
} from '../types/microbiology';

export const RESISTANCE_GENES: ResistanceGene[] = [
  {
    gene: 'mecA / mecC',
    mechanism: 'Encodes altered penicillin-binding protein PBP2a with low affinity for β-lactams.',
    visualMode: 'target_mutation',
    organisms: 'MRSA, Methicillin-resistant S. epidermidis',
    drugsKnockedOut: 'Nearly all penicillins, cephalosporins, and carbapenems',
    drugsStillActive: 'Vancomycin, Linezolid, Daptomycin, Ceftaroline, Doxycycline, TMP-SMX',
  },
  {
    gene: 'blaCTX-M / blaSHV (ESBL)',
    mechanism: 'Extended-spectrum β-lactamase in periplasm hydrolyzes oxyimino-cephalosporins & aztreonam.',
    visualMode: 'beta_lactamase',
    organisms: 'E. coli, Klebsiella pneumoniae, Proteus',
    drugsKnockedOut: 'Penicillins, Ceftriaxone, Cefotaxime, Aztreonam (often Cefepime)',
    drugsStillActive: 'Meropenem, Ertapenem (Carbapenems); Nitrofurantoin/Fosfomycin for cystitis',
  },
  {
    gene: 'blaAmpC',
    mechanism: 'Inducible chromosomal cephalosporinase not inhibited by clavulanate or tazobactam.',
    visualMode: 'beta_lactamase',
    organisms: 'Enterobacter cloacae, Citrobacter, Serratia, Pseudomonas',
    drugsKnockedOut: '1st–3rd gen cephalosporins, Amox-Clav, Pip-Tazo (variable)',
    drugsStillActive: 'Cefepime (4th gen), Meropenem, Ertapenem, Fluoroquinolones',
  },
  {
    gene: 'blaKPC / blaNDM-1 (CRE)',
    mechanism: 'Carbapenemase (serine KPC or metallo-β-lactamase NDM-1) hydrolyzes virtually all β-lactams.',
    visualMode: 'beta_lactamase',
    organisms: 'Klebsiella pneumoniae, E. coli, Acinetobacter',
    drugsKnockedOut: 'Penicillins, Cephalosporins, Carbapenems (Meropenem/Ertapenem)',
    drugsStillActive: 'Colistin, Ceftazidime-avibactam (KPC only), Cefiderocol',
  },
  {
    gene: 'vanA / vanB',
    mechanism: 'Replaces peptidoglycan D-Ala-D-Ala terminus with D-Ala-D-Lac, dropping vancomycin affinity 1,000-fold.',
    visualMode: 'target_mutation',
    organisms: 'VRE (Enterococcus faecium / faecalis)',
    drugsKnockedOut: 'Vancomycin (and teicoplanin for vanA)',
    drugsStillActive: 'Linezolid, Daptomycin (high-dose)',
  },
  {
    gene: 'oprD porin loss',
    mechanism: 'Downregulation or mutation of outer-membrane OprD porin blocks carbapenem entry into periplasm.',
    visualMode: 'porin_loss',
    organisms: 'Pseudomonas aeruginosa',
    drugsKnockedOut: 'Imipenem, Meropenem (reduced susceptibility)',
    drugsStillActive: 'Cefepime, Pip-Tazo, Ciprofloxacin, Colistin (depending on co-resistance)',
  },
  {
    gene: 'mexAB-oprM',
    mechanism: 'Tripartite RND multidrug efflux pump actively extrudes antibiotics across both Gram− membranes.',
    visualMode: 'efflux',
    organisms: 'Pseudomonas aeruginosa, Acinetobacter baumannii',
    drugsKnockedOut: 'Fluoroquinolones, Tetracyclines, β-lactams, Chloramphenicol',
    drugsStillActive: 'Colistin, novel β-lactam/BLI combinations',
  },
  {
    gene: 'ermA / ermB / ermC',
    mechanism: 'Methylates 23S rRNA on the 50S ribosome, causing MLSB cross-resistance (inducible D-test positive).',
    visualMode: 'target_mutation',
    organisms: 'Staphylococcus aureus, S. pneumoniae, S. pyogenes',
    drugsKnockedOut: 'Macrolides (Azithromycin), Clindamycin, Streptogramin B',
    drugsStillActive: 'Vancomycin, Doxycycline, Linezolid, β-lactams (if MSSA/Strep)',
  },
  {
    gene: 'gyrA / parC',
    mechanism: 'Point mutations in QRDR of DNA gyrase (Gram−) or topoisomerase IV (Gram+) prevent quinolone binding.',
    visualMode: 'target_mutation',
    organisms: 'E. coli, Pseudomonas, N. gonorrhoeae, S. pneumoniae',
    drugsKnockedOut: 'Ciprofloxacin, Levofloxacin',
    drugsStillActive: 'Ceftriaxone, Cefepime, Meropenem, Aminoglycosides',
  },
  {
    gene: 'rpoB',
    mechanism: 'Mutates the β-subunit of DNA-dependent RNA polymerase, blocking rifampin binding.',
    visualMode: 'target_mutation',
    organisms: 'Mycobacterium tuberculosis (MDR-TB), S. aureus (if rifampin used as monotherapy)',
    drugsKnockedOut: 'Rifampin (never use as monotherapy!)',
    drugsStillActive: 'Combination multidrug regimens',
  },
];

export const FUNGAL_PATHOGENS = [
  { id: 'c_albicans', name: 'Candida albicans' },
  { id: 'c_glabrata', name: 'Candida glabrata / krusei' },
  { id: 'aspergillus', name: 'Aspergillus fumigatus' },
  { id: 'cryptococcus', name: 'Cryptococcus neoformans' },
  { id: 'dermatophytes', name: 'Dermatophytes (Tinea)' },
] as const;

export const ANTIFUNGALS: AntifungalAgent[] = [
  {
    id: 'amphotericin_b',
    name: 'Amphotericin B (Liposomal)',
    drugClass: 'Polyene',
    target: 'Fungal membrane ergosterol (pore formation)',
    mechanism:
      'Binds ergosterol in the fungal membrane and forms transmembrane pores, causing lethal K⁺/Mg²⁺ leakage.',
    spectrum: {
      c_albicans: 'first_line',
      c_glabrata: 'first_line',
      aspergillus: 'active',
      cryptococcus: 'first_line',
      dermatophytes: 'resistant',
    },
    pearls:
      'Broadest-spectrum systemic antifungal; induction therapy for cryptococcal meningitis (with flucytosine) and mucormycosis.',
    toxicity: 'Nephrotoxicity, hypokalemia, hypomagnesemia, infusion rigors ("shake and bake").',
  },
  {
    id: 'fluconazole',
    name: 'Fluconazole',
    drugClass: 'Triazole',
    target: '14α-demethylase (ergosterol synthesis)',
    mechanism:
      'Inhibits fungal CYP450 14α-demethylase, blocking lanosterol conversion to ergosterol.',
    spectrum: {
      c_albicans: 'first_line',
      c_glabrata: 'resistant',
      aspergillus: 'resistant',
      cryptococcus: 'first_line',
      dermatophytes: 'active',
    },
    pearls:
      'Excellent oral bioavailability & CSF penetration. Does NOT cover Aspergillus or C. krusei!',
    toxicity: 'Hepatotoxicity, QTc prolongation, CYP2C9/3A4 inhibition (raises warfarin levels).',
  },
  {
    id: 'voriconazole',
    name: 'Voriconazole',
    drugClass: 'Extended-Spectrum Triazole',
    target: '14α-demethylase (mold-active)',
    mechanism:
      'Potently inhibits 14α-demethylase with strong activity against filamentous molds like Aspergillus.',
    spectrum: {
      c_albicans: 'active',
      c_glabrata: 'active',
      aspergillus: 'first_line',
      cryptococcus: 'active',
      dermatophytes: 'active',
    },
    pearls:
      'Drug of choice for invasive aspergillosis! Still lacks Mucorales coverage.',
    toxicity: 'Transient visual disturbances (photopsia/blurred color vision), photosensitivity, hepatotoxicity.',
  },
  {
    id: 'caspofungin',
    name: 'Caspofungin / Micafungin',
    drugClass: 'Echinocandin',
    target: '1,3-β-D-glucan synthase (fungal cell wall)',
    mechanism:
      'Inhibits synthesis of 1,3-β-D-glucan, weakening the fungal cell wall and causing osmotic lysis.',
    spectrum: {
      c_albicans: 'first_line',
      c_glabrata: 'first_line',
      aspergillus: 'active',
      cryptococcus: 'resistant',
      dermatophytes: 'resistant',
    },
    pearls:
      'First-line IV therapy for invasive candidemia (including azole-resistant C. glabrata/krusei). ZERO Cryptococcus coverage!',
    toxicity: 'Very well tolerated; mild transaminase rise and histamine-mediated flushing.',
  },
  {
    id: 'terbinafine',
    name: 'Terbinafine',
    drugClass: 'Allylamine',
    target: 'Squalene epoxidase (early ergosterol step)',
    mechanism:
      'Inhibits squalene epoxidase, causing toxic squalene accumulation inside dermatophyte cells.',
    spectrum: {
      c_albicans: 'variable',
      c_glabrata: 'resistant',
      aspergillus: 'resistant',
      cryptococcus: 'resistant',
      dermatophytes: 'first_line',
    },
    pearls:
      'First-line oral therapy for onychomycosis (fungal nails) and tinea capitis; concentrates in keratin.',
    toxicity: 'Hepatotoxicity (check baseline LFTs), taste disturbance, GI upset.',
  },
];

export const ANTIVIRALS: AntiviralAgent[] = [
  {
    id: 'acyclovir',
    name: 'Acyclovir / Valacyclovir',
    drugClass: 'Guanosine Nucleoside Analog',
    viruses: 'HSV-1, HSV-2, VZV (Shingles)',
    target: 'Viral DNA polymerase (chain termination)',
    mechanism:
      'Monophosphorylated selectively by viral thymidine kinase, then incorporated into viral DNA causing obligate chain termination.',
    resistance: 'Mutated or deficient viral thymidine kinase (treat resistant HSV with Foscarnet).',
    pearls: 'IV hydration is essential with high-dose IV acyclovir to prevent obstructive crystal nephropathy.',
  },
  {
    id: 'ganciclovir',
    name: 'Ganciclovir / Valganciclovir',
    drugClass: 'Nucleoside Analog',
    viruses: 'Cytomegalovirus (CMV)',
    target: 'Viral DNA polymerase (UL54)',
    mechanism:
      'Activated by CMV UL97 kinase to inhibit viral DNA polymerase.',
    resistance: 'UL97 kinase mutation (switch to Foscarnet or Cidofovir).',
    pearls: 'First-line for CMV retinitis and transplant prophylaxis; causes dose-limiting myelosuppression (neutropenia).',
  },
  {
    id: 'oseltamivir',
    name: 'Oseltamivir',
    drugClass: 'Neuraminidase Inhibitor',
    viruses: 'Influenza A & B',
    target: 'Viral neuraminidase (progeny release)',
    mechanism:
      'Prevents cleavage of sialic acid residues, trapping newly formed influenza virions on the host cell surface.',
    resistance: 'H275Y neuraminidase mutation in Influenza A (H1N1).',
    pearls: 'Most effective when started within 48 hours of symptom onset; shortens illness by ~1 day and reduces complications.',
  },
  {
    id: 'remdesivir',
    name: 'Remdesivir',
    drugClass: 'Nucleotide Prodrug (Adenosine)',
    viruses: 'SARS-CoV-2 (COVID-19)',
    target: 'RNA-dependent RNA polymerase (RdRp)',
    mechanism:
      'Incorporated into nascent viral RNA, causing delayed chain termination of viral genome replication.',
    resistance: 'Rare nsp12 polymerase substitutions in immunocompromised hosts.',
    pearls: 'Administered IV for hospitalized or high-risk early COVID-19; monitor hepatic transaminases.',
  },
  {
    id: 'dolutegravir',
    name: 'Dolutegravir',
    drugClass: 'Integrase Strand Transfer Inhibitor (INSTI)',
    viruses: 'HIV-1 / HIV-2',
    target: 'HIV Integrase',
    mechanism:
      'Chelates Mg²⁺ ions in the integrase active site, blocking insertion of proviral DNA into host chromosomes.',
    resistance: 'Very high genetic barrier to resistance compared to 1st-gen INSTIs.',
    pearls: 'Cornerstone of first-line HIV ART regimens; avoid taking simultaneously with polyvalent cations (Ca²⁺, Fe²⁺, Mg²⁺).',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    vignette:
      'A 64-year-old man with severe pyelonephritis has urine cultures growing ESBL-producing E. coli (resistant to ceftriaxone and ciprofloxacin). Which IV agent is the drug of choice?',
    options: ['Cefazolin', 'Meropenem', 'Amoxicillin-Clavulanate', 'Vancomycin'],
    correctIndex: 1,
    explanation:
      'Carbapenems (Meropenem or Ertapenem) resist hydrolysis by ESBL enzymes and are first-line for serious ESBL Enterobacterales infections.',
    relatedDrugId: 'meropenem',
  },
  {
    id: 'q2',
    vignette:
      'A patient develops hospital-acquired pneumonia with sputum cultures growing MRSA. Which cephalosporin uniquely retains reliable bactericidal activity against MRSA?',
    options: ['Cefepime', 'Ceftriaxone', 'Ceftaroline', 'Cefazolin'],
    correctIndex: 2,
    explanation:
      'Ceftaroline (5th-generation cephalosporin) is the ONLY cephalosporin that binds MRSA’s mutated PBP2a.',
    relatedDrugId: 'ceftaroline',
  },
  {
    id: 'q3',
    vignette:
      'Why is IV Vancomycin completely ineffective against Gram-negative rods like E. coli or Pseudomonas aeruginosa?',
    options: [
      'Gram-negatives lack peptidoglycan',
      'Vancomycin is too bulky to cross Gram-negative outer-membrane porins',
      'Gram-negatives destroy vancomycin with β-lactamase',
      'Vancomycin requires oxygen-dependent uptake',
    ],
    correctIndex: 1,
    explanation:
      'Vancomycin is a massive glycopeptide (~1,450 Da) that cannot pass through the narrow porin channels of the Gram-negative outer LPS membrane.',
    relatedDrugId: 'vancomycin',
  },
  {
    id: 'q4',
    vignette:
      'A 55-year-old ICU patient grows Enterococcus faecalis from blood cultures. Which antibiotic class is INTRINSICALLY inactive against all Enterococci?',
    options: ['Penicillins (Ampicillin)', 'Glycopeptides (Vancomycin)', 'All Cephalosporins', 'Oxazolidinones (Linezolid)'],
    correctIndex: 2,
    explanation:
      'Remember the "LAME" rule: Cephalosporins NEVER cover Listeria, Atypicals, MRSA (except ceftaroline), or Enterococci.',
    relatedDrugId: 'ampicillin',
  },
  {
    id: 'q5',
    vignette:
      'A 28-year-old healthy woman presents with an uncomplicated E. coli cystitis (bladder-only UTI). Which oral single-dose or 5-day urinary-concentrating agent is first-line without broad systemic collateral damage?',
    options: ['Nitrofurantoin or Fosfomycin', 'Meropenem', 'Linezolid', 'Metronidazole'],
    correctIndex: 0,
    explanation:
      'Nitrofurantoin (5 days) and Fosfomycin (single 3 g oral sachet) concentrate in urine and are IDSA first-line for uncomplicated cystitis (avoid in pyelonephritis).',
    relatedDrugId: 'nitrofurantoin',
  },
  {
    id: 'q6',
    vignette:
      'A patient with severe MRSA pneumonia is started on IV Daptomycin, but fails to improve clinically. Why should Daptomycin NEVER be used for pneumonia?',
    options: [
      'It is bacteriostatic only',
      'Pulmonary surfactant inactivates daptomycin',
      'MRSA is intrinsically resistant to daptomycin',
      'It cannot cross the alveolar capillary membrane',
    ],
    correctIndex: 1,
    explanation:
      'Daptomycin is irreversibly bound and inactivated by pulmonary surfactant! Use Vancomycin or Linezolid for MRSA pneumonia.',
    relatedDrugId: 'daptomycin',
  },
  {
    id: 'q7',
    vignette:
      'Which combination carries a well-known synergistic risk of Acute Kidney Injury (AKI) in hospitalized patients, prompting many hospitals to prefer Cefepime + Vancomycin instead?',
    options: [
      'Ceftriaxone + Azithromycin',
      'Vancomycin + Piperacillin-Tazobactam',
      'Ampicillin + Gentamicin',
      'Ceftriaxone + Metronidazole',
    ],
    correctIndex: 1,
    explanation:
      'Vancomycin + Piperacillin-Tazobactam significantly increases AKI risk compared to Vancomycin + Cefepime or Vancomycin + Meropenem.',
    relatedDrugId: 'pip_tazo',
  },
  {
    id: 'q8',
    vignette:
      'A 72-year-old patient develops watery diarrhea after clindamycin therapy and tests positive for Clostridioides difficile toxin. What is the first-line treatment route for Vancomycin here?',
    options: [
      'IV Vancomycin (15 mg/kg q12h)',
      'Oral Vancomycin (125 mg PO q6h)',
      'IM Vancomycin',
      'Topical Vancomycin',
    ],
    correctIndex: 1,
    explanation:
      'Oral Vancomycin is NOT absorbed from the GI tract, achieving massive intraluminal concentrations directly at the colonic site of C. difficile infection. IV vancomycin does NOT reach the colonic lumen.',
    relatedDrugId: 'vancomycin',
  },
  {
    id: 'q9',
    vignette:
      'A patient with severe anaphylaxis to penicillins needs Gram-negative coverage (including Pseudomonas) without β-lactam cross-reactivity. Which monobactam is safe?',
    options: ['Cefazolin', 'Aztreonam', 'Ertapenem', 'Piperacillin-Tazobactam'],
    correctIndex: 1,
    explanation:
      'Aztreonam is a monobactam with ZERO cross-reactivity in penicillin-allergic patients and strict aerobic Gram-negative activity (including Pseudomonas).',
    relatedDrugId: 'aztreonam',
  },
  {
    id: 'q10',
    vignette:
      'A patient on fluoxetine (SSRI) needs oral therapy for a Vancomycin-Resistant Enterococcus (VRE) infection. If prescribed Linezolid, what serious drug interaction must be monitored?',
    options: ['Tendon rupture', 'Serotonin syndrome', 'Disulfiram-like reaction', 'Ototoxicity'],
    correctIndex: 1,
    explanation:
      'Linezolid is a weak, reversible non-selective MAO inhibitor and can precipitate serotonin syndrome when combined with SSRIs/SNRIs.',
    relatedDrugId: 'linezolid',
  },
];
