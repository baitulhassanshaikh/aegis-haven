const SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'rb.gy', 'is.gd', 'cutt.ly',
  'shorturl.at', 'tiny.cc', 'ow.ly', 'buff.ly', 'goo.gl', 'rebrand.ly',
]);

const RISKY_TLDS = new Set([
  'xyz', 'top', 'click', 'loan', 'zip', 'mov', 'gq', 'ml',
  'tk', 'cf', 'ga', 'buzz', 'rest', 'work', 'support', 'icu',
  'shop', 'online', 'site', 'live', 'vip', 'win', 'monster',
  'cfd', 'sbs', 'quest', 'bond', 'cyou', 'cam', 'fit',
]);

const MULTI_PART_TLDS = new Set([
  'com.pk', 'org.pk', 'net.pk', 'edu.pk', 'gov.pk', 'biz.pk', 'web.pk',
  'co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'net.uk',
  'com.au', 'net.au', 'org.au', 'edu.au', 'gov.au',
  'co.in', 'net.in', 'org.in', 'gov.in', 'ac.in',
  'com.br', 'co.jp', 'co.za', 'com.sg', 'com.my', 'com.tr', 'com.sa', 'com.ae',
  'com.bd', 'co.nz', 'com.mx', 'com.ar', 'com.ng', 'co.ke', 'com.eg',
]);

const SHARED_HOSTING_SUFFIXES = [
  'vercel.app', 'netlify.app', 'github.io', 'pages.dev', 'web.app',
  'firebaseapp.com', 'blogspot.com', 'wordpress.com', 'weebly.com',
  'wixsite.com', 'notion.site', 'trycloudflare.com', 'ngrok-free.app',
  'ngrok.io', 'duckdns.org', 'workers.dev', 'replit.app', 'repl.co',
  'surge.sh', 'glitch.me', 'onrender.com', 'railway.app',
];

