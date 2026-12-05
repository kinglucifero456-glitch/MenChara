# MenChara — Android / Expo

Application locale React Native / Expo, package `menchara.irl`. L’environnement OnSpace ne fournit pas de projet Kotlin/Compose. Le projet Android Gradle est généré par Expo.

## Construire l’APK : procédure actuelle

Le workflow a été refondu : **il ne tente plus d’installer le manifeste général du template OnSpace**. Les anciens nettoyages package par package ne sont plus utilisés.

1. Synchronise les changements OnSpace vers GitHub. Sur **main**, vérifie la présence de `build/android-profile.json` et de l’étape **Préparer le projet de build isolé** dans `.github/workflows/build-apk.yml`.
2. Ouvre **Actions → Build MenChara APK → Run workflow → main**. Lance une nouvelle exécution, pas **Re-run jobs** sur une ancienne révision.
3. Pour obtenir d’abord un APK de test avec les fichiers actuellement disponibles, laisse **Exiger les 29 médias** et **Utiliser la signature de production** désactivés. Le push sur main utilise aussi ce mode de test partiel. Les activités sans média restent indisponibles : elles ne sont ni simulées ni remplacées.
4. En cas de réussite, télécharge **MenChara-apk-N**, décompresse le ZIP puis installe **MenChara-test.apk**. Son JavaScript est intégré : **aucun serveur Metro ni ordinateur n’est requis pour lancer cet APK**. Sa clé de signature est une clé debug, même si Gradle utilise la variante release pour intégrer le bundle.
5. **MenChara-diagnostics-N** contient les logs numérotés, l’inventaire des médias, le résultat de vérification de l’APK et `android-dependencies.lock.json`. Il est publié même si une étape ultérieure échoue, dans la mesure où GitHub peut téléverser les artefacts.
6. Après la première résolution réussie, ajoute le fichier `android-dependencies.lock.json` de cet artefact au dépôt sous **`build/android-dependencies.lock.json`**. Les compilations suivantes utilisent ce verrou versionné. Il n’est pas nécessaire de modifier le `package.json` OnSpace.

**Aucun APK n’a été compilé ni testé sur appareil depuis cet éditeur.** La nouvelle exécution GitHub reste nécessaire pour confirmer le résultat. Aucune solution ne peut garantir l’absence de toute erreur future : réseau, quotas LFS, modifications du code et nouveaux médias restent des facteurs externes. Cette chaîne vise à isoler les causes et à rendre les installations reproductibles, sans masquer les erreurs.

## Pourquoi cette solution diffère des correctifs précédents

Les captures successives ont montré :

- Un paquet SDK `tools` supprimé et deux identifiants SDK transmis comme un paquet unique.
- `react-native-dynamic`, dépendance de template inutilisée exigeant React 16.
- Puis `lucide-react-native@0.475.0`, autre dépendance de template refusant React 19. MenChara utilise les icônes Ionicons, pas Lucide.

Retirer une seule dépendance du manifeste général expose simplement le conflit suivant. Désormais :

- **Projet temporaire séparé** : seules les sources MenChara, ses médias et les alertes `template/ui` sont copiés. Les modules de compte/cloud inutilisés, les dépendances globales OnSpace, les anciens node_modules, les configurations Metro personnalisées et les secrets ne sont pas copiés. Le dépôt source reste intact.
- **Profil Android dédié** : versions directes exactes du socle Expo 53.0.27 / React 19.0.0 / React Native 0.79.6, et modules compatibles issus de la matrice SDK Expo. Le choix du SDK concerne cette compilation isolée ; aucune migration du manifeste OnSpace n’est effectuée.
- **Installation depuis un verrou** : npm 10.9.2, résolution normale des peers, puis `npm ci`. Pas de `--force`, pas de `--legacy-peer-deps`, pas de `expo install --fix` qui modifierait les versions pendant chaque build.
- **Première résolution explicite** : si aucun verrou versionné n’existe, le workflow restaure celui de son cache exact ou en génère un. Ce cache n’est pas une garantie permanente : il peut expirer. Versionner le verrou produit est nécessaire pour figer durablement les dépendances transitives. Un verrou obsolète provoque une erreur claire, pas une réécriture silencieuse.
- **Contrôles précoces** : audit des imports externes, contrôle Expo non modifiant, TypeScript, 12 tests métier et génération du bundle Android avant la compilation native.
- **Chaîne native maîtrisée** : Ubuntu 24.04, Node majeur 22, JDK majeur 17, SDK Android 35, build-tools 35.0.0 et NDK 27.1.12297006. Node et Java reçoivent encore les mises à jour de leur branche ; les actions GitHub restent référencées par tag majeur. Gradle est celui du template Expo généré. Ce n’est pas une reproduction binaire bit à bit de tous les outils.
- **Ressources limitées** : deux workers Gradle, mémoire Java bornée, architectures ARM 32/64 bits pour les téléphones ciblés. L’APK ne cible pas les émulateurs x86.
- **Publication contrôlée** : signature vérifiée avec apksigner, identité `menchara.irl`, DEX, bibliothèques ARM et bundle JavaScript présents. Un rapport fournit le SHA-256, le commit et le nombre réel de médias. Les tests sur téléphone restent indispensables.

