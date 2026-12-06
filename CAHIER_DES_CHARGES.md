# Cahier des charges — Circuit Training PWA
Version 1.0 — 3 décembre 2026

## 1. Objectif
Créer une web app personnelle installable sur iPhone, simple, fiable, gratuite à l'usage et utilisable hors ligne après chargement initial. Le projet natif iOS reste distinct. L'application guide la séance ; l'Apple Watch enregistre indépendamment l'activité de renforcement. Le descriptif est ensuite copié dans Strava ou HealthFit.

## 2. Interface
Interface française, noms des exercices et export en anglais. Design sportif sombre, accents verts pour l'effort, bleus pour le repos. Quatre onglets : Accueil, Exercices, Circuits, Historique. Accueil : créer, générer, favoris, dernière séance, réglages. Portrait, grandes zones tactiles et chronomètres lisibles à distance.

## 3. Bibliothèque
Environ 30 exercices initiaux : core, haut et bas du corps, full body/cardio, running, escalade, mobilité. Un exercice peut appartenir à plusieurs catégories. Champs : identifiant permanent, nom anglais, catégories, matériel, mode répétitions/durée, valeur par défaut, difficulté 1 ou 2, sollicitation des poignets faible/modérée/élevée (inconnue si non renseignée), instructions courtes en français, favori. Prévoir un champ illustration facultatif sans rendre les illustrations nécessaires à V1. Ajouter, modifier, supprimer, rechercher, filtrer, importer des exercices. Conserver les références des circuits existants lors d'une suppression (proposition technique : archivage si référencé). Aucune modification du code pour enrichir la bibliothèque.

## 4. Circuits
Un seul bloc : liste ordonnée d'exercices répétée sur plusieurs tours. Nom personnalisé, tours (3 par défaut), repos entre exercices (10 s), entre tours (60 s), préparation (5 s), tous configurables. Chaque exercice possède une valeur individuelle en répétitions ou secondes. Ajouter, retirer, réordonner, sauvegarder, modifier, dupliquer, mettre en favori, lancer, copier le texte. Modification ponctuelle avant lancement sans écraser le modèle. Estimation de durée : 3 s par répétition initialement, durée réelle prévue pour les exercices chronométrés, transitions comprises. Préparation incluse dans le repos, transition d'au moins la durée de préparation ; pas de récupération après le dernier exercice.

## 5. Générateur
Algorithme local sans IA ni API. Durées cibles 10, 15, 20, 30 min ; objectifs full body, core, haut du corps, bas du corps, running, escalade, mobilité ; difficulté 1 ou 2 ; matériel disponible (poids du corps, barre, élastiques, haltères, banc/chaise) ; option limiter les poignets. Respecter les contraintes et le matériel ; équilibrer et varier les exercices ; ajuster tours, répétitions et durées. Si impossible, expliquer sans relâcher silencieusement les contraintes. Les exercices de sollicitation inconnue sont exclus si la contrainte poignet est active (proposition prudente). Filtres non médicaux. Mémoriser les derniers critères. Modifier, remplacer un exercice, régénérer, sauvegarder ou lancer le résultat. Pas de profils multiples ni progression automatique.

## 6. Moteur de séance
Afficher tour et exercice actuels, progression, nom, répétitions ou chronomètre, prochain exercice et paramètres. Préparation 5 s par défaut ; exercices en répétitions validés manuellement ; exercices en durée et récupérations automatiques. Repos entre tours distinct. Pause/reprise, précédent/suivant, validation, passer le repos, arrêter. Pas de modification ou remplacement d'exercices pendant la séance en V1. Résumé final. Chronomètres fondés sur des échéances temporelles plutôt que sur le nombre de ticks. Maintien de l'écran allumé si disponible. Les interruptions et le verrouillage peuvent suspendre l'exécution ; ne pas garantir la continuité en arrière-plan. Tester la reprise et éviter les doubles transitions. Proposition technique : mettre en pause lors d'une interruption prolongée si la continuité ne peut être assurée.

