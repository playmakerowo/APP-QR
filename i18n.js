// UI translations. Keys are dot-separated paths into the dictionaries below.
// English is the source of truth: a missing Spanish key falls back to English.
export const LANGUAGES = ['en', 'es'];

// Language names are always shown in their own language, never translated.
export const LANGUAGE_LABELS = {
    en: 'English',
    es: 'Español',
};

const en = {
    tabs: {
        scan: 'SCAN',
        history: 'HISTORY',
        maker: 'MAKER',
        settings: 'SETTINGS',
    },
    common: {
        cancel: 'Cancel',
        copy: 'Copy',
        copied: 'Copied!',
    },
    links: {
        openTitle: 'Open this website?',
        openBody: '{{url}}',
        open: 'Open',
        failedTitle: 'Unable to open link',
        failedBody: 'The link could not be opened.',
    },
    scan: {
        welcomeTitle: 'Welcome to the Scanner App!',
        welcomeBody: 'Scan a QR code to start.',
        firstTimeTitle: 'Welcome!',
        firstTimeBody: 'Press one button below to start scanning',
        scannedTitle: 'Code has been scanned!',
        scannedBody: 'Data scanned: ',
        noCodeFound: 'No QR Code Found',
        copyHint: 'Copies the scanned text',
        cameraDenied: 'Camera permission not granted',
        grantCamera: 'Grant Camera Permission',
        openCamera: 'Open camera for a new scan',
        closeCamera: 'Close cam',
        pickFromGallery: 'Select a code from gallery',
        galleryPermissionTitle: 'Gallery access needed',
        galleryPermissionBody: 'Allow access to your photos from the system settings to pick a code image.',
        galleryLaunchFailed: 'Could not open the gallery.',
    },
    history: {
        title: 'Stored Data',
        searchPlaceholder: 'Search History',
        wifiTitle: '📶 WiFi Network',
        wifiName: 'Name: ',
        wifiSecurity: 'Security: ',
        wifiOpen: 'Open',
        wifiHidden: 'Hidden network',
        wifiPassword: 'Password: ',
        copyPassword: 'Copy Password',
    },
    maker: {
        title: 'QR Maker',
        inputPlaceholder: 'Enter text or URL',
        generate: 'Generate',
        qrLabel: 'Generated QR code',
        save: 'Save image',
        share: 'Share',
        saveSuccess: 'QR code saved to your gallery.',
        saveFailed: 'Could not save the image.',
        shareFailed: 'Could not share the image.',
        shareUnavailable: 'Sharing is not available on this device.',
        shareDialogTitle: 'Share QR code',
        permissionTitle: 'Gallery access needed',
        permissionBody: 'Allow saving to your photos from the system settings.',
    },
    settings: {
        title: 'Settings',
        permissions: 'Permissions',
        camera: {
            label: 'Camera',
            request: 'Request camera access',
            blocked: 'Camera access is blocked',
            failed: 'Could not request camera access.',
        },
        gallery: {
            label: 'Gallery',
            request: 'Request gallery access',
            blocked: 'Gallery access is blocked',
            failed: 'Could not request gallery access.',
        },
        status: {
            unknown: 'Unknown',
            limited: 'Limited',
            granted: 'Granted',
            blocked: 'Blocked',
            notGranted: 'Not granted',
        },
        blockedHint: 'Access was permanently denied. Enable it from the system settings.',
        openSystemSettings: 'Open system settings',
        theme: 'Theme',
        themeSystem: 'System',
        themeLight: 'Light',
        themeDark: 'Dark',
        language: 'Language',
        developerPortfolio: 'Developer portfolio',
        alerts: {
            settingsTitle: 'Unable to open settings',
            settingsBody: 'Open your device settings manually.',
            linkTitle: 'Unable to open link',
            permissionErrorTitle: 'Permission error',
            cancel: 'Cancel',
            openSettings: 'Open settings',
        },
    },
    clearHistory: {
        button: 'Clear history',
        title: 'Confirmation',
        message: 'Are you sure you want to clear storage?',
        confirm: 'Clear history',
    },
};

