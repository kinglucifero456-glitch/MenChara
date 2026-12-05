# MenChara — 1.0.0

Application Android React Native / Expo, package `menchara.irl`. Projet Kotlin/Compose non fourni : l’environnement OnSpace prend en charge Expo. Un projet Gradle Android est généré par `expo prebuild`, ouvrable dans Android Studio.

## État réel de la livraison

Cette base fonctionne avec des données locales réelles, sans authentification, serveur, statistiques fictives ou activité préremplie. Elle n’est **pas certifiée complète ni testée sur appareil**. Les alarmes Android avancées demandées (réveil exact, son prolongé en arrière-plan, écran forcé, volume système, gestion DND et service foreground) ne sont pas implémentées. Les notifications locales Expo sont une fonctionnalité distincte, explicitement décrite dans l’app.

Les 28 médias autres que le logo n’ont pas été fournis. Aucun substitut n’a été créé. Les programmes bloquent la lecture et la validation d’une activité dont le média manque ; leurs autres étapes sont consultables. Les descriptions restent neutres jusqu’à l’examen réel des images et vidéos. Ajouter les fichiers ne suffit pas à analyser les mouvements. La bibliothèque respecte les ordres 19 / 10 / 19 et la mention ×20 de `mengym.mp4`, sans imposer ces répétitions.

## Fonctionnalités implémentées

- Profil local modifiable : nom, âge, objectif, niveau, date de début. Pas de compte ni de collecte d’IP pour le profil.
- Stockage persistant AsyncStorage, sauvegarde JSON validée et restauration, réinitialisation avec confirmation. Écriture sérialisée ; erreur de lecture protégée contre l’écrasement involontaire.
- Accueil, bibliothèque de programmes, séances START / NEXT / END, validation manuelle des étapes réellement réalisées, prévention du double comptage.
- Calendrier de 30 jours : non commencée, en cours, partielle, terminée, récupération. Les étapes déjà enregistrées sont conservées même en récupération.
- Statistiques calculées : 48 activités/jour, 1440/cycle, 90 séances, progression, bilan hebdomadaire, série et historique. La série inclut une journée avec une activité ou une récupération, pas nécessairement une journée complète.
- Focus : rappels 05:00 / 13:00 / 20:00. Random : heure, programme et jours indépendants, ajout/modification/suppression (20 rappels maximum). Activation explicite avec permission.
- Notifications datées sur les jours futurs du cycle ; annulation avant replanification ; ouverture du programme associé. iOS limité à 60 occurrences pour rester sous sa limite système ; cible principale Android.
- Écran de rappel : vidéo et audio originaux lorsqu’intégrés, lecture visible limitée à 3 minutes, arrêt manuel ou lors du passage en arrière-plan. Son système standard pour la notification.
- Page Règles : formulations originales et précautions équilibrées ; galerie officielle lorsque les images sont présentes.
- Paramètres, état des médias, confidentialité et limites clairement affichés.

Le stockage n’est pas chiffré par l’app. Android `allowBackup:false` désactive la sauvegarde automatique OS ; la sauvegarde JSON exportée reste sous le contrôle de l’utilisateur. La désinstallation peut supprimer les données.

## Installation locale

Prérequis : Node 22, JDK 17, Android Studio avec SDK Android, environnement Expo compatible avec le SDK du package existant.

```sh
# Retirer de la copie locale cette dépendance inutilisée, incompatible avec React 19.
npm pkg delete dependencies.react-native-dynamic devDependencies.react-native-dynamic
npm install
npx expo install @react-native-async-storage/async-storage expo-notifications expo-video expo-av expo-image expo-linear-gradient
node scripts/prepare-media.mjs
npx tsc --noEmit
npx --yes --package tsx tsx scripts/test-core.ts
npx expo start
```

Pour un vrai test Android, ne te limite pas à Expo Go ni au navigateur :

```sh
node scripts/prepare-media.mjs --strict
npx expo prebuild --platform android --clean --no-install
npx expo run:android
# Ou ouvre android/ dans Android Studio.
cd android
./gradlew testDebugUnitTest assembleDebug
```

Windows : utiliser `gradlew.bat`. L’APK debug est dans `android/app/build/outputs/apk/debug/app-debug.apk`. `--clean` régénère le projet natif et supprime les modifications manuelles de ce dossier.

## Médias originaux et logo

