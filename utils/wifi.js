// WiFi QR parsing.
//
// 1. Standard payload used by phones, e.g. WIFI:T:WPA;S:My Net;P:p@ss\;word;H:true;;
// 2. Fallback heuristic for the plain-text QRs many businesses print instead, e.g.
//    "WiFi: Mi Red / Clave: 1234". It only reports a WiFi entry when a password label is
//    present, and falls back to the first short unlabeled line as the network name.
const WIFI_PREFIX = /^\s*WIFI:/i;
const ESCAPABLE = ';,:\\"';

export const isWifiPayload = (data) => typeof data === 'string' && WIFI_PREFIX.test(data);

// Splits the body into { KEY: value }, resolving escapes. The first ':' of each
// segment separates key and value; the first occurrence of a key wins.
const readFields = (body) => {
    const fields = {};
    let key = null;
    let buffer = '';

    const closeField = () => {
        if (key && !(key in fields)) fields[key] = buffer;
        key = null;
        buffer = '';
    };

    for (let i = 0; i < body.length; i += 1) {
        const char = body[i];
        if (char === '\\' && i + 1 < body.length && ESCAPABLE.includes(body[i + 1])) {
            i += 1;
            buffer += body[i];
        } else if (char === ';') {
            closeField();
        } else if (char === ':' && key === null) {
            key = buffer.trim().toUpperCase();
            buffer = '';
        } else {
            buffer += char;
        }
    }
    closeField();

    return fields;
};

// Standard payloads may quote values, e.g. S:"Mi Red";
const unquote = (value) => {
    const trimmed = value.trim();
    return trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"')
        ? trimmed.slice(1, -1)
        : trimmed;
};

const parseStandard = (data) => {
    if (!WIFI_PREFIX.test(data)) return null;
    const fields = readFields(data.replace(WIFI_PREFIX, ''));
    const ssid = unquote(fields.S ?? '');
    if (!ssid) return null;

    const type = (fields.T ?? '').trim();
    const isOpen = type.toLowerCase() === 'nopass';

    return {
        ssid,
        password: isOpen ? '' : unquote(fields.P ?? ''),
        type: isOpen ? 'nopass' : type.toUpperCase(),
        hidden: (fields.H ?? '').trim().toLowerCase() === 'true',
    };
};

// Longest labels first so "wifi password" wins over "wifi" and "password".
const LABELS = {
    password: [
        'password wifi', 'wifi password', 'contraseña wifi', 'clave del wifi', 'clave de wifi',
        'contraseña', 'contrasena', 'password', 'passw', 'pwd', 'pass', 'clave',
    ],
    ssid: [
        'nombre de la red', 'nombre de red', 'nombre del wifi', 'nombre wifi',
        'red wifi', 'wi-fi', 'wifi', 'network name', 'ssid', 'network', 'nombre', 'red',
    ],
    type: [
        'tipo de seguridad', 'seguridad de la red', 'seguridad', 'security',
        'cifrado', 'autenticacion', 'authentication', 'tipo',
    ],
};

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const labelEntries = Object.entries(LABELS)
    .flatMap(([field, labels]) => labels.map((label) => ({ field, label })))
    .sort((a, b) => b.label.length - a.label.length);

const LABEL_FIELDS = labelEntries.reduce((map, { field, label }) => {
    map[label.toLowerCase()] = field;
    return map;
}, {});

// A label only counts when it starts a word and is followed by ':' or '='.
const LABEL_SOURCE = `(^|[^a-z0-9])(${labelEntries.map(({ label }) => escapeRegExp(label)).join('|')})\\s*[:=]`;
const LABEL_PATTERN = new RegExp(LABEL_SOURCE, 'gi');
const LABEL_TEST = new RegExp(LABEL_SOURCE, 'i');

