// ============================================================
// SymbiOse — Application principale (v2 — données dynamiques)
// ============================================================

let currentPage = 'landing';
let isLoggedIn = false;
let onboardingStep = 1;
let chartsInitialized = {};
let isDemoMode = false;

// Données saisies pendant l'onboarding (avant création du USER)
let onboardingData = {
  entreprise: '', secteur: 'Grossiste alimentaire', plateformes: 1, localisation: '',
  volumeAnnuel: 5000, pctCarton: 49, pctFilmPlastique: 35, pctAutres: 16,
  tauxValoActuel: 50, tauxValoCible: 90, priorite: 'couts',
};

const app = document.getElementById('app');

// --- ICONS ---
const ICONS = {
  dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66L7 19c4-3 6-6 8-10"/><path d="M17 8c-4-1-8 1-10 4"/><path d="M17 8C20 6 22 3 22 3s-3 0-5 5"/></svg>',
  network: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><line x1="12" y1="7" x2="5" y2="17"/><line x1="12" y1="7" x2="19" y2="17"/><line x1="5" y1="19" x2="19" y2="19"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
};

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Tableau de bord', icon: 'dashboard' },
  { id: 'prevention', label: 'Prévention', icon: 'leaf' },
  { id: 'valorisation', label: 'Valorisation', icon: 'network' },
  { id: 'carte', label: 'Carte territoriale', icon: 'map' },
  { id: 'simulateur', label: 'Simulateur', icon: 'sliders' },
  { id: 'conformite', label: 'Conformité', icon: 'shield' },
  { id: 'rapports', label: 'Rapports', icon: 'chart' },
  { id: 'profil', label: 'Profil & Paramètres', icon: 'user' },
];

// --- NAVIGATION ---
function navigateTo(page) {
  currentPage = page;
  chartsInitialized = {};
  window.scrollTo(0, 0);
  render();
}

function loginDemo() {
  isDemoMode = true;
  USER = createUser({
    entreprise: 'LogiFrais Distribution', secteur: 'Grossiste alimentaire',
    plateformes: 3, localisation: 'Lyon, Auvergne-Rhône-Alpes',
    contact: 'Marie Dupont', email: 'demo@grossiste-alimentaire.fr',
    volumeAnnuel: 5000, pctCarton: 49, pctFilmPlastique: 35, pctAutres: 16,
    tauxValoActuel: 50, tauxValoCible: 90, tauxSubstitution: 85,
  });
  isLoggedIn = true;
  navigateTo('dashboard');
}

function loginCustom() {
  isDemoMode = false;
  USER = createUser(onboardingData);
  isLoggedIn = true;
  navigateTo('dashboard');
}

function startOnboarding() {
  onboardingStep = 1;
  onboardingData = {
    entreprise: '', secteur: 'Grossiste alimentaire', plateformes: 1, localisation: '',
    volumeAnnuel: 5000, pctCarton: 49, pctFilmPlastique: 35, pctAutres: 16,
    tauxValoActuel: 50, tauxValoCible: 90, priorite: 'couts',
  };
  navigateTo('onboarding');
}

function logout() {
  isLoggedIn = false;
  isDemoMode = false;
  USER = null;
  navigateTo('landing');
}

// --- RENDER ---
function render() {
  if (!isLoggedIn) {
    if (currentPage === 'onboarding') renderOnboarding();
    else renderLanding();
  } else {
    renderApp();
  }
}

// =================================================================
// LANDING
// =================================================================
function renderLanding() {
  app.innerHTML = `
    <div class="landing-page">
      <header class="landing-header">
        <div class="logo-group">
          <img src="assets/logo.jpg" alt="SymbiOse">
          <span>Symbi<span class="logo-leaf">O</span>se</span>
        </div>
        <div style="font-size:13px;color:#6B7280;">Plateforme B2B de gestion circulaire des déchets logistiques</div>
      </header>
      <main class="landing-main">
        <div class="landing-content">
          <div class="landing-text">
            <h1>Transformez vos déchets logistiques en <span class="highlight">boucle vertueuse</span></h1>
            <p>De 50 % à plus de 90 % de valorisation, sans ralentir vos opérations.<br>Prévention et valorisation réunies sur une seule plateforme.</p>
            <div class="stats-row">
              <div class="stat-item"><div class="stat-val">90%+</div><div class="stat-label">Taux de valorisation</div></div>
              <div class="stat-item"><div class="stat-val">906 K€</div><div class="stat-label">Économies / an</div></div>
              <div class="stat-item"><div class="stat-val">-85%</div><div class="stat-label">Déchets carton</div></div>
            </div>
            <div style="font-size:12px;color:#9CA3AF;">Conçu pour les managers QSE · Conforme AGEC · EGalim · 7 flux</div>
          </div>
          <div class="login-card">
            <h2>Bienvenue</h2>
            <button class="btn demo-btn" onclick="loginDemo()" style="margin-bottom:0;">
              🚀 Voir la démo (cas d'étude)
            </button>
            <div style="text-align:center;font-size:11px;color:#9CA3AF;margin-top:6px;">
              Accès immédiat — Grossiste alimentaire, 5 000 T/an
            </div>
            <div class="login-divider">ou</div>
            <button class="btn btn-primary login-btn" onclick="startOnboarding()">
              Tester avec mes propres données →
            </button>
            <div style="text-align:center;font-size:12px;color:#6B7280;margin-top:8px;">
              Renseignez votre activité et obtenez un diagnostic personnalisé
            </div>
          </div>
        </div>
      </main>
      <footer class="landing-footer">
        © 2026 SymbiOse — Projet ESQESE / Défi TRACE
      </footer>
    </div>
  `;
}

// =================================================================
// ONBOARDING (4 étapes — les données saisies pilotent tout)
// =================================================================
function saveOnboardingField(field, value) {
  onboardingData[field] = value;
}

function renderOnboarding() {
  const steps = [renderOnboardingStep1, renderOnboardingStep2, renderOnboardingStep3, renderOnboardingStep4];
  const dotsHTML = [1,2,3,4].map(i =>
    `<div class="onboarding-step-dot ${i < onboardingStep ? 'done' : ''} ${i === onboardingStep ? 'active' : ''}"></div>`
  ).join('');

  app.innerHTML = `
    <div class="onboarding-page">
      <div class="onboarding-card page-transition">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px;">
          <img src="assets/logo.jpg" alt="SymbiOse" style="height:36px;border-radius:8px;">
          <span style="font-size:20px;font-weight:700;color:var(--bleu-principal);">Diagnostic personnalisé</span>
          <span style="margin-left:auto;font-size:13px;color:#9CA3AF;">Étape ${onboardingStep}/4</span>
        </div>
        <div class="onboarding-progress">${dotsHTML}</div>
        ${steps[onboardingStep - 1]()}
      </div>
    </div>
  `;
}

function collectStep1() {
  const f = (id) => document.getElementById(id);
  if (f('ob-entreprise')) onboardingData.entreprise = f('ob-entreprise').value;
  if (f('ob-secteur'))    onboardingData.secteur = f('ob-secteur').value;
  if (f('ob-plateformes'))onboardingData.plateformes = parseInt(f('ob-plateformes').value) || 1;
  if (f('ob-localisation'))onboardingData.localisation = f('ob-localisation').value;
}

function collectStep2() {
  const f = (id) => document.getElementById(id);
  if (f('ob-volume'))     onboardingData.volumeAnnuel = parseInt(f('ob-volume').value) || 5000;
  if (f('ob-pctCarton'))  onboardingData.pctCarton = parseInt(f('ob-pctCarton').value) || 49;
  if (f('ob-pctPlastique'))onboardingData.pctFilmPlastique = parseInt(f('ob-pctPlastique').value) || 35;
  onboardingData.pctAutres = Math.max(0, 100 - onboardingData.pctCarton - onboardingData.pctFilmPlastique);
  if (f('ob-tauxActuel')) onboardingData.tauxValoActuel = parseInt(f('ob-tauxActuel').value) || 50;
}

