// Lit site.json, vérifie l'adresse du site et écrit la configuration Capacitor (Android).
//   node scripts/preparer.mjs            -> vérifie puis écrit capacitor.config.json
//   node scripts/preparer.mjs --verifier -> vérifie seulement
import fs from 'node:fs';

const site = JSON.parse(fs.readFileSync(new URL('../site.json', import.meta.url), 'utf8'));
let u;
try { u = new URL(site.adresse); } catch { u = null; }
const erreur = m => { console.error('::error::' + m); process.exit(1); };
if (!u || u.protocol !== 'https:') erreur("site.json : l'adresse doit commencer par https://");
if (/A-REMPLACER/i.test(u.hostname)) erreur("site.json : remplacez A-REMPLACER par l'adresse de votre site Netlify.");
if (u.hostname === 'app.netlify.com') erreur("site.json : c'est l'adresse du tableau de bord Netlify. Il faut celle du site, du type https://nom.netlify.app");
console.log('Adresse du site : ' + u.origin);
if (process.argv.includes('--verifier')) process.exit(0);

const version = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
const config = {
  appId: 'tn.inspection.collaboration',
  appName: site.nom || 'Espace de collaboration',
  webDir: 'www',
  // La plateforme lit cette mention pour proposer une nouvelle version de l'application.
  appendUserAgent: 'EspaceCollaboration/' + version + ' android',
  server: { url: u.origin + u.pathname, androidScheme: 'https', cleartext: false, errorPath: 'hors-ligne.html' },
  android: { allowMixedContent: false }
};
fs.writeFileSync(new URL('../capacitor.config.json', import.meta.url), JSON.stringify(config, null, 2));
// Page affichée par Android quand le site ne répond pas (pas de connexion).
const page = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8').replace('__ADRESSE__', u.origin + u.pathname);
fs.writeFileSync(new URL('../www/hors-ligne.html', import.meta.url), page);
console.log('capacitor.config.json et www/hors-ligne.html écrits.');
