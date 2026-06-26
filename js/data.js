// ============================================================
// SymbiOse — Données & moteur de calcul
// Chaque chiffre affiché dans l'application est calculé ici.
// ============================================================

// --- ÉTAT UTILISATEUR (modifié par l'onboarding, lu par toutes les pages) ---
let USER = null;

function createUser(opts) {
  const u = {
    entreprise:    opts.entreprise    || '',
    secteur:       opts.secteur       || 'Grossiste alimentaire',
    plateformes:   opts.plateformes   || 1,
    localisation:  opts.localisation  || '',
    contact:       opts.contact       || '',
    email:         opts.email         || '',

    // Flux saisis à l'onboarding (étape 2)
    volumeAnnuel:       opts.volumeAnnuel       || 5000,   // tonnes / an
    pctCarton:          opts.pctCarton          || 49,     // % du volume
    pctFilmPlastique:   opts.pctFilmPlastique   || 35,
    pctAutres:          opts.pctAutres          || 16,
    tauxValoActuel:     opts.tauxValoActuel     || 50,     // %

    // Objectifs (étape 3)
    tauxValoCible:      opts.tauxValoCible      || 90,
    priorite:           opts.priorite           || 'couts',

    // Hypothèses du modèle (constantes métier, modifiables pour transparence)
    prixCartonTonne:    opts.prixCartonTonne    || 735,    // €/T — coût moyen achat carton neuf
    prixBacUnitaire:    opts.prixBacUnitaire    || 25,     // € par bac
    capaciteBacKg:      opts.capaciteBacKg      || 25,     // kg transportés par bac
    dureeVieBac:        opts.dureeVieBac        || 5,      // années
    tauxCassePerte:     opts.tauxCassePerte     || 8,      // % / an
    tauxSubstitution:   opts.tauxSubstitution   || 85,     // % de carton remplacé par bacs
    facteurCO2Carton:   opts.facteurCO2Carton   || 0.51,   // T CO₂ / T carton évité
    facteurCO2Plastique:opts.facteurCO2Plastique|| 1.8,    // T CO₂ / T plastique recyclé
    facteurCO2Bio:      opts.facteurCO2Bio      || 0.3,    // T CO₂ / T biodéchet méthanisé
    coutAppliAnnuel:    opts.coutAppliAnnuel    || 18000,  // € abonnement SymbiOse / an
    tauxValoPlastique:  opts.tauxValoPlastique  || 92,
    tauxValoBio:        opts.tauxValoBio        || 100,
    tauxValoAutres:     opts.tauxValoAutres     || 70,
  };
  return u;
}