function collectStep3() {
  const f = (id) => document.getElementById(id);
  if (f('ob-tauxCible'))  onboardingData.tauxValoCible = parseInt(f('ob-tauxCible').value) || 90;
  const checked = document.querySelector('input[name="priorite"]:checked');
  if (checked) onboardingData.priorite = checked.value;
}

function goStep(n) {
  if (onboardingStep === 1) collectStep1();
  if (onboardingStep === 2) collectStep2();
  if (onboardingStep === 3) collectStep3();
  onboardingStep = n;
  renderOnboarding();
}

function renderOnboardingStep1() {
  const d = onboardingData;
  return `
    <div class="onboarding-title">Votre entreprise</div>
    <div class="onboarding-subtitle">Ces informations permettent de personnaliser votre diagnostic.</div>
    <div class="onboarding-field">
      <label>Raison sociale *</label>
      <input type="text" id="ob-entreprise" value="${d.entreprise}" placeholder="Ex : Transgourmet, Brake France…">
    </div>
    <div class="onboarding-field">
      <label>Secteur d'activité</label>
      <select id="ob-secteur">
        <option ${d.secteur==='Grossiste alimentaire'?'selected':''}>Grossiste alimentaire</option>
        <option ${d.secteur==='Logistique & entreposage'?'selected':''}>Logistique & entreposage</option>
        <option ${d.secteur==='Grande distribution'?'selected':''}>Grande distribution</option>
        <option ${d.secteur==='Industrie agroalimentaire'?'selected':''}>Industrie agroalimentaire</option>
        <option ${d.secteur==='Autre'?'selected':''}>Autre</option>
      </select>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div class="onboarding-field">
        <label>Nombre de plateformes</label>
        <input type="number" id="ob-plateformes" min="1" max="50" value="${d.plateformes}">
      </div>
      <div class="onboarding-field">
        <label>Localisation</label>
        <input type="text" id="ob-localisation" value="${d.localisation}" placeholder="Ville, Région">
      </div>
    </div>
    <div class="onboarding-actions">
      <button class="btn btn-secondary" onclick="navigateTo('landing')">← Retour</button>
      <button class="btn btn-primary" onclick="goStep(2)">Continuer →</button>
    </div>
  `;
}

function renderOnboardingStep2() {
  const d = onboardingData;
  return `
    <div class="onboarding-title">Vos flux de déchets actuels</div>
    <div class="onboarding-subtitle">Ces volumes servent à calculer vos économies potentielles.</div>

    <div class="slider-group">
      <label>Volume annuel total de déchets <span id="vol-display">${fmt(d.volumeAnnuel)} T/an</span></label>
      <input type="range" id="ob-volume" min="500" max="15000" step="100" value="${d.volumeAnnuel}"
        oninput="document.getElementById('vol-display').textContent=parseInt(this.value).toLocaleString('fr-FR')+' T/an'; recalcStep2();">
    </div>

    <div style="margin-bottom:16px;">
      <label style="font-size:13px;font-weight:600;color:#374151;display:block;margin-bottom:8px;">Répartition par type de déchet</label>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;">
        <div>
          <label style="font-size:11px;color:#6B7280;">Carton (%)</label>
          <input type="number" id="ob-pctCarton" min="0" max="100" value="${d.pctCarton}"
            style="width:100%;padding:10px;border:2px solid #E5E7EB;border-radius:8px;font-size:16px;font-weight:700;text-align:center;color:var(--vert-principal);"
            oninput="recalcStep2()">
        </div>
        <div>
          <label style="font-size:11px;color:#6B7280;">Film plastique (%)</label>
          <input type="number" id="ob-pctPlastique" min="0" max="100" value="${d.pctFilmPlastique}"
            style="width:100%;padding:10px;border:2px solid #E5E7EB;border-radius:8px;font-size:16px;font-weight:700;text-align:center;color:var(--bleu-principal);"
            oninput="recalcStep2()">
        </div>
        <div>
          <label style="font-size:11px;color:#6B7280;">Autres (%)</label>
          <div id="ob-pctAutres-display" style="padding:10px;border:2px solid #E5E7EB;border-radius:8px;font-size:16px;font-weight:700;text-align:center;color:#6B7280;background:#F9FAFB;">${d.pctAutres}</div>
        </div>
      </div>
      <div id="pct-warning" style="font-size:11px;color:#EF4444;margin-top:4px;display:none;">Le total doit faire 100%.</div>
    </div>

    <div id="step2-volumes" style="background:var(--gris-fond);border-radius:8px;padding:12px 16px;font-size:13px;color:#6B7280;margin-bottom:16px;">
      ${renderStep2Volumes(d)}
    </div>

    <div class="slider-group">
      <label>Taux de valorisation actuel <span id="taux-display">${d.tauxValoActuel}%</span></label>
      <input type="range" id="ob-tauxActuel" min="5" max="95" step="1" value="${d.tauxValoActuel}"
        oninput="document.getElementById('taux-display').textContent=this.value+'%'">
    </div>

    <div class="onboarding-actions">
      <button class="btn btn-secondary" onclick="goStep(1)">← Retour</button>
      <button class="btn btn-primary" onclick="goStep(3)">Continuer →</button>
    </div>
  `;
}

function renderStep2Volumes(d) {
  const vol = d.volumeAnnuel || 5000;
  return `Soit environ <strong>${fmt(Math.round(vol*d.pctCarton/100))} T</strong> de carton, <strong>${fmt(Math.round(vol*d.pctFilmPlastique/100))} T</strong> de plastique, <strong>${fmt(Math.round(vol*d.pctAutres/100))} T</strong> autres par an.`;
}

function recalcStep2() {
  const vol = parseInt(document.getElementById('ob-volume').value) || 5000;
  const c = parseInt(document.getElementById('ob-pctCarton').value) || 0;
  const p = parseInt(document.getElementById('ob-pctPlastique').value) || 0;
  const a = Math.max(0, 100 - c - p);
  document.getElementById('ob-pctAutres-display').textContent = a;
  document.getElementById('pct-warning').style.display = (c + p > 100) ? 'block' : 'none';
  document.getElementById('step2-volumes').innerHTML = renderStep2Volumes({ volumeAnnuel: vol, pctCarton: c, pctFilmPlastique: p, pctAutres: a });
}

function renderOnboardingStep3() {
  const d = onboardingData;
  return `
    <div class="onboarding-title">Vos objectifs</div>
    <div class="onboarding-subtitle">Ces choix orientent les recommandations de votre diagnostic.</div>
    <div class="slider-group">
      <label>Taux de valorisation visé <span id="cible-display">${d.tauxValoCible}%</span></label>
      <input type="range" id="ob-tauxCible" min="50" max="100" step="1" value="${d.tauxValoCible}"
        oninput="document.getElementById('cible-display').textContent=this.value+'%'">
    </div>
    <div class="onboarding-field">
      <label style="margin-bottom:12px;">Quelle est votre priorité principale ?</label>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${['couts|Réduire les coûts de gestion des déchets','conformite|Se mettre en conformité réglementaire','co2|Réduire l\'empreinte carbone'].map(opt => {
          const [val, label] = opt.split('|');
          const checked = d.priorite === val;
          return `<label style="display:flex;align-items:center;gap:10px;padding:12px 16px;background:${checked?'var(--vert-fond)':'#F9FAFB'};border-radius:8px;cursor:pointer;border:2px solid ${checked?'var(--vert-principal)':'transparent'};">
            <input type="radio" name="priorite" value="${val}" ${checked?'checked':''} style="accent-color:var(--vert-principal);" onchange="this.closest('.onboarding-field').querySelectorAll('label').forEach(l=>{l.style.background='#F9FAFB';l.style.borderColor='transparent'});this.closest('label').style.background='var(--vert-fond)';this.closest('label').style.borderColor='var(--vert-principal)';">
            <span style="font-size:14px;font-weight:500;">${label}</span>
          </label>`;
        }).join('')}
      </div>
    </div>
    <div class="onboarding-actions">
      <button class="btn btn-secondary" onclick="goStep(2)">← Retour</button>
      <button class="btn btn-primary" onclick="goStep(4)">Générer mon diagnostic →</button>
    </div>
  `;
}