## 7. Audio
Annonces vocales en anglais par défaut, désactivables : prochain exercice et paramètres, décompte final, départ, mi-parcours chronométré, repos, tour, fin. Signaux sonores simples. Tester disponibilité des voix, lecture hors ligne, autorisation initiale par interaction, coexistence éventuelle avec musique sur iPhone. Pas de garantie de lecture en arrière-plan.

## 8. Historique et export
Enregistrer localement date, durée réelle, exercices, tours effectués. Distinguer séance terminée/interrompue et éviter de déclarer comme réalisés des exercices passés (proposition de fiabilité). Retrouver, relancer, enregistrer en circuit, copier. Pas de statistiques avancées. Bouton central Copier la séance à la fin et dans l'historique. Export en anglais, sans durée totale ni repos, par exemple :

3 rounds
5 Pull-ups
30s Hollow Body Hold
15 Reverse Crunches
20 Squats
45s Plank

Pour une séance incomplète, ne pas annoncer un nombre de tours non réalisés ; détailler les écarts si nécessaire. L'utilisateur démarre/arrête séparément l'entraînement de renforcement sur Apple Watch, puis colle le texte dans Strava ou HealthFit. Aucun transfert automatique ni accès HealthKit. La transmission des notes HealthFit vers Strava reste à vérifier.

## 9. Import et sauvegarde
Importer des exercices et circuits JSON préparés par ChatGPT ; exporter une sauvegarde JSON complète (bibliothèque, circuits, historique, favoris, réglages) et restaurer. Formats versionnés, identifiants permanents, validation avant écriture, prévisualisation et confirmation, aucun écrasement silencieux, aucun changement sur fichier invalide. Prévoir l'ajout d'exercices inconnus inclus dans un circuit. Documenter les formats, viser une migration vers le futur format natif sans promettre une compatibilité non testée. Stockage local sans compte ni serveur de données ; risque d'effacement du stockage iOS, sauvegardes manuelles nécessaires.

## 10. Architecture
HTML/CSS/JavaScript sans framework complexe, IndexedDB, Service Worker, manifeste PWA, Web Speech API, Wake Lock API. Hébergement HTTPS sur GitHub Pages, sans API payante. Séparer logique de séance, données et interface ; versionner avec Git ; prévoir migrations de données et cache versionné. Pas de publicité ni suivi. Installation via Safari sur iPhone. Hors ligne après installation et mise en cache réussie ; vérifier sur appareil. Aucun secret dans le code. Documentation accessible à un débutant.

## 11. Développement et validation
- V0.1 : navigation, bibliothèque et éditeur de circuits. Tester CRUD, recherche, réorganisation, valeurs, sauvegarde et persistance.
- V0.2 : moteur, chronomètres et audio. Tester circuits mixtes, repos nul, pause, transitions, arrêt, écran verrouillé et annonces sur iPhone.
- V0.3 : générateur. Tester chaque objectif, matériel, niveaux, contrainte poignet et impossibilité de génération.
- V1.0 : historique, import/export, sauvegarde/restauration, installation PWA et fonctionnement hors ligne. Tester fichiers invalides, doublons, conservation des données après mise à jour et export réel dans Strava/HealthFit.

Chaque étape est livrée avec fichiers, instructions et tests ; distinguer implémentation et validation réelle. Pas d'ajout de fonctionnalités sans accord. Pas de blocs multiples, Apple Watch compagnon, HealthKit, analyses avancées, comptes, synchronisation cloud ou générateur IA. Les illustrations ne sont pas un prérequis de V1.

## 12. Points techniques à confirmer
Les modalités de suppression des exercices référencés, traitement des contraintes inconnues, reprise après interruption et export des séances incomplètes sont des choix techniques proposés, non des décisions explicitement validées. Le stockage, la synthèse vocale et le Wake Lock doivent être validés sur iPhone. Le schéma JSON exact sera documenté lors de l'implémentation. Ce document est un cahier des charges, pas une application testée ni déployée.
