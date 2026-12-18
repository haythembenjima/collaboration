# Espace de collaboration : applications Windows et Android

Ce dépôt fabrique les deux applications installables de l'Espace de collaboration :

- **Windows** : un installateur `Espace-Collaboration-Setup.exe` (Electron) ;
- **Android** : un fichier `Espace-Collaboration.apk` (Capacitor).

Les deux applications ouvrent le site en ligne (Netlify) dans leur propre fenêtre, sans barre d'adresse. Le code de la plateforme n'est pas ici : il reste sur Netlify. Une mise à jour déposée sur Netlify arrive donc dans les applications **sans les réinstaller**. Il ne faut reconstruire les applications que si l'adresse du site, le nom ou l'icône changent.

## Télécharger

Après une construction, les fichiers sont dans la page **Releases** du dépôt. Liens toujours à jour vers la dernière version :

- Windows : `https://github.com/haythembenjima/collaboration/releases/latest/download/Espace-Collaboration-Setup.exe`
- Android : `https://github.com/haythembenjima/collaboration/releases/latest/download/Espace-Collaboration.apk`

Ces liens ne fonctionnent pour les enseignants que si le dépôt est **public**. Dans un dépôt privé, seule une personne connectée à GitHub avec accès au dépôt peut télécharger.

## Construire une nouvelle version

1. Vérifiez l'adresse du site dans `site.json` (l'adresse du site, du type `https://nom.netlify.app`, pas celle du tableau de bord Netlify).
2. Onglet **Actions** → **Construire les applications** → **Run workflow**.
3. Indiquez un numéro de version plus grand que le précédent (`1.0.0`, puis `1.0.1`…), puis lancez.
4. Comptez une dizaine de minutes. Les deux fichiers apparaissent dans **Releases**.

## Prévenir les enseignants d'une nouvelle version

Chaque application ajoute `EspaceCollaboration/<version> windows` ou `android` à l'identifiant de son navigateur. La plateforme compare ce numéro avec la dernière version publiée ici et, s'il est plus ancien, affiche un bandeau « Nouvelle version de l'application » avec un bouton Télécharger. Il suffit donc de publier une nouvelle version : les enseignants sont prévenus à leur prochaine ouverture (vérification toutes les 6 heures au plus).

## Signature Android (facultatif, conseillé)

Sans clé de signature, l'APK est une version « debug » : elle s'installe, mais une nouvelle version demandera de désinstaller l'ancienne. Pour l'éviter, ajoutez dans **Settings → Secrets and variables → Actions** ces deux secrets (la clé est propre à cette application, elle est distincte de celle de Teacher database) :

- `ANDROID_KEYSTORE_BASE64` : le fichier de clé (keystore) encodé en base64 ;
- `ANDROID_KEYSTORE_PASSWORD` : son mot de passe ;
- `ANDROID_KEY_ALIAS` : l'alias de la clé (facultatif, `collaboration` par défaut).

## À l'installation

- **Windows** affiche « Windows a protégé votre ordinateur » : l'installateur n'est pas signé (un certificat est payant). Cliquez sur « Informations complémentaires », puis « Exécuter quand même ».
- **Android** demande d'autoriser l'installation depuis cette source (navigateur, WhatsApp, gestionnaire de fichiers…).

## Garder Supabase éveillé

Sur l'offre gratuite, Supabase met le projet en pause après 7 jours sans activité. La tâche **Garder Supabase éveillé** (`.github/workflows/reveil-supabase.yml`) lit la base tous les deux jours avec la clé publique (anon), ce qui compte comme activité. Elle ne modifie rien et, avec les règles d'accès, ne voit aucune donnée.

Secrets à créer dans **Settings → Secrets and variables → Actions** :

- `SUPABASE_URL` : l'adresse du projet, `https://xxxx.supabase.co` (la même que dans `config.js`) ;
- `SUPABASE_ANON_KEY` : la clé anon / publishable (la même que dans `config.js`). Jamais la clé `service_role` ou `sb_secret_…`.

Essai immédiat : **Actions → Garder Supabase éveillé → Run workflow**. Une coche verte et la ligne « réponse HTTP 200 » dans le détail confirment que tout marche.

## Contenu

| Fichier | Rôle |
|---|---|
| `site.json` | adresse du site et nom de l'application |
| `electron/` | application Windows (fenêtre, menu, page « pas de connexion ») |
| `www/index.html` | page « pas de connexion » de l'application Android |
| `scripts/preparer.mjs` | vérifie l'adresse et prépare la configuration Android |
| `scripts/permissions-android.mjs` | autorisations Android : micro (dictée des notes dans Rapports) et enregistrement des fichiers (Excel, sauvegarde, rapports) avec le module Capacitor Filesystem |
| `resources/` | icône et écran de démarrage Android |
| `.github/workflows/applications.yml` | construction automatique et publication |
| `.github/workflows/reveil-supabase.yml` | lecture de la base tous les deux jours (évite la mise en pause Supabase) |
