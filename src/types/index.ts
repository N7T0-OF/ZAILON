export type ViewType = 'home' | 'games' | 'explore' | 'downloads' | 'visuals' | 'news' | 'settings' | 'addons' | 'frosty' | 'statistics'

/** Session de jeu TERMINÉE, persistée (spec « Accueil modulaire » §34-52,
 * §99-100) : la source de vérité des statistiques. Les noms de jeu/profil sont
 * des SNAPSHOTS — l'UI résout le nom actuel, le snapshot sert de secours si le
 * jeu/profil a été renommé ou supprimé (§99-100). */
export interface TrackedSession {
  id: string
  gameId: string
  gameName: string
  profileId: string
  profileName: string
  /** Installation utilisée (snapshot, spec §16, §64) — distingue les stats
   * « FiveM — Drift » sans fusionner les durées. */
  installationId?: string
  installationName?: string
  startedAt: number
  endedAt: number
  /** Durée RÉELLE comptabilisée en minutes (checkpoints inclus). */
  durationMin: number
  /** D'où vient le lancement : zailon / external / recovered (§36). */
  source: string
  /** Session récupérée après un crash/fermeture sans fin propre (§45). */
  recovered?: boolean
}

/** Session EN COURS suivie pour les statistiques (spec §34-45) : checkpoint
 * toutes les ~5 min ; persistée pour récupérer raisonnablement une session
 * interrompue par un crash/redémarrage de ZAILON au prochain démarrage. */
export interface ActiveTrackedSession {
  gameId: string
  profileId: string
  /** Installation cible de la session en cours (spec §16, §64). */
  installationId?: string
  installationName?: string
  startedAt: number
  checkpointAt?: number
}
export type Platform = 'gamebanana' | 'nexus' | 'curseforge' | 'ayakamods'
export type UpdateChannel = 'stable' | 'beta'
export type DownloadRetention = 'startup' | '1d' | '7d' | 'never'
export type ModRuntimePathType = 'loader' | 'bypass' | 'plugins' | 'scripts' | 'custom'
export type BackgroundMediaType = 'auto' | 'image' | 'video' | 'youtube'

/** Configuration de fond multimédia par jeu (spec Accueil multimédia §11, §46, §53). */
export interface GameBackgroundMedia {
  type: BackgroundMediaType
  /** URL YouTube fournie par l'utilisateur (spec §1) — jamais injectée telle quelle. */
  youtubeUrl?: string
  /** VideoId extrait — ce qui est réellement utilisé par le lecteur (spec §2). */
  youtubeVideoId?: string
  /** Timestamp de début (spec §36). */
  startSeconds?: number
  /** Timestamp de fin (spec §36). */
  endSeconds?: number
  /** Chemin vidéo locale alternatif (sinon resources.videoPath). */
  localPath?: string
  /** Surcharge audio spécifique au jeu (spec §11). */
  mutedOverride?: boolean
  volumeOverride?: number
}

export interface GameRuntimePath {
  name: string
  path: string
  type: ModRuntimePathType
}

export interface GamePreset {
  id: string
  name: string
  /** Profil de mods référencé par ce preset. */
  profileId: string
  /** Profil d'entrée (clavier) à associer, si défini. */
  keyboardProfileId?: string
  /** Profil visuel associé (association au lancement), si défini. */
  visualProfileId?: string
  /** Arguments de lancement complémentaires (réglage, application en Phase 6). */
  launchArgs?: string
  createdAt: number
  updatedAt: number
}
export type TextSize = 'small' | 'normal' | 'large' | 'very-large'
export type UiDensity = 'compact' | 'comfortable'
/** Mode d'animation global (spec « Library Polish » §11) :
 * `auto` suit le réglage système « Réduire les animations ». */
export type MotionMode = 'auto' | 'enabled' | 'reduced'
export type ExploreColumns = '2' | '3'
export type ModCategorySource = 'detected' | 'metadata' | 'user'
export type ModCategoryConfidence = 'high' | 'medium' | 'low'

/** Signature de processus final apprise (spec NTE §7 / #36) : enregistrée quand
 * le vrai exe d'un jeu est détecté avec forte confiance, réutilisée au lancement
 * suivant pour une détection instantanée — même si l'exécutable change après une
 * mise à jour. Cache par installation, format versionné. */
