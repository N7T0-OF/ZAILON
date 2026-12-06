//! Epic Games Launcher — détection des installations et lancement officiel.
//!
//! Deux sources locales, en lecture seule :
//! - le launcher Epic « eglv2 » (installation par utilisateur) écrit un journal
//!   `%LOCALAPPDATA%\com.epicgames.eglv2\installations.jsonl` ;
//! - l'ancien launcher écrit des manifestes `.item` dans
//!   `%PROGRAMDATA%\Epic\EpicGamesLauncher\Data\Manifests`.
//!
//! Un jeu Epic protégé (Fortnite, EAC/EOS) ne doit jamais être lancé en exécutant
//! directement son binaire : l'authentification Epic manquerait. ZAILON passe donc
//! par le protocole officiel `com.epicgames.launcher://apps/...?action=launch`,
//! exactement comme un raccourci créé par Epic. Aucun fichier Epic n'est modifié
//! et aucun jeton d'authentification n'est lu.

use std::{
    collections::HashMap,
    fs,
    path::{Path, PathBuf},
};

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct EpicInstallation {
    pub install_directory: PathBuf,
    pub namespace: String,
    pub item_id: String,
    pub app_name: String,
    /// Exécutable déclaré par Epic, relatif au dossier d'installation.
    pub launch_executable: Option<String>,
    pub version: Option<String>,
}

impl EpicInstallation {
    /// URI officielle de lancement Epic (même forme que les raccourcis Epic).
    pub fn launch_uri(&self) -> String {
        format!(
            "com.epicgames.launcher://apps/{}%3A{}%3A{}?action=launch&silent=true",
            self.namespace, self.item_id, self.app_name
        )
    }

    /// Nom lisible. Le journal eglv2 ne contient pas de nom d'affichage et
    /// l'AppName est souvent un identifiant (hexadécimal, ou nom de code comme
    /// « Ginger » pour Cyberpunk 2077) : le nom du dossier d'installation est
    /// plus parlant (« Fortnite », « GTAV », « Cyberpunk2077 »).
    pub fn display_name(&self) -> String {
        // Découpe sur `\` ET `/` : le chemin vient d'un fichier Epic Windows,
        // `Path::file_name` ne connaît pas `\` hors Windows.
        let directory = self.install_directory.to_string_lossy();
        directory
            .trim_end_matches(['\\', '/'])
            .rsplit(['\\', '/'])
            .next()
            .map(str::trim)
            .filter(|value| !value.is_empty() && !value.ends_with(':'))
            .unwrap_or(&self.app_name)
            .to_string()
    }
}

/// Composant d'URI sûr : jamais d'espace, de `&`, `?`, `/` ou de guillemet qui
/// permettrait de détourner la commande transmise au gestionnaire de protocole.
pub fn safe_component(value: &str) -> bool {
    !value.is_empty()
        && value.len() <= 128
        && value.chars().all(|character| {
            character.is_ascii_alphanumeric() || matches!(character, '-' | '_' | '.')
        })
}

fn text(value: &serde_json::Value, key: &str) -> Option<String> {
    value
        .get(key)
        .and_then(serde_json::Value::as_str)
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .map(str::to_string)
}

/// Analyse le journal `installations.jsonl` du launcher eglv2. Le fichier est un
/// journal : une même installation apparaît plusieurs fois (complete false →
/// true pendant une mise à jour). La dernière entrée complète gagne. Les
/// sous-installations (DLC, UEFN : `parentInstallationId`) et les contenus Fab
/// ne sont pas des jeux lançables.
pub fn parse_eglv2_installations(contents: &str) -> Vec<EpicInstallation> {
    let mut latest: HashMap<String, (usize, EpicInstallation)> = HashMap::new();
    for (index, line) in contents.lines().enumerate() {
        let Ok(entry) = serde_json::from_str::<serde_json::Value>(line) else {
            continue;
        };
        let Some(installation_id) = text(&entry, "installationId") else {
            continue;
        };
        if entry.get("complete").and_then(serde_json::Value::as_bool) != Some(true) {
            continue;
        }
        if text(&entry, "parentInstallationId").is_some()
            || entry.get("isFab").and_then(serde_json::Value::as_bool) == Some(true)
        {
            latest.remove(&installation_id);
            continue;
        }
        let (Some(dir), Some(namespace), Some(item_id), Some(app_name)) = (
            text(&entry, "dir"),
            text(&entry, "namespace"),
            text(&entry, "itemId"),
            text(&entry, "artifactId"),
        ) else {
            continue;
        };
        if !(safe_component(&namespace) && safe_component(&item_id) && safe_component(&app_name)) {
            continue;
        }
        latest.insert(
            installation_id,
            (
                index,
                EpicInstallation {
                    install_directory: PathBuf::from(dir),
                    namespace,
                    item_id,
                    app_name,
                    launch_executable: text(&entry, "launchExecutable"),
                    version: text(&entry, "version"),
                },
            ),
        );
    }
    let mut installations = latest.into_values().collect::<Vec<_>>();
    installations.sort_by_key(|(index, _)| *index);
    installations
        .into_iter()
        .map(|(_, installation)| installation)
        .collect()
}