// --- MOTEUR DE CALCUL CENTRAL ---
// Toutes les pages lisent ces résultats. Modifier USER recalcule tout.
function calculerKPI(u) {
  if (!u) return null;

  // Volumes par type de déchet
  const tonnesCarton     = Math.round(u.volumeAnnuel * u.pctCarton / 100);
  const tonnesPlastique  = Math.round(u.volumeAnnuel * u.pctFilmPlastique / 100);
  const tonnesAutres     = u.volumeAnnuel - tonnesCarton - tonnesPlastique;

  // --- BOUCLE VERTE : PRÉVENTION (substitution carton → bacs) ---
  const cartonSubstitue  = Math.round(tonnesCarton * u.tauxSubstitution / 100);
  const cartonResiduel   = tonnesCarton - cartonSubstitue;

  // Nombre de bacs nécessaires : carton substitué (kg) / capacité par bac
  const nbBacs           = Math.ceil((cartonSubstitue * 1000) / u.capaciteBacKg);
  const investBacs       = nbBacs * u.prixBacUnitaire;
  const amortAnnuel      = Math.round(investBacs / u.dureeVieBac);
  const coutRenouvellement = Math.round(investBacs * u.tauxCassePerte / 100);

  // Économie sur achats de carton
  const coutCartonAvant  = Math.round(tonnesCarton * u.prixCartonTonne);
  const coutCartonApres  = Math.round(cartonResiduel * u.prixCartonTonne);
  const economieCarton   = coutCartonAvant - coutCartonApres;

  // --- BOUCLE BLEUE : VALORISATION (déchets inévitables) ---
  // Revenus / économies de la valorisation des déchets inévitables
  const gainValoPlastique = Math.round(tonnesPlastique * 65);  // ~65 €/T gain recyclage
  const gainValoBio       = Math.round(tonnesAutres * 0.4 * 40); // 40% biodéchets à 40€/T
  const gainValoCarton    = Math.round(cartonResiduel * 45);    // ~45 €/T gain recyclage carton
  const gainValoTotal     = gainValoPlastique + gainValoBio + gainValoCarton;

  // --- TOTAUX ---
  const economieBrute    = economieCarton + gainValoTotal;
  const coutsTotaux      = amortAnnuel + coutRenouvellement + u.coutAppliAnnuel;
  const economieNette    = economieBrute - coutsTotaux;

  // Taux de valorisation atteint
  const tonnagesNonValorises = Math.round(
    cartonResiduel * (1 - 0.95) +
    tonnesPlastique * (1 - u.tauxValoPlastique / 100) +
    tonnesAutres * (1 - u.tauxValoAutres / 100)
  );
  const tauxValoAtteint  = Math.round((1 - tonnagesNonValorises / u.volumeAnnuel) * 100);

  // CO₂
  const co2Carton        = Math.round(cartonSubstitue * u.facteurCO2Carton);
  const co2Plastique     = Math.round(tonnesPlastique * u.tauxValoPlastique / 100 * u.facteurCO2Plastique * 0.3);
  const co2Bio           = Math.round(tonnesAutres * 0.4 * u.facteurCO2Bio);
  const co2Total         = co2Carton + co2Plastique + co2Bio;

  // ROI
  const roi = economieNette > 0 ? Math.round(investBacs / economieNette * 10) / 10 : 99;

  return {
    // Volumes
    volumeAnnuel: u.volumeAnnuel,
    tonnesCarton, tonnesPlastique, tonnesAutres,
    cartonSubstitue, cartonResiduel,

    // Bacs
    nbBacs, investBacs, amortAnnuel, coutRenouvellement,
    tauxCassePerte: u.tauxCassePerte,

    // Économies
    coutCartonAvant, coutCartonApres, economieCarton,
    gainValoPlastique, gainValoBio, gainValoCarton, gainValoTotal,
    economieBrute, coutsTotaux, economieNette,
    coutAppliAnnuel: u.coutAppliAnnuel,

    // Taux
    tauxValoActuel: u.tauxValoActuel,
    tauxValoAtteint,
    tauxSubstitution: u.tauxSubstitution,

    // CO₂
    co2Carton, co2Plastique, co2Bio, co2Total,

    // ROI
    roi, investBacs_total: investBacs, dureeVieBac: u.dureeVieBac,
  };
}

// --- SIMULATION INTERACTIVE (page Simulateur) ---
function calculerSimulation(substitution, volumeTraite, tauxCible, prixCartonTonne) {
  if (!USER) return null;
  const u = { ...USER, tauxSubstitution: substitution, volumeAnnuel: volumeTraite, tauxValoCible: tauxCible };
  if (prixCartonTonne) u.prixCartonTonne = prixCartonTonne;
  const kpi = calculerKPI(u);

  const projections = [];
  for (let a = 1; a <= 5; a++) {
    projections.push({
      annee: `A${a}`,
      investissement: kpi.investBacs_total,
      gains: kpi.economieNette * a,
      net: kpi.economieNette * a - kpi.investBacs_total,
    });
  }
  return { ...kpi, projections };
}

// --- DONNÉES STATIQUES (partenaires, historique, conformité) ---
// Celles-ci sont fixes : elles représentent le réseau et le contexte réglementaire.

const PARTENAIRES_VALORISATEURS = [
  { id: 1, nom: 'Méthaniseur Agri-Énergie', type: 'Méthanisation', lat: 45.82, lng: 4.95, capacite: '80 T/mois', distance: 14, specialite: 'Biodéchets, déchets verts', flux: 45, actif: true },
  { id: 2, nom: 'RecyclePlast Régional', type: 'Recyclage plastique', lat: 45.73, lng: 4.78, capacite: '50 T/mois', distance: 9, specialite: 'Films PE, PP', flux: 28, actif: true },
  { id: 3, nom: 'Papeterie du Rhône', type: 'Recyclage papier/carton', lat: 45.68, lng: 4.92, capacite: '120 T/mois', distance: 21, specialite: 'Carton, papier', flux: 31, actif: true },
  { id: 4, nom: 'Coopérative Agricole du Val', type: 'Compostage', lat: 45.88, lng: 5.05, capacite: '60 T/mois', distance: 22, specialite: 'Biodéchets, marc de café', flux: 0, actif: false },
  { id: 5, nom: 'Menuiserie Bois & Co', type: 'Réemploi bois', lat: 45.78, lng: 4.70, capacite: '25 T/mois', distance: 17, specialite: 'Palettes, caisses bois', flux: 0, actif: false },
  { id: 6, nom: 'BioCarburant Lyon', type: 'Biocarburant', lat: 45.70, lng: 4.85, capacite: '10 T/mois', distance: 25, specialite: 'Huiles alimentaires usagées', flux: 0, actif: false },
  { id: 7, nom: 'Verrerie Dauphinoise', type: 'Recyclage verre', lat: 45.60, lng: 5.10, capacite: '40 T/mois', distance: 35, specialite: 'Verre', flux: 0, actif: false },
];

