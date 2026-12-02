// 사용법:
//   node tools/crypt.mjs encrypt <비밀번호> [private/data.json] [data.enc]
//   node tools/crypt.mjs decrypt <비밀번호> [data.enc] [private/data.json]
// 같은 salt를 계속 써서, 아이들 휴대폰에 저장된 열쇠가 그대로 동작하게 해요.
import fs from 'fs';
const [,, mode, pw, a, b] = process.argv;
if (!mode || !pw) { console.error('usage: node tools/crypt.mjs encrypt|decrypt <password> [in] [out]'); process.exit(1); }
const ITER = 310000, enc = new TextEncoder();
const b64e = u => Buffer.from(u).toString('base64'), b64d = s => new Uint8Array(Buffer.from(s, 'base64'));
async function key(salt, iter) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
if (mode === 'encrypt') {
  const inF = a || 'private/data.json', outF = b || 'data.enc';
  const plain = JSON.stringify(JSON.parse(fs.readFileSync(inF, 'utf8')));
  let salt, iter = ITER;
  if (fs.existsSync(outF)) { const old = JSON.parse(fs.readFileSync(outF, 'utf8')); salt = b64d(old.salt); iter = old.iter; }
  else salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(salt, iter), enc.encode(plain));
  fs.writeFileSync(outF, JSON.stringify({ v: 1, salt: b64e(salt), iter, iv: b64e(iv), ct: b64e(new Uint8Array(ct)) }));
  console.log('encrypted ->', outF);
} else if (mode === 'decrypt') {
  const inF = a || 'data.enc', outF = b || 'private/data.json';
  const e = JSON.parse(fs.readFileSync(inF, 'utf8'));
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(e.iv) }, await key(b64d(e.salt), e.iter), b64d(e.ct));
  fs.mkdirSync(outF.split('/').slice(0, -1).join('/') || '.', { recursive: true });
  fs.writeFileSync(outF, JSON.stringify(JSON.parse(new TextDecoder().decode(pt)), null, 1));
  console.log('decrypted ->', outF);
}