/// Analyse un manifeste `.item` de l'ancien launcher Epic.
pub fn parse_legacy_manifest(contents: &[u8]) -> Option<EpicInstallation> {
    let manifest = serde_json::from_slice::<serde_json::Value>(contents).ok()?;
    let namespace = text(&manifest, "CatalogNamespace")?;
    let item_id = text(&manifest, "CatalogItemId")?;
    let app_name = text(&manifest, "AppName")?;
    if !(safe_component(&namespace) && safe_component(&item_id) && safe_component(&app_name)) {
        return None;
    }
    Some(EpicInstallation {
        install_directory: PathBuf::from(text(&manifest, "InstallLocation")?),
        namespace,
        item_id,
        app_name,
        launch_executable: text(&manifest, "LaunchExecutable"),
        version: text(&manifest, "AppVersionString"),
    })
}

pub fn eglv2_installations_path() -> Option<PathBuf> {
    std::env::var_os("LOCALAPPDATA").map(|root| {
        PathBuf::from(root)
            .join("com.epicgames.eglv2")
            .join("installations.jsonl")
    })
}

pub fn eglv2_installations() -> Vec<EpicInstallation> {
    eglv2_installations_path()
        .and_then(|path| fs::read_to_string(path).ok())
        .map(|contents| parse_eglv2_installations(&contents))
        .unwrap_or_default()
}

pub fn legacy_manifest_root() -> Option<PathBuf> {
    let root = PathBuf::from(std::env::var_os("PROGRAMDATA")?)
        .join("Epic")
        .join("EpicGamesLauncher")
        .join("Data")
        .join("Manifests");
    root.is_dir().then_some(root)
}

fn legacy_installations() -> Vec<EpicInstallation> {
    let Some(root) = legacy_manifest_root() else {
        return Vec::new();
    };
    fs::read_dir(root)
        .into_iter()
        .flatten()
        .filter_map(Result::ok)
        .map(|entry| entry.path())
        .filter(|path| {
            path.extension()
                .and_then(|extension| extension.to_str())
                .is_some_and(|extension| extension.eq_ignore_ascii_case("item"))
        })
        .filter_map(|path| fs::read(path).ok())
        .filter_map(|bytes| parse_legacy_manifest(&bytes))
        .collect()
}

fn normalized(path: &Path) -> String {
    let mut value = path
        .to_string_lossy()
        .replace('/', "\\")
        .trim_start_matches(r"\\?\")
        .to_lowercase();
    if !value.ends_with('\\') {
        value.push('\\');
    }
    value
}

/// Installation Epic qui contient `executable` (le dossier le plus profond
/// gagne). Pure : testable sans launcher installé.
pub fn installation_containing<'a>(
    installations: &'a [EpicInstallation],
    executable: &Path,
) -> Option<&'a EpicInstallation> {
    let target = normalized(executable);
    installations
        .iter()
        .filter(|installation| target.starts_with(&normalized(&installation.install_directory)))
        .max_by_key(|installation| normalized(&installation.install_directory).len())
}

/// Recherche l'installation Epic d'un exécutable dans les deux sources.
pub fn find_installation_for_executable(executable: &Path) -> Option<EpicInstallation> {
    let mut installations = eglv2_installations();
    installations.extend(legacy_installations());
    let canonical = |path: &Path| fs::canonicalize(path).unwrap_or_else(|_| path.to_path_buf());
    let executable = canonical(executable);
    let installations = installations
        .into_iter()
        .map(|mut installation| {
            installation.install_directory = canonical(&installation.install_directory);
            installation
        })
        .collect::<Vec<_>>();
    installation_containing(&installations, &executable).cloned()
}

