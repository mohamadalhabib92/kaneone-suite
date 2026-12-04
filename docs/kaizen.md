# Kaizen

## 2026-11-23

Branche `release/next`. Aucune fusion dans `main`. Nom de l’app inchangé. Clés de stockage inchangées (`kaneone-suite@v1`, `kaneone-suite:vibrations@v1`). Aucune fonction retirée.

### 1. Arbre de détention (look-through)

**Avant.** La détention n’existait que comme un pourcentage sur la fiche SPV ou la liasse. Pas de vue d’ensemble du groupe, du type Addepar / Carta.

**Après.** Écran `Détention` : groupe, puis pays (regroupement, sans participation), puis société, puis actif. La transparence est le produit de la chaîne (`chainLookThrough`). Dans le jeu actuel chaque actif est porté à 100 % par sa société, donc la transparence de l’actif égale la détention de la société. Le bandeau dit « Exemple ». Entrées : Pilotage et Plus. Réservé au même droit `internal` que les autres écrans de groupe.

**Fichiers.** `src/lib/ownership.ts`, `src/app/ownership.tsx`, `src/app/(tabs)/plus.tsx`, `src/app/(tabs)/pilotage.tsx`, `scripts/e2e-scenarios.ts`.

**Tests.** `npm run e2e` : 15 sociétés, 15 actifs, Saint-Louis 80 %, Atar 60 %, Dakhla 51 %, actif de Saint-Louis à 80 % en transparence, 80 × 50 = 40, cinq participations partielles, pays sans détention directe.

### 2. Libellés d’exemple à la place des restes « démo » et `YOUR_*`

**Avant.** Badge « Démo » sur chaque écran, bandeau « Démo / Échantillon », jetons `YOUR_SUPPORT_EMAIL` et `YOUR_BUDGET_ALERT_PCT` affichés tels quels, décisions admin montrées par leur code `YOUR_*`, valeurs non configurées recopiées (`YOUR_SUPABASE_URL`).

**Après.** Le chrome dit « Exemple ». Les jetons `YOUR_*` ne sont plus rendus : une valeur non configurée s’affiche « non renseigné », le seuil d’alerte est une phrase, les décisions admin montrent la note. Les scénarios, le rôle et le mode restent. Les enregistrements déjà sur l’appareil ne sont pas réécrits ; seuls les textes du code (jeu initial et libellés) changent.

**Fichiers.** `src/kit/ui.tsx`, `src/kit/config.ts`, `src/components/common.tsx`, `src/app/settings.tsx`, `src/app/welcome.tsx`, `src/app/immo.tsx`, `src/app/project/[id].tsx`, `src/app/asset/[id].tsx`, `src/app/site/[id].tsx`, `src/app/scenarios.tsx`, `src/app/gmao.tsx`, `src/app/(tabs)/pilotage.tsx`, `src/app/(tabs)/finance.tsx`, `src/app/(tabs)/portail.tsx`, `src/app/(tabs)/actifs.tsx`, `src/app/(tabs)/mobilite.tsx`, `src/app/(tabs)/dossier.tsx`, `src/app/close.tsx`, `src/state.ts`, `src/data/demo.ts`, `src/lib/scenarios.ts`.

**Tests.** `npm run e2e` parcourt `src/app` et `src/components` et échoue si un fichier contient `YOUR_`.

### 3. En-tête qui ne comprime plus le titre

**Avant.** Titre, badge et rôle partageaient une seule ligne. « Pilotage groupe » se coupait à côté des pastilles.

**Après.** La ligne d’en-tête passe à la ligne : le titre garde au moins 160 pt, les pastilles descendent au lieu de l’écraser.

**Fichiers.** `src/kit/ui.tsx` (`Header`).

**Tests.** `npx tsc --noEmit`. Pas de test visuel automatique ; le composant est celui de tous les écrans.

## 2026-12-04

Branche `release/next`. Aucune fusion dans `main`. Aucun build. Clé `kaneone-suite@v1` inchangée. Un document déjà enregistré n’est pas réécrit au chargement.

### 1. Balayage CI des restes

**Avant.** `npm run e2e` refusait `YOUR_*` dans `src/app` et `src/components`. « (démo) » restait dans le code du portail pour nettoyer un nom, et rien ne cherchait « lorem ».

**Après.** `scripts/sweep-copy.mjs` échoue si `src/app`, `src/components`, `src/state.ts`, `src/data` ou un `.tsx` de `src/kit` contient « (démo) », `YOUR_*` ou « lorem ». L’étape est nommée dans `.github/workflows/ci.yml` et rappelée par `npm run e2e`. Le lecteur `src/lib/saved-text.ts` est hors de ce périmètre : il retire la marque seulement à l’écran. Le portail l’utilise pour les noms, les messages et le journal.

**Fichiers.** `scripts/sweep-copy.mjs`, `scripts/e2e-scenarios.ts`, `scripts/store-guard.test.ts`, `.github/workflows/ci.yml`, `src/lib/saved-text.ts`, `src/app/(tabs)/portail.tsx`.

**Tests.** Le balayage sort « balayage ok ». Un JSON ancien qui contient « (démo) », `YOUR_*` et « lorem » se relit tel quel après `hydrate` ; l’affichage du nom retire seulement le suffixe.

### 2. Arbre de détention

**Avant.** Liste de cartes, barre unique, bandeau « Exemple » toujours présent. La détention directe et la transparence se confondaient quand les deux valaient 100 %.

**Après.** Trait vertical entre une société et ses actifs. Le pourcentage de droite est la transparence. L’or signale une part sous 100 %, avec la détention directe écrite à côté. Le bandeau « Exemple » n’apparaît que lorsque les chiffres sont ceux du jeu d’exemple (`figuresAreDemo`).

**Fichiers.** `src/app/ownership.tsx`.

**Tests.** Les contrôles de transparence du 2026-11-23 restent dans `npm run e2e`.

### 3. Consolidation CHF

**Avant.** La liasse convertit en EUR avec les taux embarqués dans `COUNTRIES` (`fxToEur`). Pas de base CHF, et aucun endroit pour saisir un taux.

**Après.** Onglet Finance « CHF ». Base CHF au pair. Pour XOF, MRU, MAD et AED, un champ « 1 CHF en … ». Case vide = société non convertie, absente du total, marquée « taux manquant ». Un nombre positif est gardé dans `fxPerChf`, champ optionnel du même document. Aucun taux n’est proposé. La liasse EUR existante ne change pas.

**Fichiers.** `src/lib/chf.ts`, `src/components/chf-consolidation.tsx`, `src/app/(tabs)/finance.tsx`, `src/state.ts`, `scripts/e2e-scenarios.ts`.

**Tests.** Sans taux, un EBITDA CHF de 180 reste 180 et un XOF de 2 000 n’est pas converti. Avec un taux saisi de 400, 2 000 XOF font 5 CHF. Un taux nul est refusé. `src/lib/chf.ts` ne cite pas `fxToEur`.