const PLATEFORMES_LOGISTIQUES = [
  { id: 1, nom: 'Plateforme Lyon-Est', lat: 45.76, lng: 4.88, volume: 2200, type: 'principal' },
  { id: 2, nom: 'Plateforme Villeurbanne', lat: 45.77, lng: 4.89, volume: 1600, type: 'secondaire' },
  { id: 3, nom: 'Plateforme Saint-Priest', lat: 45.70, lng: 4.95, volume: 1200, type: 'secondaire' },
];

function getDechetsInevitables(kpi) {
  if (!kpi) return [];
  const plastiqueM = Math.round(kpi.tonnesPlastique / 12);
  const cartonResM = Math.round(kpi.cartonResiduel / 12);
  const bioM = Math.round(kpi.tonnesAutres * 0.4 / 12);
  const palettesM = Math.round(kpi.tonnesAutres * 0.25 / 12);
  const huilesM = Math.round(kpi.tonnesAutres * 0.05 / 12);
  const polystyreneM = Math.round(kpi.tonnesAutres * 0.15 / 12);
  return [
    { id: 1, type: 'Biodéchets alimentaires', volumeMensuel: bioM, unite: 'T/mois', statut: 'actif', valorisateur: 'Méthaniseur Agri-Énergie', distance: 14, gain: bioM * 40, co2: Math.round(bioM * 0.3) },
    { id: 2, type: 'Films plastiques étirables', volumeMensuel: plastiqueM, unite: 'T/mois', statut: 'actif', valorisateur: 'RecyclePlast Régional', distance: 9, gain: plastiqueM * 65, co2: Math.round(plastiqueM * 0.54) },
    { id: 3, type: 'Carton résiduel', volumeMensuel: cartonResM, unite: 'T/mois', statut: 'actif', valorisateur: 'Papeterie du Rhône', distance: 21, gain: cartonResM * 45, co2: Math.round(cartonResM * 0.51) },
    { id: 4, type: 'Palettes bois cassées', volumeMensuel: palettesM, unite: 'T/mois', statut: 'propose', valorisateur: 'Menuiserie Bois & Co', distance: 17, gain: palettesM * 35, co2: Math.round(palettesM * 0.2) },
    { id: 5, type: 'Huiles alimentaires usagées', volumeMensuel: huilesM, unite: 'T/mois', statut: 'propose', valorisateur: 'BioCarburant Lyon', distance: 25, gain: huilesM * 80, co2: Math.round(huilesM * 0.6) },
    { id: 6, type: 'Polystyrène expansé', volumeMensuel: polystyreneM, unite: 'T/mois', statut: 'attente', valorisateur: null, distance: null, gain: 0, co2: 0 },
  ];
}

const CONFORMITE = {
  agec: {
    nom: 'Loi AGEC', annee: 2020,
    description: 'Anti-gaspillage pour une économie circulaire',
    statut: 'conforme',
    details: 'Passage du jetable au réemploi de bacs réutilisables (plusieurs cycles). SymbiOse assure le suivi du parc de bacs et leur traçabilité.',
    actions: [
      { action: 'Mise en place du parc de bacs réutilisables', statut: 'fait', date: '2025-09' },
      { action: 'Suppression des emballages plastiques à usage unique', statut: 'fait', date: '2025-11' },
      { action: 'Reporting annuel des volumes réemployés', statut: 'fait', date: '2026-01' },
      { action: 'Objectif réemploi atteint', statut: 'fait', date: '2026-03' },
    ]
  },
  egalim: {
    nom: 'Loi EGalim', annee: 2018,
    description: 'Équilibre des relations commerciales dans le secteur agricole et alimentaire',
    statut: 'conforme',
    details: 'Réduction des emballages à usage unique dans la chaîne de distribution alimentaire.',
    actions: [
      { action: 'Audit des emballages à usage unique', statut: 'fait', date: '2025-08' },
      { action: 'Plan de réduction validé', statut: 'fait', date: '2025-10' },
      { action: 'Substitution carton → bacs déployée', statut: 'fait', date: '2026-02' },
      { action: 'Bilan annuel transmis aux autorités', statut: 'fait', date: '2026-04' },
    ]
  },
  septFlux: {
    nom: 'Décret 7 flux', annee: 2021,
    description: 'Tri à la source et traçabilité des 7 flux de déchets',
    statut: 'en_cours',
    details: 'Tri à la source des 7 catégories et traçabilité complète des flux.',
    actions: [
      { action: 'Identification et séparation des 7 flux', statut: 'fait', date: '2025-09' },
      { action: 'Mise en place de la collecte séparée', statut: 'fait', date: '2025-11' },
      { action: 'Traçabilité numérique via SymbiOse', statut: 'fait', date: '2026-01' },
      { action: 'Attestation de valorisation par flux', statut: 'en_cours', date: '2026-06' },
    ],
  }
};