const es = {
    tabs: {
        scan: 'ESCANEAR',
        history: 'HISTORIAL',
        maker: 'CREAR',
        settings: 'AJUSTES',
    },
    common: {
        cancel: 'Cancelar',
        copy: 'Copiar',
        copied: '¡Copiado!',
    },
    links: {
        openTitle: '¿Abrir este sitio web?',
        openBody: '{{url}}',
        open: 'Abrir',
        failedTitle: 'No se puede abrir el enlace',
        failedBody: 'No se pudo abrir el enlace.',
    },
    scan: {
        welcomeTitle: '¡Bienvenido a la app de escaneo!',
        welcomeBody: 'Escanea un código QR para empezar.',
        firstTimeTitle: '¡Bienvenido!',
        firstTimeBody: 'Pulsa uno de los botones de abajo para empezar a escanear',
        scannedTitle: '¡Código escaneado!',
        scannedBody: 'Datos escaneados: ',
        noCodeFound: 'No se encontró ningún código QR',
        copyHint: 'Copia el texto escaneado',
        cameraDenied: 'Permiso de cámara no concedido',
        grantCamera: 'Conceder permiso de cámara',
        openCamera: 'Abrir cámara para un nuevo escaneo',
        closeCamera: 'Cerrar cámara',
        pickFromGallery: 'Seleccionar un código desde la galería',
        galleryPermissionTitle: 'Se necesita acceso a la galería',
        galleryPermissionBody: 'Permite el acceso a tus fotos desde los ajustes del sistema para elegir una imagen con un código.',
        galleryLaunchFailed: 'No se pudo abrir la galería.',
    },
    history: {
        title: 'Datos guardados',
        searchPlaceholder: 'Buscar en el historial',
        wifiTitle: '📶 Red WiFi',
        wifiName: 'Nombre: ',
        wifiSecurity: 'Seguridad: ',
        wifiOpen: 'Abierta',
        wifiHidden: 'Red oculta',
        wifiPassword: 'Contraseña: ',
        copyPassword: 'Copiar contraseña',
    },
    maker: {
        title: 'Creador de QR',
        inputPlaceholder: 'Escribe un texto o URL',
        generate: 'Generar',
        qrLabel: 'Código QR generado',
        save: 'Guardar imagen',
        share: 'Compartir',
        saveSuccess: 'Código QR guardado en tu galería.',
        saveFailed: 'No se pudo guardar la imagen.',
        shareFailed: 'No se pudo compartir la imagen.',
        shareUnavailable: 'Compartir no está disponible en este dispositivo.',
        shareDialogTitle: 'Compartir código QR',
        permissionTitle: 'Se necesita acceso a la galería',
        permissionBody: 'Permite guardar en tus fotos desde los ajustes del sistema.',
    },
    settings: {
        title: 'Ajustes',
        permissions: 'Permisos',
        camera: {
            label: 'Cámara',
            request: 'Solicitar acceso a la cámara',
            blocked: 'El acceso a la cámara está bloqueado',
            failed: 'No se pudo solicitar acceso a la cámara.',
        },
        gallery: {
            label: 'Galería',
            request: 'Solicitar acceso a la galería',
            blocked: 'El acceso a la galería está bloqueado',
            failed: 'No se pudo solicitar acceso a la galería.',
        },
        status: {
            unknown: 'Desconocido',
            limited: 'Limitado',
            granted: 'Concedido',
            blocked: 'Bloqueado',
            notGranted: 'No concedido',
        },
        blockedHint: 'El acceso se denegó de forma permanente. Actívalo desde los ajustes del sistema.',
        openSystemSettings: 'Abrir ajustes del sistema',
        theme: 'Tema',
        themeSystem: 'Sistema',
        themeLight: 'Claro',
        themeDark: 'Oscuro',
        language: 'Idioma',
        developerPortfolio: 'Portafolio del desarrollador',
        alerts: {
            settingsTitle: 'No se pueden abrir los ajustes',
            settingsBody: 'Abre los ajustes del dispositivo manualmente.',
            linkTitle: 'No se puede abrir el enlace',
            permissionErrorTitle: 'Error de permisos',
            cancel: 'Cancelar',
            openSettings: 'Abrir ajustes',
        },
    },
    clearHistory: {
        button: 'Borrar historial',
        title: 'Confirmación',
        message: '¿Seguro que quieres borrar el historial?',
        confirm: 'Borrar historial',
    },
};

const dictionaries = { en, es };

const lookup = (dictionary, key) =>
    key.split('.').reduce(
        (value, part) => (value && typeof value === 'object' ? value[part] : undefined),
        dictionary
    );

const interpolate = (text, variables) =>
    variables
        ? text.replace(/\{\{(\w+)\}\}/g, (match, name) =>
              name in variables ? String(variables[name]) : match
          )
        : text;

// Returns the translated string for `key`, falling back to English and then to the key itself.
export const translate = (language, key, variables) => {
    const value = lookup(dictionaries[language] ?? en, key) ?? lookup(en, key);
    return typeof value === 'string' ? interpolate(value, variables) : key;
};

// First launch follows the device language; the saved preference overrides it afterwards.
export const detectDeviceLanguage = () => {
    try {
        const locale = Intl.DateTimeFormat().resolvedOptions().locale;
        return locale && locale.toLowerCase().startsWith('es') ? 'es' : 'en';
    } catch {
        return 'en';
    }
};
