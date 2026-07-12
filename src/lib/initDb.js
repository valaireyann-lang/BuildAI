import db from '@/API/base44Client.js';

// CRITIQUE : ce fichier doit être importé EN PREMIER dans main.jsx, avant App.jsx.
// Les modules ES sont évalués dans l'ordre des imports : en import(ant)
// ce fichier avant App.jsx, on garantit que globalThis.__B44_DB__ est déjà
// défini avant que la moindre page (qui fait `globalThis.__B44_DB__ || {stub}`)
// ne soit évaluée. Sans ça, chaque page capture le faux client par erreur.
globalThis.__B44_DB__ = db;
