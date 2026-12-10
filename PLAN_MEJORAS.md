# Plan de mejoras — APP-QR

**Fecha:** 2026-12-03
**Stack:** Expo SDK 58.1.19 · React Native 0.88.1 · React 19.3 · JavaScript · managed workflow (sin `android/` ni `ios/`)
**Estado:** rediseño visual, parser WiFi y pantalla de Ajustes ya implementados; cambios **sin commit** y sin prueba en dispositivo.

---

## Resumen ejecutivo

La app ya tiene una base visual moderna y coherente (modo claro/oscuro con azul eléctrico), un parser WiFi correcto y una pantalla de Ajustes con permisos y tema persistido. Sin embargo, siguen abiertos riesgos de seguridad/privacidad y una limitación importante del historial: la clave de AsyncStorage es el propio contenido escaneado, por lo que re-escanear el mismo QR pisa la entrada anterior.

### Ya implementado

- Paleta centralizada en `theme.js` y `ThemeContext.js` con preferencia `system` / `light` / `dark` persistida en `qrapp:settings:v1`.
- Cuarta pestaña **SETTINGS** (`screens/Settings.js`): estado y solicitud de permisos de cámara/galería, apertura de ajustes del sistema, selector de tema y enlace al portafolio.
- Parser WiFi estricto en `utils/wifi.js`: solo acepta payloads `WIFI:`, resuelve escapes, soporta `nopass`, tipo de seguridad y red oculta. Ya no interpreta cualquier texto con espacios como WiFi.
- `History.js` filtra claves `QR-APP-`, parsea con `try/catch` por ítem, descarta entradas inválidas y borra solo el historial (la configuración sobrevive).
- `expo export --platform android` terminó correctamente.

### Pendiente crítico

1. URLs escaneadas sin allowlist de esquemas y logs con contenido sensible.
2. Backup del sistema sin desactivar y cámara que sigue activa fuera de la pestaña.
3. Historial sin ID único, sin borrado individual, sin límite y con `ScrollView`.
4. Dependencias nativas sin uso (`react-native-fs` es la de mayor riesgo de build).
5. UI con idiomas mezclados (inglés/español).

---

## Plan de 5 puntos

| # | Prioridad | Punto | Esfuerzo |
|---|---|---|---|
| 1 | **P0** | Enlaces salientes y logs | S |
| 2 | **P0** | Privacidad en reposo, cámara y política | M |
| 3 | **P1** | Historial: identidad, borrado y escala | L |
| 4 | **P1** | Plataforma, dependencias y release | M |
| 5 | **P2** | Globalización del lenguaje (i18n) | M |

Orden sugerido: **1 → 2 → 3 → 4 → 5**.

---

### 1. P0 — Enlaces salientes y logs: cerrar ejecución y fuga de datos

**Problema actual:** `History.isUrl` y `Scan.isUrl` usan `validUrl.isUri`, que acepta esquemas distintos de `http(s)` (`javascript:`, `intent:`, `file:`, `content:`, `WIFI:`). `History.handleLinkPress` y `Scan.handleLinkPress` llaman a `Linking.openURL` sin `canOpenURL` ni `try/catch`. Además, `History.handleCopy` ejecuta `console.log('Copying data:', data)` y `handleLinkPress` registra `console.log('Not a valid URL:', url)`, exponiendo QR escaneados —incluidas credenciales WiFi— en logcat.

**Acciones:**
- Crear un helper único `utils/url.js` con allowlist `http:`/`https:`, `Linking.canOpenURL` y `try/catch`; usarlo en `History` y `Scan`.
- Eliminar los `isUrl` locales y `valid-url`; conservar `isWifiPayload` de `utils/wifi.js` para no abrir payloads WiFi.
- Quitar logs con contenido escaneado; dejar errores sin datos o bajo `__DEV__`.
- Mostrar un aviso no bloqueante cuando el enlace no sea seguro o no pueda abrirse.

**Criterio de aceptación:** `javascript:`, `intent://`, `file://`, `data:` y `ftp://` no abren; un enlace inválido muestra aviso; el logcat de release no contiene datos escaneados; `expo export` pasa.

**Esfuerzo:** S.

---

### 2. P0 — Privacidad en reposo, cámara y política

**Problema actual:** `app.json` no define `android.allowBackup`, por lo que el historial —con contraseñas WiFi en claro— puede entrar en el backup/transferencia del sistema. `Scan` solicita cámara en `useEffect` al montar y `CameraView` sigue montado al cambiar de pestaña. `PRIVACY_POLICY.md` afirma que la cámara solo se usa al escanear, pero el permiso se pide al inicio y la vista no se desmonta.

