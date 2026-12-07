# Bibliothèque partagée — V1.1

Le fichier public `shared/catalog.json` est le catalogue cumulatif des exercices et circuits proposés par ChatGPT. Modifier ce fichier sur la branche publiée `main` suffit pour ajouter des nouveautés, sans modifier le code ni réinstaller la PWA.

## Format
Objet JSON : `{"version":1,"type":"shared-library","exercises":[],"circuits":[]}`.
Chaque exercice respecte le format d'import V1 (voir FORMAT_JSON.md), avec un identifiant permanent obligatoire. Description, instructions et illustration data URI restent facultatives. Chaque circuit respecte le format V1, avec des identifiants permanents pour le circuit et ses éléments. Inclure dans `exercises` les définitions de **tous** les exercices référencés par les circuits, y compris les exercices initiaux connus. Préfixer les nouveaux identifiants par `shared-`, ne pas les réutiliser pour un autre exercice ou circuit.

Le catalogue ne doit jamais contenir une sauvegarde, des séances réalisées, des réglages personnels ou toute donnée privée. Le site et le dépôt sont publics. Aucun accès GitHub en écriture ni jeton n'est placé dans la PWA.

## Utilisation
1. Ouvrir la PWA avec Internet ou cliquer sur « Consulter les nouveautés ».
2. Examiner les éléments et les fiches ; sélectionner ceux à importer.
3. Vérifier le récapitulatif : les exercices manquants nécessaires aux circuits sont automatiquement inclus.
4. Confirmer l'import local. Les éléments importés deviennent utilisables hors ligne.

Un identifiant ou nom déjà présent (comparaison du nom sans distinction de casse) n'est pas réimporté. Les exercices locaux existants sont réutilisés dans les circuits. Aucun contenu existant n'est écrasé. Les modifications ou suppressions locales ne sont pas synchronisées. Après suppression, un élément encore publié peut réapparaître dans les nouveautés. Le catalogue est relu sur le réseau, pas mis en cache par le service worker ; si Internet manque, les imports déjà effectués restent utilisables. Il peut exister un délai de publication GitHub Pages.

Pour ajouter une nouveauté, conserver les autres entrées du catalogue, puis valider le JSON et les références. Ne pas publier des modifications de données personnelles.

## Tests
`node --test tests/*.test.mjs` (Node.js récent).
Tests de logique du catalogue, avec requêtes réseau simulées. Vérifier en plus sur Chrome et Safari iPhone : apparition de la carte, sélection individuelle/groupée, réutilisation des exercices existants, actualisation du compteur, conservation des préférences, absence de doublons et utilisation hors ligne après import. Le catalogue de démonstration contient un exercice facultatif et un circuit facultatif ; aucun n'est installé automatiquement.
