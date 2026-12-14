// Application Windows : ouvre l'Espace de collaboration (site Netlify) dans une fenêtre de bureau.
// Le contenu vient du site : une mise à jour déposée sur Netlify arrive sans réinstaller l'application.
const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const site = require('../site.json');

const ADRESSE = site.adresse;
const ORIGINE = new URL(ADRESSE).origin;
let fenetre = null;

function ouvrir() {
  fenetre = new BrowserWindow({
    width: 1280, height: 900, minWidth: 380, minHeight: 500,
    title: site.nom || 'Espace de collaboration',
    icon: path.join(__dirname, 'icon.png'),
    backgroundColor: '#dff1f7',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  // La plateforme lit cette mention pour proposer une nouvelle version de l'application.
  fenetre.webContents.setUserAgent(fenetre.webContents.getUserAgent() + ' EspaceCollaboration/' + app.getVersion() + ' windows');
  fenetre.loadURL(ADRESSE);

  // Pas de connexion : page locale avec un bouton « Réessayer ».
  fenetre.webContents.on('did-fail-load', (e, code, desc, url, principal) => {
    if (!principal || code === -3) return;   // -3 : chargement interrompu (normal lors d'un téléchargement)
    fenetre.loadFile(path.join(__dirname, 'hors-ligne.html'), { query: { adresse: ADRESSE } });
  });

  // Liens ouverts dans un nouvel onglet : dans le navigateur habituel.
  fenetre.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  // Les fichiers (pièces jointes, devoirs) se téléchargent avec la fenêtre « Enregistrer sous ».
  // Toute autre page extérieure s'ouvre dans le navigateur.
  fenetre.webContents.on('will-navigate', (e, url) => {
    const u = new URL(url);
    if (u.origin === ORIGINE || u.protocol === 'file:') return;
    if (/\/storage\/v1\/object\/sign\//.test(u.pathname)) return;   // lien de téléchargement Supabase
    e.preventDefault();
    shell.openExternal(url);
  });
}

function menu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Fichier', submenu: [{ role: 'quit', label: 'Quitter' }] },
    { label: 'Édition', submenu: [
      { role: 'undo', label: 'Annuler' }, { role: 'redo', label: 'Rétablir' }, { type: 'separator' },
      { role: 'cut', label: 'Couper' }, { role: 'copy', label: 'Copier' }, { role: 'paste', label: 'Coller' }, { role: 'selectAll', label: 'Tout sélectionner' }
    ] },
    { label: 'Affichage', submenu: [
      { label: 'Recharger', accelerator: 'F5', click: () => fenetre && fenetre.loadURL(ADRESSE) },
      { role: 'resetZoom', label: 'Zoom normal' }, { role: 'zoomIn', label: 'Zoom +' }, { role: 'zoomOut', label: 'Zoom −' },
      { type: 'separator' }, { role: 'togglefullscreen', label: 'Plein écran' }
    ] },
    { label: 'Aide', submenu: [{ label: 'Ouvrir dans le navigateur', click: () => shell.openExternal(ADRESSE) }] }
  ]));
}

// Une seule fenêtre : un second lancement ramène la fenêtre existante.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => { if (fenetre) { if (fenetre.isMinimized()) fenetre.restore(); fenetre.focus(); } });
  app.whenReady().then(() => {
    menu();
    ouvrir();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) ouvrir(); });
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}