Place les 29 fichiers précisément dans `assets/media/` (voir son README). Respecte les noms et formats. Le script télécharge uniquement `mencharajpg.jpg` depuis l’URL officielle fournie, uniquement s’il n’existe pas déjà. Il conserve ses octets et génère `services/mediaRegistry.ts` avec des `require()` statiques des fichiers présents. L’app installée ne télécharge aucun média pendant l’usage.

L’aperçu du profil peut afficher le logo original via son URL tant que le registre local n’a pas été préparé. Cette exception ne permet pas de déclarer l’aperçu entièrement hors ligne. L’APK préparé utilise le logo local pour le profil et l’icône ; Android applique son masque d’icône système. Aucun faux logo n’a été généré.

`--strict` bloque une compilation dite complète s’il manque un média. Sans strict, un APK de développement peut être produit avec les manques explicitement visibles, mais ce n’est pas une livraison complète. Un gros MP4 peut nécessiter Git LFS ; vérifier les quotas GitHub et taille APK. La présence/non-nullité du fichier ne prouve pas sa lisibilité : la contrôler sur appareil. Les lecteurs affichent une erreur si un média est illisible.

## Compilation via GitHub Actions

1. Dans GitHub, crée un dépôt **privé** vide. Depuis OnSpace, exporte le code ou connecte le bouton GitHub, puis importe tous les fichiers (sans node_modules, clés de signature ni sauvegardes personnelles).
2. Ajoute les médias à `assets/media/`. Pour les gros fichiers : `git lfs install`, `git lfs track "assets/media/*.mp4"`, puis versionne `.gitattributes`. Le checkout Actions utilise LFS.
3. Vérifie que `.github/workflows/build-apk.yml` est présent sur `main`. GitHub → Settings → Actions → General : autorise les Actions si nécessaire.
4. GitHub → Actions → **Build MenChara APK** → **Run workflow**. Par défaut tous les médias sont exigés. Le push sur main les exige aussi. Pour un test partiel, décoche l’option dans le lancement manuel : les étapes sans médias resteront indisponibles.
5. Le workflow installe les versions Expo compatibles, prépare les médias, lance TypeScript, les tests métier et Gradle, puis publie **MenChara-debug-apk** dans **Artifacts** sur la page de l’exécution. Aucun APK n’est annoncé avant que cette exécution réussisse.
6. Télécharge l’artefact ZIP, extrais `app-debug.apk`, transfère-le sur ton téléphone. Autorise l’installation depuis cette source lorsque Android le demande. Le debug est installable pour test, pas une release de production.

### Correction de l’échec « Setup Android SDK »

Les captures montrent un échec **avant l’installation des dépendances et avant Gradle** :

- `Failed to find package 'tools'` : Google ne distribue plus ce paquet historique, demandé par l’ancienne action SDK.
- `Failed to find package 'platforms;android-35 build-tools;35.0.0'` : les deux identifiants ont été transmis comme un seul paquet invalide, avec un retour à la ligne dans la configuration.

Le workflow utilise désormais `android-actions/setup-android@v4` avec `packages: 'platform-tools'` sur une seule ligne. Les licences sont acceptées, sans afficher leur texte intégral. Gradle peut installer les plateformes et build-tools correspondant au projet Expo généré ; aucune version Android n’est imposée arbitrairement. Les actions checkout, Node, Java et Gradle ont également été mises à jour. Le Node 22 du projet est indépendant du runtime Node utilisé par les actions GitHub ; les avertissements de dépréciation visibles n’étaient pas la cause de cet échec SDK.

**Pour appliquer la correction :**

1. Synchronise les changements OnSpace vers GitHub, puis ouvre `.github/workflows/build-apk.yml` sur `main` et vérifie la présence de `setup-android@v4` et `packages: 'platform-tools'`.
2. Ouvre **Actions → Build MenChara APK → Run workflow**, sélectionne **main**, puis lance une **nouvelle exécution**. Ne choisis pas **Re-run jobs** sur une ancienne exécution : elle réutilise l’ancienne révision du workflow.
3. Si tous les médias originaux ne sont pas encore présents, décoche **Exiger tous les médias originaux** uniquement pour un APK de test partiel. Le mode strict reste activé par défaut et sur les push ; un média manquant est un échec distinct, pas un problème SDK.
4. Vérifie que **Setup Android SDK** réussit. Si une autre étape échoue, ouvre cette étape et conserve sa première erreur avec les lignes autour ; les avertissements du résumé ne suffisent pas à diagnostiquer un nouvel échec.

Cette correction cible les erreurs SDK montrées dans les captures. Aucune nouvelle exécution GitHub ni compilation APK n’a pu être effectuée depuis cet environnement d’édition ; la réussite complète reste à vérifier dans les nouveaux logs.