export interface GameProcessSignature {
  /** Nom de l'exécutable final (ex. HT-Win64-Shipping.exe). */
  filename: string
  /** Chemin relatif sous l'installation. */
  relativePath?: string
  /** Éditeur / signature du processus, si disponible. */
  publisher?: string
  seenAt: number
  schemaVersion: 1
}

export interface ModCategoryTag {
  id: string
  label: string
  source: ModCategorySource
  confidence: ModCategoryConfidence
  userLocked?: boolean
}

export type GameTab = 'overview' | 'mods' | 'profiles' | 'downloads' | 'files' | 'conflicts' | 'visuals' | 'backups' | 'appearance' | 'settings' | 'commands' | 'configuration' | 'diagnostic'
export type GameKeyboardLayout = 'qwerty' | 'azerty' | 'qwertz' | 'custom'
export type GameInputActivation = 'while-playing' | 'on-launch'

export interface GameKeyMapping {
  /** Touche physique pressée (ex. 'Z'). */
  physical: string
  /** Touche envoyée au jeu (ex. 'W'). */
  gameKey: string
}

export interface GameInputProfile {
  id: string
  gameId: string
  /** Profil de mods cible ; absent = jeu entier. Priorité : profil mods > jeu > défaut. */
  profileId?: string
  name: string
  layout: GameKeyboardLayout
  mapping: GameKeyMapping[]
  enabled: boolean
  activationMode: GameInputActivation
  /** Restaurer les touches du bureau à la fermeture du jeu. */
  restoreOnExit: boolean
  createdAt: number
  updatedAt: number
}
export type LoaderType = 'GIMI' | 'ZZMI' | 'SRMI' | 'WWMI' | 'EFMI' | 'UE5' | 'BepInEx' | 'ASI' | 'CLEO' | 'REF' | 'MelonLoader' | 'DLL' | 'Archive' | 'Folder' | 'Manual'

export type MatchConfidence = 'exact' | 'high' | 'medium' | 'low' | 'unknown'
export type ModUpdateStatus = 'unknown' | 'checking' | 'up-to-date' | 'available' | 'downloaded' | 'manual' | 'error'
export type ModDeploymentStatus = 'downloaded' | 'imported' | 'stored' | 'validated' | 'enabled' | 'deployment-pending' | 'deployed' | 'runtime-visible' | 'loaded-by-game' | 'warning' | 'failed' | 'unknown'

export interface ExternalModReference {
  provider: Exclude<Platform, 'ayakamods'>
  gameDomain?: string
  modId: string
  fileId?: string
  installedVersion?: string
  sourceUrl: string
  confidence: MatchConfidence
  confirmedByUser: boolean
  matchedFrom?: 'manifest' | 'readme' | 'metadata' | 'fingerprint' | 'manual'
}

export interface Mod {
  id: string
  name: string
  enabled: boolean
  loader: LoaderType
  version?: string
  author?: string
  source?: Platform | 'local'
  sourceUrl?: string
  autoUpdate: boolean
  thumbnail?: string
  nsfw?: boolean
  description?: string
  size?: string
  sizeBytes?: number
  path?: string
  installedAt?: number
  files?: string[]
  priority?: number
  note?: string
  conflict?: 'none' | 'overwrites' | 'overwritten' | 'mixed'
  conflictCount?: number
  fingerprint?: string
  framework?: string
  manifests?: string[]
  externalReferences?: ExternalModReference[]
  updateStatus?: ModUpdateStatus
  availableVersion?: string
  updateError?: string
  storage?: 'staged' | 'game-folder'
  stageId?: string
  profileIds?: string[]
  deploymentStatus?: ModDeploymentStatus
  diagnostics?: string[]
  quarantinePath?: string
  categoryTags?: ModCategoryTag[]
  /** Independent logical clone. Content stays immutable until a profile overlay is written. */
  basePackageId?: string
  /** Groupe Aurora (spec §25) : empreinte du dossier groupe parent (mods membres). */
  groupId?: string
  /** Nom du groupe Aurora sans préfixe `AU GRP - ` (badge sur la carte membre). */
  groupName?: string
  /** Entrée groupe Aurora (`AU GRP - <nom>`) — unité activable (spec §25). */
  isGroup?: boolean
  /** Dossier AuroraMods où un paquet staged NTE a été déployé (spec §9) — le
   * toggle cible ce dossier (.pak ↔ .pak.disabled). */
  deployedPath?: string
}