### Maintenir le profil sans relancer une série de conflits

Pour ajouter une bibliothèque utilisée par le code :

1. Ajoute une **version exacte compatible avec le SDK choisi** dans `build/android-profile.json`. L’audit signale les imports absents ; il ne télécharge pas arbitrairement de nouvelles bibliothèques.
2. Génère explicitement un nouveau verrou dans le dossier de build isolé, examine le changement puis remplace `build/android-dependencies.lock.json`.
3. Compile et teste. Une migration SDK doit mettre à jour ensemble le profil, les outils Android, les contrôles et les usages d’API ; ne mélange pas des versions Expo de plusieurs SDK.

Sans verrou versionné, la première résolution d’une nouvelle empreinte de profil produit un nouvel artefact de verrou. Avec un verrou versionné incompatible, le workflow s’arrête pour demander sa mise à jour : c’est volontaire.

## Installation / compilation locale isolée

Prérequis : Node 22, npm 10.9.2, JDK 17, SDK Android avec API 35 / build-tools 35.0.0 / NDK 27.1.12297006 ; ffmpeg pour la validation avec ffprobe. Les exemples suivants sont pour un shell Linux/macOS.

```sh
# Depuis le dépôt : ne pas installer le manifeste général OnSpace.
node scripts/prepare-android-build.mjs /tmp/menchara-android-build
cd /tmp/menchara-android-build
npm install --global npm@10.9.2
node scripts/install-android-dependencies.mjs
node scripts/audit-android-build.mjs
npx --no-install expo install --check
node scripts/prepare-media.mjs --probe
npx --no-install tsc --noEmit
npx --no-install tsx scripts/test-core.ts
npx --no-install expo export --platform android --output-dir bundle-check
npx --no-install expo prebuild --platform android --clean --no-install
chmod +x android/gradlew
android/gradlew -p android testReleaseUnitTest assembleRelease --no-daemon --max-workers=2 -PreactNativeArchitectures=armeabi-v7a,arm64-v8a
node scripts/verify-apk.mjs
```

`artifacts/MenChara-test.apk` est un APK autonome de test. Le dossier temporaire peut être supprimé. La préparation refuse de supprimer un dossier non marqué MenChara ou de travailler dans le dépôt. Une nouvelle préparation efface le dossier temporaire marqué : copie d’abord le verrou et les artefacts que tu souhaites conserver. Windows nécessite une adaptation des chemins et `gradlew.bat`.

Pour mettre à jour explicitement un verrou après modification du profil, prépare le dossier, supprime **uniquement son verrou temporaire**, puis exécute `node scripts/install-android-dependencies.mjs`. Copie `diagnostics/android-dependencies.lock.json` vers `build/android-dependencies.lock.json` dans le dépôt après examen. Ne supprime pas le verrou versionné lors d’un build ordinaire.

## Médias originaux

Les 29 noms sont définis dans `services/programs.ts` et dans `assets/media/README.md`. Le script prépare des `require()` statiques uniquement pour les fichiers réellement présents, sans modifier leurs octets. Les médias déjà ajoutés sont conservés ; il ne faut pas considérer toute la bibliothèque comme absente.

- `eyebrows.webp` n’est **pas** `eyebrows.mp4` ; `lip.webp` n’est **pas** `lip.mp4`. Ces images ne sont pas converties ou renommées en vidéos. Le rapport distingue les fichiers requis manquants et les fichiers non référencés.
- Fichiers vides, pointeurs Git LFS non téléchargés et médias non lisibles par ffprobe provoquent une erreur explicite, même en mode partiel. ffprobe examine le conteneur et les flux ; cela ne certifie ni le décodage complet ni la compatibilité de chaque téléphone.
- **Exiger les 29 médias** bloque une livraison complète lorsque des fichiers manquent. Le mode partiel sert uniquement au test et conserve les blocages d’activité visibles.
- Seul le logo est téléchargé depuis son URL officielle s’il manque localement. Si le téléchargement échoue, le mode partiel reste possible sans logo ; le mode complet exige le fichier. Ajoute `mencharajpg.jpg` au dépôt pour éliminer cette dépendance réseau au build.
- Git LFS : versionne `.gitattributes` et surveille les quotas GitHub. Le checkout télécharge les fichiers LFS. Une erreur de quota ne peut pas être corrigée en inventant un média.