### Correction de l’échec npm « ERESOLVE »

La nouvelle capture montre que **Setup Android SDK réussit**. Le nouvel arrêt se produit dans **Installer les dépendances**, avant les médias, TypeScript et Gradle :

- Le projet utilise `react@19.0.0`.
- `react-native-dynamic@1.0.0`, présent dans les dépendances du template, déclare `peer react@^16.11.0`.
- npm refuse cette combinaison. Aucun import de `react-native-dynamic` n’a été trouvé dans le code de l’application.

Le workflow retire maintenant cette dépendance inutilisée de sa **copie de travail sur le runner**, avec `npm pkg delete`, avant `npm install`. Le manifeste du dépôt reste inchangé par cette étape ; npm actualise les dépendances et le verrou dans la copie de compilation. React n’est pas rétrogradé et aucun `--force` ou `--legacy-peer-deps` ne masque les conflits. Le même nettoyage est inclus dans les commandes d’installation locale ci-dessus.

Synchronise le workflow vers GitHub, vérifie la ligne `npm pkg delete dependencies.react-native-dynamic devDependencies.react-native-dynamic` sur **main**, puis démarre une nouvelle exécution via **Run workflow**, pas **Re-run jobs**. Si des médias manquent, décoche l’exigence des médias uniquement pour un APK de test partiel.

Cette modification cible le conflit précis montré dans la capture. L’installation et la compilation n’ont pas pu être exécutées depuis cet éditeur ; leurs résultats restent à vérifier dans les nouveaux logs Actions. Si une autre étape échoue, transmettre son erreur détaillée.

### Release signée

Crée une clé localement, hors du dépôt :

```sh
keytool -genkeypair -v -keystore menchara-release.jks -alias menchara -keyalg RSA -keysize 2048 -validity 10000
base64 -w 0 menchara-release.jks > keystore-base64.txt
# macOS : base64 -i menchara-release.jks | tr -d '\n' > keystore-base64.txt
```

Conserve la clé et ses mots de passe de manière sûre : ils sont nécessaires pour publier des mises à jour. GitHub → Settings → Secrets and variables → Actions : ajoute `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. Ne publie ni JKS ni fichier base64. Lance le workflow avec **signed_release** activé. Le script configure Gradle via variables d’environnement, refuse un bloc inattendu au lieu d’utiliser la clé debug, puis le workflow publie **MenChara-release-apk** et supprime la clé temporaire. Tester ensuite l’installation et la signature du fichier généré.

## Contraintes notifications / Android

- Ce ne sont pas des alarmes exactes AlarmManager ni un service sonore foreground. Aucune permission d’alarme exacte ou d’accès DND n’est demandée puisqu’elle ne serait pas utilisée.
- Le son de notification est le son système. `manchara.mp3` et `mancharavid.mp4` jouent seulement sur l’écran visible associé, s’ils sont intégrés. Le volume du lecteur respecte le réglage système ; pas d’augmentation forcée.
- Android peut différer/bloquer les notifications : permission refusée, DND, batterie, fermeture forcée, comportement constructeur. La restauration après reboot dépend des mécanismes Expo/Android ; elle n’est pas certifiée. Rouvrir l’app reprogramme les occurrences futures.
- Les dates sont calculées en heure locale. Un changement de fuseau/heure est pris en compte au retour au premier plan, pas garanti immédiatement si l’app est fermée.
- Les occurrences passées ne sont pas rejouées. Un changement de configuration annule les anciennes notifications et exige la réactivation. Une ouverture de notification est comptée une fois, sans être assimilée à une séance réalisée.

## Architecture

`services/` : stockage, règles métier pures, programmes, notifications et références médias. `contexts/` : état partagé et opérations sérialisées. `hooks/` : consommateurs, formulaires, séance et lecture audio. `components/` : primitives, cartes, formulaires et lecteurs. `app/` : pages Expo Router. `scripts/` : outillage de préparation/tests/signature, pas un backend Node.

## Tests et résultats

Consulte `TESTS.md`. **Aucun test automatique, compilation ou essai appareil n’a pu être exécuté depuis cet environnement d’édition**. Le script contient 12 tests, il ne constitue pas un résultat de test. Les logs Actions fourniront les vrais résultats. Les tests unitaires Gradle générés peuvent ne contenir aucun test métier Android ; ils ne remplacent pas les tests sur téléphone. Le cahier des charges complet, notamment les alarmes avancées et l’analyse des médias, reste non validé.
