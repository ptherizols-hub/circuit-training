# Formats JSON version 1
Tous les fichiers sont des objets JSON avec `version: 1` et `type` : `exercises`, `circuits` ou `backup`. Voir les exemples dans `exemples/`. Les identifiants sont stables ; utiliser des identifiants uniques pour les nouveaux objets. Aucun changement de code nécessaire.

## Exercices
Obligatoires : `name` (anglais, 90 caractères max), `mode` (`reps` ou `time`), `value` (entier 1–10000). L’identifiant `id` permanent est généré automatiquement pour un import de type `exercises` s'il est absent ; il reste obligatoire dans les circuits et sauvegardes afin de préserver les références.

Facultatifs : `categories` (core, upper, lower, full, running, climbing, mobility), `equipment` (bodyweight, bar, band, dumbbells, bench), `difficulty` (1 ou 2), `wrist`, `knee`, `back` (low, moderate, high, unknown), `instructions` (français, 1200 caractères), `minValue`, `maxValue` (entiers encadrant value ou null), `favorite`, `archived` (booléens). Les exercices sans catégorie, matériel ou niveau renseigné restent utilisables manuellement mais ne sont pas sélectionnés par le générateur. Les contraintes inconnues sont exclues par le filtre correspondant.

Fiche facultative : `description` (objectif), `startPosition`, `execution`, `precautions`, `counting` (champs textuels en français, 2000 caractères chacun). `illustration` : image locale sous forme d’URL de données `data:image/png;base64,...` (également JPEG ou WebP), limitée à 1 400 000 caractères ; aucune URL externe, aucun SVG ni HTML. Le fichier image ajouté manuellement est limité à 1 Mo. Les informations sont affichées seulement si renseignées. Les imports simples et anciens restent compatibles. Les doublons sont ignorés sans écrasement ; pour enrichir une fiche existante, ouvrir Modifier dans la bibliothèque.

Exemples : `exercice-simple.json` et `exercice-fiche.json`.

## Circuits
`id`, `name`, `rounds` (1–100), `preparation`, `restExercise`, `restRound` (secondes, 0–3600), `items` (liste ordonnée non vide). Chaque élément contient `id` unique dans le circuit, `exerciseId`, `mode`, `value`. `favorite` facultatif. Un fichier circuits peut contenir un tableau `exercises` avec les définitions inconnues. Une référence non résolue entraîne un refus intégral. En cas de doublon de nom avec un identifiant différent, utiliser l'identifiant déjà présent dans la bibliothèque pour les références du circuit. Les doublons existants sont ignorés, pas remplacés.

## Sauvegarde
`type: backup`, `version: 1`, `exercises`, `circuits`, `sessions`, `settings`. Le fichier exporté par l'application est le format de référence. Les sessions contiennent id, date ISO, duration en secondes, complete, rounds, circuit, exercises, performed et text. Les réglages contiennent id main, rounds, restExercise, restRound, preparation et éventuellement les préférences audio et générateur. Ne pas éditer manuellement une sauvegarde personnelle ; garder l'original. Une restauration remplace tout après confirmation, en une transaction IndexedDB. Aucun format natif iOS n'a été testé.
