// Ajoute au projet Android (créé par « npx cap add android ») les autorisations dont
// les pages de la plateforme ont besoin. Mêmes réglages que l'application Rapports :
//   - RECORD_AUDIO et MODIFY_AUDIO_SETTINGS : dictée vocale des notes dans Rapports
//     (le micro est demandé à l'utilisateur la première fois qu'il s'en sert) ;
//   - WRITE_EXTERNAL_STORAGE jusqu'à Android 10, et requestLegacyExternalStorage : enregistrer
//     les fichiers créés par la page (Excel, sauvegarde, rapport Word ou PDF) avec le module
//     Capacitor Filesystem. À partir d'Android 11, aucune autorisation n'est demandée pour ça.
// L'appareil photo n'est volontairement PAS déclaré : le bouton « photo » de Rapports
// passe par l'application Appareil photo du téléphone, qui n'a besoin d'aucune
// autorisation tant que l'application ne déclare pas CAMERA (si elle la déclarait sans
// l'obtenir, Android bloquerait la prise de photo).
//   node scripts/permissions-android.mjs [chemin du AndroidManifest.xml]
import fs from 'node:fs';

const chemin = process.argv[2] || 'android/app/src/main/AndroidManifest.xml';
const autorisations = [
  ['android.permission.RECORD_AUDIO', ''],
  ['android.permission.MODIFY_AUDIO_SETTINGS', ''],
  ['android.permission.WRITE_EXTERNAL_STORAGE', ' android:maxSdkVersion="29"'],
];

let xml = fs.readFileSync(chemin, 'utf8');
const erreur = m => { console.error('::error::' + chemin + ' : ' + m); process.exit(1); };
if (!xml.includes('</manifest>')) erreur('balise </manifest> introuvable');
if (!/<application\b/.test(xml)) erreur('balise <application introuvable');
const ajout = autorisations
  .filter(([a]) => !xml.includes('"' + a + '"'))
  .map(([a, attr]) => '    <uses-permission android:name="' + a + '"' + attr + ' />\n')
  .join('');
xml = xml.replace('</manifest>', ajout + '</manifest>');
if (!xml.includes('requestLegacyExternalStorage')) xml = xml.replace(/<application\b/, '<application android:requestLegacyExternalStorage="true"');
fs.writeFileSync(chemin, xml);
for (const [a] of autorisations) {
  if (!xml.includes('"' + a + '"')) erreur('autorisation absente : ' + a);
  console.log('Autorisation présente : ' + a);
}
console.log('requestLegacyExternalStorage : ' + (xml.includes('android:requestLegacyExternalStorage="true"') ? 'oui' : 'non'));
