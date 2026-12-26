# Soundtrack Toggle 0.1.0

Hide the Soundtracks button in the Steam Deck Quick Access Menu without installing CSS Loader. The Library tab remains available.

## Installation

1. Download **SoundtrackToggle-v0.1.0.zip** from [Releases](https://github.com/CommitRegretRepeat/SoundTrack-Toggle-Decky/releases/latest). Leave the ZIP intact.
2. In Decky settings, open Developer and choose **Install Plugin from ZIP**.
3. Select the downloaded file. Open **Soundtrack Toggle** in Decky to change the setting.

 Disable any CSS Loader rule that also hides Soundtracks before testing.

The first load hides the Quick Access Menu Soundtracks tab. Open Soundtrack Toggle in Decky to restore it. The preference stays in local storage across reloads. Unloading removes the stylesheet and focus hook. This does not modify Steam files or audio playback.

## Deck test

Open the menu from Home and in a game. Confirm the music tab is gone, Performance and Help remain available and you can move between them with the D-pad and shoulder buttons. Toggle off and check that Soundtracks returns. Reopen the menu after restarting Steam to check persistence. If navigation behaves unexpectedly, turn the toggle off. Steam UI changes can affect the tab ID or focus handling.

## Development

Use Node 24 and npm. Run npm ci --ignore-scripts then npm run build and node test.mjs. Tests use simulated Decky globals and Steam windows. The bundle includes @decky/api (SteamDeckHomebrew, LGPL, see Decky-API-LICENSE.txt). The lockfile pins the build inputs. Plugin source is in src/index.tsx.
