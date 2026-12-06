# V0.3.2 — Mise à jour
1. Arrêter le serveur précédent (Ctrl+C dans le Terminal).
2. Décompresser le ZIP et lancer DEMARRER_SUR_MAC.command dans le nouveau dossier.
3. Dans Chrome, recharger avec Cmd+Maj+R. Vérifier V0.3.2 sur l'accueil.
4. Conserver la même adresse http://127.0.0.1:53252/ et le même profil Chrome pour retrouver les données.

## Tests utilisateur
- Générer plusieurs circuits de 10, 15 et 20 minutes ; vérifier que les tours multiples sont privilégiés quand possibles.
- Lancer une séance courte avec plusieurs noms d'exercices, notamment des noms longs ; écouter leur annonce avant l'effort. Les bips restent présents si activés ; un décompte vocal ou « Go » peut être omis si la voix parle déjà.
- Vérifier les préférences audio et les circuits existants.

## Tests techniques
`node --test tests/*.test.mjs` (Node 22 testé). 39 tests réussis, dont 7 nouveaux. Le test vocal simule le navigateur et ne valide pas la qualité ou la lecture réelle. Les filtres testent les classifications saisies, pas leur validité médicale. Les essais iPhone restent à réaliser.