export interface ProfileModState {
  enabled: boolean
  priority: number
  note?: string
  /** Immutable package directory selected by this profile. */
  packageId?: string
  /** Provider or content-derived version identifier selected by this profile. */
  versionId?: string
  providerFileId?: string
  contentHash?: string
  sourceProvider?: string
}

export interface ModSeparator {
  name: string
  priority: number
}

export interface HiddenFileRule {
  modId: string
  path: string
  sourceConvention?: string
}

export interface ManagedExecutable {
  id: string
  name: string
  path: string
  source: string
  enabled: boolean
}

/** État ReShade d'un profil ZAILON (spec §35-36) : le runtime est partagé par
 * installation de jeu, le preset et l'activation sont propres au profil. */
export interface ReShadeProfileState {
  enabled: boolean
  presetId?: string
  shaderDependencies: string[]
  versionLock?: boolean
}

export interface Profile {
  id: string
  gameId: string
  name: string
  /** Legacy v1 data. Removed automatically by the v3 migration. */
  mods?: Mod[]
  modStates: Record<string, ProfileModState>
  playtime: number
  lastPlayed?: number
  bypass?: string
  createdAt: number
  lastUsed?: number
  description?: string
  color?: string
  locked?: boolean
  /** Verrouille les frameworks du profil (spec « Last Known Good » §42) :
   * empêche le remplacement silencieux / l'auto-update des loaders — les mods
   * utilisateur peuvent continuer à évoluer. */
  lockFrameworks?: boolean
  stableSince?: number
  lastSuccessfulLaunch?: number
  isDefault?: boolean
  /** Installation physique utilisée par ce profil (spec §8-10, §60-64).
   * Absent → installation « Principal » (ou première disponible). */
  installationId?: string
  launchArgs?: string
  runtime?: string
  conflictRules?: Array<{ path: string; winnerModId: string }>
  installOptions?: Record<string, string | boolean | number>
  modSeparators?: ModSeparator[]
  hiddenFileRules?: HiddenFileRule[]
  clonedFromProfileId?: string
  templateId?: string
  temporary?: boolean
  directory?: string
  manifestPath?: string
  loadOrderPath?: string
  settingsPath?: string
  overwritePath?: string
  generatedPath?: string
  deploymentPath?: string
  installHistory?: Array<{ name: string; action: 'added' | 'updated'; at: number }>
  collectionState?: 'Preparing' | 'Downloading' | 'Installing' | 'NeedsAttention' | 'Ready' | 'Incomplete' | 'Failed' | 'Cancelled' | 'Paused'
  collectionMetadata?: {
    installId: string
    collectionId: number
    slug: string
    installedRevisionId?: number
    latestKnownRevisionId: number
    sourceGameDomain: string
    selections: string[]
    localOverrides: string[]
  }
  reshade?: ReShadeProfileState
}

export type BulkOperationKind = 'copy' | 'move' | 'delete' | 'enable' | 'disable' | 'tag'

export interface BulkOperation {
  id: string
  kind: BulkOperationKind
  gameId: string
  profileIds: string[]
  modIds: string[]
  createdAt: number
  label: string
  beforeProfiles: Profile[]
  afterProfiles: Profile[]
  beforeMods?: Mod[]
  afterMods?: Mod[]
  undoable: boolean
}

export interface ProfileIntegrity {
  ok: boolean
  root: string
  issues: string[]
  files: string[]
}

export interface UiNotification {
  id: string
  key: string
  message: string
  kind: 'success' | 'warning' | 'error' | 'info' | 'action'
  createdAt: number
  durationMs?: number
  dismissed?: boolean
  completed: boolean
}

export interface GameResources {
  coverPath?: string
  logoPath?: string
  iconPath?: string
  backgroundPath?: string
  bannerPath?: string
  heroPath?: string
  videoPath?: string
  coverPositionX?: number
  coverPositionY?: number
  coverZoom?: number
  coverFit?: 'cover' | 'contain'
  backgroundPositionX?: number
  backgroundPositionY?: number
  backgroundZoom?: number
  backgroundFit?: 'cover' | 'contain'
  bannerPositionX?: number
  bannerPositionY?: number
  bannerZoom?: number
  bannerFit?: 'cover' | 'contain'
}

