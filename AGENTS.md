# AGENTS.md

Expo (managed) + React Native QR app in plain JavaScript. No TypeScript, tests, lint, formatter, or CI in this repo.

## Commands

- Install: `npm install`
- Dev server: `npm start` (`npm run android`, `npm run ios`, `npm run web` to target a platform)
- Expo health checks: `npx expo-doctor` and `npx expo install --check`
- Android releases go through EAS: `eas build -p android --profile preview` (internal APK) or `--profile production` (AAB). There is no checked-in `android/` or `ios/`; do not run Gradle/CocoaPods or `expo run:*` unless you intentionally prebuild.
- There is no `test`, `lint`, or `typecheck` script. Do not invent one.

## Entry points

- `App.js`: root; bottom tabs SCAN -> HISTORY -> MAKER.
- `screens/Scan.js`: camera + gallery scanning; writes results to AsyncStorage.
- `screens/History.js`: reads AsyncStorage, search, WiFi detection, copy/open actions.
- `screens/Maker.js`: renders a QR from text and can save it to the gallery or share it as a PNG (view-shot + expo-media-library/expo-sharing).
- `components/boton.js` and `components/clearStorage.js` are used; `components/refreshButton.js` is dead code.

## Storage and history behavior (read before touching Scan/History)

- Scan stores `QR-APP-${data}` with `{ data, date }`. The scanned content is the key, so rescanning the same value overwrites the previous entry; history is not append-only today. Keys embed raw content, so they can be long and contain special characters.
- History loads every key with `getAllKeys()` + `multiGet()` and `JSON.parse`s every value. Adding a non-JSON key anywhere in the app breaks the list; keep all stored values JSON and keys namespaced.
- Clearing history removes only `HISTORY_KEY_PREFIX` keys with `multiRemove`; settings survive.
- History re-reads and re-parses everything on every tab focus; avoid adding more work to that path.
- `utils/wifi.js` parses standard `WIFI:...` payloads and a labeled-text fallback (`WiFi`/`Red`/`SSID` + `Clave`/`Contraseña`/`Password`); it only reports WiFi when a password label is present, so notes and URLs keep the normal Copy button.
- The UI language lives in `qrapp:language:v1` as `{ language: 'en' | 'es' }`, separate from the theme key so neither write clobbers the other.
- No backend, network calls, analytics, or telemetry. `PRIVACY_POLICY.md` promises local-only storage; update it before adding any remote service.
- Camera scanning is only enabled after pressing the button (`scanned` starts `true`); leaving the tab while scanning keeps `CameraView` mounted.

## UI conventions

- Colors come from `theme.js` (`lightTheme`/`darkTheme`); each screen calls `useColorScheme()`. Some colors are still hardcoded (`components/boton.js`, copy buttons, link blue), so new UI must apply `theme.*` explicitly.
- UI copy lives in `i18n.js` (English + Spanish) and is read through `useLanguage()`; add new strings to both dictionaries. The first launch follows the device language and the choice is saved from Settings. README and commit messages are Spanish.
- Links are detected in `utils/links.js` (only http/https; `www.` and common-TLD bare domains get an https prefix) and every tap is confirmed in `utils/openLink.js` before `Linking.openURL`, which is wrapped in try/catch.

## Dependency and config quirks

- Installed does not mean used. These are not imported anywhere in app code: `qrcode`, `prop-types`, `@react-native-clipboard/clipboard`, `@react-native-masked-view/masked-view`, `react-native-fs`, `react-native-reanimated`, `react-native-worklets`, `react-native-gesture-handler`.
- `qrcode` is the Node package; Maker uses `react-native-qrcode-svg`. Do not infer features from installed packages.
- Maker export uses `react-native-view-shot` to capture the QR, `expo-media-library` to save it (write-only access via `MediaLibrary.requestPermissionsAsync(true)`, and `granularPermissions: []` in `app.json` so the Android manifest never declares `READ_MEDIA_IMAGES`/`READ_MEDIA_VIDEO` — Play rejects those for a save-only flow) and `expo-sharing` for the share sheet. `react-native-fs` remains unused.
- Prefer `npx expo install <pkg>` over `npm install <pkg>` for Expo/native dependencies so versions stay compatible with SDK 58.
- Scanner accepts only `qr` and `pdf417`; gallery images are decoded with `Camera.scanFromURLAsync`. The system picker is opened directly and the media library permission is only requested if that fails (`launchImageLibraryAsync` needs it on iOS 10 only).
- Keep `app.json` version, `android.versionCode` and `package.json` version in sync when releasing; Play rejects an AAB with a `versionCode` that is not higher than the last uploaded one.

## Verification

No automated suite exists. Check manually on a device or preview build: camera permission, scan from camera and gallery, history save/search/copy/open, link detection (`www.` and bare domains) with its open-confirmation dialog, WiFi display, clear history, Maker generate, Maker save/share, and the language switch (tabs and screens update immediately and the choice survives a reload). Dev-mode performance is not representative; measure perf claims on a release/preview build.
