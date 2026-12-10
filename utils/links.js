// Link detection for scanned text.
//
// Only http(s) links are offered. Bare hosts ("www.github.com", "github.com/user") get an
// https:// prefix; other schemes (mailto:, intent:, file:, WIFI:) stay plain text so a QR
// cannot hand us something the app should not open.
const HAS_WEB_SCHEME = /^https?:\/\//i;
const HAS_OTHER_SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const HAS_WWW = /^www\./i;
// Labels of 1-63 chars, at least one dot, an alphabetic TLD, optional port and path.
const HOST_PATTERN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+([a-z]{2,24})(?::\d{1,5})?(?:[/?#]\S*)?$/i;
const TRAILING_PUNCTUATION = /[.,;:!?)\]}'"]+$/;

// Bare domains are only treated as links when the TLD is well known, so file names
// ("notas.txt") or random "word.word" text keep the normal Copy button.
const COMMON_TLDS = new Set([
    'com', 'org', 'net', 'edu', 'gov', 'mil', 'int',
    'io', 'dev', 'app', 'ai', 'co', 'me', 'tv', 'xyz', 'info', 'biz',
    'es', 'mx', 'ar', 'cl', 'pe', 've', 'uy', 'py', 'bo', 'ec', 'cr', 'pa', 'do', 'gt', 'sv', 'hn', 'ni', 'br',
    'us', 'uk', 'ca', 'au', 'nz', 'ie', 'de', 'fr', 'it', 'nl', 'pt', 'be', 'at', 'ch', 'se', 'no', 'dk', 'fi',
    'pl', 'cz', 'gr', 'ro', 'hu', 'ru', 'ua', 'tr', 'il', 'sa', 'ae', 'in', 'cn', 'jp', 'kr', 'sg', 'hk', 'tw',
    'th', 'vn', 'id', 'my', 'ph', 'za',
    'online', 'site', 'shop', 'store', 'tech', 'cloud', 'blog', 'news', 'live', 'link', 'page', 'world',
    'digital', 'studio', 'design', 'agency', 'social', 'network', 'solutions', 'services', 'company',
    'group', 'space', 'club', 'pro', 'work', 'art', 'life', 'help', 'support', 'wiki', 'media', 'video',
    'photo', 'gallery', 'travel', 'hotel', 'restaurant', 'fitness', 'health', 'clinic', 'school',
    'academy', 'education', 'finance', 'bank', 'insurance', 'legal', 'house', 'home', 'farm', 'auto',
    'cars', 'games', 'music', 'radio', 'movie', 'tickets', 'events', 'family', 'gifts', 'flowers',
    'fashion', 'shoes', 'style', 'beauty', 'spa', 'yoga', 'food', 'coffee', 'beer', 'wine', 'green',
    'eco', 'energy', 'solar', 'water', 'city', 'land', 'rentals', 'properties', 'construction', 'tools',
    'supply', 'repair', 'cleaning', 'care', 'moving', 'transport', 'taxi', 'delivery', 'express',
    'global', 'international', 'capital', 'holdings', 'investments', 'fund', 'foundation', 'charity',
    'community', 'society', 'association', 'team', 'training', 'deals', 'sale', 'discount', 'coupon',
    'market', 'mall', 'outlet', 'vip', 'top',
]);

// Returns an openable http(s) URL, or null when the text is not a web link.
export const toOpenableUrl = (value) => {
    if (typeof value !== 'string') return null;

    let text = value.trim();
    if (!text || /\s/.test(text)) return null;

    text = text.replace(TRAILING_PUNCTUATION, '');
    if (!text) return null;

    if (HAS_WEB_SCHEME.test(text)) return text;
    // Anything with another scheme is not something this app opens.
    if (HAS_OTHER_SCHEME.test(text)) return null;

    const host = text.match(HOST_PATTERN);
    if (!host) return null;
    // An explicit "www." is signal enough; a bare domain needs a known TLD.
    if (HAS_WWW.test(text) || COMMON_TLDS.has(host[1].toLowerCase())) {
        return `https://${text}`;
    }
    return null;
};
