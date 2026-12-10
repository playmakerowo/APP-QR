// Parser for the standard WiFi QR payload, e.g. WIFI:T:WPA;S:My Net;P:p@ss\;word;H:true;;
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

// Returns { ssid, password, type, hidden }, or null if this is not a valid WiFi payload.
export const parseWifiQR = (data) => {
    if (!isWifiPayload(data)) return null;

    const fields = readFields(data.replace(WIFI_PREFIX, ''));
    const ssid = fields.S ?? '';
    if (!ssid.trim()) return null;

    const type = (fields.T ?? '').trim();
    const isOpen = type.toLowerCase() === 'nopass';

    return {
        ssid,
        password: isOpen ? '' : fields.P ?? '',
        type: isOpen ? 'nopass' : type.toUpperCase(),
        hidden: (fields.H ?? '').trim().toLowerCase() === 'true',
    };
};