const BRAND_DOMAINS = {
  // Freelance & Work
  freelancer: ['freelancer.com', 'freelancer.pk', 'freelancer.co.uk', 'freelancer.com.au', 'freelancer.in'],
  upwork: ['upwork.com'],
  fiverr: ['fiverr.com'],
  toptal: ['toptal.com'],
  behance: ['behance.net'],
  dribbble: ['dribbble.com'],
  linkedin: ['linkedin.com'],

  // Big Tech, AI & Cloud
  google: ['google.com', 'google.com.pk', 'google.co.uk', 'google.co.in', 'googleapis.com', 'googleusercontent.com', 'google.org'],
  gmail: ['gmail.com', 'google.com'],
  youtube: ['youtube.com', 'youtu.be'],
  gemini: ['gemini.google.com', 'gemini.com'],
  android: ['android.com'],
  apple: ['apple.com', 'icloud.com'],
  icloud: ['icloud.com', 'apple.com'],
  microsoft: ['microsoft.com', 'live.com', 'office.com', 'outlook.com', 'hotmail.com', 'microsoftonline.com', 'azure.com'],
  outlook: ['outlook.com', 'live.com', 'microsoft.com'],
  hotmail: ['hotmail.com', 'outlook.com', 'live.com'],
  onedrive: ['onedrive.com', 'live.com', 'microsoft.com'],
  office: ['office.com', 'microsoft.com'],
  yahoo: ['yahoo.com'],
  proton: ['proton.me', 'protonmail.com'],
  protonmail: ['protonmail.com', 'proton.me'],
  chatgpt: ['chatgpt.com', 'openai.com'],
  openai: ['openai.com', 'chatgpt.com'],
  claude: ['claude.ai', 'anthropic.com'],
  anthropic: ['anthropic.com', 'claude.ai'],
  adobe: ['adobe.com'],
  canva: ['canva.com'],
  figma: ['figma.com'],
  notion: ['notion.so', 'notion.site'],
  slack: ['slack.com'],
  zoom: ['zoom.us'],
  dropbox: ['dropbox.com'],
  wetransfer: ['wetransfer.com'],
  github: ['github.com', 'github.io'],
  gitlab: ['gitlab.com'],
  bitbucket: ['bitbucket.org'],
  cloudflare: ['cloudflare.com'],
  hostinger: ['hostinger.com', 'hostinger.pk'],
  godaddy: ['godaddy.com'],
  namecheap: ['namecheap.com'],
  wordpress: ['wordpress.com', 'wordpress.org'],
  digitalocean: ['digitalocean.com'],
  supabase: ['supabase.com', 'supabase.co'],
  firebase: ['firebase.google.com', 'firebaseapp.com'],
  netlify: ['netlify.com', 'netlify.app'],
  vercel: ['vercel.com', 'vercel.app'],
  heroku: ['heroku.com'],

  // Social & Messaging
  facebook: ['facebook.com', 'fb.com', 'fb.me'],
  instagram: ['instagram.com'],
  whatsapp: ['whatsapp.com', 'wa.me', 'whatsapp.net'],
  threads: ['threads.net', 'threads.com'],
  messenger: ['messenger.com', 'facebook.com'],
  twitter: ['twitter.com', 'x.com'],
  tiktok: ['tiktok.com'],
  snapchat: ['snapchat.com'],
  telegram: ['telegram.org', 't.me'],
  signal: ['signal.org'],
  discord: ['discord.com', 'discord.gg', 'discordapp.com'],
  reddit: ['reddit.com'],
  pinterest: ['pinterest.com'],
  twitch: ['twitch.tv'],
  quora: ['quora.com'],

  // Payments & Global Banking
  paypal: ['paypal.com', 'paypal.me'],
  payoneer: ['payoneer.com'],
  stripe: ['stripe.com'],
  wise: ['wise.com'],
  revolut: ['revolut.com'],
  skrill: ['skrill.com'],
  westernunion: ['westernunion.com'],
  moneygram: ['moneygram.com'],
  cashapp: ['cash.app'],
  venmo: ['venmo.com'],
  chase: ['chase.com'],
  citibank: ['citibank.com', 'citi.com'],
  wellsfargo: ['wellsfargo.com'],
  bankofamerica: ['bankofamerica.com'],
  hsbc: ['hsbc.com'],
  standardchartered: ['sc.com', 'sc.com.pk'],

  // Crypto & Wallets
  binance: ['binance.com', 'binance.us', 'binance.info'],
  coinbase: ['coinbase.com'],
  trustwallet: ['trustwallet.com'],
  metamask: ['metamask.io'],
  kraken: ['kraken.com'],
  bybit: ['bybit.com'],
  bitget: ['bitget.com'],
  kucoin: ['kucoin.com'],
  okx: ['okx.com'],
  phantom: ['phantom.app', 'phantom.com'],
  ledger: ['ledger.com'],
  trezor: ['trezor.io'],
  exodus: ['exodus.com'],
  blockchain: ['blockchain.com'],

  // Pakistan Banks, Wallets, Gov & Telecom
  easypaisa: ['easypaisa.com.pk'],
  jazzcash: ['jazzcash.com.pk'],
  sadapay: ['sadapay.pk'],
  nayapay: ['nayapay.com'],
  meezanbank: ['meezanbank.com'],
  bankalfalah: ['bankalfalah.com'],
  alliedbank: ['abl.com'],
  habibbank: ['hbl.com'],
  askaribank: ['askaribank.com'],
  faysalbank: ['faysalbank.com'],
  mcbislamic: ['mcbislamicbank.com'],
  ubldigital: ['ubldigital.com'],
  hbl: ['hbl.com', 'hbl.com.pk'],
  ubl: ['ubldigital.com'],
  mcb: ['mcb.com.pk'],
  abl: ['abl.com'],
  nadra: ['nadra.gov.pk'],
  fia: ['fia.gov.pk'],
  nccia: ['nccia.gov.pk'],
  bisp: ['bisp.gov.pk'],
  ehsaas: ['pass.gov.pk'],
  fbr: ['fbr.gov.pk'],
  hec: ['hec.gov.pk'],
  telenor: ['telenor.com.pk'],
  ufone: ['ufone.com'],
  zong: ['zong.com.pk'],
  ptcl: ['ptcl.com.pk'],
  nayatel: ['nayatel.com'],

  // E-commerce, Local & Delivery
  amazon: ['amazon.com', 'amazon.co.uk', 'amazon.de', 'amazon.ae', 'amazon.in', 'amazon.ca', 'amazon.com.au'],
  alibaba: ['alibaba.com'],
  aliexpress: ['aliexpress.com'],
  ebay: ['ebay.com'],
  walmart: ['walmart.com'],
  shein: ['shein.com'],
  temu: ['temu.com'],
  shopify: ['shopify.com', 'myshopify.com'],
  daraz: ['daraz.pk', 'daraz.com', 'daraz.com.bd', 'daraz.lk', 'daraz.com.np'],
  olx: ['olx.com.pk', 'olx.com'],
  foodpanda: ['foodpanda.pk', 'foodpanda.com'],
  careem: ['careem.com'],
  indrive: ['indrive.com'],
  bykea: ['bykea.com'],
  zameen: ['zameen.com'],
  pakwheels: ['pakwheels.com'],
  fedex: ['fedex.com'],
  dhl: ['dhl.com'],
  ups: ['ups.com'],
  usps: ['usps.com'],
  tcs: ['tcsexpress.com'],
  leopards: ['leopardscourier.com'],
  postex: ['postex.pk'],

  // Entertainment, Gaming & Education
  netflix: ['netflix.com'],
  spotify: ['spotify.com'],
  disneyplus: ['disneyplus.com'],
  soundcloud: ['soundcloud.com'],
  steam: ['steampowered.com', 'steamcommunity.com', 'steam.com'],
  steamcommunity: ['steamcommunity.com', 'steampowered.com'],
  roblox: ['roblox.com'],
  epicgames: ['epicgames.com'],
  playstation: ['playstation.com', 'sonyentertainmentnetwork.com'],
  xbox: ['xbox.com', 'microsoft.com'],
  nintendo: ['nintendo.com'],
  valorant: ['playvalorant.com', 'riotgames.com'],
  riotgames: ['riotgames.com'],
  minecraft: ['minecraft.net'],
  pubg: ['pubg.com', 'pubgmobile.com'],
  coursera: ['coursera.org'],
  udemy: ['udemy.com'],
};

// Brands where fuzzy edit-distance could collide with normal English words
const NO_FUZZY_BRANDS = new Set([
  'apple', 'signal', 'steam', 'chase', 'stripe', 'slack', 'notion',
  'wise', 'zoom', 'office', 'ledger', 'phantom', 'exodus', 'threads',
  'messenger', 'claude', 'gemini', 'blockchain', 'android', 'proton',
  'canva', 'figma', 'adobe', 'udemy', 'quora', 'twitch', 'reddit',
  'vercel', 'netlify', 'bykea', 'careem', 'zameen', 'daraz', 'temu',
  'shein', 'ebay', 'paypal', // paypal uses repeat/leet + len 6 handled separately
]);

