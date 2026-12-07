# Historique des versions

## V0.1.0 — 3 décembre 2026

- Première livraison de la PWA de circuit training.
- Interface sombre à quatre onglets, responsive iPhone.
- 34 exercices initiaux, opérations de bibliothèque, filtres et favoris.
- Création/édition/duplication/suppression de circuits et réorganisation des exercices.
- Estimation de durée et export textuel de modèles.
- Persistance IndexedDB, réglages par défaut, fondations PWA.
- Tests unitaires et documentation de démarrage.

> Implémentation fournie ; validation par l'utilisateur sur iPhone encore à réaliser.

## V0.2
- Moteur de séance, chronomètres à échéance, pause/reprise, navigation et résumé copiable.
- Audio anglais et signaux configurables, Wake Lock si disponible.
- Lancement ponctuel depuis l'éditeur sans modifier le modèle.
- Cache versionné ; schéma IndexedDB inchangé ; port local fixe 53252 pour conserver l'origine utilisée lors des tests.

## V0.2.1
- Choix et aperçu des voix anglaises, vitesse mémorisée, préférence automatique heuristique pour les voix naturelles.
- Annonce de départ raccourcie. Cache versionné. Base IndexedDB inchangée.
- 15 tests de logique réussis ; écoute réelle et interface à valider.

## V0.3
- Générateur local, critères mémorisés, remplacement compatible, édition, régénération.
- Icône réglages et contour affinés.

## V0.3.1
Générateur flexible, bornes personnalisables, contraintes genoux et lombaires, compteur de compatibilité. Catalogue inchangé.

## V0.3.2
- Générateur : priorité à 3 tours, puis 2 ou 4, puis 5, enfin 1 parmi les solutions à ±5 % de la cible. Hors de cette plage, privilégie la proximité de la durée.
- Audio : les annonces courtes ne coupent plus l’annonce du nom de l’exercice ; les bips restent actifs si activés. Les transitions sans préparation annoncent aussi le nom.
- Tests indépendants des filtres physiques et tests de priorité des tours et de synthèse vocale simulée.
- Bibliothèque, format de stockage et préférences inchangés.

## V1.0
- Historique local, import JSON, sauvegarde et restauration atomique.
- Cache PWA versionné et documentation de publication.
- 46 tests de logique réussis ; validation interactive et iPhone en attente.

## V1.0.1
- Fiches textuelles des 34 exercices initiaux (objectif, position, exécution, vigilance, comptage).
- Consultation depuis la bibliothèque, l'éditeur et les phases de préparation/récupération.
- Champs facultatifs modifiables ; image personnelle PNG/JPEG/WebP facultative.
- Import simple sans ID possible et import enrichi ; conservation des champs dans les sauvegardes.
- Cache PWA versionné. Aucun nouvel exercice ni modification du générateur.
- Illustrations initiales non fournies. Validation interactive à effectuer.

## V1.1 — Bibliothèque partagée
- Catalogue public JSON distinct de la base locale, lecture réseau au démarrage et à la demande.
- Aperçu des fiches et des circuits, sélection et import local atomique sans écrasement.
- Identifiants permanents, dépendances incluses, doublons par identifiant ou nom ignorés.
- Cache PWA versionné, catalogue exclu du cache ; aucune migration IndexedDB.
- 14 nouveaux tests de logique (réseau simulé) ; tests interactifs Chrome et iPhone restant à faire.
