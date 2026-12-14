import { createHmac, timingSafeEqual } from 'node:crypto';

export function readSignedManagementToken(token, secret, roles) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 2 || !parts[0] || !parts[1] || !secret) return null;
    const [payload, signature] = parts;
    const expected = Buffer.from(createHmac('sha256', secret).update(payload).digest('base64url'));
    const actual = Buffer.from(signature);
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data || !Object.hasOwn(roles, data.profileId) || data.rol !== roles[data.profileId] ||
        typeof data.uid !== 'string' || !data.uid || !Number.isSafeInteger(data.sessionVersion) ||
        data.sessionVersion < 0 || !Number.isSafeInteger(data.exp) || data.exp <= Math.floor(Date.now()/1000)) return null;
    return data;
  } catch { return null; }
}

export function readManagementCookie(req, secret, roles) {
  try {
    const prefix = 'cdra_gestion_session=';
    const raw = String(req.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith(prefix));
    return raw ? readSignedManagementToken(decodeURIComponent(raw.slice(prefix.length)), secret, roles) : null;
  } catch { return null; }
}