// Phone-to-phone QR codes often drop the ':' ("CASA VILLAGRA 5G PASS 1234" or "PASS" on
// its own line). Turn those into the "label: value" shape the parser already understands.
const PASSWORD_ALTERNATION = LABELS.password.map(escapeRegExp).join('|');
// The inline (no ':') shape is the most ambiguous one, so the password must look like one:
// contain a digit or be at least 8 characters. "Please pass salt" stays a normal note.
const INLINE_SSID_PASSWORD = new RegExp(`^(.{1,64}?)[ \\t]+(${PASSWORD_ALTERNATION})[ \\t]+(\\S*\\d\\S*|\\S{8,})[ \\t]*$`, 'gim');
const PASSWORD_LABEL_ONLY = new RegExp(`^(\\s*)(${PASSWORD_ALTERNATION})\\s*$`, 'gim');
const PASSWORD_LABEL_SPACED = new RegExp(`^(\\s*)(${PASSWORD_ALTERNATION})[ \\t]+(\\S+)[ \\t]*$`, 'gim');

const normalizeLabels = (text) => text
    .replace(INLINE_SSID_PASSWORD, '$1\n$2: $3')
    .replace(PASSWORD_LABEL_ONLY, '$1$2:')
    .replace(PASSWORD_LABEL_SPACED, '$1$2: $3');

const cleanValue = (value) => unquote(value.replace(/^[\s,;|•·]+|[\s,;|•·]+$/g, ''));

const sameLineEnd = (text, from) => {
    const lineEnd = text.indexOf('\n', from);
    return lineEnd === -1 ? text.length : lineEnd;
};

// The name is often on its own line right above the password ("Café Luna / Clave: 1234").
const firstFreeLine = (text, upTo = text.length) => {
    for (const rawLine of text.slice(0, upTo).split('\n')) {
        const line = cleanValue(rawLine);
        if (!line || line.length > 64) continue;
        if (LABEL_TEST.test(line)) continue;
        if (/^[a-z][a-z0-9+.-]*:\/\//i.test(line)) continue;
        return line;
    }
    return '';
};

const nextFreeLine = (text, from) => {
    for (const rawLine of text.slice(from).split('\n')) {
        const line = cleanValue(rawLine);
        if (line && !LABEL_TEST.test(line)) return line;
    }
    return '';
};

const normalizeType = (value = '') => {
    const trimmed = cleanValue(value);
    if (!trimmed) return '';
    const lower = trimmed.toLowerCase();
    if (['nopass', 'open', 'abierta', 'sin contraseña', 'sin contrasena', 'ninguna'].includes(lower)) {
        return 'nopass';
    }
    return trimmed.toUpperCase();
};

const parseLabeledText = (rawText) => {
    const text = normalizeLabels(rawText);
    const matches = [];
    LABEL_PATTERN.lastIndex = 0;
    let match;
    while ((match = LABEL_PATTERN.exec(text)) !== null) {
        matches.push({
            field: LABEL_FIELDS[match[2].toLowerCase()],
            start: match.index,
            end: LABEL_PATTERN.lastIndex,
        });
    }
    if (matches.length === 0) return null;

    const fields = {};
    let passwordStart = text.length;
    matches.forEach((entry, index) => {
        if (entry.field in fields) return;
        const next = matches[index + 1];
        const end = Math.min(next ? next.start : text.length, sameLineEnd(text, entry.end));
        let value = text.slice(entry.end, end);
        if (!cleanValue(value)) {
            // Label on its own line: the value follows on the next non-empty line.
            value = nextFreeLine(text, sameLineEnd(text, entry.end) + 1);
        }
        fields[entry.field] = cleanValue(value);
        if (entry.field === 'password') passwordStart = entry.start;
    });

    // Without a password this is probably a note, not a shared network.
    if (!fields.password) return null;

    return {
        ssid: fields.ssid || firstFreeLine(text, passwordStart),
        password: fields.password,
        type: normalizeType(fields.type),
        hidden: false,
    };
};

// Returns { ssid, password, type, hidden }, or null if the text is not a shared WiFi network.
export const parseWifiQR = (data) => {
    if (typeof data !== 'string') return null;
    return parseStandard(data) ?? parseLabeledText(data);
};
