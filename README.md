# Présentation PRE — Parcours recherche-études

Site interactif « Excel, c'était bien… en 2006. » pour présenter PRE sur un stand de foire.

## En ligne

Le site est publié par GitHub Pages à partir du dossier `docs/` de la branche `main` :
https://jeptra2331689.github.io/pre-presentation/

Chaque `git push` sur `main` redéploie le site (environ une minute).

## En local (sur le stand)

```powershell
npm start
```

Puis ouvrir http://localhost:8080 en plein écran (F11). Aucune dépendance à installer, et ça fonctionne sans Internet (seule la police des titres, Source Sans 3, vient de Google Fonts ; sans connexion, les titres passent en TT Norms Pro ExtraBold).

## Sur le stand

- **Visite guidée automatique** : 20 s après le lancement, puis après 40 s sans interaction, le site se présente tout seul, section par section, et recommence en boucle. Le premier toucher (clic, clavier, souris) l'arrête. Touche **T** : lancer la visite tout de suite. Les délais se règlent dans `docs/app.js` (`IDLE_MS`, `FIRST_IDLE_MS`, tableau `TOUR`).
- La démo « Fiabilité » se joue toute seule tant que personne ne touche la liste.
- Sur les écrans de 1360 px et plus, le « p » du logo sert de barre de progression à gauche.
- Typographie : titres en Source Sans 3 Black (cousine libre de Myriad, la typo du logo), texte en TT Norms Pro (police de l'application PRE).
- Toutes les données affichées sont fictives. Les captures (`docs/images/pre-*.jpg`) viennent des données de test de PRE.

## Structure

| Fichier | Rôle |
| --- | --- |
| `docs/index.html` | Contenu des sections |
| `docs/styles.css` | Mise en page, couleurs, courbes d'animation |
| `docs/app.js` | Animations, démo, visite guidée |
| `server.js` | Petit serveur statique pour l'utilisation locale |
