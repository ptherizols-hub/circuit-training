# Circuit Training — V1.0.1 (candidate à validation)
Application personnelle sans compte, sans publicité ni serveur de données. Le moteur, le générateur et les 34 exercices de la V0.3.2 sont conservés.

## Mettre à jour sur Mac
1. Arrêter l'ancien Terminal avec Ctrl+C.
2. Décompresser le ZIP, lancer `DEMARRER_SUR_MAC.command` (Python 3 requis).
3. Dans Chrome, ouvrir la même adresse http://127.0.0.1:53252/ et actualiser avec Cmd+Maj+R. Ne pas supprimer les données de site.
4. Vérifier la version 1.0.1 et les anciens circuits. Dans Réglages → Import et sauvegarde JSON, exporter une sauvegarde complète.

Alternative manuelle : depuis le dossier de l'application, `python3 -m http.server 53252 --bind 127.0.0.1`, puis ouvrir l'adresse ci-dessus. Ne pas utiliser localhost ou un autre port si les données sont sur 127.0.0.1:53252.

## Historique et données
Une séance terminée ou arrêtée volontairement est enregistrée avec les exercices validés uniquement, les tours complets, la durée écoulée (pauses comprises) et un instantané du circuit. Copier fournit le texte anglais. Relancer reprend le circuit prévu, même si la séance était interrompue. Enregistrer comme circuit ouvre une nouvelle copie du modèle. Une fermeture forcée pendant une séance n'est pas récupérée. Aucune séance des versions antérieures n'a été enregistrée rétroactivement.

Dans Réglages → Import et sauvegarde JSON : exporter, sélectionner un fichier, vérifier l'aperçu, confirmer. Un import ajoute les nouveaux identifiants sans écraser ; les doublons sont ignorés (nom d'exercice ou identifiant). Une restauration remplace les données actuelles après confirmation explicite ; exporter auparavant. Les données de l'application ne sont pas envoyées sur Internet. Voir FORMAT_JSON.md et les exemples. 

## Publier gratuitement sur GitHub Pages et installer sur iPhone
La publication n'a pas été effectuée. Créer un dépôt public GitHub (par exemple circuit-training), déposer les fichiers statiques de la liste ci-dessous à sa racine en conservant le dossier assets, puis dans Settings → Pages → Deploy from a branch choisir main et /(root). Ouvrir l'URL HTTPS fournie par GitHub dans Safari sur iPhone, puis Partager → Sur l'écran d'accueil → Ajouter. Ouvrir l'icône une première fois avec Internet. Tester ensuite en mode avion. Le dépôt public contient uniquement le code et le catalogue initial ; **ne jamais y déposer une sauvegarde personnelle**.

Fichiers à publier : index.html, app.css, app.js, data.js, db.js, circuit.js, session.js, workout.js, audio.js, generator.js, transfer.js, sw.js, manifest.webmanifest et le dossier assets. Le lanceur Mac, les exemples, les tests et la documentation ne sont pas nécessaires sur GitHub Pages.

Le stockage sur iPhone est distinct de Chrome sur Mac : transférer la sauvegarde JSON par AirDrop ou Fichiers et l'importer dans l'application installée. Les voix disponibles peuvent différer ; sélectionner une voix locale sur iPhone. Les données peuvent être effacées par le système ou par l'utilisateur : conserver des sauvegardes. Aucun accès HealthKit ; démarrer séparément l'entraînement Apple Watch, puis copier le descriptif dans Strava ou HealthFit. Le transfert des notes HealthFit vers Strava n'est pas vérifié.

## Tests
`node --experimental-default-type=module --test tests/*.mjs` (Node 22). 46 tests de logique réussis ; IndexedDB réel, transactions d'import, interface, installation et hors ligne sur iPhone restent à valider. Tester séance terminée, arrêt anticipé, copie, relance, conservation après actualisation, import d'exemple, doublon, fichier invalide et restauration de sa propre sauvegarde. Tester mode avion, verrouillage, interruption et audio sur iPhone. Les filtres articulaires sont indicatifs et non médicaux.

## Fiches V1.0.1
Toucher le nom souligné d’un exercice dans la bibliothèque ou l’éditeur (y compris les résultats générés). Pendant la préparation/récupération, le bouton Fiche exercice ouvre les consignes ; il se ferme automatiquement au changement de phase. Le chronomètre n’est pas arrêté. Les 34 exercices initiaux non redéfinis reçoivent des textes indicatifs ; les personnalisations existantes sont conservées. Les champs sont facultatifs. Les illustrations préinstallées ne sont pas encore fournies ; une image locale facultative peut être ajoutée dans Modifier ou importée en JSON.