#[cfg(test)]
mod tests {
    use super::*;

    const JOURNAL: &str = r#"{"version":1,"writtenAt":"2026-12-06T07:23:21Z","entries":4}
{"installationId":"7F87","complete":false,"dir":"G:\\Jeux\\Fortnite","namespace":"fn","itemId":"4fe75bbc5a674f4f9b356b5c90567da5","artifactId":"Fortnite","launchExecutable":"FortniteGame/Binaries/Win64/FortniteBootstrapper.exe","version":"1"}
{"installationId":"BD8D","complete":true,"dir":"G:\\Jeux\\Fortnite","namespace":"fn","itemId":"1e8b","artifactId":"Fortnite_Studio","parentInstallationId":"7F87","launchExecutable":"FortniteGame/Binaries/Win64/UnrealEditorFortnite-Win64-Shipping.exe"}
{"installationId":"7F87","complete":true,"dir":"G:\\Jeux\\Fortnite","namespace":"fn","itemId":"4fe75bbc5a674f4f9b356b5c90567da5","artifactId":"Fortnite","launchExecutable":"FortniteGame/Binaries/Win64/FortniteBootstrapper.exe","version":"2"}
{"installationId":"3D4C","complete":true,"dir":"G:\\Jeux\\Rockstar\\GTAV","namespace":"0584d2013f0149a791e7b9bad0eec102","itemId":"6e563a2c0f5f46e3b4e88b5f4ed50cca","artifactId":"9d2d0eb64d5c44529cece33fe2a46482","launchExecutable":"PlayGTAV.exe"}
{"installationId":"EVIL","complete":true,"dir":"C:\\x","namespace":"fn","itemId":"a&calc","artifactId":"x"}"#;

    #[test]
    fn eglv2_journal_keeps_latest_complete_games_only() {
        let installations = parse_eglv2_installations(JOURNAL);
        assert_eq!(
            installations.len(),
            2,
            "UEFN, entrée incomplète et entrée invalide ignorées"
        );
        let fortnite = &installations[0];
        assert_eq!(fortnite.app_name, "Fortnite");
        assert_eq!(fortnite.version.as_deref(), Some("2"));
        assert_eq!(fortnite.display_name(), "Fortnite");
        assert_eq!(installations[1].display_name(), "GTAV");
    }

    #[test]
    fn fortnite_launch_uri_matches_epic_shortcut_format() {
        let installations = parse_eglv2_installations(JOURNAL);
        assert_eq!(
            installations[0].launch_uri(),
            "com.epicgames.launcher://apps/fn%3A4fe75bbc5a674f4f9b356b5c90567da5%3AFortnite?action=launch&silent=true"
        );
    }

    #[test]
    fn executable_is_matched_to_its_installation_case_insensitively() {
        let installations = parse_eglv2_installations(JOURNAL);
        let found = installation_containing(
            &installations,
            Path::new(r"g:\jeux\fortnite\FortniteGame\Binaries\Win64\FortniteBootstrapper.exe"),
        );
        assert_eq!(found.map(|item| item.app_name.as_str()), Some("Fortnite"));
        assert!(
            installation_containing(&installations, Path::new(r"G:\Jeux\FortniteOld\a.exe"))
                .is_none()
        );
    }

    #[test]
    fn legacy_manifest_is_parsed_and_unsafe_ids_rejected() {
        let manifest = br#"{"DisplayName":"Fortnite","InstallLocation":"C:\\Games\\Fortnite","CatalogNamespace":"fn","CatalogItemId":"4fe75bbc5a674f4f9b356b5c90567da5","AppName":"Fortnite","LaunchExecutable":"FortniteGame/Binaries/Win64/FortniteLauncher.exe"}"#;
        let parsed = parse_legacy_manifest(manifest).expect("manifest");
        assert_eq!(parsed.app_name, "Fortnite");
        let unsafe_manifest = br#"{"InstallLocation":"C:\\x","CatalogNamespace":"fn","CatalogItemId":"x y","AppName":"Fortnite"}"#;
        assert!(parse_legacy_manifest(unsafe_manifest).is_none());
    }
}
