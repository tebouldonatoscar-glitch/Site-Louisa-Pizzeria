// Onglets de la carte. Sans JavaScript, toute la carte reste visible.
const tabs = document.getElementById('tabs');
if (tabs) {
  const liens = [...tabs.querySelectorAll('a')];
  const panneau = a => document.querySelector(a.hash);
  document.documentElement.classList.add('js');
  tabs.setAttribute('role', 'tablist');
  liens.forEach(a => {
    a.setAttribute('role', 'tab');
    a.id = 'onglet-' + a.hash.slice(1);
    a.setAttribute('aria-controls', a.hash.slice(1));
    panneau(a).setAttribute('role', 'tabpanel');
  });
  const ouvrir = lien => liens.forEach(a => {
    const actif = a === lien;
    a.setAttribute('aria-selected', actif);
    a.tabIndex = actif ? 0 : -1;
    panneau(a).hidden = !actif;
    if (actif) tabs.scrollTo({ left: a.offsetLeft - tabs.offsetLeft - 40 });
  });
  tabs.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (a) { e.preventDefault(); ouvrir(a); }
  });
  tabs.addEventListener('keydown', e => {
    const pas = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!pas && e.key !== ' ') return;
    e.preventDefault();
    if (!pas) return ouvrir(document.activeElement);
    const a = liens[(liens.indexOf(document.activeElement) + pas + liens.length) % liens.length];
    ouvrir(a); a.focus({ preventScroll: true });
  });
  ouvrir(liens[0]);

  // Liens directs vers un onglet (ex. #carte-vino) et adresses de l'ancien site
  const suivre = () => {
    if (location.hash === '#mentions') return location.replace('mentions-legales.html');
    const cible = location.hash === '#contact' ? '#lieu' : location.hash;
    const a = liens.find(l => l.hash === cible);
    if (a) { ouvrir(a); document.getElementById('carte').scrollIntoView(); }
    else if (cible === '#lieu') document.getElementById('lieu').scrollIntoView();
  };
  addEventListener('hashchange', suivre);
  suivre();
}

// Horaire du jour, à l'heure de la Martinique (UTC-4 toute l'année)
const statut = document.getElementById('statut');
if (statut) {
  const m = new Date(Date.now() - 4 * 36e5);
  const jour = m.getUTCDay();
  const heure = m.getUTCHours() + m.getUTCMinutes() / 60;
  const ouverture = j => j >= 2 && j <= 5 ? 12 : j === 6 ? 18 : null;
  const texte = h => h === 12 ? 'à midi' : 'à 18h';
  const debut = ouverture(jour), demain = ouverture((jour + 1) % 7);
  let t;
  if (debut !== null && heure < debut) t = `Ouvert aujourd'hui dès ${debut === 12 ? 'midi' : '18h'}.`;
  else if (debut !== null && heure < 23.5) t = "Ouvert maintenant, jusqu'à 23h30.";
  else t = 'Fermé pour le moment, retour ' + (demain !== null ? 'demain ' + texte(demain) : 'mardi à midi') + '.';
  statut.textContent = '13 rue Garnier Pagès. ' + t;
  document.querySelector(`#heures [data-j*="${jour}"]`).classList.add('now');
}

// Les ciseaux avancent avec le défilement
const coupe = document.getElementById('coupe');
if (coupe && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let attente = 0;
  const avancer = () => {
    attente = 0;
    const p = Math.min(1.12, Math.max(.1, 1.12 - coupe.getBoundingClientRect().top / innerHeight * 1.05));
    coupe.style.setProperty('--p', p);
    coupe.style.setProperty('--a', 3 + 13 * Math.abs(Math.sin(p * 22)));
  };
  addEventListener('scroll', () => { attente ||= requestAnimationFrame(avancer); }, { passive: true });
  avancer();
}