// Distinctive multi-char brands safe to detect when concatenated inside a larger domain label
const SUBSTRING_BRANDS = new Set([
  'freelancer', 'upwork', 'fiverr', 'easypaisa', 'jazzcash', 'sadapay',
  'nayapay', 'payoneer', 'paypal', 'whatsapp', 'instagram', 'facebook',
  'linkedin', 'microsoft', 'youtube', 'google', 'netflix', 'binance',
  'coinbase', 'metamask', 'trustwallet', 'telegram', 'snapchat',
  'foodpanda', 'bankalfalah', 'meezanbank', 'alliedbank', 'habibbank',
  'askaribank', 'faysalbank', 'cloudflare', 'hostinger', 'godaddy',
  'wordpress', 'roblox', 'chatgpt', 'openai', 'github', 'shopify',
  'dropbox', 'spotify', 'twitter', 'outlook', 'hotmail', 'icloud',
  'aliexpress', 'alibaba', 'walmart', 'revolut', 'skrill',
  'westernunion', 'moneygram', 'cashapp', 'bybit', 'kucoin', 'kraken',
  'bitget', 'epicgames', 'playstation', 'valorant', 'riotgames',
  'minecraft', 'nintendo', 'coursera', 'digitalocean', 'supabase',
  'firebase', 'namecheap', 'pakwheels', 'steamcommunity', 'toptal',
  'behance', 'dribbble', 'mcbislamic', 'ubldigital',
]);

// Re-enable distance-1 fuzzy check for paypal (safe: 6 letters, no common word collisions)
NO_FUZZY_BRANDS.delete('paypal');

const LURE_KEYWORDS = [
  'login', 'signin', 'verify', 'verification', 'otp', 'password',
  'reset', 'secure', 'update', 'claim', 'prize', 'reward',
  'wallet', 'kyc', 'urgent', 'suspended', 'bonus', 'gift', 'unlock',
  'bank', 'refund', 'giveaway', 'confirm', 'account', 'auth', 'billing',
  'invoice', 'payment', 'security', 'recover', 'appeal', 'banned',
];

const REDIRECT_PARAM_NAMES = new Set([
  'next', 'redirect', 'redirect_uri', 'redirect_url', 'return',
  'return_to', 'returnurl', 'url', 'goto', 'continue', 'target',
  'dest', 'destination', 'redir', 'r', 'u', 'q', 'link',
]);

const UNICODE_CONFUSABLES = {
  // Cyrillic lookalikes
  'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y',
  'х': 'x', 'і': 'i', 'ї': 'i', 'ӏ': 'l', 'ј': 'j', 'ѕ': 's',
  'ԁ': 'd', 'ԛ': 'q', 'ԝ': 'w', 'һ': 'h', 'к': 'k', 'м': 'm',
  'т': 't', 'в': 'b', 'п': 'n', 'г': 'r',
  // Greek lookalikes
  'α': 'a', 'ε': 'e', 'ο': 'o', 'ρ': 'p', 'ν': 'v', 'τ': 't',
  'ι': 'i', 'κ': 'k', 'μ': 'm', 'χ': 'x', 'υ': 'u', 'β': 'b',
  // Latin accents common in spoofed domains
  'à': 'a', 'á': 'a', 'â': 'a', 'ã': 'a', 'ä': 'a', 'å': 'a',
  'è': 'e', 'é': 'e', 'ê': 'e', 'ë': 'e',
  'ì': 'i', 'í': 'i', 'î': 'i', 'ï': 'i', 'ı': 'i',
  'ò': 'o', 'ó': 'o', 'ô': 'o', 'õ': 'o', 'ö': 'o', 'ø': 'o',
  'ù': 'u', 'ú': 'u', 'û': 'u', 'ü': 'u',
  'ç': 'c', 'ñ': 'n', 'ý': 'y', 'ÿ': 'y', 'ß': 'ss',
};

function mapUnicodeAndLeet(str, includeDigraphs = false) {
  let out = '';
  for (const ch of String(str || '').toLowerCase()) {
    out += UNICODE_CONFUSABLES[ch] ?? ch;
  }
  out = out
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/8/g, 'b')
    .replace(/@/g, 'a')
    .replace(/\$/g, 's');

  if (includeDigraphs) {
    out = out.replace(/rn/g, 'm').replace(/vv/g, 'w').replace(/cl/g, 'd');
  }
  return out;
}

function mapUnicodeAndLeetAltI(str) {
  return mapUnicodeAndLeet(str, false).replace(/l/g, 'i');
}

function collapseRepeats(str) {
  return String(str || '').replace(/(.)\1+/g, '$1');
}

