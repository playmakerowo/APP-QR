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
- `screens/Maker.js`: renders a QR from text (display only; no save/share yet).
- `components/boton.js` and `components/clearStorage.js` are used; `components/refreshButton.js` is dead code.

## Storage and history behavior (read before touching Scan/History)

- Scan stores `QR-APP-${data}` with `{ data, date }`. The scanned content is the key, so rescanning the same value overwrites the previous entry; history is not append-only today. Keys embed raw content, so they can be long and contain special characters.
- History loads every key with `getAllKeys()` + `multiGet()` and `JSON.parse`s every value. Adding a non-JSON key anywhere in the app breaks the list; keep all stored values JSON and keys namespaced.
- Clearing history uses `AsyncStorage.clear()`, which wipes all app storage, not just scans.
- History re-reads and re-parses everything on every tab focus; avoid adding more work to that path.
- WiFi detection is a heuristic: any scanned text containing a space is rendered as SSID/password and hides the Copy button.
- No backend, network calls, analytics, or telemetry. `PRIVACY_POLICY.md` promises local-only storage; update it before adding any remote service.
- Camera scanning is only enabled after pressing the button (`scanned` starts `true`); leaving the tab while scanning keeps `CameraView` mounted.

## UI conventions

- Colors come from `theme.js` (`lightTheme`/`darkTheme`); each screen calls `useColorScheme()`. Some colors are still hardcoded (`components/boton.js`, copy buttons, link blue), so new UI must apply `theme.*` explicitly.
- UI copy is English; README and commit messages are Spanish.
- URL handling uses the unmaintained `valid-url` (`isUri`) and calls `Linking.openURL` without try/catch or scheme restrictions.

## Dependency and config quirks

- Installed does not mean used. These are not imported anywhere in app code: `qrcode`, `prop-types`, `@react-native-clipboard/clipboard`, `@react-native-masked-view/masked-view`, `react-native-fs`, `react-native-view-shot`, `react-native-reanimated`, `react-native-worklets`, `react-native-gesture-handler`.
- `qrcode` is the Node package; Maker uses `react-native-qrcode-svg`. Do not infer features from installed packages.
- `react-native-view-shot` and `react-native-fs` appear reserved for the planned QR export/share feature.
- Prefer `npx expo install <pkg>` over `npm install <pkg>` for Expo/native dependencies so versions stay compatible with SDK 58.
- Scanner accepts only `qr` and `pdf417`; gallery images are decoded with `Camera.scanFromURLAsync`.
- `app.json` version is `1.0.1` while `package.json` is `1.0.0`; Android `versionCode` is 3. Keep them in sync when releasing.

## Verification

No automated suite exists. Check manually on a device or preview build: camera permission, scan from camera and gallery, history save/search/copy/open, WiFi display, clear history, and Maker generate. Dev-mode performance is not representative; measure perf claims on a release/preview build.