/**
 * Installation physique d'un jeu (spec « Profils multi-installation » §6-16,
 * §60-64 — générique, pas spécifique FiveM). Un jeu = UNE carte Bibliothèque,
 * plusieurs installations possibles ; chaque profil référence celle qu'il
 * utilise (`Profile.installationId`). Le changement de profil bascule
 * automatiquement exécutable / racine / dossier mods / tracking (§10).
 */
export interface GameInstallation {
  id: string
  gameId: string
  /** Nom court lisible : « Principal », « Drift », « Visual », « Beta »… (§61). */
  name: string
  executablePath?: string
  rootPath?: string
  modsPath?: string
  bypassPath?: string
  platform?: 'steam' | 'epic' | 'gog' | 'standalone'
  launchArgs?: string
  createdAt?: number
}

export interface Game {
  id: string
  name: string
  /** Nom d'affichage choisi par l'utilisateur (spec « Renommer un jeu ») :
   * purement cosmétique — jamais utilisé pour l'identité technique (`id`),
   * la détection, les mods, profils, add-ons, stats ou raccourcis. */
  displayName?: string
  shortName?: string
  icon?: string
  backgroundArt?: string
  execPath?: string
  modsPath?: string
  bypassPath?: string
  runtimePaths?: GameRuntimePath[]
  presets?: GamePreset[]
  installedMods: Mod[]
  profiles: Profile[]
  /** Installations physiques (spec §6-16) — au moins « Principal » dès qu'un
   * exécutable est connu. Les champs legacy `execPath`/`installDirectory`
   * restent la racine pour les jeux sans installations (fallback). */
  installations?: GameInstallation[]
  totalPlaytime: number
  /** Temps de jeu importé (minutes) depuis Steam/Epic (spec « Temps Steam/Epic »
   * §3) — JAMAIS fusionné avec le suivi ZAILON : affiché séparément
   * (« Temps total : X · Suivi ZAILON : Y · Steam : Z »). */
  importedPlaytimeMin?: number
  /** Source du temps importé (`steam` | `epic` | `gog`) — `undefined` = aucun. */
  externalPlaytimeSource?: 'steam' | 'epic' | 'gog'
  /** Temps Steam (heures) fourni par l'add-on Steam Advanced (spec §96) —
   * JAMAIS fusionné avec le suivi ZAILON : affiché séparément (« Suivi ZAILON :
   * X · Steam : Y »). */
  steamPlaytimeHours?: number
  lastPlayed?: number
  platform?: 'steam' | 'epic' | 'gog' | 'standalone'
  detected?: boolean
  provider?: string
  providerGameId?: string
  installDirectory?: string
  steamLibrary?: string
  buildId?: string
  sizeBytes?: number
  lastProviderUpdate?: number
  needsExecutable?: boolean
  itemKind?: 'game' | 'software'
  confidence?: 'high' | 'medium' | 'low'
  version?: string
  publisher?: string
  detectionSource?: string
  resources?: GameResources
  favorite?: boolean
  hidden?: boolean
  categories?: string[]
  managedExecutables?: ManagedExecutable[]
  /** Disposition virtuelle du jeu (clavier), jamais appliquée à Windows. */
  keyboardLayout?: GameKeyboardLayout
  /** Profils d'entrée par jeu / profil de mods. */
  keyboardProfiles?: GameInputProfile[]
  /** Derniers tests de déploiement (environnement de test par jeu). */
  testRuns?: GameTestRun[]
  /** Comportement de lancement (launcher intermédiaire, chaîne multi-étapes). */
  launchAdapter?: GameLaunchAdapter
  /** Fond multimédia de l'Accueil pour ce jeu (spec Accueil multimédia §11). */
  backgroundMedia?: GameBackgroundMedia
  /** Groupe de jeux (spec « Groupes de jeux » §1-4, §7) — même « famille de
   * jeu », environnements indépendants. Purement organisationnel. */
  groupId?: string
  /** Clé d'identité stable (spec « Configuration par jeu » §2-4) — dérivée
   * de plusieurs signaux (provider+AppId, exécutable+chemin, éditeur+nom),
   * jamais du seul nom d'exécutable. Sert au dédoublonnage à la détection. */
  identityKey?: string
}

/** Groupe de jeux (spec « Groupes de jeux » §1-4, §7, §10) : une même famille
 * de jeu (FiveM, Cyberpunk…) avec plusieurs environnements indépendants.
 * La suppression d'un groupe ne supprime jamais les jeux ni leurs fichiers. */