function renderOnboardingStep4() {
  // Calculer le diagnostic à partir des données saisies
  const tempUser = createUser(onboardingData);
  const kpi = calculerKPI(tempUser);
  if (!kpi) return '<p>Erreur de calcul.</p>';

  const nomEntreprise = onboardingData.entreprise || 'Votre entreprise';

  return `
    <div class="diagnostic-reveal fade-in" style="text-align:center;">
      <div style="font-size:13px;color:#6B7280;margin-bottom:4px;">Diagnostic personnalisé — ${nomEntreprise}</div>
      <div style="font-size:13px;color:var(--bleu-median);margin-bottom:16px;">${fmt(onboardingData.volumeAnnuel)} T/an · Valorisation actuelle ${onboardingData.tauxValoActuel}% → objectif ${onboardingData.tauxValoCible}%</div>

      <div style="font-size:14px;color:#6B7280;margin-bottom:4px;">Potentiel d'économies annuelles nettes</div>
      <div class="big-number">${fmtEur(kpi.economieNette)}</div>
      <div style="font-size:13px;color:var(--vert-principal);font-weight:600;margin-top:4px;">après coûts (bacs + abonnement SymbiOse)</div>

      <div class="diagnostic-grid" style="margin-top:28px;">
        <div class="diagnostic-item fade-in" style="animation-delay:0.3s;">
          <div class="di-value" style="color:var(--vert-principal);">${kpi.tauxValoAtteint}%</div>
          <div class="di-label">Taux de valorisation atteignable</div>
        </div>
        <div class="diagnostic-item fade-in" style="animation-delay:0.5s;">
          <div class="di-value">${fmt(kpi.cartonSubstitue)} T</div>
          <div class="di-label">Carton évité par an</div>
        </div>
        <div class="diagnostic-item fade-in" style="animation-delay:0.7s;">
          <div class="di-value" style="color:var(--vert-clair);">${fmt(kpi.co2Total)} T</div>
          <div class="di-label">CO₂ eq. évité par an</div>
        </div>
      </div>

      <!-- Explication transparente du calcul -->
      <div style="background:var(--gris-fond);border-radius:12px;padding:20px;margin-top:24px;text-align:left;font-size:13px;color:var(--gris-texte);">
        <div style="font-weight:700;color:var(--bleu-principal);margin-bottom:12px;">📐 Comment ce chiffre est calculé</div>
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:4px 0;">Achats carton évités (${fmt(kpi.cartonSubstitue)} T × ${fmt(USER ? USER.prixCartonTonne : 735)} €/T)</td><td style="text-align:right;font-weight:600;color:var(--vert-principal);">+${fmtEur(kpi.economieCarton)}</td></tr>
          <tr><td style="padding:4px 0;">Revenus de valorisation (plastique + biodéchets + carton résiduel)</td><td style="text-align:right;font-weight:600;color:var(--vert-principal);">+${fmtEur(kpi.gainValoTotal)}</td></tr>
          <tr style="border-top:1px solid #E5E7EB;"><td style="padding:6px 0;font-weight:600;">Économie brute</td><td style="text-align:right;font-weight:700;">${fmtEur(kpi.economieBrute)}</td></tr>
          <tr><td style="padding:4px 0;color:#EF4444;">− Amortissement bacs (${fmt(kpi.nbBacs)} bacs sur ${tempUser.dureeVieBac} ans)</td><td style="text-align:right;color:#EF4444;">−${fmtEur(kpi.amortAnnuel)}</td></tr>
          <tr><td style="padding:4px 0;color:#EF4444;">− Renouvellement casse/perte (${tempUser.tauxCassePerte}%/an)</td><td style="text-align:right;color:#EF4444;">−${fmtEur(kpi.coutRenouvellement)}</td></tr>
          <tr><td style="padding:4px 0;color:#EF4444;">− Abonnement SymbiOse</td><td style="text-align:right;color:#EF4444;">−${fmtEur(kpi.coutAppliAnnuel)}</td></tr>
          <tr style="border-top:2px solid var(--bleu-principal);"><td style="padding:8px 0;font-weight:700;font-size:15px;color:var(--bleu-principal);">Économie nette annuelle</td><td style="text-align:right;font-weight:800;font-size:15px;color:var(--vert-principal);">${fmtEur(kpi.economieNette)}</td></tr>
        </table>
      </div>
    </div>
    <div class="onboarding-actions" style="margin-top:24px;">
      <button class="btn btn-secondary" onclick="goStep(3)">← Modifier mes données</button>
      <button class="btn btn-primary" onclick="loginCustom();" style="font-size:15px;">Accéder à mon tableau de bord →</button>
    </div>
  `;
}

// =================================================================
// APP SHELL (sidebar + page content)
// =================================================================
function renderApp() {
  const kpi = calculerKPI(USER);
  const navHTML = NAV_ITEMS.map(item => `
    <div class="sidebar-item ${currentPage === item.id ? 'active' : ''}" onclick="navigateTo('${item.id}')">
      ${ICONS[item.icon]} ${item.label}
    </div>
  `).join('');

  const userName = USER.contact || USER.entreprise || 'Utilisateur';
  const initials = userName.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();

  app.innerHTML = `
    <aside class="sidebar">
      <div class="sidebar-logo">
        <img src="assets/logo.jpg" alt="SymbiOse">
        <span>Symbi<span class="logo-leaf">O</span>se</span>
      </div>
      <nav class="sidebar-nav">
        ${navHTML}
        <div style="margin-top:16px;border-top:1px solid rgba(255,255,255,0.1);padding-top:16px;">
          <div class="sidebar-item" onclick="logout();">${ICONS.logout} Déconnexion</div>
        </div>
      </nav>
      <div class="sidebar-user">
        <div class="sidebar-user-avatar">${initials}</div>
        <div class="sidebar-user-info">
          <div class="sidebar-user-name">${userName}</div>
          <div class="sidebar-user-role">${USER.secteur}</div>
        </div>
      </div>
    </aside>
    <div class="main-content"><div id="page-content" class="page-transition"></div></div>
  `;

  const pc = document.getElementById('page-content');
  const pages = { dashboard: renderDashboard, prevention: renderPrevention, valorisation: renderValorisation, carte: renderCarte, simulateur: renderSimulateur, conformite: renderConformite, rapports: renderRapports, profil: renderProfil };
  (pages[currentPage] || renderDashboard)(pc, kpi);
}