**Acciones:**
- `app.json`: `android.allowBackup: false`; si se hace prebuild, añadir reglas de extracción de datos.
- `Scan`: consultar estado con `Camera.getCameraPermissionsAsync()` al montar y pedir permiso solo al pulsar “Open camera”; con `useIsFocused`/`useFocusEffect`, desmontar `CameraView` y volver a `scanned = true` al salir.
- Actualizar `PRIVACY_POLICY.md`: cámara, galería, historial local, WiFi, permisos desde Ajustes y ausencia de backup.
- Actualizar `AGENTS.md` para que la descripción de cámara y almacenamiento coincida con el código.

**Criterio de aceptación:** una instalación limpia no muestra prompt de cámara hasta abrirla; al salir de SCAN no queda cámara activa; el backup estándar de Android no incluye el historial; la política refleja el comportamiento real.

**Esfuerzo:** M.

---

### 3. P1 — Historial: identidad, borrado y escala

**Problema actual:** `Scan.handleBarCodeScanned` y `pickImage` guardan con clave `QR-APP-${data}`; re-escanear el mismo QR sobrescribe la entrada. No hay borrado individual, límite ni virtualización. `History` usa `ScrollView`, recalcula `filteredData` en cada render y mantiene claves legacy que embeben el contenido. `clearHistory` ya borra solo el prefijo `QR-APP-` y `parseHistoryItem` ya tolera JSON inválido.

**Acciones:**
- Clave única `${HISTORY_KEY_PREFIX}${Date.now()}-${random}` y valor `{ id, data, date, type }`; migrar claves legacy al cargar con `getAllKeys` / `multiGet` / `multiRemove`.
- Añadir borrado por ítem con `AsyncStorage.removeItem` y confirmación; mantener `clearHistory` para todo el historial.
- Limitar a 500: tras insertar, ordenar por fecha y eliminar los más antiguos con `multiRemove`.
- Sustituir `ScrollView` por `FlatList` con fila `React.memo`, `keyExtractor` y búsqueda con `useMemo`; conservar `parseHistoryItem` y descartar entradas corruptas.

**Criterio de aceptación:** el mismo QR dos veces genera 2 entradas; borrar una no afecta al resto; 501 escaneos deja 500; un valor corrupto no rompe la lista; 500 filas se desplazan con fluidez en preview; las claves no contienen contenido crudo.

**Esfuerzo:** L.

---

### 4. P1 — Plataforma, dependencias y release

**Problema actual:** hay declaraciones directas sin import: `prop-types`, `qrcode`, `@react-native-clipboard/clipboard`, `@react-native-masked-view/masked-view`, `react-native-fs`, `react-native-gesture-handler`, `react-native-reanimated` y `react-native-worklets`; `valid-url` cae con el punto 1. `react-native-fs` es legacy y no tiene `namespace` en Gradle, con riesgo alto en RN 0.88 / AGP 8. `qrcode` solo se usa de forma transitiva por `react-native-qrcode-svg`. `npm audit --omit=dev` mantiene el aviso `query-string → decode-uri-component` por React Navigation 6. Las versiones están desalineadas: `package.json` 1.0.0, `app.json` 1.0.1 y `versionCode` 3. `userInterfaceStyle: automatic` requiere `expo-system-ui` en Android, y solo `Settings` aplica safe area.

**Acciones:**
- Retirar las 8 dependencias directas no usadas más `valid-url`; conservar `qrcode` como transitivo. Mantener `react-native-view-shot` solo si se implementa exportar/compartir; para archivos usar `expo-file-system`.
- Subir `@react-navigation/native` y `@react-navigation/bottom-tabs` a v7 para eliminar el aviso runtime; **no** ejecutar `npm audit fix --force`.
- Instalar `expo-system-ui` con `npx expo install` y aplicar `useSafeAreaInsets` en `Scan`, `History` y `Maker`.
- Unificar versión en `package.json` / `app.json` y subir `versionCode` de forma coordinada.
- Si se aborda exportar/compartir, hacerlo con `react-native-view-shot` + `expo-file-system`; si no, retirar `view-shot`.

**Criterio de aceptación:** `npm ls` sin las dependencias retiradas; `npx expo-doctor` limpio; `eas build -p android --profile preview` pasa sin `react-native-fs`; `npm audit --omit=dev` sin el aviso de `decode-uri-component`; versiones coinciden; tema automático y safe area correctos en Android.

**Esfuerzo:** M.

---

### 5. P2 — Globalización del lenguaje (i18n)