export interface GameGroup {
  id: string
  name: string
  memberGameIds: string[]
  createdAt: number
  /** Épinglé en tête de la bibliothèque (spec « Groupes de jeux » §13). */
  pinned?: boolean
}

export type LaunchBehavior = 'DirectProcess' | 'LauncherChild' | 'LauncherDetached' | 'SteamLauncher' | 'ExternalLauncher' | 'MultiStage'

export interface GameLaunchAdapter {
  launchBehavior: LaunchBehavior
  launcherExecutable?: string
  /** Launchers intermédiaires connus (ex. `ntegloballauncher.exe` pour NTE) :
   * un stage launcher valide ne doit jamais bloquer la chaîne ni déclencher
   * « Chaîne incomplète ». Le launcher n'est PAS le processus final. */
  launcherExecutableCandidates?: string[]
  gameExecutableCandidates: string[]
  /** Processus final protégé par un anti-triche (ex. Fortnite + EAC) : Windows
   * masque son chemin, le nom exact d'un exécutable final remplace alors la
   * preuve « sous l'installation ». */
  finalProcessPathHidden?: boolean
  reattachWindowSeconds: number
  endGraceSeconds: number
  launchChainStages: string[]
  /** AppID Steam du jeu : preuve de présence supplémentaire (Steam n'est pas le
   * seul critère, mais il déclenche la recherche du processus final). */
  steamAppId?: number
  /** Emplacements profonds connus du processus final sous l'installation (ex.
   * `Client/WindowsNoEditor/HT/Binaries/Win64` pour NTE) : un processus à cet
   * emplacement reçoit un score fort — le nom de l'exécutable n'est plus requis. */
  relativePathPatterns?: string[]
  /** Motifs de titre de fenêtre (sous-chaîne, insensible à la casse) appris lors
   * des tests réels — jamais devinés (watcher de fenêtres). */
  windowTitlePatterns?: string[]
}

export type GameSessionState = 'Preparing' | 'LauncherStarted' | 'WaitingForElevation' | 'WaitingForGame' | 'GameDetected' | 'GameRunning' | 'GameLost' | 'Reattaching' | 'Ending' | 'Ended' | 'Failed'

export type SessionSource = 'zailon' | 'manual' | 'reattached' | 'recovered' | 'external'

export interface GameLaunchChainStep {
  at: number
  stage: string
  detail?: string
}

export interface GameSession {
  id: string
  gameId: string
  profileId: string
  /** Installation cible (spec §16, §64). */
  installationId?: string
  installationName?: string
  launchStrategy: LaunchBehavior
  launcherProcessIds: number[]
  gameProcessIds: number[]
  startedAt: number
  gameDetectedAt?: number
  endedAt?: number
  state: GameSessionState
  runtimeToolsActive: boolean
  deploymentActive: boolean
  inputProfileActive: boolean
  visualProfileActive: boolean
  source: SessionSource
  reattachUntil?: number
  graceUntil?: number
  /** Dernière preuve de présence du PROCESSUS FINAL observée (fin de session). */
  lastSeenAt?: number
  /** Début de la période PossibleExit — le jeu a disparu, vérification en cours. */
  possibleExitSince?: number
  timeline: GameLaunchChainStep[]
  confidence?: number
  finalProcess?: string
  /** Preuves ayant conduit à la présence (GamePresenceEngine) : processus,
   * chemin d'installation, Steam AppID, fenêtre… */
  presenceEvidence?: string[]
}

export interface GameTestRun {
  id: string
  at: number
  profileId: string
  profileName: string
  deployable: boolean
  brokenReferences: number
  conflicts: number
  referencedPackages: number
  virtualFileCount: number
  frameworkOk: number
  frameworkTotal: number
  integrityOk: boolean
  integrityIssues: string[]
  diagnostics: string[]
}

export interface ExplodMod {
  id: string
  name: string
  author: string
  game: string
  thumbnail: string
  screenshots?: string[]
  downloads: number
  rating: number
  tags: string[]
  nsfw: boolean
  platform: Platform
  url: string
  description: string
  downloadUrl?: string
  fileName?: string
  modId?: number
  updatedAt?: number
  category?: string
  gameId?: number
}

export interface GamebananaGame {
  id: number
  name: string
  image?: string
  itemCount?: number
  category?: string
  platform?: string
}

export type ExploreSort = 'recent' | 'updated' | 'popular' | 'downloaded'