function damerauLevenshtein(a, b) {
  const al = a.length;
  const bl = b.length;
  if (al === 0) return bl;
  if (bl === 0) return al;
  if (Math.abs(al - bl) > 3) return 4;

  const dp = Array.from({ length: al + 1 }, () => new Array(bl + 1).fill(0));
  for (let i = 0; i <= al; i++) dp[i][0] = i;
  for (let j = 0; j <= bl; j++) dp[0][j] = j;

  for (let i = 1; i <= al; i++) {
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[al][bl];
}

function extractDomainParts(hostname) {
  const cleanHost = String(hostname || '').toLowerCase().replace(/\.$/, '');
  const parts = cleanHost.split('.').filter(Boolean);
  if (parts.length < 2) {
    return { tld: '', sld: parts[0] || '', registrable: cleanHost, subdomains: [] };
  }
  const lastTwo = `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
  if (parts.length >= 3 && MULTI_PART_TLDS.has(lastTwo)) {
    return {
      tld: lastTwo,
      sld: parts[parts.length - 3],
      registrable: `${parts[parts.length - 3]}.${lastTwo}`,
      subdomains: parts.slice(0, -3),
    };
  }
  return {
    tld: parts[parts.length - 1],
    sld: parts[parts.length - 2],
    registrable: lastTwo,
    subdomains: parts.slice(0, -2),
  };
}

function isOfficialDomain(hostname, allowedList) {
  return allowedList.some(
    (official) => hostname === official || hostname.endsWith(`.${official}`)
  );
}

function safeMultiDecode(value, maxPasses = 3) {
  let current = String(value || '');
  let passes = 0;
  for (let i = 0; i < maxPasses; i++) {
    let decoded;
    try {
      decoded = decodeURIComponent(current);
    } catch {
      break;
    }
    if (decoded === current) break;
    current = decoded;
    passes += 1;
  }
  return { decoded: current, passes };
}

function detectBrandImpersonation(rawHostname, parsedHostname) {
  const { sld, subdomains, registrable } = extractDomainParts(rawHostname);
  const { registrable: asciiRegistrable } = extractDomainParts(parsedHostname);
  const isSharedHost = SHARED_HOSTING_SUFFIXES.some(
    (suffix) => asciiRegistrable === suffix || parsedHostname.endsWith(`.${suffix}`)
  );

  const sldTokens = sld.split(/[-_]+/).filter(Boolean);
  const subTokens = subdomains.flatMap((s) => s.split(/[-_]+/)).filter(Boolean);
  const allTokens = [...new Set([...sldTokens, ...subTokens])].filter(
    (t) => t && t !== 'www' && t !== 'm' && t !== 'app' && t !== 'web'
  );

  // Check if the registrable domain itself legitimately belongs to a known brand
  let officialBrandMatched = null;
  for (const [brand, allowed] of Object.entries(BRAND_DOMAINS)) {
    if (!isSharedHost && isOfficialDomain(parsedHostname, allowed)) {
      officialBrandMatched = { brand, official: allowed[0] };
      break;
    }
  }

  let bestMatch = null;
  const setBest = (candidate) => {
    if (!bestMatch || candidate.priority > bestMatch.priority) {
      bestMatch = candidate;
    }
  };

  for (const [brand, allowed] of Object.entries(BRAND_DOMAINS)) {
    // Skip checking a brand against its own verified official domain
    if (isOfficialDomain(parsedHostname, allowed) && !isSharedHost) {
      continue;
    }
    // On shared hosting (e.g. vercel.app), skip flagging the host name itself
    if (isSharedHost && (brand === 'vercel' || brand === 'netlify' || brand === 'github' || brand === 'wordpress' || brand === 'firebase' || brand === 'notion')) {
      continue;
    }

    const official = allowed[0];
    const collapsedBrand = collapseRepeats(brand);
    const hasNonAsciiInHost = /[^\x00-\x7f]/.test(rawHostname);

    // 1. Token-level checks (exact, homoglyph/leet, repeat-collapse, fuzzy)
    for (const token of allTokens) {
      if (token.length < 3) continue;

      const isSubOnly = !sldTokens.includes(token);
      const tokenClean = mapUnicodeAndLeet(token, false);
      const tokenDigraph = mapUnicodeAndLeet(token, true);
      const tokenAltI = mapUnicodeAndLeetAltI(token);
      const tokenCollapsed = collapseRepeats(tokenClean);

      // Exact brand name on non-official domain
      if (token === brand) {
        setBest({
          brand,
          official,
          token,
          reason: isSharedHost
            ? `Uses "${brand}" on a free/shared hosting platform (${asciiRegistrable}) instead of official ${official}.`
            : isSubOnly
            ? `Uses "${brand}" in a subdomain to impersonate official ${official}.`
            : `Mentions "${brand}" in the domain name, but is NOT an official ${official} domain.`,
          score: isSharedHost ? 78 : 68,
          priority: 100,
        });
        continue;
      }

      // Unicode homograph or leetspeak/digraph exact match (e.g. frееlancer, paypa1, rnicrosoft)
      if (
        tokenClean === brand ||
        tokenDigraph === brand ||
        (brand.includes('i') && tokenAltI === brand.replace(/l/g, 'i'))
      ) {
        setBest({
          brand,
          official,
          token,
          reason: hasNonAsciiInHost
            ? `IDN homograph attack: "${token}" uses lookalike non-English letters to mimic "${brand}" (official: ${official}).`
            : `Lookalike spoofing detected: "${token}" swaps characters/digits to mimic "${brand}" (official: ${official}).`,
          score: hasNonAsciiInHost ? 82 : 76,
          priority: 98,
        });
        continue;
      }

      // Repeated/dropped letter skeleton match (e.g. freeelancer -> frelancer === freelancer -> frelancer)
      if (brand.length >= 5 && tokenCollapsed === collapsedBrand && token !== brand) {
        setBest({
          brand,
          official,
          token,
          reason: `Typosquatting detected: "${token}" adds or drops repeated letters to imitate "${brand}" (official: ${official}).`,
          score: 76,
          priority: 95,
        });
        continue;
      }

      // Fuzzy Damerau-Levenshtein match (catches swapped, missing, extra, or substituted letters)
      if (brand.length >= 6 && !NO_FUZZY_BRANDS.has(brand) && token.length >= 5) {
        const maxDist = brand.length >= 8 ? 2 : 1;
        const dist = damerauLevenshtein(tokenClean, brand);
        if (dist > 0 && dist <= maxDist) {
          setBest({
            brand,
            official,
            token,
            reason: `Typosquatting detected: "${token}" is only ${dist} letter edit${dist > 1 ? 's' : ''} away from "${brand}" (official: ${official}).`,
            score: dist === 1 ? 72 : 64,
            priority: 90 - dist * 5,
          });
        }
      }
    }

    // 2. Concatenated domain check (e.g. freeelancerlogin.com, easypaisaclaim.net)
    if (SUBSTRING_BRANDS.has(brand)) {
      const sldClean = mapUnicodeAndLeet(sld, false).replace(/[-_]/g, '');
      const sldCollapsed = collapseRepeats(sldClean);
      const subClean = subdomains.join('.').replace(/[-_]/g, '');
      const subCollapsed = collapseRepeats(mapUnicodeAndLeet(subClean, false));

      if (sldClean.includes(brand) || (brand.length >= 7 && sldCollapsed.includes(collapsedBrand))) {
        const isTypoConcat = !sldClean.includes(brand);
        setBest({
          brand,
          official,
          token: sld,
          reason: isTypoConcat
            ? `Domain "${sld}" embeds a misspelled form of "${brand}" (official: ${official}).`
            : `Domain "${sld}" embeds "${brand}" to imitate official ${official}.`,
          score: isTypoConcat ? 74 : 66,
          priority: isTypoConcat ? 82 : 85,
        });
      } else if (subCollapsed.includes(collapsedBrand) && isSharedHost) {
        setBest({
          brand,
          official,
          token: subdomains.join('.'),
          reason: `Subdomain embeds "${brand}" on shared host (${asciiRegistrable}) instead of official ${official}.`,
          score: 76,
          priority: 84,
        });
      }
    }
  }

  return {
    officialBrandMatched,
    impersonation: bestMatch,
    isSharedHost,
    registrable,
  };
}

function analyzeUrlHeuristics(rawInput) {
  const trimmed = String(rawInput || '').trim();
  const flags = [];
  let score = 0;

  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return {
      normalizedUrl: trimmed,
      hostname: '',
      score: 95,
      flags: ['Dangerous non-web URI scheme detected (possible script or payload link).'],
      valid: true,
      impersonation: null,
      officialBrandMatched: null,
    };
  }

  let candidate = trimmed;
  let protocolAssumed = false;
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
    protocolAssumed = true;
  }

  const rawHostMatch = candidate.match(/^https?:\/\/(?:[^@/?#]+@)?([^/?#:]+)/i);
  const rawHostname = rawHostMatch ? rawHostMatch[1].toLowerCase() : '';

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      normalizedUrl: trimmed,
      hostname: '',
      score: 0,
      flags: [],
      valid: false,
      impersonation: null,
      officialBrandMatched: null,
    };
  }

  const host = parsed.hostname.toLowerCase();
  const { tld, sld, subdomains } = extractDomainParts(host);
  const hostParts = host.split('.').filter(Boolean);
  const pathOnly = parsed.pathname.toLowerCase();
  const searchRaw = parsed.search || '';
  const isIpHost = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':');

  if (hostParts.length < 2 && !isIpHost) {
    return {
      normalizedUrl: trimmed,
      hostname: host,
      score: 0,
      flags: [],
      valid: false,
      impersonation: null,
      officialBrandMatched: null,
    };
  }

  const hasNonAsciiHost = /[^\x00-\x7f]/.test(rawHostname);
  const hasPunycode = host.includes('xn--');

  const brandCheck = detectBrandImpersonation(rawHostname || host, host);
  const isTrustedOfficial =
    Boolean(brandCheck.officialBrandMatched) &&
    !brandCheck.impersonation &&
    !hasNonAsciiHost &&
    !hasPunycode &&
    !isIpHost &&
    !trimmed.includes('@') &&
    (!parsed.port || ['80', '443'].includes(parsed.port)) &&
    (protocolAssumed || parsed.protocol === 'https:');

  if (brandCheck.impersonation) {
    score += brandCheck.impersonation.score;
    flags.push(brandCheck.impersonation.reason);

    // Extra flag for "brand.com.something-else.xyz" pattern
    const joinedSubs = subdomains.join('.');
    if (/(^|\.)(com|org|net|gov|edu|pk)(\.|$)/.test(joinedSubs)) {
      score += 12;
      flags.push('Contains deceptive fake TLD text (e.g. ".com.") inside a subdomain.');
    }
  }

  if (hasNonAsciiHost || hasPunycode) {
    score += 40;
    flags.push(
      'Hostname uses non-ASCII/Punycode ("xn--") characters, a common IDN homograph trick to imitate real sites.'
    );
  }

  // Flag triple consecutive identical letters in the domain name (e.g. "eee" in "freeelancer")
  const tripleMatch = sld.match(/([a-z])\1\1/i);
  if (tripleMatch && !isTrustedOfficial) {
    score += brandCheck.impersonation ? 15 : 26;
    flags.push(
      `Domain name contains unusual triple repeated letters ("${tripleMatch[0]}"), frequently seen in typosquatted domains.`
    );
  }

  if (!protocolAssumed && parsed.protocol === 'http:') {
    score += 18;
    flags.push('Uses unencrypted HTTP instead of HTTPS.');
  }

  if (trimmed.includes('@')) {
    score += 35;
    flags.push('Contains "@" symbol, often used to disguise the true destination website.');
  }

  if (isIpHost) {
    score += 35;
    flags.push('Uses a raw IP address instead of a legitimate domain name.');
  }

  if (SHORTENERS.has(host)) {
    score += 35;
    flags.push(`Uses a URL shortener (${host}), which hides the final destination link.`);
  }

  if (RISKY_TLDS.has(tld)) {
    score += 20;
    flags.push(`Uses a domain extension (.${tld}) frequently abused in phishing campaigns.`);
  }

  const hyphenCount = (host.match(/-/g) || []).length;
  if (hyphenCount >= 3 && !isTrustedOfficial) {
    score += 15;
    flags.push(`Domain contains many hyphens (${hyphenCount}), common in fake lookalike sites.`);
  }

  if (hostParts.length >= 4 && !isTrustedOfficial && !brandCheck.isSharedHost) {
    score += 15;
    flags.push('Uses deeply nested subdomains, sometimes used to disguise the real host.');
  }

  if (parsed.port && !['80', '443'].includes(parsed.port)) {
    score += 15;
    flags.push(`Uses a non-standard port (:${parsed.port}).`);
  }

  if (trimmed.length > 140 && !isTrustedOfficial) {
    score += 10;
    flags.push('Unusually long URL, which can obscure deceptive parameters.');
  }

  // Check double URL-encoding and external redirects in query parameters
  let hasExternalRedirect = false;
  let externalRedirectTarget = '';
  for (const [paramName, paramValue] of parsed.searchParams.entries()) {
    if (!REDIRECT_PARAM_NAMES.has(paramName.toLowerCase())) continue;
    const { decoded } = safeMultiDecode(paramValue, 3);
    const trimmedTarget = decoded.trim();
    if (/^https?:\/\//i.test(trimmedTarget) || /^\/\//.test(trimmedTarget)) {
      try {
        const redirUrl = new URL(
          trimmedTarget.startsWith('//') ? `https:${trimmedTarget}` : trimmedTarget
        );
        const targetReg = extractDomainParts(redirUrl.hostname).registrable;
        const currentReg = extractDomainParts(host).registrable;
        if (targetReg && currentReg && targetReg !== currentReg) {
          hasExternalRedirect = true;
          externalRedirectTarget = redirUrl.hostname;
          break;
        }
      } catch {
        // Ignore unparseable redirect target
      }
    }
  }

  if (hasExternalRedirect) {
    score += isTrustedOfficial ? 22 : 30;
    flags.push(
      `Contains a redirect parameter pointing to an external domain (${externalRedirectTarget}).`
    );
  }

  const hasDoubleEncoding = /%25[0-9a-f]{2}/i.test(searchRaw);
  if (hasDoubleEncoding && !isTrustedOfficial) {
    score += 12;
    flags.push('Uses double URL-encoding (%25...) in query parameters, sometimes used to mask redirects or paths.');
  }

  // Sensitive auth/lure keywords (skip penalizing verified official domains like real freelancer.com/login)
  if (!isTrustedOfficial) {
    const matchedKeywords = LURE_KEYWORDS.filter(
      (kw) => host.includes(kw) || pathOnly.includes(kw) || searchRaw.toLowerCase().includes(kw)
    );
    if (matchedKeywords.length >= 2) {
      score += Math.min(28, matchedKeywords.length * 9);
      flags.push(
        `Contains sensitive/urgent keywords: ${matchedKeywords.slice(0, 4).join(', ')}.`
      );
    } else if (matchedKeywords.length === 1) {
      score += 8;
      flags.push(`Contains sensitive action keyword: "${matchedKeywords[0]}".`);
    }
  }

  return {
    normalizedUrl: protocolAssumed ? parsed.href : trimmed,
    hostname: rawHostname || host,
    score: Math.min(98, score),
    flags,
    valid: true,
    impersonation: brandCheck.impersonation,
    officialBrandMatched: brandCheck.officialBrandMatched,
    isTrustedOfficial,
  };
}

function extractJsonObject(text = '') {
  const cleaned = String(text)
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('AI returned non-JSON output.');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

function normalizeResult(raw, fallbackScore = 0, fallbackFlags = [], targetType = 'url') {
  const numScore = Number(raw?.risk_score);
  const riskScore = Number.isFinite(numScore)
    ? Math.max(0, Math.min(100, Math.round(numScore)))
    : Math.max(0, Math.min(100, Math.round(fallbackScore)));

  let verdict = String(raw?.verdict || '').toUpperCase().trim();
  if (!['LOW RISK', 'SUSPICIOUS', 'HIGH RISK'].includes(verdict)) {
    verdict = riskScore >= 65 ? 'HIGH RISK' : riskScore >= 30 ? 'SUSPICIOUS' : 'LOW RISK';
  }

  let confidence = String(raw?.confidence || 'Medium').trim();
  if (!['Low', 'Medium', 'High'].includes(confidence)) {
    confidence = 'Medium';
  }

  const aiIndicators = Array.isArray(raw?.indicators)
    ? raw.indicators.map((i) => String(i).trim()).filter(Boolean)
    : [];

  const combined = [...new Set([...fallbackFlags, ...aiIndicators])].slice(0, 7);

  const defaultSummary =
    targetType === 'image'
      ? 'Visual indicator review completed. Always verify suspicious media independently.'
      : 'Passive URL structure and lookalike review completed without opening the link.';

  const defaultAction =
    riskScore >= 65
      ? 'Do NOT open this link, log in, enter OTPs, or send money. Verify the website by typing its official address manually.'
      : riskScore >= 30
      ? 'Proceed cautiously. Verify the exact domain spelling and confirm with the sender through an official channel before clicking.'
      : 'No strong phishing or lookalike patterns appeared in this check, though you should still stay cautious with unexpected messages.';

  return {
    risk_score: riskScore,
    verdict,
    confidence,
    summary: String(raw?.summary || defaultSummary).trim(),
    indicators: combined,
    recommended_action: String(raw?.recommended_action || defaultAction).trim(),
  };
}

async function callGemini(apiKey, model, parts) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || `Gemini HTTP ${response.status}`);
  }
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty Gemini response');
  return text;
}

async function callGroq(groqKey, model, prompt) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${groqKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || `Groq HTTP ${response.status}`);
  }
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('Empty Groq response');
  return text;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { mode } = body;

    const rawKeys = [
      ...(process.env.GEMINI_API_KEYS || '').split(','),
      process.env.GEMINI_API_KEY || '',
    ]
      .map((k) => k.trim())
      .filter(Boolean);
    const uniqueGeminiKeys = [...new Set(rawKeys)];

    // ---------- MODE 1: URL / PHISHING CHECK ----------
    if (mode === 'url') {
      const urlInput = String(body.url || '').trim();
      const context = String(body.context || '').trim().slice(0, 400);

      if (!urlInput) {
        return res.status(400).json({ error: 'Please enter a link (URL) to scan.' });
      }
      if (urlInput.length > 2000) {
        return res.status(400).json({ error: 'URL is too long.' });
      }

      const heuristics = analyzeUrlHeuristics(urlInput);
      if (!heuristics.valid) {
        return res.status(400).json({
          error: 'Please enter a valid web link (for example: https://example.com).',
        });
      }

      // Spell out the hostname character-by-character so LLMs don't miss extra/swapped letters
      const spelledHost = heuristics.hostname
        ? heuristics.hostname.split('').join(' ')
        : 'N/A';

      const prompt = `You are a cybersecurity phishing analyst for Aegis Haven (a youth digital safety platform).
Analyze this URL PASSIVELY (you cannot browse it). Carefully check EVERY SINGLE CHARACTER of the domain name for typosquatting (extra letters, missing letters, swapped letters, digits like 0/1, "rn" for "m", repeated letters like "eee").

Do NOT assume a misspelled lookalike domain is legitimate!
Return ONLY a valid JSON object matching this exact schema:
{
  "risk_score": 0,
  "verdict": "LOW RISK" | "SUSPICIOUS" | "HIGH RISK",
  "confidence": "Low" | "Medium" | "High",
  "summary": "2 concise sentences in clear English explaining what stands out (explicitly name the typo/brand impersonation if present).",
  "indicators": ["up to 4 concise specific observations"],
  "recommended_action": "1-2 clear, safe next steps for the user."
}

URL Submitted: ${heuristics.normalizedUrl}
Parsed Hostname: ${heuristics.hostname || 'N/A'}
Hostname Character-by-Character: ${spelledHost}
Verified Official Brand Match: ${heuristics.isTrustedOfficial ? heuristics.officialBrandMatched.official : 'NO'}
Detected Lookalike Impersonation: ${heuristics.impersonation ? `${heuristics.impersonation.reason}` : 'None by local dictionary'}
Pre-computed Heuristic Score (minimum floor): ${heuristics.score}/100
Pre-computed Structural Flags: ${heuristics.flags.length ? heuristics.flags.join(' | ') : 'None'}
Optional User Context (where they received it): ${context || 'Not provided'}`;

      const geminiModels = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
      for (const key of uniqueGeminiKeys) {
        for (const model of geminiModels) {
          try {
            const raw = await callGemini(key, model, [{ text: prompt }]);
            const parsedJson = extractJsonObject(raw);
            const blendedScore = Math.max(
              heuristics.score,
              Number(parsedJson?.risk_score) || 0
            );
            const enforcedVerdict =
              blendedScore >= 65
                ? 'HIGH RISK'
                : blendedScore >= 30
                ? 'SUSPICIOUS'
                : 'LOW RISK';
            const result = normalizeResult(
              {
                ...parsedJson,
                risk_score: blendedScore,
                verdict: enforcedVerdict,
                confidence: heuristics.impersonation ? 'High' : parsedJson?.confidence,
              },
              heuristics.score,
              heuristics.flags,
              'url'
            );
            return res.status(200).json({
              ...result,
              target: heuristics.normalizedUrl,
              ai_used: true,
              provider: `gemini:${model}`,
            });
          } catch {
            // Try next key/model
          }
        }
      }

      const groqKey = (process.env.GROQ_API_KEY || '').trim();
      if (groqKey) {
        const groqModels = ['openai/gpt-oss-20b', 'meta-llama/llama-4-scout-17b-16e-instruct'];
        for (const model of groqModels) {
          try {
            const raw = await callGroq(groqKey, model, prompt);
            const parsedJson = extractJsonObject(raw);
            const blendedScore = Math.max(
              heuristics.score,
              Number(parsedJson?.risk_score) || 0
            );
            const enforcedVerdict =
              blendedScore >= 65
                ? 'HIGH RISK'
                : blendedScore >= 30
                ? 'SUSPICIOUS'
                : 'LOW RISK';
            const result = normalizeResult(
              {
                ...parsedJson,
                risk_score: blendedScore,
                verdict: enforcedVerdict,
                confidence: heuristics.impersonation ? 'High' : parsedJson?.confidence,
              },
              heuristics.score,
              heuristics.flags,
              'url'
            );
            return res.status(200).json({
              ...result,
              target: heuristics.normalizedUrl,
              ai_used: true,
              provider: `groq:${model}`,
            });
          } catch {
            // Try next model
          }
        }
      }

      // Passive heuristic-only fallback
      const fallbackResult = normalizeResult(
        {
          risk_score: heuristics.score,
          confidence: heuristics.impersonation ? 'High' : 'Low',
          summary: heuristics.flags.length
            ? 'Structural and lookalike checks found patterns commonly used in deceptive or phishing links. AI deep review was temporarily unavailable.'
            : 'No obvious structural phishing or lookalike markers appeared. AI deep review was temporarily unavailable, so still verify unknown senders independently.',
        },
        heuristics.score,
        heuristics.flags,
        'url'
      );

      return res.status(200).json({
        ...fallbackResult,
        target: heuristics.normalizedUrl,
        ai_used: false,
        provider: 'heuristics-only',
      });
    }

    // ---------- MODE 2: IMAGE / DEEPFAKE & SCAM CHECK ----------
    if (mode === 'image') {
      const imageData = String(body.image_data || '');
      const context = String(body.context || '').trim().slice(0, 400);

      const match = imageData.match(
        /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/
      );
      if (!match) {
        return res.status(400).json({
          error: 'Please upload a valid JPG, PNG, or WebP image.',
        });
      }

      const mimeType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
      const base64Clean = match[2].replace(/\s+/g, '');
      const approxBytes = base64Clean.length * 0.75;
      if (approxBytes > 4 * 1024 * 1024) {
        return res.status(400).json({
          error: 'Image is too large after compression. Please try a smaller image.',
        });
      }

      if (uniqueGeminiKeys.length === 0) {
        return res.status(500).json({
          error: 'No Gemini API keys configured for image inspection.',
        });
      }

      const prompt = `You are a digital media safety and scam-verification assistant for Aegis Haven (a youth safety platform).
Inspect the attached image carefully for:
1. Visible clues of AI generation, deepfake face-swap, or photo manipulation (unnatural lighting/shadows, distorted hands/eyes/teeth/ears, warped background lines/text, inconsistent skin texture, cut-out edges).
2. Signs of online scam, phishing, fake payment receipt, impersonation, or extortion/threat screenshot (mismatched fonts, edited amounts/dates, suspicious URLs, urgency/OTP demands, intimidation).

HONESTY RULES:
- Visual AI checks cannot prove with certainty whether a photo is real or AI-generated. Be candid about uncertainty, especially for low-resolution or heavily compressed images.
- If the image is a normal everyday screenshot/photo with no clear manipulation or scam indicators, keep risk_score low (0-25) and verdict "LOW RISK".

Return ONLY a valid JSON object matching this exact schema:
{
  "risk_score": 0,
  "verdict": "LOW RISK" | "SUSPICIOUS" | "HIGH RISK",
  "confidence": "Low" | "Medium" | "High",
  "summary": "2-3 clear sentences describing what you actually see and your manipulation/scam assessment.",
  "indicators": ["up to 5 concrete visual clues observed, or clear note that no strong red flags appeared"],
  "recommended_action": "1-2 practical safety recommendations (e.g. reverse image search, verify via trusted channel, preserve original file as evidence)."
}

Optional User Context: ${context || 'Not provided'}`;

      const parts = [
        { text: prompt },
        { inlineData: { mimeType, data: base64Clean } },
      ];

      const errors = [];
      const visionModels = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
      for (const key of uniqueGeminiKeys) {
        for (const model of visionModels) {
          try {
            const raw = await callGemini(key, model, parts);
            const parsedJson = extractJsonObject(raw);
            const result = normalizeResult(parsedJson, 0, [], 'image');
            return res.status(200).json({
              ...result,
              ai_used: true,
              provider: `gemini:${model}`,
            });
          } catch (err) {
            errors.push(`Gemini(${model}): ${err.message}`);
          }
        }
      }

      return res.status(502).json({
        error: `Image analysis temporarily unavailable. ${errors[0] || ''}`.trim(),
      });
    }

    return res.status(400).json({ error: 'Invalid scan mode. Use "url" or "image".' });
  } catch {
    return res.status(500).json({ error: 'Failed to complete safety scan.' });
  }
}