// =================================================================
// DASHBOARD
// =================================================================
function renderDashboard(container, kpi) {
  const evoValo = genererEvolution12Mois(kpi.tauxValoActuel, kpi.tauxValoAtteint);
  const activites = [
    { texte: `${Math.round(kpi.tonnesAutres*0.4/12)} T de biodéchets → Méthaniseur Agri-Énergie`, distance: '14 km', date: 'Aujourd\'hui', type: 'valorisation' },
    { texte: `${Math.round(kpi.tonnesPlastique/12)} T de films plastiques → RecyclePlast Régional`, distance: '9 km', date: 'Hier', type: 'valorisation' },
    { texte: `${fmt(Math.round(kpi.nbBacs*0.05))} bacs livrés — renouvellement`, distance: '', date: 'Il y a 2 jours', type: 'prevention' },
    { texte: `${Math.round(kpi.cartonResiduel/12)} T de carton résiduel → Papeterie du Rhône`, distance: '21 km', date: 'Il y a 3 jours', type: 'valorisation' },
    { texte: 'Attestation AGEC générée automatiquement', distance: '', date: 'Il y a 5 jours', type: 'conformite' },
  ];

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Tableau de bord</h1>
        <div style="font-size:13px;color:#6B7280;margin-top:4px;">${USER.entreprise || 'Mon entreprise'} — ${fmt(USER.volumeAnnuel)} T/an${isDemoMode ? ' <span class="badge badge-propose" style="margin-left:8px;">Mode démo</span>' : ''}</div>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="navigateTo('rapports');">${ICONS.download} Rapports</button>
    </div>
    <div class="page-body" style="position:relative;">
      <div class="infinity-watermark">∞</div>

      <div class="kpi-grid">
        <div class="kpi-card degrade">
          <div class="kpi-label">Taux de valorisation</div>
          <div class="kpi-value" style="background:var(--degrade-vert-bleu);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;">${kpi.tauxValoAtteint}%</div>
          <div class="kpi-sub">Avant : ${kpi.tauxValoActuel}%</div>
        </div>
        <div class="kpi-card vert">
          <div class="kpi-label">Économies nettes / an</div>
          <div class="kpi-value">${fmtEur(kpi.economieNette)}</div>
          <div class="kpi-sub">Brut ${fmtEur(kpi.economieBrute)} − coûts ${fmtEur(kpi.coutsTotaux)}</div>
        </div>
        <div class="kpi-card bleu">
          <div class="kpi-label">Carton évité</div>
          <div class="kpi-value">${fmt(kpi.tonnesCarton)}T → ${fmt(kpi.cartonResiduel)}T</div>
          <div class="kpi-sub">−${kpi.tauxSubstitution}% grâce aux bacs réutilisables</div>
        </div>
        <div class="kpi-card vert">
          <div class="kpi-label">CO₂ évité</div>
          <div class="kpi-value">${fmt(kpi.co2Total)} T</div>
          <div class="kpi-sub">CO₂ eq. / an</div>
        </div>
      </div>

      <div style="background:white;border-radius:12px;padding:16px 24px;margin-bottom:24px;display:flex;align-items:center;gap:24px;box-shadow:0 1px 3px rgba(0,0,0,0.06);cursor:pointer;" onclick="navigateTo('conformite');">
        <div style="font-size:13px;font-weight:600;color:var(--bleu-principal);">Conformité réglementaire</div>
        <span class="badge badge-conforme">✓ AGEC</span>
        <span class="badge badge-conforme">✓ EGalim</span>
        <span class="badge badge-en-cours">⏳ Décret 7 flux</span>
        <div style="margin-left:auto;font-size:12px;color:var(--bleu-median);font-weight:600;">Voir le détail →</div>
      </div>

      <div class="chart-grid">
        <div class="chart-container">
          <div class="chart-title">Évolution du taux de valorisation (12 mois)</div>
          <div style="position:relative;height:220px;"><canvas id="chart-valorisation"></canvas></div>
        </div>
        <div class="chart-container">
          <div class="chart-title">Achats carton — Avant vs Après</div>
          <div style="position:relative;height:220px;"><canvas id="chart-comparatif"></canvas></div>
        </div>
      </div>

      <div class="chart-container">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div class="chart-title" style="margin-bottom:0;">Activité récente</div>
        </div>
        ${activites.map(a => `
          <div class="activity-item">
            <div class="activity-dot ${a.type}"></div>
            <div>
              <div class="activity-text">${a.texte}${a.distance ? ` <span style="color:var(--bleu-median);font-weight:600;">(${a.distance})</span>` : ''}</div>
              <div class="activity-meta">${a.date}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  // Charts
  const evoData = evoValo;
  new Chart(document.getElementById('chart-valorisation'), {
    type: 'line',
    data: { labels: evoData.map(e => e.mois), datasets: [{ label: '%', data: evoData.map(e => e.valeur), borderColor: '#2C5C8A', backgroundColor: 'rgba(44,92,138,0.1)', fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#2C5C8A', borderWidth: 3 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { min: Math.max(0, kpi.tauxValoActuel - 10), max: 100, ticks: { callback: v => v + '%' }, grid: { color: '#F3F4F6' } }, x: { grid: { display: false } } } }
  });

  new Chart(document.getElementById('chart-comparatif'), {
    type: 'bar',
    data: { labels: ['Achats carton'], datasets: [
      { label: 'Avant', data: [kpi.coutCartonAvant], backgroundColor: '#EF4444', borderRadius: 6, barPercentage: 0.5 },
      { label: 'Après', data: [kpi.coutCartonApres], backgroundColor: '#1F6B3B', borderRadius: 6, barPercentage: 0.5 },
    ]},
    options: { responsive: true, maintainAspectRatio: false, indexAxis: 'y', plugins: { legend: { position: 'bottom' } }, scales: { x: { ticks: { callback: v => fmtEur(v) }, grid: { color: '#F3F4F6' } }, y: { grid: { display: false } } } }
  });
}

// =================================================================
// PREVENTION
// =================================================================
function renderPrevention(container, kpi) {
  const evoCarton = genererEvolution12Mois(Math.round(kpi.tonnesCarton / 12), Math.round(kpi.cartonResiduel / 12));

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="breadcrumb"><a href="#" onclick="navigateTo('dashboard');return false;">Tableau de bord</a> <span>›</span> Prévention</div>
        <h1 style="color:var(--vert-principal);">🌿 Prévention — Boucle verte</h1>
        <div style="font-size:13px;color:#6B7280;margin-top:4px;">Réduire le déchet à la source : remplacer le carton jetable par des bacs réutilisables</div>
      </div>
    </div>
    <div class="page-body">
      <div class="kpi-grid">
        <div class="kpi-card vert"><div class="kpi-label">Bacs en circulation</div><div class="kpi-value">${fmt(kpi.nbBacs)}</div><div class="kpi-sub">${USER.plateformes} plateforme(s)</div></div>
        <div class="kpi-card vert"><div class="kpi-label">Taux de substitution</div><div class="kpi-value">${kpi.tauxSubstitution}%</div><div class="kpi-sub">du carton remplacé</div></div>
        <div class="kpi-card vert"><div class="kpi-label">Casse / perte / vol</div><div class="kpi-value">${kpi.tauxCassePerte}%</div><div class="kpi-sub">par an</div></div>
        <div class="kpi-card vert"><div class="kpi-label">Amortissement annuel</div><div class="kpi-value">${fmtEur(kpi.amortAnnuel)}</div><div class="kpi-sub">sur ${USER.dureeVieBac} ans</div></div>
      </div>

      <div class="chart-container">
        <div class="chart-title">💰 Détail économique — Prévention</div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;">
          <div style="background:var(--vert-fond);padding:20px;border-radius:12px;text-align:center;">
            <div style="font-size:12px;color:#6B7280;">Investissement total</div>
            <div style="font-size:22px;font-weight:800;color:var(--vert-principal);">${fmtEur(kpi.investBacs_total)}</div>
            <div style="font-size:11px;color:#9CA3AF;">${fmt(kpi.nbBacs)} bacs × ${fmtEur(USER.prixBacUnitaire)}</div>
          </div>
          <div style="background:var(--vert-fond);padding:20px;border-radius:12px;text-align:center;">
            <div style="font-size:12px;color:#6B7280;">Coût annuel total</div>
            <div style="font-size:22px;font-weight:800;color:var(--vert-principal);">${fmtEur(kpi.amortAnnuel + kpi.coutRenouvellement)}</div>
            <div style="font-size:11px;color:#9CA3AF;">amortissement + renouvellement</div>
          </div>
          <div style="background:var(--vert-fond);padding:20px;border-radius:12px;text-align:center;">
            <div style="font-size:12px;color:#6B7280;">Économie sur carton</div>
            <div style="font-size:22px;font-weight:800;color:var(--vert-principal);">${fmtEur(kpi.economieCarton)}</div>
            <div style="font-size:11px;color:#9CA3AF;">${fmt(kpi.cartonSubstitue)} T × ${fmtEur(USER.prixCartonTonne)}/T</div>
          </div>
        </div>
      </div>

      <div class="comparison-row">
        <div class="comparison-box avant">
          <div style="font-size:12px;color:#6B7280;">Avant</div>
          <div style="font-size:36px;font-weight:800;color:#EF4444;">${fmt(kpi.tonnesCarton)} T</div>
          <div style="font-size:13px;color:#6B7280;">de carton / an</div>
          <div style="font-size:14px;font-weight:600;color:#EF4444;margin-top:4px;">${fmtEur(kpi.coutCartonAvant)}</div>
        </div>
        <div class="comparison-arrow">→</div>
        <div class="comparison-box apres">
          <div style="font-size:12px;color:#6B7280;">Après SymbiOse</div>
          <div style="font-size:36px;font-weight:800;color:var(--vert-principal);">${fmt(kpi.cartonResiduel)} T</div>
          <div style="font-size:13px;color:#6B7280;">de carton / an</div>
          <div style="font-size:14px;font-weight:600;color:var(--vert-principal);margin-top:4px;">${fmtEur(kpi.coutCartonApres)}</div>
        </div>
      </div>

      <div class="chart-container">
        <div class="chart-title">Tonnes de carton par mois (évolution sur 12 mois)</div>
        <div style="position:relative;height:250px;"><canvas id="chart-carton"></canvas></div>
      </div>

      <div style="text-align:center;margin-top:24px;">
        <button class="btn btn-primary" onclick="navigateTo('simulateur');">Tester d'autres scénarios dans le simulateur →</button>
      </div>
    </div>
  `;

  new Chart(document.getElementById('chart-carton'), {
    type: 'bar',
    data: { labels: evoCarton.map(e => e.mois), datasets: [{ label: 'T/mois', data: evoCarton.map(e => e.valeur), backgroundColor: evoCarton.map((_, i) => `rgba(31,107,59,${0.4 + (i / 11) * 0.6})`), borderRadius: 6 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { callback: v => v + ' T' }, grid: { color: '#F3F4F6' } }, x: { grid: { display: false } } } }
  });
}

// =================================================================
// VALORISATION
// =================================================================
function renderValorisation(container, kpi) {
  const dechets = getDechetsInevitables(kpi);
  const statutLabel = { actif: 'Flux actif', propose: 'Proposé', attente: 'En attente' };
  const statutBadge = { actif: 'badge-actif', propose: 'badge-propose', attente: 'badge-attente' };

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="breadcrumb"><a href="#" onclick="navigateTo('dashboard');return false;">Tableau de bord</a> <span>›</span> Valorisation</div>
        <h1 style="color:var(--bleu-principal);">🔗 Valorisation — Boucle bleue</h1>
        <div style="font-size:13px;color:#6B7280;margin-top:4px;">Matching automatique : type × volume × localisation</div>
      </div>
    </div>
    <div class="page-body">
      <div style="background:var(--bleu-fond);border-radius:12px;padding:16px 24px;margin-bottom:24px;display:flex;align-items:center;gap:12px;">
        <div style="font-size:24px;">🧠</div>
        <div>
          <div style="font-size:14px;font-weight:600;color:var(--bleu-principal);">Algorithme de matching territorial</div>
          <div style="font-size:12px;color:#6B7280;">Croisement type × volume × localisation pour un réseau de proximité où rien ne se perd.</div>
        </div>
        <div style="margin-left:auto;font-size:13px;font-weight:600;color:var(--bleu-principal);">Gain valorisation : ${fmtEur(kpi.gainValoTotal)}/an</div>
      </div>

      <div class="table-container">
        <div class="table-header"><h3>Déchets inévitables — Matching & Mise en relation</h3></div>
        <table>
          <thead><tr><th>Type de déchet</th><th>Volume</th><th>Valorisateur</th><th>Distance</th><th>Gain / mois</th><th>Statut</th><th>Action</th></tr></thead>
          <tbody>
            ${dechets.map(d => `<tr>
              <td style="font-weight:600;">${d.type}</td>
              <td>${d.volumeMensuel} ${d.unite}</td>
              <td>${d.valorisateur || '<span style="color:#9CA3AF;">Recherche…</span>'}</td>
              <td>${d.distance ? d.distance + ' km' : '—'}</td>
              <td style="color:var(--vert-principal);font-weight:600;">${d.gain ? fmtEur(d.gain) : '—'}</td>
              <td><span class="badge ${statutBadge[d.statut]}">${statutLabel[d.statut]}</span></td>
              <td>${d.statut === 'propose' ? `<button class="btn btn-primary btn-sm" onclick="acceptMatch(${d.id})">Accepter</button>` : d.statut === 'attente' ? `<button class="btn btn-secondary btn-sm" onclick="searchMatch(${d.id})">Rechercher</button>` : '<span style="color:var(--vert-principal);font-weight:600;">✓</span>'}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>

      ${dechets.filter(d => d.statut === 'propose').map(d => `
        <div class="matching-card">
          <div class="matching-header">
            <span style="font-weight:700;color:var(--bleu-principal);">${d.type}</span>
            <button class="btn btn-primary btn-sm" onclick="acceptMatch(${d.id})">Mettre en relation</button>
          </div>
          <div class="matching-details">
            <div class="matching-detail"><div class="md-value">${d.valorisateur}</div><div class="md-label">Partenaire</div></div>
            <div class="matching-detail"><div class="md-value">${d.distance} km</div><div class="md-label">Distance</div></div>
            <div class="matching-detail"><div class="md-value" style="color:var(--vert-principal);">${fmtEur(d.gain)}</div><div class="md-label">Gain / mois</div></div>
            <div class="matching-detail"><div class="md-value">${d.co2} T</div><div class="md-label">CO₂ évité / mois</div></div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

// Interactions matching (stockées en mémoire pour la session)
let matchOverrides = {};
function acceptMatch(id) { matchOverrides[id] = 'actif'; navigateTo('valorisation'); }
function searchMatch(id) { matchOverrides[id] = 'propose'; navigateTo('valorisation'); }

// =================================================================
// CARTE
// =================================================================
function renderCarte(container, kpi) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="breadcrumb"><a href="#" onclick="navigateTo('dashboard');return false;">Tableau de bord</a> <span>›</span> Carte</div>
        <h1>🗺️ Carte territoriale</h1>
        <div style="font-size:13px;color:#6B7280;margin-top:4px;">Réseau de proximité — ${USER.localisation || 'Auvergne-Rhône-Alpes'}</div>
      </div>
    </div>
    <div class="page-body">
      <div class="map-filters">
        <div class="map-filter active" onclick="this.classList.toggle('active')">Tous les flux</div>
        <div class="map-filter" onclick="this.classList.toggle('active')">Biodéchets</div>
        <div class="map-filter" onclick="this.classList.toggle('active')">Plastique</div>
        <div class="map-filter" onclick="this.classList.toggle('active')">Carton</div>
        <div class="map-filter" onclick="this.classList.toggle('active')">Bois</div>
      </div>
      <div id="map" class="map-container"></div>
      <div style="display:flex;gap:24px;margin-top:16px;justify-content:center;">
        <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:#6B7280;"><div style="width:12px;height:12px;border-radius:50%;background:var(--bleu-principal);"></div> Plateformes</div>
        <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:#6B7280;"><div style="width:12px;height:12px;border-radius:50%;background:var(--vert-principal);"></div> Valorisateurs actifs</div>
        <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:#6B7280;"><div style="width:12px;height:12px;border-radius:50%;background:#9CA3AF;"></div> Valorisateurs potentiels</div>
      </div>
    </div>
  `;
  setTimeout(initMap, 100);
}

function initMap() {
  if (typeof L === 'undefined') { document.getElementById('map').innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#6B7280;">Carte indisponible hors-ligne</div>'; return; }
  const map = L.map('map').setView([45.76, 4.88], 11);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
  const mkIcon = (color, size) => L.divIcon({ className: '', html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>`, iconSize: [size, size], iconAnchor: [size/2, size/2] });

  PLATEFORMES_LOGISTIQUES.forEach(p => {
    L.marker([p.lat, p.lng], { icon: mkIcon('#16365C', 16) }).addTo(map)
      .bindPopup(`<strong>${p.nom}</strong><br>${fmt(p.volume)} T/an<br><span style="color:#16365C;font-weight:600;">Plateforme ${p.type}</span>`);
  });
  PARTENAIRES_VALORISATEURS.forEach(p => {
    L.marker([p.lat, p.lng], { icon: mkIcon(p.actif ? '#1F6B3B' : '#9CA3AF', p.actif ? 16 : 14) }).addTo(map)
      .bindPopup(`<strong>${p.nom}</strong><br>${p.type}<br>Capacité : ${p.capacite}<br>Distance : ${p.distance} km<br>${p.actif ? '<span style="color:#1F6B3B;font-weight:600;">Actif — ' + p.flux + ' T/mois</span>' : '<span style="color:#9CA3AF;">Disponible</span>'}`);
    if (p.actif) {
      L.polyline([[PLATEFORMES_LOGISTIQUES[0].lat, PLATEFORMES_LOGISTIQUES[0].lng], [p.lat, p.lng]], { color: '#1F6B3B', weight: 2, opacity: 0.6, dashArray: '8,4' }).addTo(map);
    }
  });
}

// =================================================================
// SIMULATEUR
// =================================================================
function renderSimulateur(container, kpi) {
  const sim = calculerSimulation(USER.tauxSubstitution, USER.volumeAnnuel, USER.tauxValoCible, USER.prixCartonTonne);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="breadcrumb"><a href="#" onclick="navigateTo('dashboard');return false;">Tableau de bord</a> <span>›</span> Simulateur</div>
        <h1>📊 Simulateur prédictif</h1>
        <div style="font-size:13px;color:#6B7280;margin-top:4px;">Modifiez les paramètres pour explorer différents scénarios</div>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="showExportModal();">${ICONS.download} Exporter</button>
    </div>
    <div class="page-body">
      <div class="scenario-tabs">
        <div class="scenario-tab" onclick="applyScenario('prudent',this)">Prudent</div>
        <div class="scenario-tab active" onclick="applyScenario('realiste',this)">Réaliste</div>
        <div class="scenario-tab" onclick="applyScenario('ambitieux',this)">Ambitieux</div>
      </div>

      <div class="chart-container">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:32px;">
          <div>
            <div class="slider-group">
              <label>Taux de substitution carton <span id="sim-sub">${USER.tauxSubstitution}%</span></label>
              <input type="range" id="slider-sub" min="10" max="100" value="${USER.tauxSubstitution}" oninput="updateSim()">
            </div>
            <div class="slider-group">
              <label>Volume traité <span id="sim-vol">${fmt(USER.volumeAnnuel)} T</span></label>
              <input type="range" id="slider-vol" min="500" max="15000" step="100" value="${USER.volumeAnnuel}" oninput="updateSim()">
            </div>
            <div class="slider-group">
              <label>Taux de valorisation cible <span id="sim-taux">${USER.tauxValoCible || 90}%</span></label>
              <input type="range" id="slider-taux" min="50" max="100" value="${USER.tauxValoCible || 90}" oninput="updateSim()">
            </div>
            <div class="slider-group">
              <label>Prix du carton <span id="sim-prix">${USER.prixCartonTonne} €/T</span></label>
              <input type="range" id="slider-prix" min="400" max="1200" step="10" value="${USER.prixCartonTonne}" oninput="updateSim()">
            </div>
          </div>
          <div id="sim-results-panel">${renderSimResults(sim)}</div>
        </div>
      </div>

      <div class="chart-container">
        <div class="chart-title">Projection sur 5 ans — Investissement vs Gains cumulés</div>
        <div style="position:relative;height:280px;"><canvas id="chart-projection"></canvas></div>
      </div>
    </div>
  `;
  initProjectionChart(sim);
}

function renderSimResults(sim) {
  if (!sim) return '';
  return `
    <div class="sim-results" style="grid-template-columns:1fr 1fr;margin:0;">
      <div class="sim-result-card" style="background:var(--vert-fond);"><div class="sim-result-value" style="color:var(--vert-principal);">${fmtEur(sim.economieNette)}</div><div class="sim-result-label">Économie nette / an</div></div>
      <div class="sim-result-card" style="background:var(--bleu-fond);"><div class="sim-result-value">${fmt(sim.cartonSubstitue)} T</div><div class="sim-result-label">Carton évité</div></div>
      <div class="sim-result-card" style="background:var(--vert-fond);"><div class="sim-result-value" style="color:var(--vert-clair);">${fmt(sim.co2Total)} T</div><div class="sim-result-label">CO₂ évité</div></div>
      <div class="sim-result-card" style="background:var(--bleu-fond);"><div class="sim-result-value">${sim.roi > 0 && sim.roi < 50 ? sim.roi + ' ans' : '—'}</div><div class="sim-result-label">Retour sur investissement</div></div>
    </div>
  `;
}

let projectionChart = null;
function initProjectionChart(sim) {
  projectionChart = new Chart(document.getElementById('chart-projection'), {
    type: 'bar',
    data: { labels: sim.projections.map(p => p.annee), datasets: [
      { label: 'Gains cumulés', data: sim.projections.map(p => p.gains), backgroundColor: '#1F6B3B', borderRadius: 6 },
      { label: 'Investissement', data: sim.projections.map(p => p.investissement), backgroundColor: '#2C5C8A', borderRadius: 6 },
    ]},
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } }, scales: { y: { ticks: { callback: v => fmtEur(v) }, grid: { color: '#F3F4F6' } }, x: { grid: { display: false } } } }
  });
}

function updateSim() {
  const sub = parseInt(document.getElementById('slider-sub').value);
  const vol = parseInt(document.getElementById('slider-vol').value);
  const taux = parseInt(document.getElementById('slider-taux').value);
  const prix = parseInt(document.getElementById('slider-prix').value);
  document.getElementById('sim-sub').textContent = sub + '%';
  document.getElementById('sim-vol').textContent = fmt(vol) + ' T';
  document.getElementById('sim-taux').textContent = taux + '%';
  document.getElementById('sim-prix').textContent = prix + ' €/T';
  const sim = calculerSimulation(sub, vol, taux, prix);
  document.getElementById('sim-results-panel').innerHTML = renderSimResults(sim);
  if (projectionChart) {
    projectionChart.data.datasets[0].data = sim.projections.map(p => p.gains);
    projectionChart.data.datasets[1].data = sim.projections.map(p => p.investissement);
    projectionChart.update();
  }
}

function applyScenario(key, el) {
  document.querySelectorAll('.scenario-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  const s = SCENARIOS[key];
  document.getElementById('slider-sub').value = s.substitution;
  document.getElementById('slider-vol').value = s.volumeTraite || USER.volumeAnnuel;
  document.getElementById('slider-taux').value = s.tauxCible;
  updateSim();
}

// =================================================================
// CONFORMITE
// =================================================================
function renderConformite(container, kpi) {
  const fluxSuivi = getFluxSuivi(kpi);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="breadcrumb"><a href="#" onclick="navigateTo('dashboard');return false;">Tableau de bord</a> <span>›</span> Conformité</div>
        <h1>🛡️ Conformité réglementaire</h1>
        <div style="font-size:13px;color:#6B7280;margin-top:4px;">SymbiOse accompagne votre mise en conformité et trace chaque flux.</div>
      </div>
      <button class="btn btn-primary btn-sm" onclick="showAttestationModal();">Générer l'attestation</button>
    </div>
    <div class="page-body">
      <div class="conformite-grid">
        ${renderConformiteCard('agec', CONFORMITE.agec)}
        ${renderConformiteCard('egalim', CONFORMITE.egalim)}
        ${renderConformiteCard('sept-flux', CONFORMITE.septFlux)}
      </div>
      <div class="table-container">
        <div class="table-header"><h3>Décret 7 flux — Suivi par flux</h3></div>
        <table>
          <thead><tr><th>Flux</th><th>Volume</th><th>Valorisation</th><th>Prestataire</th></tr></thead>
          <tbody>
            ${fluxSuivi.map(f => `<tr>
              <td style="font-weight:600;">${f.flux}</td><td>${f.volume}</td>
              <td><div style="display:flex;align-items:center;gap:8px;"><div style="flex:1;height:8px;background:#E5E7EB;border-radius:4px;overflow:hidden;"><div style="height:100%;width:${parseInt(f.valorise)}%;background:${parseInt(f.valorise)>=90?'var(--vert-principal)':parseInt(f.valorise)>=70?'var(--accent-ambre)':'#EF4444'};border-radius:4px;"></div></div><span style="font-weight:600;font-size:13px;">${f.valorise}</span></div></td>
              <td>${f.prestataire}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderConformiteCard(cls, data) {
  const badge = data.statut === 'conforme' ? 'badge-conforme' : 'badge-en-cours';
  const label = data.statut === 'conforme' ? '✓ Conforme' : '⏳ En cours';
  return `
    <div class="conformite-card ${cls}">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div style="font-size:18px;font-weight:700;color:var(--bleu-principal);">${data.nom}</div>
        <span class="badge ${badge}">${label}</span>
      </div>
      <div style="font-size:12px;color:#6B7280;margin-bottom:4px;">${data.annee}</div>
      <div style="font-size:13px;margin-bottom:12px;">${data.description}</div>
      <div style="font-size:12px;color:#6B7280;margin-bottom:12px;">${data.details}</div>
      ${data.actions.map(a => `
        <div style="display:flex;align-items:center;gap:8px;padding:3px 0;font-size:12px;">
          <span style="color:${a.statut==='fait'?'var(--vert-principal)':'var(--accent-ambre)'};">${a.statut==='fait'?'✓':'⏳'}</span>
          <span style="flex:1;">${a.action}</span>
          <span style="color:#9CA3AF;">${a.date}</span>
        </div>
      `).join('')}
    </div>
  `;
}

// =================================================================
// RAPPORTS
// =================================================================
function renderRapports(container, kpi) {
  const evoEco = genererEvolution12Mois(Math.round(kpi.economieNette * 0.4 / 12), Math.round(kpi.economieNette / 12));
  const evoCo2 = genererEvolution12Mois(Math.round(kpi.co2Total * 0.3), kpi.co2Total);
  const typeBadge = { mensuel: 'badge-actif', trimestriel: 'badge-propose', conformite: 'badge-en-cours', environnement: 'badge-conforme', annuel: 'badge-propose' };

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="breadcrumb"><a href="#" onclick="navigateTo('dashboard');return false;">Tableau de bord</a> <span>›</span> Rapports</div>
        <h1>📈 Rapports & Analytics</h1>
      </div>
    </div>
    <div class="page-body">
      <div class="chart-grid">
        <div class="chart-container">
          <div class="chart-title">Économies mensuelles (12 mois)</div>
          <div style="position:relative;height:220px;"><canvas id="chart-economies"></canvas></div>
        </div>
        <div class="chart-container">
          <div class="chart-title">CO₂ évité cumulé (12 mois)</div>
          <div style="position:relative;height:220px;"><canvas id="chart-co2"></canvas></div>
        </div>
      </div>

      <div class="chart-container" style="margin-bottom:24px;">
        <div class="chart-title">Modèle économique — Revenus diversifiés</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:16px;">
          <div style="background:var(--vert-fond);padding:20px;border-radius:12px;text-align:center;">
            <div style="font-size:28px;font-weight:800;color:var(--vert-principal);">65%</div>
            <div style="font-size:13px;font-weight:600;">Abonnements</div>
            <div style="font-size:11px;color:#9CA3AF;">Producteurs de déchets</div>
          </div>
          <div style="background:var(--bleu-fond);padding:20px;border-radius:12px;text-align:center;">
            <div style="font-size:28px;font-weight:800;color:var(--bleu-principal);">25%</div>
            <div style="font-size:13px;font-weight:600;">Commissions</div>
            <div style="font-size:11px;color:#9CA3AF;">Sur les valorisations</div>
          </div>
          <div style="background:#FEF3C7;padding:20px;border-radius:12px;text-align:center;">
            <div style="font-size:28px;font-weight:800;color:#92400E;">10%</div>
            <div style="font-size:13px;font-weight:600;">Accompagnement</div>
            <div style="font-size:11px;color:#9CA3AF;">Mise en place tri</div>
          </div>
        </div>
      </div>

      <div class="table-container">
        <div class="table-header">
          <h3>Historique des rapports</h3>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-secondary btn-sm" onclick="showExportModal();">${ICONS.download} PDF</button>
            <button class="btn btn-secondary btn-sm" onclick="showExportModal();">${ICONS.download} Excel</button>
          </div>
        </div>
        <table>
          <thead><tr><th>Rapport</th><th>Date</th><th>Type</th><th>Taille</th><th></th></tr></thead>
          <tbody>${RAPPORTS.map(r => `<tr><td style="font-weight:600;">${r.titre}</td><td>${r.date}</td><td><span class="badge ${typeBadge[r.type]}">${r.type}</span></td><td>${r.taille}</td><td><button class="btn btn-secondary btn-sm" onclick="showExportModal();">Ouvrir</button></td></tr>`).join('')}</tbody>
        </table>
      </div>
    </div>
  `;

  new Chart(document.getElementById('chart-economies'), {
    type: 'line',
    data: { labels: evoEco.map(e => e.mois), datasets: [{ data: evoEco.map(e => e.valeur), borderColor: '#1F6B3B', backgroundColor: 'rgba(31,107,59,0.1)', fill: true, tension: 0.4, pointRadius: 3, borderWidth: 2 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { ticks: { callback: v => fmtEur(v) }, grid: { color: '#F3F4F6' } }, x: { grid: { display: false } } } }
  });
  new Chart(document.getElementById('chart-co2'), {
    type: 'line',
    data: { labels: evoCo2.map(e => e.mois), datasets: [{ data: evoCo2.map(e => e.valeur), borderColor: '#2E8B57', backgroundColor: 'rgba(46,139,87,0.1)', fill: true, tension: 0.4, pointRadius: 3, borderWidth: 2 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { ticks: { callback: v => v + ' T' }, grid: { color: '#F3F4F6' } }, x: { grid: { display: false } } } }
  });
}

// =================================================================
// PROFIL
// =================================================================
function renderProfil(container, kpi) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <div class="breadcrumb"><a href="#" onclick="navigateTo('dashboard');return false;">Tableau de bord</a> <span>›</span> Profil</div>
        <h1>👤 Profil & Paramètres</h1>
      </div>
    </div>
    <div class="page-body">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
        <div class="profil-section">
          <h3>Informations de l'entreprise</h3>
          <div style="display:grid;gap:12px;">
            <div><span style="font-size:12px;color:#6B7280;">Raison sociale</span><div style="font-weight:600;">${USER.entreprise || '—'}</div></div>
            <div><span style="font-size:12px;color:#6B7280;">Secteur</span><div style="font-weight:600;">${USER.secteur}</div></div>
            <div><span style="font-size:12px;color:#6B7280;">Localisation</span><div style="font-weight:600;">${USER.localisation || '—'}</div></div>
            <div><span style="font-size:12px;color:#6B7280;">Volume annuel déclaré</span><div style="font-weight:600;">${fmt(USER.volumeAnnuel)} T/an</div></div>
            <div><span style="font-size:12px;color:#6B7280;">Plateformes</span><div style="font-weight:600;">${USER.plateformes}</div></div>
          </div>
        </div>
        <div class="profil-section">
          <h3>Paramètres de calcul</h3>
          <div style="font-size:12px;color:#6B7280;margin-bottom:12px;">Ces hypothèses sont utilisées dans tous les calculs de l'application.</div>
          <div style="display:grid;gap:8px;font-size:13px;">
            <div style="display:flex;justify-content:space-between;"><span>Prix du carton</span><strong>${USER.prixCartonTonne} €/T</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Prix unitaire bac</span><strong>${USER.prixBacUnitaire} €</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Capacité par bac</span><strong>${USER.capaciteBacKg} kg</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Durée de vie bac</span><strong>${USER.dureeVieBac} ans</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Taux casse/perte</span><strong>${USER.tauxCassePerte}%/an</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Facteur CO₂ carton</span><strong>${USER.facteurCO2Carton} T CO₂/T</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Abonnement SymbiOse</span><strong>${fmtEur(USER.coutAppliAnnuel)}/an</strong></div>
          </div>
        </div>
      </div>

      <div class="profil-section">
        <h3>Gestion de l'abonnement</h3>
        <div style="display:flex;align-items:center;gap:20px;padding:16px 0;">
          <div style="background:var(--degrade-vert-bleu);color:white;padding:16px 24px;border-radius:12px;font-weight:700;font-size:18px;">Plan Entreprise</div>
          <div><div style="font-weight:600;">${USER.plateformes} plateforme(s) · Matching illimité · Support prioritaire</div><div style="font-size:12px;color:#6B7280;">Renouvellement : 01/01/2027</div></div>
        </div>
      </div>

      <div class="profil-section">
        <h3>🚀 Évolutions à venir</h3>
        <div class="roadmap-item"><div class="roadmap-dot done"></div><div><div style="font-weight:600;">Matching territorial automatique</div><div style="font-size:12px;color:#9CA3AF;">Déployé — v1.0</div></div></div>
        <div class="roadmap-item"><div class="roadmap-dot done"></div><div><div style="font-weight:600;">Simulateur prédictif</div><div style="font-size:12px;color:#9CA3AF;">Déployé — v1.1</div></div></div>
        <div class="roadmap-item"><div class="roadmap-dot done"></div><div><div style="font-weight:600;">Conformité AGEC / EGalim / 7 flux</div><div style="font-size:12px;color:#9CA3AF;">Déployé — v1.2</div></div></div>
        <div class="roadmap-item"><div class="roadmap-dot"></div><div><div style="font-weight:600;">Déploiement national multi-régions</div><div style="font-size:12px;color:#9CA3AF;">T3 2026</div></div></div>
        <div class="roadmap-item"><div class="roadmap-dot"></div><div><div style="font-weight:600;">Ouverture aux particuliers — identification de déchets par IA</div><div style="font-size:12px;color:#9CA3AF;">T4 2026</div></div></div>
        <div class="roadmap-item"><div class="roadmap-dot"></div><div><div style="font-weight:600;">Carte des points de collecte publics</div><div style="font-size:12px;color:#9CA3AF;">T1 2027</div></div></div>
      </div>
    </div>
  `;
}

// =================================================================
// MODALS
// =================================================================
function showExportModal() {
  const kpi = calculerKPI(USER);
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.onclick = e => { if (e.target === overlay) overlay.remove(); };
  overlay.innerHTML = `
    <div class="modal-content">
      <div class="modal-header"><h3>Aperçu du rapport</h3><button class="modal-close" onclick="this.closest('.modal-overlay').remove();">✕</button></div>
      <div style="background:#F9FAFB;border-radius:8px;padding:24px;">
        <div style="text-align:center;margin-bottom:20px;">
          <img src="assets/logo.jpg" alt="SymbiOse" style="height:40px;border-radius:8px;">
          <div style="font-size:18px;font-weight:700;color:var(--bleu-principal);margin-top:8px;">Rapport SymbiOse — ${USER.entreprise || 'Mon entreprise'}</div>
          <div style="font-size:12px;color:#9CA3AF;">Généré le 26/06/2026</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div style="background:white;padding:12px;border-radius:8px;text-align:center;"><div style="font-size:20px;font-weight:700;color:var(--vert-principal);">${kpi.tauxValoAtteint}%</div><div style="font-size:11px;color:#6B7280;">Valorisation</div></div>
          <div style="background:white;padding:12px;border-radius:8px;text-align:center;"><div style="font-size:20px;font-weight:700;color:var(--bleu-principal);">${fmtEur(kpi.economieNette)}</div><div style="font-size:11px;color:#6B7280;">Économies nettes</div></div>
          <div style="background:white;padding:12px;border-radius:8px;text-align:center;"><div style="font-size:20px;font-weight:700;color:var(--vert-clair);">${fmt(kpi.co2Total)} T</div><div style="font-size:11px;color:#6B7280;">CO₂ évité</div></div>
          <div style="background:white;padding:12px;border-radius:8px;text-align:center;"><div style="font-size:20px;font-weight:700;">${fmt(kpi.cartonSubstitue)} T</div><div style="font-size:11px;color:#6B7280;">Carton évité</div></div>
        </div>
      </div>
      <div style="text-align:center;margin-top:16px;"><button class="btn btn-primary" onclick="this.closest('.modal-overlay').remove();">Fermer</button></div>
    </div>
  `;
  document.body.appendChild(overlay);
}

function showAttestationModal() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.onclick = e => { if (e.target === overlay) overlay.remove(); };
  overlay.innerHTML = `
    <div class="modal-content">
      <div class="modal-header"><h3>Attestation de conformité</h3><button class="modal-close" onclick="this.closest('.modal-overlay').remove();">✕</button></div>
      <div style="background:#F9FAFB;border-radius:8px;padding:32px;text-align:center;">
        <div style="font-size:48px;margin-bottom:16px;">🛡️</div>
        <div style="font-size:20px;font-weight:700;color:var(--bleu-principal);margin-bottom:8px;">ATTESTATION DE CONFORMITÉ</div>
        <div style="font-size:14px;color:#6B7280;margin-bottom:24px;">${USER.entreprise || 'Mon entreprise'} — ${USER.localisation || ''}</div>
        <div style="display:flex;gap:16px;justify-content:center;margin-bottom:24px;">
          <span class="badge badge-conforme" style="font-size:14px;padding:8px 16px;">✓ AGEC 2020</span>
          <span class="badge badge-conforme" style="font-size:14px;padding:8px 16px;">✓ EGalim 2018</span>
          <span class="badge badge-en-cours" style="font-size:14px;padding:8px 16px;">⏳ Décret 7 flux</span>
        </div>
        <div style="font-size:13px;color:#6B7280;max-width:400px;margin:0 auto;">
          Cette attestation certifie la conformité aux obligations de tri, traçabilité et valorisation des déchets.
        </div>
        <div style="margin-top:20px;font-size:12px;color:#9CA3AF;">Générée par SymbiOse — 26/06/2026</div>
      </div>
      <div style="text-align:center;margin-top:16px;"><button class="btn btn-primary" onclick="this.closest('.modal-overlay').remove();">Fermer</button></div>
    </div>
  `;
  document.body.appendChild(overlay);
}

// --- INIT ---
document.addEventListener('DOMContentLoaded', render);