function getFluxSuivi(kpi) {
  if (!kpi) return [];
  const cartonM = Math.round(kpi.cartonResiduel / 12);
  const plastiqueM = Math.round(kpi.tonnesPlastique / 12);
  const boisM = Math.round(kpi.tonnesAutres * 0.25 / 12);
  const bioM = Math.round(kpi.tonnesAutres * 0.4 / 12);
  return [
    { flux: 'Papier / Carton', volume: cartonM + ' T/mois', valorise: '95%', prestataire: 'Papeterie du Rhône' },
    { flux: 'Plastique (films)', volume: plastiqueM + ' T/mois', valorise: '92%', prestataire: 'RecyclePlast Régional' },
    { flux: 'Bois (palettes)', volume: boisM + ' T/mois', valorise: '78%', prestataire: 'Menuiserie Bois & Co' },
    { flux: 'Biodéchets', volume: bioM + ' T/mois', valorise: '100%', prestataire: 'Agri-Énergie' },
    { flux: 'Métal', volume: '2 T/mois', valorise: '100%', prestataire: 'FerroRecycle' },
    { flux: 'Verre', volume: '1 T/mois', valorise: '100%', prestataire: 'Verrerie Dauphinoise' },
    { flux: 'Plâtre', volume: '0,5 T/mois', valorise: '60%', prestataire: 'En recherche' },
  ];
}

const RAPPORTS = [
  { id: 1, titre: 'Bilan mensuel — Juin 2026', date: '2026-06-25', type: 'mensuel', taille: '2,4 Mo' },
  { id: 2, titre: 'Rapport valorisation T2 2026', date: '2026-06-15', type: 'trimestriel', taille: '4,1 Mo' },
  { id: 3, titre: 'Attestation AGEC — Juin 2026', date: '2026-06-10', type: 'conformite', taille: '1,2 Mo' },
  { id: 4, titre: 'Bilan mensuel — Mai 2026', date: '2026-05-28', type: 'mensuel', taille: '2,3 Mo' },
  { id: 5, titre: 'Rapport CO₂ — Mai 2026', date: '2026-05-20', type: 'environnement', taille: '1,8 Mo' },
  { id: 6, titre: 'Bilan mensuel — Avril 2026', date: '2026-04-27', type: 'mensuel', taille: '2,1 Mo' },
  { id: 7, titre: 'Rapport valorisation T1 2026', date: '2026-03-31', type: 'trimestriel', taille: '3,9 Mo' },
  { id: 8, titre: 'Bilan annuel 2025', date: '2026-01-15', type: 'annuel', taille: '8,7 Mo' },
];

const SCENARIOS = {
  prudent:   { substitution: 60, volumeTraite: null, tauxCible: 75, prixCarton: null, label: 'Prudent' },
  realiste:  { substitution: 85, volumeTraite: null, tauxCible: 92, prixCarton: null, label: 'Réaliste' },
  ambitieux: { substitution: 95, volumeTraite: null, tauxCible: 98, prixCarton: null, label: 'Ambitieux' },
};

// Génère des données de courbe d'évolution sur 12 mois à partir d'un point de départ et d'arrivée
function genererEvolution12Mois(depart, arrivee) {
  const mois = ['Juil.','Août','Sept.','Oct.','Nov.','Déc.','Janv.','Févr.','Mars','Avr.','Mai','Juin'];
  return mois.map((m, i) => {
    const t = i / (mois.length - 1);
    const ease = t * t * (3 - 2 * t); // ease in-out
    return { mois: m, valeur: Math.round(depart + (arrivee - depart) * ease) };
  });
}

// --- FONCTIONS UTILITAIRES D'AFFICHAGE ---
function fmt(n) { return new Intl.NumberFormat('fr-FR').format(n); }
function fmtEur(n) { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n); }