export interface CyberpunkFomodOption {
  id: string
  name: string
  description?: string | null
  imageDataUrl?: string | null
  required: boolean
  selectable: boolean
  selectedByDefault: boolean
  fileCount: number
  targets: string[]
}

export interface CyberpunkFomodGroup {
  id: string
  name: string
  selectionType: string
  options: CyberpunkFomodOption[]
}

export interface CyberpunkFomodPlan {
  name: string
  author?: string | null
  version?: string | null
  supportStatus: 'supported' | 'partial' | 'unsupported' | string
  requiredFileCount: number
  archiveFingerprint: string
  steps: Array<{ id: string; name: string; groups: CyberpunkFomodGroup[] }>
  warnings: string[]
}

export interface ModImportCandidate {
  id: string
  name: string
  path: string
  sourcePath: string
  detectedRoot: string
  detectedFramework: string
  relativeGamePaths: string[]
  strippedSegments: string[]
  rootConfidence: MatchConfidence
  rootReason: string
  enabled: boolean
  modType: string
  sizeBytes: number
  files: string[]
  fingerprint: string
  framework: string
  manifests: string[]
  sourceUrl?: string
  version?: string
  confidence: MatchConfidence
  warnings: string[]
  sensitiveFiles: SensitiveFileAssessment[]
  recognizedDestinations: string[]
  fomod?: CyberpunkFomodPlan | null
  importBlockedReason?: string | null
}

export type SensitiveRiskLevel = 'Informational' | 'Caution' | 'HighRisk' | 'Blocked'
export type SensitiveImportAction = 'exclude' | 'quarantine' | 'inactive'

export interface SensitiveFileAssessment {
  relativePath: string
  detectedType: string
  extension: string
  magicType: string
  size: number
  hash: string
  signatureStatus: 'SignedValid' | 'SignedInvalid' | 'Unsigned' | 'Unknown'
  publisher?: string
  sourceProvider?: string
  sourceModId?: string
  expectedByManifest: boolean
  expectedByGameAdapter: boolean
  executionRequired: boolean
  installDestination: string
  riskLevel: SensitiveRiskLevel
  reasons: string[]
  recommendedAction: string
  decision?: string
  mayDeploy: boolean
}

export interface SecureImportResult {
  installedPaths: string[]
  status: 'Completed' | 'CompletedWithWarnings'
  warnings: string[]
  sensitiveFiles: SensitiveFileAssessment[]
  quarantinePaths: string[]
}

export interface DownloadedModResult {
  path: string
  status: 'Completed' | 'CompletedWithWarnings'
  warnings: string[]
  sensitiveFiles: SensitiveFileAssessment[]
  quarantinePath?: string
}

export interface RestorePoint {
  id: string
  gameId: string
  label: string
  source: 'manual' | 'auto'
  createdAt: number
  profiles: Array<Pick<Profile, 'id' | 'gameId' | 'name' | 'modStates' | 'playtime' | 'lastPlayed' | 'bypass' | 'createdAt' | 'lastUsed' | 'description' | 'color' | 'locked' | 'stableSince' | 'lastSuccessfulLaunch' | 'isDefault' | 'launchArgs' | 'runtime' | 'conflictRules' | 'installOptions' | 'modSeparators' | 'hiddenFileRules' | 'clonedFromProfileId' | 'templateId' | 'temporary' | 'collectionState' | 'collectionMetadata'>>
  keyboardProfiles?: GameInputProfile[]
  keyboardLayout?: GameKeyboardLayout
  selectedProfileId?: string
}

export interface ProfileArchiveManifest {
  schemaVersion: 1
  exportedAt: string
  app: 'ZAILON'
  appVersion: string
  exportMode: 'light' | 'complete'
  game: {
    name: string
    provider?: string
    providerGameId?: string
    /** Réglages globaux du jeu transportables (spec partage §44) : QWERTY virtuel,
     * chaîne de lancement, fond multimédia — jamais de chemins absolus. */
    keyboardLayout?: GameKeyboardLayout
    launchAdapter?: GameLaunchAdapter
    backgroundMedia?: GameBackgroundMedia
  }
  profile: Omit<Profile, 'mods'>
  mods: Array<Omit<Mod, 'path' | 'files'> & { files?: string[] }>
}

export interface NewsItem {
  version: string
  date: string
  items: { type: 'add' | 'fix' | 'improve' | 'remove'; text: string }[]
}
