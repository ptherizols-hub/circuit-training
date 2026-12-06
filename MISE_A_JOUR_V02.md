# Mise à jour V0.2

Ne lancez pas un nouveau serveur si la V0.1 est encore ouverte. Les données IndexedDB sont liées à l'adresse exacte (protocole, hôte, port). La V0.1 utilisait un port aléatoire ; votre capture indiquait http://127.0.0.1:53252/. Le lanceur V0.2 utilise ce port fixe. Si votre adresse actuelle est différente, adaptez le port du lanceur avant de redémarrer. Ne supprimez pas les données du site.

1. Décompressez l'archive dans Téléchargements.
2. Ouvrez le dossier V0.2 et copiez ses fichiers dans le dossier V0.1 existant (remplacer les fichiers du même nom). Gardez le serveur actuel en marche. Ne supprimez pas le dossier original.
3. Dans Chrome, ouvrez la même adresse qu'avant. Actualisez deux fois ; si V0.1 persiste, ouvrez les outils de développement > Application > Service Workers > Update, puis actualisez. Ne choisissez pas Clear site data.
4. Vérifiez que vos circuits et exercices restent présents et que l'accueil affiche V0.2.
5. Pour les démarrages ultérieurs, utilisez le lanceur mis à jour (port 53252), après avoir arrêté l'ancien serveur.

## Tests manuels
- Créer un circuit de 2 tours avec 2 répétitions et 10 s de planche, repos 0, préparation 3 s, repos entre tours 5 s.
- Démarrer, vérifier préparation puis validation manuelle, repos minimum 3 s, planche chronométrée, repos entre tours 5 s, fin sans repos final.
- Pause/reprise pendant la planche ; changer d'onglet puis revenir (pause prudente).
- Passer un exercice et vérifier qu'il n'apparaît pas comme réalisé dans le résumé. Arrêter tôt et copier le texte.
- Modifier temporairement un circuit dans l'éditeur et lancer sans enregistrer ; vérifier que le modèle reste intact.
- Tester annonces et signaux, désactivation dans Réglages, puis refaire sur iPhone (Safari/PWA). Le fonctionnement vocal hors ligne, l'audio avec musique et le maintien de l'écran ne sont pas garantis avant test réel.

## Limites
Historique permanent et sauvegarde JSON restent prévus pour V1.0 ; le résumé disparaît à sa fermeture. La fermeture/recharge de la page perd la séance en cours. Les interruptions visibles ou longues mettent en pause. Le temps réel inclut les pauses. Les exercices passés et les durées interrompues ne sont pas comptés comme réalisés. Les tests Node portent sur la logique, pas sur l'interface ni sur iOS.
