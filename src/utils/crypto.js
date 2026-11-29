/**
 * Client-Side AES-256-GCM Transparent Decryptor
 * 
 * Works seamlessly with Web Crypto API.
 * Ensures the dashboard always renders clean numbers and plaintext even if the 
 * remote backend returns raw encrypted strings ('enc:v1:...').
 */

const RAW_KEY = 'expense_max_aes256_super_secure_vault_key_2026_gokul';
const PREFIX = 'enc:v1:';

const NUMERIC_KEYS = new Set([
  'amount',
  'balance',
  'original_amount',
  'amount_repaid',
  'remaining_amount',
  'total_amount',
  'my_share',
  'share_amount',
  'amount_paid',
  'previous_credit',
  'burn_rate',
  'total_spent',
  'total_earned',
  'total_income',
  'total_expense',
  'net_savings',
  'total_balance',
  'available_balance',
  'vault_balance',
  'totalLent',
  'totalRecovered',
  'totalPending',
  'totalBorrowed',
  'totalBorrowRepaid',
  'totalBorrowPending',
]);

let cachedCryptoKey = null;

async function getCryptoKey() {
  if (cachedCryptoKey) return cachedCryptoKey;
  const enc = new TextEncoder();
  const keyBytes = enc.encode(RAW_KEY);
  const keyHash = await window.crypto.subtle.digest('SHA-256', keyBytes);
  cachedCryptoKey = await window.crypto.subtle.importKey(
    'raw',
    keyHash,
    { name: 'AES-GCM' },
    false,
    ['decrypt']
  );
  return cachedCryptoKey;
}

/**
 * Decrypts a single ciphertext string formatted as:
 * enc:v1:<iv_hex>:<authTag_hex>:<ciphertext_hex>
 */
export async function decryptValue(val) {
  if (typeof val !== 'string' || !val.startsWith(PREFIX)) {
    return val;
  }

  try {
    const key = await getCryptoKey();
    const payload = val.slice(PREFIX.length);
    const parts = payload.split(':');
    if (parts.length !== 3) return val;

    const [ivHex, tagHex, cipherHex] = parts;

    const iv = new Uint8Array(ivHex.match(/.{1,2}/g).map((b) => parseInt(b, 16)));
    const tag = new Uint8Array(tagHex.match(/.{1,2}/g).map((b) => parseInt(b, 16)));
    const cipher = cipherHex ? new Uint8Array(cipherHex.match(/.{1,2}/g).map((b) => parseInt(b, 16))) : new Uint8Array(0);

    // WebCrypto AES-GCM expects cipher + tag combined
    const combined = new Uint8Array(cipher.length + tag.length);
    combined.set(cipher);
    combined.set(tag, cipher.length);

    const decryptedBuffer = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv, tagLength: 128 },
      key,
      combined
    );

    return new TextDecoder().decode(decryptedBuffer);
  } catch (err) {
    console.warn('Frontend decryption notice:', err.message);
    return val;
  }
}

/**
 * Recursively inspects and decrypts all encrypted fields in an object or array
 */
export async function deepDecrypt(obj, parentKey = null) {
  if (obj === null || obj === undefined) return obj;

  if (typeof obj === 'string') {
    let resolved = obj;
    if (obj.startsWith(PREFIX)) {
      resolved = await decryptValue(obj);
    }
    // If the key indicates this is a financial numeric field, parse to float
    if (parentKey && (NUMERIC_KEYS.has(parentKey) || parentKey.endsWith('_amount') || parentKey.endsWith('_balance'))) {
      const num = parseFloat(resolved);
      return isNaN(num) ? 0 : num;
    }
    return resolved;
  }

  if (typeof obj === 'number') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return Promise.all(obj.map((item) => deepDecrypt(item, parentKey)));
  }

  if (typeof obj === 'object') {
    const newObj = {};
    for (const [k, v] of Object.entries(obj)) {
      newObj[k] = await deepDecrypt(v, k);
    }
    return newObj;
  }

  return obj;
}