L’APK préparé utilise ses médias localement. Ajouter les vidéos ne constitue pas une analyse des mouvements : les descriptions restent prudentes jusqu’à leur examen réel.

## Signature de production

Le test par défaut est signé avec une clé debug. Il n’est pas une livraison de production. Pour utiliser une clé personnelle :

```sh
keytool -genkeypair -v -keystore menchara-release.jks -alias menchara -keyalg RSA -keysize 2048 -validity 10000
base64 -w 0 menchara-release.jks > keystore-base64.txt
# macOS : base64 -i menchara-release.jks | tr -d '\n' > keystore-base64.txt
```

Conserve la clé et ses mots de passe hors du dépôt. Dans **GitHub → Settings → Secrets and variables → Actions**, ajoute :

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Lance **Run workflow** avec **Utiliser la signature de production** activé. Pour une livraison avec tous les médias, active aussi leur exigence. Le workflow vérifie les secrets, configure la signature, produit `MenChara-release.apk`, vérifie sa signature et supprime la clé temporaire. Un certificat debug détecté en mode production interdit la publication. Il ne génère pas de nouvelle clé automatiquement.

Une application de test déjà installée avec le même package mais une autre clé peut empêcher l’installation de la release. Exporte tes données avant toute désinstallation ; Android peut les supprimer. Pour publier des mises à jour, conserve le même certificat et incrémente les versions dans `app.json`.

## Fonctionnalités et limites réelles de l’application

- Profil local modifiable, sans compte ni collecte d’IP pour le profil.
- Données persistantes AsyncStorage, sauvegarde/restauration JSON validées, écritures sérialisées et protection contre l’écrasement après erreur de lecture.
- Programmes 19 / 10 / 19 étapes, START / NEXT / END, validation manuelle et prévention du double comptage. Une activité sans média ne peut pas être validée comme réalisée.
- Cycle de 30 jours, récupération distincte, statistiques calculées sur les données réelles : 48 activités/jour, 1440/cycle, 90 séances. La série inclut activité ou récupération, pas nécessairement une journée complète.
- Focus 05:00 / 13:00 / 20:00, rappels Random indépendants, activation explicite avec permission, annulation avant replanification et ouverture du programme associé.
- Écran de rappel avec audio/vidéo originaux lorsqu’intégrés, arrêt manuel, durée limitée à 3 minutes et arrêt lors du passage en arrière-plan.
- Règles, précautions, état des médias et confidentialité affichés.

**Les alarmes Android avancées ne sont pas implémentées** : réveil exact AlarmManager, son prolongé en arrière-plan, écran forcé, volume système, DND et service foreground. Les notifications Expo ne remplacent pas ces fonctions. Elles peuvent être différées/bloquées par Android, la batterie, une fermeture forcée ou le constructeur. Le comportement après reboot doit être testé ; rouvrir l’app reprogramme les occurrences futures. Les occurrences passées ne sont pas rejouées.

Le stockage n’est pas chiffré. `allowBackup:false` désactive la sauvegarde automatique Android ; les exports JSON restent sous le contrôle de l’utilisateur. La désinstallation peut supprimer les données. L’aperçu OnSpace du profil peut afficher le logo officiel distant tant que son registre local n’est pas préparé ; cela ne constitue pas un aperçu entièrement hors ligne.

## Diagnostic et validation

Consulte `TESTS.md`. L’éditeur ne dispose pas de terminal, de Gradle, d’émulateur ni de téléphone : les scripts et le workflow sont fournis, **pas des résultats PASS inventés**.

Si une exécution échoue : ouvre la première étape rouge ou télécharge **MenChara-diagnostics-N**, puis conserve son log numéroté complet. Les avertissements du résumé ne suffisent pas. Le verrou est archivé après sa génération, même si l’installation ou une étape ultérieure échoue ; en cas d’échec avant génération, seul le log est disponible.

Les vérifications ZIP, signature et bundle ne prouvent pas que tous les parcours fonctionnent sur téléphone. Après un build réussi, tester l’installation, le lancement sans Metro, le mode avion, les lecteurs, la persistance, les notifications et la mise à jour avec la même signature.

## Architecture

`services/` : données et règles ; `contexts/` : état partagé ; `hooks/` : logique ; `components/` : interface ; `app/` : Expo Router. `build/android-profile.json` : dépendances de compilation séparées. `scripts/` : outillage local/CI, pas un backend Node. Aucun service distant n’est requis pour les données de l’application.