**Problema actual (estado mezclado):** `App.js` usa pestañas sin traducir (`SCAN`, `HISTORY`, `MAKER`, `SETTINGS`); las pantallas están en inglés (`Stored Data`, `Search History`, `QR Maker`, `Settings`, `Permissions`), pero `Settings.THEME_OPTIONS` mezcla `System` / `Claro` / `Oscuro` y el footer dice `Portafolio del desarrollador`. `History` registra `Error al listar elementos en AsyncStorage`; `components/boton.js` usa `Boton` por defecto; `clearStorage` alerta `Confirmation`. Las fechas usan `formatDateTime` con `toLocaleString(undefined, ...)`, así que cambian según el dispositivo aunque los rótulos sean fijos en inglés. `README.md` está en español y `PRIVACY_POLICY.md` en inglés.

**Acciones:**
- Crear `utils/i18n.js` con diccionarios `en`/`es` por namespace (`common`, `scan`, `history`, `maker`, `settings`, `wifi`, `errors`) y `t(key, params)`, sin concatenar frases.
- Resolver el locale con `expo-localization` (`Localization.getLocales()`) o, si no se instala, `Intl.DateTimeFormat().resolvedOptions().locale`; permitir override en Ajustes. Si se guarda en `SETTINGS_KEY`, modificar `ThemeContext.setPreference` para hacer merge; si no, usar una clave nueva en `storageKeys.js`.
- Sustituir literales de `App.js`, `screens/*`, `components/boton.js`, `components/clearStorage.js` y también `accessibilityLabel` / `accessibilityHint`.
- Centralizar fecha y número en `formatDate` / `formatNumber` con `Intl.DateTimeFormat` / `Intl.NumberFormat` y el locale activo; eliminar el `toLocaleString(undefined, ...)` local de `History.formatDateTime`.
- Verificar ambos idiomas en dispositivo/emulador y alinear la documentación (`README.md` vs `PRIVACY_POLICY.md`) sin mezclar idiomas en la UI.

**Criterio de aceptación:** cambiar el locale ES/EN traduce toda la UI, Ajustes y fechas; no quedan literales visibles hardcodeados en pantallas; ambos diccionarios tienen las mismas claves; `expo export` pasa.

**Esfuerzo:** M.

---

## Anexo A — Auditoría de dependencias

Auditoría sobre `package.json` + imports reales en `App.js`, `screens/`, `components/`, `babel.config.js` y `app.json`.

### Quitar ya

| Paquete | Motivo | Impacto |
|---|---|---|
| `prop-types` | Sin imports; solo aparece en un mock de tests de `react-native-qrcode-svg`. | JS/lockfile |
| `qrcode` (declaración directa) | La app no lo importa; lo usa `react-native-qrcode-svg` como transitivo. Quitar solo la entrada directa. | JS/lockfile |
| `@react-native-clipboard/clipboard` | No se usa; duplica `expo-clipboard`, que sí está en uso. | Nativo → nuevo build EAS |
| `@react-native-masked-view/masked-view` | No se usa; `@react-navigation/elements` tiene fallback sin él. | Nativo → nuevo build EAS |
| `react-native-fs` | No se usa; legacy sin `namespace` en Gradle y con AGP antiguo. Riesgo alto de build con RN 0.88 / AGP 8. | Nativo → nuevo build EAS |
| `react-native-gesture-handler` | No se importa; no es peer de React Navigation v6 ni del entry de `react-native-screens` 4.30.1. | Nativo → nuevo build EAS |

### Quitar con verificación

| Paquete | Motivo | Impacto |
|---|---|---|
| `react-native-reanimated` + `react-native-worklets` | Sin imports. `worklets` inyecta su plugin Babel solo por estar instalado; quitar ambos juntos, nunca `worklets` solo. | Nativo + Babel → build EAS y `npx expo start --clear` |
| `react-native-view-shot` | Reservado para exportar/compartir QR. Mantener si la feature entra en el próximo release; si no, retirar. | Nativo → build EAS |

### Conservar

`expo`, `expo-camera`, `expo-clipboard`, `expo-font` (peer de `@expo/vector-icons`), `expo-image-picker`, `expo-status-bar`, `react`, `react-native`, `@expo/vector-icons`, `@react-native-async-storage/async-storage`, `@react-navigation/native`, `@react-navigation/bottom-tabs`, `react-native-screens` (peer de navegación), `react-native-safe-area-context` (ya se usa en Ajustes), `react-native-svg` (peer de `react-native-qrcode-svg`), `react-native-qrcode-svg`, `babel-preset-expo`, `@babel/core`.

`valid-url` se conserva hasta completar el punto 1; después se reemplaza por `utils/url.js`.

### `npm audit`

- **18 avisos**: 2 críticos, 9 altos, 6 moderados, 1 bajo.
- Solo `query-string → decode-uri-component` llega al bundle, vía React Navigation 6; la app no configura `linking`, así que no hay sink directo.
- El resto es tooling/build (`cross-spawn`, `shell-quote`, `ws`, `terser`, `browserslist`, `glob`, `minimatch`, `picomatch`, `node-forge`, `@expo/fingerprint`).
- **No ejecutar `npm audit fix --force`**: propone bajar Expo 58 → 52. La ruta correcta es React Navigation v7 + actualización planificada del tooling.

