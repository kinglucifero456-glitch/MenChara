# Validation MenChara — état honnête

## Exécutés dans cette session

Aucun : les outils disponibles ne fournissent ni terminal, ni émulateur, ni appareil, ni compilateur Gradle. Aucun résultat PASS ou APK compilé n’est revendiqué. Vérification statique du code seulement, sans certification d’exécution.

## Automatisés et prêts à exécuter

Commande : `npx --yes --package tsx tsx scripts/test-core.ts`.

| Test | Résultat actuel |
| --- | --- |
| Longueurs 19 / 10 / 19 | Non exécuté |
| Ordre identique matin / soir | Non exécuté |
| Étape 11 mengym et objectif ×20 | Non exécuté |
| 29 noms médias uniques | Non exécuté |
| Validation date et heure | Non exécuté |
| Calcul du jour local | Non exécuté |
| Statistiques vides réelles | Non exécuté |
| 48 étapes / journée et 3 séances | Non exécuté |
| Export/restauration et alarmes désactivées | Non exécuté |
| Refus des étapes dupliquées | Non exécuté |
| Récupération distincte | Non exécuté |
| Refus sauvegarde incompatible | Non exécuté |

`npx tsc --noEmit`, préparation strict des médias, `testDebugUnitTest`, `assembleDebug` : non exécutés. Le workflow les exécutera ; un job réussi n’est pas un test de fiabilité des alarmes sur appareil.

## Matrice manuelle à réaliser

| Parcours | Attendu | État |
| --- | --- | --- |
| Première ouverture / profil | Champs validés et persistants | À tester |
| Fermeture / réouverture / reboot | Profil et historique conservés | À tester |
| Sans Internet, APK avec tous médias | Données, lecteurs et navigation utilisables | À tester |
| Tous les fichiers originaux | Image/son/vidéo effectivement lisibles | Bloqué : fichiers manquants |
| START, NEXT, END | Lecture contrôlée, étapes en ordre, persistance | Bloqué : médias nécessaires |
| Double validation | Aucun double comptage | À tester |
| Récupération / futur / cycle terminé | États et limites cohérents | À tester |
| Focus / Random / modification | Anciennes notifications annulées, nouvelles indépendantes | À tester |
| Notification ouverte | Bonne journée et bon programme ; ouverture unique | À tester |
| Permission refusée / DND / batterie | Message honnête ; aucune garantie | À tester |
| Changement de fuseau et retour app | Recalcul des futures occurrences | À tester |
| Reboot sans ouvrir app | Comportement Expo/Android à mesurer, non garanti | À tester |
| Fermeture forcée | Documenter les limites propres au téléphone | À tester |
| Rappel visible avec originaux | Son/vidéo, arrêt manuel et 180 secondes | Bloqué : médias manquants |
| Audio en arrière-plan au déclenchement | Réveil avancé demandé | Non implémenté |
| Alarme exacte, écran forcé, DND | Fonctions Android avancées | Non implémenté |
| Sauvegarde JSON / restauration | Données conservées, JSON invalide refusé | À tester |
| Stockage plein / corrompu | Erreur affichée, pas d’écrasement silencieux | À tester |
| Rotation / petits écrans / tablette | Aucun contenu essentiel inaccessible | À tester |
| Release | Signature valide et installation | À tester |

Tester notamment Android 13, 14, 15 et les versions récentes, avec au moins un appareil ayant des restrictions batterie constructeur. Ne remplir les résultats qu’après essais réels et conserver les logs.