### Orden de retirada

1. `prop-types` + `qrcode` (declaración directa) → solo lockfile.
2. `@react-native-clipboard/clipboard` + `@react-native-masked-view/masked-view` → build EAS.
3. `react-native-fs` → build EAS (mayor riesgo actual).
4. `react-native-gesture-handler` → build EAS.
5. `react-native-reanimated` y luego `react-native-worklets`, en el mismo PR → Babel + build EAS.
6. `react-native-view-shot` solo si se posterga exportar/compartir.

---

## Anexo B — Estado del código y verificación

### Archivos nuevos

- `ThemeContext.js`: proveedor de tema y persistencia.
- `storageKeys.js`: prefijos de historial y clave de ajustes.
- `utils/wifi.js`: parser WiFi estricto.
- `screens/Settings.js`: permisos, tema y portafolio.

### Archivos modificados

`App.js`, `theme.js`, `screens/Scan.js`, `screens/History.js`, `screens/Maker.js`, `components/boton.js`, `components/clearStorage.js`.

### Comandos

```bash
npm start                 # Metro / Expo (NO "expo start" ni "npm expo start")
npx expo start            # alternativa
npx expo export --platform android
npx expo-doctor
npx expo install --check
```

No hay scripts de test, lint ni typecheck en este repo.

### Checklist manual (preview build)

**Seguridad / URLs**
- [ ] `https://example.com` abre desde Scan e History.
- [ ] `javascript:`, `intent://`, `file://`, `content://`, `data:` y `WIFI:` no abren y no lanzan promesas rechazadas.
- [ ] El logcat de release no muestra contenido escaneado.

**Privacidad / cámara**
- [ ] Instalación limpia: el prompt de cámara aparece solo al pulsar “Open camera”.
- [ ] Salir de SCAN con la cámara abierta no deja la cámara activa ni genera escaneos nuevos.
- [ ] El backup de Android no incluye el historial (`allowBackup: false`).
- [ ] `PRIVACY_POLICY.md` y `AGENTS.md` coinciden con el comportamiento real.

**Historial**
- [ ] El mismo QR escaneado dos veces genera dos entradas con fechas distintas.
- [ ] Borrar un ítem no afecta a los demás; “Clear history” conserva el tema.
- [ ] 501 escaneos deja 500; un valor corrupto no rompe la lista.
- [ ] 500 filas se desplazan con fluidez en preview (no en dev).

**WiFi**
- [ ] `WIFI:T:WPA;S:Mi Red;P:p@ss\;word;H:true;;` muestra SSID, contraseña y red oculta correctos.
- [ ] `"texto con espacios"` se muestra como texto normal con Copy.
- [ ] `nopass` no muestra botón de copiar contraseña.

**Ajustes / tema / enlace**
- [ ] System / Claro / Oscuro cambian al instante y persisten tras reiniciar.
- [ ] Permisos: conceder, denegar y denegar permanentemente; el estado se actualiza al volver del sistema.
- [ ] El enlace al portafolio abre en Android e iOS.
- [ ] Pantalla pequeña: el enlace queda al final del contenido y no tapa nada.

**Globalización**
- [ ] ES/EN traduce pestañas, pantallas, Ajustes, alerts y fechas.
- [ ] No quedan literales visibles hardcodeados.

**Release**
- [ ] `npx expo-doctor` y `npx expo install --check` sin errores nuevos.
- [ ] `eas build -p android --profile preview` pasa.
- [ ] Versiones de `package.json` / `app.json` y `versionCode` sincronizadas.

---

## Notas y riesgos

- El rediseño y los cambios de Ajustes están **sin commit** y **sin probar en dispositivo**; `expo export` valida el bundle, no el runtime nativo.
- El enlace del portafolio ya intenta `Linking.openURL` directamente dentro de `try/catch`; se evitó `canOpenURL` porque puede devolver `false` en Android 11+ por visibilidad de paquetes.
- `ThemeProvider` no renderiza nada hasta leer la preferencia guardada; es intencional para evitar el parpadeo de tema, pero conviene medir el arranque en build release.
- `userInterfaceStyle: "automatic"` puede ignorarse en Android sin `expo-system-ui`; el splash y el ícono adaptativo siguen en blanco.
- `react-native-fs` es la dependencia con mayor probabilidad de romper el próximo build nativo; su retirada debería ir antes de cualquier release.
- `npm audit` no es una lista de acciones: priorizar solo lo que llega al bundle y planificar React Navigation v7 por separado.
