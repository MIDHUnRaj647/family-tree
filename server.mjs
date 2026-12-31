import { createServer } from 'node:http';
import { createHash, createHmac, createSign, randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { isIP } from 'node:net';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gzip, gzipSync } from 'node:zlib';
import { createDatabase } from './db.mjs';

const env = process.env;
const port = Number(env.PORT || 3000);
const host = env.HOST || (env.RENDER ? '0.0.0.0' : '127.0.0.1');
const origin = new URL(env.APP_ORIGIN || env.RENDER_EXTERNAL_URL || 'http://localhost:' + port).origin;
const production = env.NODE_ENV === 'production';
const trustedProxy = env.TRUSTED_PROXY_IP || '';
if (trustedProxy && !isIP(trustedProxy)) throw new Error('TRUSTED_PROXY_IP must be a single IP address.');
const trustRenderProxy = Boolean(env.RENDER) || env.TRUST_PROXY === 'true';
const proxyHops = Math.max(1, Number.parseInt(env.TRUST_PROXY_HOPS || '1', 10) || 1);
function clientIp(req) {
  const peer = req.socket?.remoteAddress || 'unknown';
  const trustForwarded = (trustedProxy && peer === trustedProxy) || (!trustedProxy && trustRenderProxy);
  if (!trustForwarded) return peer;
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    const chain = xff.split(',').map(part => part.trim()).filter(part => isIP(part));
    if (chain.length) return chain[Math.max(0, chain.length - proxyHops)];
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && isIP(realIp.trim())) return realIp.trim();
  return peer;
}
const emailEnabled = Boolean(env.RESEND_API_KEY && env.MAIL_FROM);
const supportEmail = env.SUPPORT_EMAIL || 'dhegodcoder@gmail.com';
const publicSupportEmail = env.PUBLIC_SUPPORT_EMAIL || 'dhegodcoder@gmail.com';
const razorpayPackEnabled = Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
const razorpaySubEnabled = Boolean(razorpayPackEnabled && env.RAZORPAY_PREMIUM_PLAN_ID);
const stripeSubEnabled = Boolean(env.STRIPE_SECRET_KEY && env.STRIPE_PRICE_ID && env.STRIPE_WEBHOOK_SECRET);
const stripePackEnabled = Boolean(env.STRIPE_SECRET_KEY && env.STRIPE_PACK_PRICE_ID && env.STRIPE_WEBHOOK_SECRET);
const billingEnabled = razorpaySubEnabled || stripeSubEnabled;
const packBillingEnabled = razorpayPackEnabled || stripePackEnabled;
const playPackageName = env.GOOGLE_PLAY_PACKAGE_NAME || 'com.aalayam.familytree';
const playPackProductId = env.PLAY_PACK_PRODUCT_ID || 'aalayam_heritage_pack';
const playPremiumProductId = env.PLAY_PREMIUM_PRODUCT_ID || 'aalayam_premium';
const playServiceAccount = (() => {
  const rawJson = (env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON || '').trim();
  if (!rawJson) return null;
  try {
    const parsed = JSON.parse(rawJson.startsWith('{') ? rawJson : Buffer.from(rawJson, 'base64').toString('utf8'));
    return parsed?.client_email && parsed?.private_key ? parsed : null;
  } catch (error) {
    console.warn('Invalid GOOGLE_PLAY_SERVICE_ACCOUNT_JSON:', error.message);
    return null;
  }
})();
const playBilling = {
  enabled: Boolean(playServiceAccount),
  packProductId: playPackProductId,
  premiumProductId: playPremiumProductId
};
const googleEnabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
if (production && !origin.startsWith('https:')) {
  throw new Error('Production requires an HTTPS APP_ORIGIN (or RENDER_EXTERNAL_URL).');
}
if (production && !emailEnabled) {
  console.warn('Notice: RESEND_API_KEY / MAIL_FROM not set; email verification is disabled until configured.');
}
const limits = {
  trees: Number(env.FREE_TREE_LIMIT || 1),
  members: Number(env.FREE_MEMBER_LIMIT || 50),
  photos: Number(env.FREE_PHOTO_LIMIT || 10),
  packTrees: Number(env.PACK_TREE_LIMIT || 5),
  packMembers: Number(env.PACK_MEMBER_LIMIT || 100),
  packPhotos: Number(env.PACK_PHOTO_LIMIT || 50),
  packMemories: Number(env.PACK_MEMORY_LIMIT || 50)
};
if (Object.values(limits).some(value => !Number.isSafeInteger(value) || value < 1)) throw new Error('Invalid plan limits.');
const allowedOrigins = new Set([
  origin,
  ...(env.CORS_ORIGINS
    ? env.CORS_ORIGINS.split(',').map(item => item.trim()).filter(Boolean)
    : ['https://localhost', 'http://localhost', 'capacitor://localhost'])
]);
const ads = {
  enabled: env.ADS_ENABLED !== 'false',
  interstitialsEnabled: env.ADMOB_INTERSTITIALS === 'true',
  admobBannerId: env.ADMOB_BANNER_ID || 'ca-app-pub-3940256099942544/6300978111',
  admobInterstitialId: env.ADMOB_INTERSTITIAL_ID || 'ca-app-pub-3940256099942544/1033173712',
  admobTesting: env.ADMOB_TESTING ? env.ADMOB_TESTING === 'true' : !production,
  adsenseClient: env.ADSENSE_CLIENT || '',
  adsenseSlot: env.ADSENSE_SLOT || ''
};
const publicDir = fileURLToPath(new URL('./public/', import.meta.url));
const db = await createDatabase(env);
const get = (sql, ...params) => db.get(sql, ...params);
const all = (sql, ...params) => db.all(sql, ...params);
const run = (sql, ...params) => db.run(sql, ...params);
const transaction = callback => db.transaction(callback);
const clean = async () => {
  try {
    for (const table of ['sessions', 'tokens', 'rate_limits', 'email_otps', 'tree_invites', 'claim_links']) {
      await run('DELETE FROM ' + table + ' WHERE expires < ?', Date.now());
    }
  } catch (error) {
    console.error('Cleanup:', error.message);
  }
};
await clean();
setInterval(clean, 3600000).unref();
const derive = promisify(scrypt);
const hash = value => createHash('sha256').update(value).digest('hex');
async function passwordHash(password, salt = randomBytes(16).toString('hex')) {
  const key = await derive(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 67108864 });
  return salt + '.' + key.toString('hex');
}
const dummyPassword = await passwordHash(randomUUID());
const equal = (a, b) => a.length === b.length && timingSafeEqual(a, b);
const cookies = req => Object.fromEntries(
  (req.headers.cookie || '').split(';').map(item => {
    const idx = item.indexOf('=');
    return idx === -1 ? [item.trim(), ''] : [item.slice(0, idx).trim(), item.slice(idx + 1).trim()];
  }).filter(([k]) => k)
);
const cookieName = origin.startsWith('https:') ? '__Host-kinfolk' : 'kinfolk';
const cookie = (res, value, age, reqOrigin = '') => {
  const crossOrigin = Boolean(reqOrigin && reqOrigin !== origin && origin.startsWith('https:'));
  const sameSite = crossOrigin ? 'None' : 'Lax';
  res.setHeader('Set-Cookie', cookieName + '=' + value +
    '; Path=/; HttpOnly; SameSite=' + sameSite + '; Max-Age=' + age + (origin.startsWith('https:') ? '; Secure' : ''));
};
async function signIn(res, userId, reqOrigin = '') {
  const token = randomBytes(32).toString('base64url');
  const age = 30 * 86400;
  await run('INSERT INTO sessions (token, user_id, expires) VALUES (?, ?, ?)', hash(token), userId, Date.now() + age * 1000);
  cookie(res, token, age, reqOrigin);
  return token;
}
const compressGzip = promisify(gzip);
const acceptsGzip = req => /\bgzip\b/i.test(req?.headers?.['accept-encoding'] || '');
function varyHeader(res, token) {
  const prev = String(res.getHeader('Vary') || '').split(',').map(v => v.trim()).filter(Boolean);
  if (!prev.includes(token)) prev.push(token);
  return prev.join(', ');
}
function matchesEtag(req, etag) {
  const header = req.headers['if-none-match'];
  return typeof header === 'string' && header.split(',').some(tag => tag.trim() === etag || tag.trim() === '*');
}
function fail(status, message) { throw Object.assign(new Error(message), { status }); }
function send(res, value, status = 200) {
  const rawJson = Buffer.from(JSON.stringify(value));
  const useGzip = res._acceptGzip && rawJson.length >= 512;
  const bodyBuf = useGzip ? gzipSync(rawJson) : rawJson;
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': bodyBuf.length
  };
  if (useGzip) {
    headers['Content-Encoding'] = 'gzip';
    headers.Vary = varyHeader(res, 'Accept-Encoding');
  }
  res.writeHead(status, headers);
  res.end(bodyBuf);
}
async function raw(req, max) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > max) { req.resume(); fail(413, 'This upload is too large.'); }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
async function body(req) {
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) fail(415, 'Send JSON.');
  const input = await raw(req, 32_768);
  try {
    const data = JSON.parse(input);
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
  } catch {}
  fail(400, 'Invalid request.');
}
function field(value, max, required = false) {
  const text = typeof value === 'string' ? value.trim() : '';
  if ((required && !text) || text.length > max) fail(400, 'Enter the required fields within the character limits.');
  return text;
}
function emailAddress(value) {
  const email = field(value, 254, true).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400, 'Enter a valid email address.');
  return email;
}
function newPassword(value) {
  if (typeof value !== 'string' || value.length < 12 || value.length > 128) fail(400, 'Use 12 to 128 characters for your password.');
  return value;
}
async function throttle(key, cap, minutes) {
  const now = Date.now();
  const record = await get(`INSERT INTO rate_limits (key, hits, expires) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET
    hits = CASE WHEN rate_limits.expires < ? THEN 1 ELSE rate_limits.hits + 1 END,
    expires = CASE WHEN rate_limits.expires < ? THEN excluded.expires ELSE rate_limits.expires END RETURNING hits`,
  key, now + minutes * 60000, now, now);
  if (record.hits > cap) fail(429, 'Too many attempts. Try again in a few minutes.');
}
function profile(user) {
  const plan = user.plan || 'free';
  const cycle = user.billing_cycle === 'yearly' ? 'yearly' : 'monthly';
  const amount = user.billing_amount ? Number(user.billing_amount) : (cycle === 'yearly' ? 499 : 99);
  const startedAt = user.plan_updated_at
    ? Number(user.plan_updated_at)
    : (plan === 'premium' && user.created_at ? Number(user.created_at) : null);
  let renewsAt = user.plan_renews_at ? Number(user.plan_renews_at) : null;
  if (plan === 'premium' && !renewsAt) {
    const periodMs = (cycle === 'yearly' ? 365 : 30) * 86_400_000;
    const base = startedAt || Date.now();
    const now = Date.now();
    const periodsElapsed = base <= now ? Math.floor((now - base) / periodMs) + 1 : 1;
    renewsAt = base + periodsElapsed * periodMs;
  }
  const paymentMethod = user.stripe_customer
    ? 'Card (Stripe)'
    : user.razorpay_subscription_id
      ? 'Razorpay (UPI / Card)'
      : 'Google Play / Subscription';
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    plan,
    hasPack: Boolean(user.has_pack),
    canManageBilling: Boolean(user.stripe_customer),
    planUpdatedAt: startedAt,
    planRenewsAt: renewsAt,
    planCycle: cycle,
    planAmount: amount,
    planPaymentMethod: paymentMethod
  };
}
function defaultNameFromEmail(email) {
  const local = email.split('@')[0].split('+')[0];
  const formatted = local.replace(/[._-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!formatted) return 'Aalayam Member';
  return formatted.slice(0, 100).replace(/\b\w/g, c => c.toUpperCase());
}
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
async function sendEmail({ to, subject, text, html, replyTo }) {
  if (!emailEnabled) fail(503, 'Email delivery is not configured in this environment.');
  const payload = {
    from: env.MAIL_FROM,
    to: Array.isArray(to) ? to : [to],
    subject,
    text,
    ...(html ? { html } : {}),
    ...(replyTo ? { reply_to: replyTo } : {})
  };
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error('Email provider returned ' + response.status + (detail ? ': ' + detail : ''));
  }
}
async function emailLink(user, kind) {
  if (!emailEnabled) return;
  const token = randomBytes(32).toString('base64url');
  const expires = Date.now() + (kind === 'verify' ? 86400000 : 3600000);
  await run(
    'INSERT INTO tokens (token, user_id, kind, expires) VALUES (?, ?, ?, ?) ON CONFLICT (user_id, kind) DO UPDATE SET token = excluded.token, expires = excluded.expires',
    hash(token), user.id, kind, expires
  );
  const url = origin + '/#' + kind + '=' + token;
  const subject = kind === 'verify' ? 'Verify your Aalayam email' : 'Reset your Aalayam password';
  await sendEmail({ to: user.email, subject, text: subject + ' using this link: ' + url });
}
async function sendOtpEmail(email, code) {
  const subject = code + ' is your Aalayam verification code';
  const text = 'Use this 6-digit code to sign in to Aalayam: ' + code + '\n\nThis code expires in 10 minutes. If you did not request it, you can safely ignore this email.';
  const html = '<div style="font-family:system-ui,-apple-system,sans-serif;max-width:460px;margin:0 auto;padding:24px;color:#1d241e;background:#f7f8f3;border-radius:14px">' +
    '<h2 style="margin:0 0 8px;font-size:20px;color:#1f3d28">Aalayam.</h2>' +
    '<p style="margin:0 0 18px;font-size:15px;line-height:1.5">Enter this 6-digit code to continue to your family tree:</p>' +
    '<div style="font-size:30px;font-weight:700;letter-spacing:8px;padding:14px 18px;background:#ffffff;border:1px solid #d7ded4;border-radius:10px;text-align:center;color:#1f3d28">' + escapeHtml(code) + '</div>' +
    '<p style="margin:16px 0 0;font-size:13px;color:#5b665d">This code expires in 10 minutes. If you did not request it, you can safely ignore this email.</p>' +
    '</div>';
  await sendEmail({ to: email, subject, text, html });
}
async function deliver(user, kind) {
  try { await emailLink(user, kind); } catch (error) { console.error('Email delivery:', error.message); }
}
async function googleAuth(req, res, url, subresource) {
  if (!googleEnabled) {
    res.writeHead(302, { Location: origin + '/#google-unavailable' });
    return res.end();
  }
  const redirectUri = origin + '/api/auth/google/callback';
  if (!subresource) {
    const stateToken = randomBytes(24).toString('base64url');
    res.setHeader('Set-Cookie', 'kinfolk_gstate=' + stateToken + '; Path=/api/auth/google; HttpOnly; SameSite=Lax; Max-Age=600' + (origin.startsWith('https:') ? '; Secure' : ''));
    const params = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state: stateToken,
      prompt: 'select_account'
    });
    res.writeHead(302, { Location: 'https://accounts.google.com/o/oauth2/v2/auth?' + params });
    return res.end();
  }
  if (subresource === 'callback') {
    const code = url.searchParams.get('code') || '';
    const stateParam = url.searchParams.get('state') || '';
    const savedState = cookies(req).kinfolk_gstate || '';
    res.setHeader('Set-Cookie', 'kinfolk_gstate=; Path=/api/auth/google; HttpOnly; SameSite=Lax; Max-Age=0');
    if (!code || !stateParam || !savedState || !equal(Buffer.from(stateParam), Buffer.from(savedState))) {
      res.writeHead(302, { Location: origin + '/#google-error' });
      return res.end();
    }
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      }),
      signal: AbortSignal.timeout(10_000)
    });
    if (!tokenRes.ok) {
      res.writeHead(302, { Location: origin + '/#google-error' });
      return res.end();
    }
    const tokenData = await tokenRes.json();
    const userRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: 'Bearer ' + tokenData.access_token },
      signal: AbortSignal.timeout(10_000)
    });
    if (!userRes.ok) {
      res.writeHead(302, { Location: origin + '/#google-error' });
      return res.end();
    }
    const info = await userRes.json();
    const email = (info.email || '').trim().toLowerCase();
    const googleId = String(info.sub || '');
    const name = field(info.name || email.split('@')[0] || 'Kinfolk Member', 100, true);
    if (!email || !googleId || !info.email_verified) {
      res.writeHead(302, { Location: origin + '/#google-error' });
      return res.end();
    }
    let account = await get('SELECT * FROM users WHERE google_id = ? OR email = ?', googleId, email);
    if (!account) {
      const id = randomUUID();
      const pw = await passwordHash(randomUUID());
      await run(
        'INSERT INTO users (id, email, name, password, verified, google_id) VALUES (?, ?, ?, ?, 1, ?)',
        id, email, name, pw, googleId
      );
      account = { id };
    } else if (!account.google_id) {
      await run('UPDATE users SET google_id = ?, verified = 1 WHERE id = ?', googleId, account.id);
    }
    await signIn(res, account.id);
    res.writeHead(302, { Location: origin + '/' });
    return res.end();
  }
  fail(404, 'Page not found.');
}
async function auth(req, res, action, user, sessionHash) {
  if (req.method !== 'POST') fail(405, 'Method not allowed.');
  const reqOrigin = req.headers.origin || '';
  const wantsBearer = req.headers['x-session-mode'] === 'bearer';
  if (action === 'logout') {
    if (sessionHash) await run('DELETE FROM sessions WHERE token = ?', sessionHash);
    cookie(res, '', 0, reqOrigin);
    return send(res, {});
  }
  const ip = clientIp(req);
  await throttle('auth:' + ip, 60, 15);
  const input = await body(req);
  if (action === 'verify' || action === 'reset') {
    const digest = hash(field(input.token, 128, true));
    const record = await get('SELECT * FROM tokens WHERE token = ? AND kind = ? AND expires >= ?', digest, action, Date.now());
    if (!record) fail(400, 'This link has expired or was already used. Request a new one.');
    const changedPassword = action === 'reset' ? await passwordHash(newPassword(input.password)) : null;
    await transaction(async tx => {
      if (!(await tx.run('DELETE FROM tokens WHERE token = ? AND expires >= ?', digest, Date.now())).changes) fail(400, 'This link is no longer available.');
      if (changedPassword) {
        await tx.run('UPDATE users SET password = ? WHERE id = ?', changedPassword, record.user_id);
        await tx.run('DELETE FROM sessions WHERE user_id = ?', record.user_id);
      } else await tx.run('UPDATE users SET verified = 1 WHERE id = ?', record.user_id);
    });
    return send(res, {});
  }
  const email = emailAddress(input.email);
  if (action === 'otp-send') {
    if (!emailEnabled) fail(503, 'Email OTP is unavailable until RESEND_API_KEY and MAIL_FROM are configured.');
    await throttle('otp-send-ip:' + ip, 15, 15);
    await throttle('otp-send:' + hash(email), 4, 15);
    const name = field(input.name, 100, false);
    const now = Date.now();
    const existingOtp = await get('SELECT created_at, expires FROM email_otps WHERE email = ?', email);
    const otpCreatedAt = Number(existingOtp?.created_at || 0);
    const otpExpires = Number(existingOtp?.expires || 0);
    if (existingOtp && otpExpires >= now && otpCreatedAt > now - 45_000) {
      const wait = Math.max(1, Math.ceil((otpCreatedAt + 45_000 - now) / 1000));
      fail(429, 'Please wait ' + wait + 's before requesting another code.');
    }
    const code = String(randomInt(100000, 1000000));
    const salt = randomBytes(16).toString('hex');
    const codeHash = salt + '.' + hash(salt + ':' + email + ':' + code);
    const expires = now + 10 * 60_000;
    await run(
      `INSERT INTO email_otps (email, code_hash, name, attempts, created_at, expires) VALUES (?, ?, ?, 0, ?, ?)
       ON CONFLICT (email) DO UPDATE SET code_hash = excluded.code_hash, name = excluded.name, attempts = 0, created_at = excluded.created_at, expires = excluded.expires`,
      email, codeHash, name, now, expires
    );
    try {
      await sendOtpEmail(email, code);
    } catch (error) {
      await run('DELETE FROM email_otps WHERE email = ? AND code_hash = ?', email, codeHash);
      console.error('OTP email delivery:', error.message);
      fail(502, 'Could not send verification code right now. Please try again shortly.');
    }
    return send(res, { sent: true, email, cooldownSeconds: 45, message: 'We sent a 6-digit code to ' + email + '.' });
  }
  if (action === 'otp-verify') {
    await throttle('otp-verify-ip:' + ip, 30, 15);
    const code = field(input.code, 12, true).replace(/\s+/g, '');
    if (!/^\d{6}$/.test(code)) fail(400, 'Enter the 6-digit code from your email.');
    const name = field(input.name, 100, false);
    const record = await get('SELECT * FROM email_otps WHERE email = ?', email);
    const now = Date.now();
    if (!record || Number(record.expires) < now) {
      if (record) await run('DELETE FROM email_otps WHERE email = ?', email);
      fail(400, 'This code has expired. Request a new code.');
    }
    if (record.attempts >= 5) {
      await run('DELETE FROM email_otps WHERE email = ?', email);
      fail(429, 'Too many incorrect attempts. Request a new code.');
    }
    const [salt = '', expected = ''] = String(record.code_hash || '').split('.');
    const actual = hash(salt + ':' + email + ':' + code);
    if (!salt || !equal(Buffer.from(expected), Buffer.from(actual))) {
      const nextAttempts = Number(record.attempts || 0) + 1;
      if (nextAttempts >= 5) {
        await run('DELETE FROM email_otps WHERE email = ?', email);
        fail(429, 'Too many incorrect attempts. Request a new code.');
      }
      await run('UPDATE email_otps SET attempts = ? WHERE email = ? AND code_hash = ?', nextAttempts, email, record.code_hash);
      fail(401, 'Incorrect code. Check your email and try again.');
    }
    const fallbackPw = await passwordHash(randomUUID());
    let signedAccount;
    let isNew = false;
    await transaction(async tx => {
      const consumed = (await tx.run('DELETE FROM email_otps WHERE email = ? AND code_hash = ?', email, record.code_hash)).changes;
      if (!consumed) fail(400, 'This code has already been used. Request a new code.');
      const existing = await tx.get('SELECT * FROM users WHERE email = ?', email);
      if (existing) {
        if (!existing.verified) await tx.run('UPDATE users SET verified = 1 WHERE id = ?', existing.id);
        signedAccount = existing;
      } else {
        const id = randomUUID();
        const finalName = name || record.name || defaultNameFromEmail(email);
        await tx.run(
          'INSERT INTO users (id, email, name, password, verified) VALUES (?, ?, ?, ?, 1)',
          id, email, finalName, fallbackPw
        );
        signedAccount = { id, email, name: finalName, plan: 'free', stripe_customer: null };
        isNew = true;
      }
    });
    if (user) await run('DELETE FROM sessions WHERE token = ?', sessionHash);
    await run('DELETE FROM rate_limits WHERE key = ?', 'login:' + hash(email));
    const sessionToken = await signIn(res, signedAccount.id, reqOrigin);
    return send(res, { user: profile(signedAccount), isNew, ...(wantsBearer ? { sessionToken } : {}) }, isNew ? 201 : 200);
  }
  const account = await get('SELECT * FROM users WHERE email = ?', email);
  if (action === 'register') {
    await throttle('register:' + ip, 10, 60);
    const name = field(input.name, 100, true);
    const password = await passwordHash(newPassword(input.password));
    const id = randomUUID();
    const inserted = (await run(
      'INSERT INTO users (id, email, name, password, verified) VALUES (?, ?, ?, ?, ?) ON CONFLICT (email) DO NOTHING',
      id, email, name, password, Number(!emailEnabled)
    )).changes;
    if (emailEnabled) {
      if (inserted) await deliver({ id, email }, 'verify');
      else if (account && !account.verified) await deliver(account, 'verify');
      return send(res, { message: 'Check your inbox for your verification link, or sign in instantly with a 6-digit email code.' });
    }
    if (!inserted) fail(409, 'An account with this email already exists.');
    if (user) await run('DELETE FROM sessions WHERE token = ?', sessionHash);
    const sessionToken = await signIn(res, id, reqOrigin);
    return send(res, { user: profile({ id, email, name, plan: 'free' }), ...(wantsBearer ? { sessionToken } : {}) }, 201);
  }
  if (action === 'login') {
    await throttle('login:' + hash(email), 12, 15);
    const stored = account?.password || dummyPassword;
    const password = typeof input.password === 'string' ? input.password : '';
    if (password.length > 128) fail(400, 'Email or password was incorrect.');
    const candidate = await passwordHash(password, stored.split('.')[0]);
    if (!equal(Buffer.from(stored), Buffer.from(candidate)) || !account) fail(401, 'Email or password was incorrect.');
    if (!account.verified) fail(403, 'Verify your email or sign in using a 6-digit email code.');
    if ((await get('SELECT password FROM users WHERE id = ?', account.id))?.password !== stored) fail(401, 'Please sign in again.');
    if (user) await run('DELETE FROM sessions WHERE token = ?', sessionHash);
    await run('DELETE FROM rate_limits WHERE key = ?', 'login:' + hash(email));
    const sessionToken = await signIn(res, account.id, reqOrigin);
    return send(res, { user: profile(account), ...(wantsBearer ? { sessionToken } : {}) });
  }
  if (action === 'forgot' || action === 'resend') {
    if (!emailEnabled) fail(503, 'Account emails are unavailable in this environment.');
    await throttle('email:' + hash(email), 3, 30);
    if (account && (action === 'resend' ? !account.verified : account.verified)) await deliver(account, action === 'resend' ? 'verify' : 'reset');
    return send(res, { message: 'If a link is available for this address, it will arrive by email.' });
  }
  fail(404, 'Page not found.');
}

async function getTreeAccess(treeId, userId) {
  const tree = await get('SELECT * FROM trees WHERE id = ?', treeId);
  if (!tree) return null;
  if (tree.user_id === userId) return { tree, role: 'owner', meMemberId: tree.me_member_id || null };
  const collab = await get('SELECT role, me_member_id FROM tree_collaborators WHERE tree_id = ? AND user_id = ?', treeId, userId);
  if (!collab) return null;
  return { tree, role: collab.role === 'editor' ? 'editor' : 'viewer', meMemberId: collab.me_member_id || null };
}
async function getMemberAccess(memberId, userId) {
  const member = await get('SELECT * FROM members WHERE id = ?', memberId);
  if (!member) return null;
  const access = await getTreeAccess(member.tree_id, userId);
  if (!access) return null;
  return { ...access, member };
}
async function treePayload(tree, { readOnly = false, role = 'owner', meMemberId = null } = {}) {
  const members = await all('SELECT * FROM members WHERE tree_id = ? ORDER BY created_at, id', tree.id);
  const photos = await all(`SELECT p.id, p.member_id FROM photos p JOIN members m ON m.id = p.member_id
    WHERE m.tree_id = ? ORDER BY p.created_at, p.id`, tree.id);
  const memories = await all('SELECT id, member_id, caption, year, created_at FROM memories WHERE tree_id = ? ORDER BY created_at DESC, id', tree.id);
  const voices = await all('SELECT id, member_id, title, transcript, duration_sec, created_at FROM voice_stories WHERE tree_id = ? ORDER BY created_at DESC, id', tree.id);
  const tributes = await all('SELECT id, member_id, author_name, author_id, message, created_at FROM tributes WHERE tree_id = ? ORDER BY created_at DESC, id', tree.id);
  const galleries = new Map(members.map(m => [m.id, []]));
  const memoryMap = new Map(members.map(m => [m.id, []]));
  const voiceMap = new Map(members.map(m => [m.id, []]));
  const tributeMap = new Map(members.map(m => [m.id, []]));
  for (const photo of photos) {
    const url = readOnly
      ? '/api/share-photo/' + photo.id + '?token=' + encodeURIComponent(tree.share_token)
      : '/api/photos/' + photo.id;
    galleries.get(photo.member_id).push({ id: photo.id, url });
  }
  for (const mem of memories) {
    memoryMap.get(mem.member_id)?.push({
      id: mem.id,
      url: readOnly ? '/api/share-memory/' + mem.id + '?token=' + encodeURIComponent(tree.share_token) : '/api/memories/' + mem.id,
      caption: mem.caption || '',
      year: mem.year || ''
    });
  }
  for (const v of voices) {
    const rawTs = Number(v.created_at || 0);
    voiceMap.get(v.member_id)?.push({
      id: v.id,
      url: readOnly ? '/api/share-voice/' + v.id + '?token=' + encodeURIComponent(tree.share_token) : '/api/voices/' + v.id,
      title: v.title || 'Voice story',
      transcript: v.transcript || '',
      durationSec: Number(v.duration_sec || 0),
      createdAt: rawTs > 0 && rawTs < 1e11 ? rawTs * 1000 : rawTs
    });
  }
  for (const tr of tributes) {
    tributeMap.get(tr.member_id)?.push({
      id: tr.id,
      authorName: tr.author_name,
      authorId: tr.author_id || null,
      message: tr.message,
      createdAt: Number(tr.created_at || 0)
    });
  }
  let pendingClaimsCount = 0;
  if (role === 'owner' && !readOnly) {
    const row = await get("SELECT COUNT(*) AS count FROM profile_claims WHERE tree_id = ? AND status = 'pending'", tree.id);
    pendingClaimsCount = Number(row?.count || 0);
  }
  return {
    id: tree.id,
    name: tree.name,
    role: readOnly ? 'viewer' : role,
    meMemberId: readOnly ? null : (meMemberId ?? tree.me_member_id ?? null),
    pendingClaimsCount,
    shareToken: (readOnly || role !== 'owner') ? null : (tree.share_token || null),
    shareExpires: (readOnly || role !== 'owner' || !tree.share_expires) ? null : Number(tree.share_expires),
    readOnly: readOnly || role === 'viewer',
    members: members.map(m => ({
      id: m.id,
      name: m.name,
      birth: m.birth,
      death: m.death,
      address: readOnly ? '' : m.address,
      note: readOnly ? '' : m.note,
      houseName: readOnly ? '' : (m.house_name || ''),
      anniversary: readOnly ? '' : (m.anniversary || ''),
      nakshatra: readOnly ? '' : (m.nakshatra || ''),
      occupation: readOnly ? '' : (m.occupation || ''),
      phone: readOnly ? '' : (m.phone || ''),
      parentId: m.parent_id,
      otherParentId: m.other_parent_id,
      spouseId: m.spouse_id || null,
      gender: m.gender || '',
      photos: galleries.get(m.id),
      memories: memoryMap.get(m.id),
      voices: voiceMap.get(m.id),
      tributes: tributeMap.get(m.id)
    }))
  };
}
function validIsoDate(date) {
  if (!date) return true;
  if (/^\d{4}$/.test(date)) {
    const y = Number(date);
    return y >= 1800 && y <= 2100;
  }
  return /^\d{4}-\d\d-\d\d$/.test(date) && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
}
function compareFlexibleDates(a, b) {
  if (!a || !b) return 0;
  if (a.length === 4 || b.length === 4) {
    const ay = a.slice(0, 4);
    const by = b.slice(0, 4);
    return ay < by ? -1 : ay > by ? 1 : 0;
  }
  return a < b ? -1 : a > b ? 1 : 0;
}
async function memberFields(input, tree, id, runner = db) {
  const name = field(input.name, 120, true);
  const birth = field(input.birth, 10);
  const death = field(input.death, 10);
  const anniversary = field(input.anniversary, 10);
  for (const date of [birth, death, anniversary]) {
    if (!validIsoDate(date)) fail(400, 'Enter a valid date (DD/MM/YYYY or YYYY).');
  }
  if (birth && death && compareFlexibleDates(birth, death) > 0) fail(400, 'The death date must come after the birth date.');
  const gender = field(input.gender, 20).toLowerCase();
  if (gender && !['male', 'female', 'other'].includes(gender)) fail(400, 'Choose a valid gender option.');
  const parentId = field(input.parentId, 36) || null;
  const otherParentId = field(input.otherParentId, 36) || null;
  const spouseId = field(input.spouseId, 36) || null;
  if (otherParentId && (!parentId || parentId === otherParentId)) fail(400, 'Choose two different parents.');
  if (spouseId && spouseId === id) fail(400, 'A member cannot be their own spouse.');
  if (spouseId && (spouseId === parentId || spouseId === otherParentId)) fail(400, 'Spouse cannot also be listed as a parent.');
  const members = new Map((await runner.all('SELECT id, parent_id, other_parent_id FROM members WHERE tree_id = ?', tree.id)).map(m => [m.id, m]));
  if (spouseId && !members.has(spouseId)) fail(400, 'Choose a spouse from this tree.');
  for (const parent of [parentId, otherParentId].filter(Boolean)) {
    if (!members.has(parent)) fail(400, 'Choose a parent from this tree.');
    const pending = [parent];
    const checked = new Set();
    while (pending.length) {
      const ancestor = pending.pop();
      if (ancestor === id) fail(400, 'This change would create a circular relationship.');
      if (checked.has(ancestor)) continue;
      checked.add(ancestor);
      const member = members.get(ancestor);
      if (member?.parent_id) pending.push(member.parent_id);
      if (member?.other_parent_id) pending.push(member.other_parent_id);
    }
  }
  return [
    name, birth, death, field(input.address, 500), field(input.note, 3000),
    parentId, otherParentId, spouseId, gender,
    field(input.houseName, 120), anniversary, field(input.nakshatra, 60),
    field(input.occupation, 100), field(input.phone, 40)
  ];
}
async function syncSpouse(tx, memberId, spouseId) {
  await tx.run('UPDATE members SET spouse_id = NULL WHERE spouse_id = ? AND id != ?', memberId, memberId);
  if (spouseId) {
    await tx.run('UPDATE members SET spouse_id = NULL WHERE spouse_id = ? AND id != ?', spouseId, memberId);
    await tx.run('UPDATE members SET spouse_id = ? WHERE id = ?', memberId, spouseId);
  }
}
function ancestorsOf(membersMap, startId) {
  const ancestors = new Set();
  const pending = [];
  const start = membersMap.get(startId);
  if (start?.parent_id) pending.push(start.parent_id);
  if (start?.other_parent_id) pending.push(start.other_parent_id);
  while (pending.length) {
    const cur = pending.pop();
    if (!cur || ancestors.has(cur)) continue;
    ancestors.add(cur);
    const m = membersMap.get(cur);
    if (m?.parent_id) pending.push(m.parent_id);
    if (m?.other_parent_id) pending.push(m.other_parent_id);
  }
  return ancestors;
}
async function attachParent(tx, child, newParentId) {
  if (child.parent_id === newParentId || child.other_parent_id === newParentId) return;
  if (!child.parent_id) {
    await tx.run('UPDATE members SET parent_id = ? WHERE id = ?', newParentId, child.id);
    child.parent_id = newParentId;
  } else if (!child.other_parent_id) {
    await tx.run('UPDATE members SET other_parent_id = ? WHERE id = ?', newParentId, child.id);
    child.other_parent_id = newParentId;
  } else {
    fail(400, (child.name || 'This member') + ' already has two parents.');
  }
}
async function syncChildren(tx, treeId, memberId, rawChildIds, excludeIds = [], removeUnselected = true) {
  const desired = [...new Set((rawChildIds || []).map(v => field(v, 36)).filter(Boolean))];
  const rows = await tx.all('SELECT id, name, parent_id, other_parent_id, spouse_id FROM members WHERE tree_id = ?', treeId);
  const byId = new Map(rows.map(m => [m.id, m]));
  const ancestors = ancestorsOf(byId, memberId);
  const desiredSet = new Set(desired);
  for (const childId of desired) {
    if (childId === memberId) fail(400, 'A member cannot be their own child.');
    if (excludeIds.includes(childId)) fail(400, 'A parent or spouse cannot also be listed as a child.');
    if (ancestors.has(childId)) fail(400, 'This change would create a circular relationship.');
    const child = byId.get(childId);
    if (!child) fail(400, 'Choose a child from this tree.');
    await attachParent(tx, child, memberId);
  }
  if (!removeUnselected) return;
  for (const m of rows) {
    if (desiredSet.has(m.id)) continue;
    if (m.parent_id === memberId) {
      await tx.run('UPDATE members SET parent_id = ?, other_parent_id = NULL WHERE id = ?', m.other_parent_id || null, m.id);
    } else if (m.other_parent_id === memberId) {
      await tx.run('UPDATE members SET other_parent_id = NULL WHERE id = ?', m.id);
    }
  }
}
async function applyInsertBetween(tx, treeId, memberId, upperParentId, lowerChildId) {
  const rows = await tx.all('SELECT id, name, parent_id, other_parent_id, spouse_id FROM members WHERE tree_id = ?', treeId);
  const byId = new Map(rows.map(m => [m.id, m]));
  const upper = byId.get(upperParentId);
  const lower = byId.get(lowerChildId);
  const middle = byId.get(memberId);
  if (!upper || !lower || !middle) fail(400, 'Choose valid members from this tree.');
  if (memberId === upperParentId || memberId === lowerChildId || upperParentId === lowerChildId) {
    fail(400, 'Choose three different members to insert between.');
  }
  if (lower.parent_id !== upperParentId && lower.other_parent_id !== upperParentId) {
    fail(400, 'Choose an existing parent-child link to insert between.');
  }
  const upperAncestors = ancestorsOf(byId, upperParentId);
  if (upperAncestors.has(memberId)) fail(400, 'This change would create a circular relationship.');
  const middleAncestors = ancestorsOf(byId, memberId);
  if (middleAncestors.has(lowerChildId)) fail(400, 'This change would create a circular relationship.');
  await attachParent(tx, middle, upperParentId);
  if (lower.parent_id === upperParentId) {
    if (lower.other_parent_id === memberId) {
      await tx.run('UPDATE members SET parent_id = ?, other_parent_id = NULL WHERE id = ?', memberId, lowerChildId);
    } else {
      await tx.run('UPDATE members SET parent_id = ? WHERE id = ?', memberId, lowerChildId);
    }
  } else if (lower.other_parent_id === upperParentId) {
    await tx.run('UPDATE members SET other_parent_id = NULL WHERE id = ?', lowerChildId);
    if (lower.parent_id !== memberId) {
      await tx.run('UPDATE members SET other_parent_id = ? WHERE id = ?', memberId, lowerChildId);
    }
  }
}
async function maybeLinkCoParentSpouse(tx, treeId, newParentId, coParentId) {
  if (!coParentId || coParentId === newParentId) return;
  const co = await tx.get('SELECT id, spouse_id, parent_id, other_parent_id FROM members WHERE id = ? AND tree_id = ?', coParentId, treeId);
  const np = await tx.get('SELECT id, spouse_id, parent_id, other_parent_id FROM members WHERE id = ? AND tree_id = ?', newParentId, treeId);
  if (!co || !np || co.spouse_id || np.spouse_id) return;
  if (np.parent_id === co.id || np.other_parent_id === co.id || co.parent_id === np.id || co.other_parent_id === np.id) return;
  await tx.run('UPDATE members SET spouse_id = ? WHERE id = ?', co.id, np.id);
  await tx.run('UPDATE members SET spouse_id = ? WHERE id = ?', np.id, co.id);
}

async function razorpay(path, payload) {
  const authHeader = 'Basic ' + Buffer.from(env.RAZORPAY_KEY_ID + ':' + env.RAZORPAY_KEY_SECRET).toString('base64');
  const options = {
    method: payload ? 'POST' : 'GET',
    headers: { Authorization: authHeader, ...(payload ? { 'Content-Type': 'application/json' } : {}) },
    ...(payload ? { body: JSON.stringify(payload) } : {}),
    signal: AbortSignal.timeout(10_000)
  };
  const response = await fetch('https://api.razorpay.com/v1/' + path, options);
  if (!response.ok) {
    console.error('Razorpay request:', path, response.status);
    fail(502, 'Payment service is temporarily unavailable.');
  }
  return response.json();
}
let playTokenCache = { token: '', expiresAt: 0 };
async function googlePlayAccessToken() {
  if (!playServiceAccount) fail(503, 'Google Play Billing is not configured on the server.');
  if (playTokenCache.token && Date.now() < playTokenCache.expiresAt - 60_000) return playTokenCache.token;
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const claim = Buffer.from(JSON.stringify({
    iss: playServiceAccount.client_email,
    scope: 'https://www.googleapis.com/auth/androidpublisher',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600
  })).toString('base64url');
  const signer = createSign('RSA-SHA256');
  signer.update(header + '.' + claim);
  const sig = signer.sign(playServiceAccount.private_key, 'base64url');
  const assertion = header + '.' + claim + '.' + sig;
  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
    signal: AbortSignal.timeout(10_000)
  });
  if (!resp.ok) {
    console.error('Google Play OAuth error:', resp.status);
    fail(502, 'Could not authenticate with Google Play.');
  }
  const data = await resp.json();
  playTokenCache = { token: data.access_token, expiresAt: Date.now() + (Number(data.expires_in || 3600) * 1000) };
  return playTokenCache.token;
}
async function googlePlayApi(path, method = 'GET', payload = null) {
  const accessToken = await googlePlayAccessToken();
  const resp = await fetch('https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + encodeURIComponent(playPackageName) + '/' + path, {
    method,
    headers: {
      Authorization: 'Bearer ' + accessToken,
      ...(payload ? { 'Content-Type': 'application/json' } : {})
    },
    ...(payload ? { body: JSON.stringify(payload) } : {}),
    signal: AbortSignal.timeout(10_000)
  });
  if (!resp.ok) {
    const detail = await resp.text().catch(() => '');
    console.error('Google Play API error:', path, resp.status, detail);
    if (resp.status === 404 || resp.status === 400 || resp.status === 410) fail(400, 'Google Play purchase could not be verified.');
    fail(502, 'Google Play verification is temporarily unavailable.');
  }
  return resp.status === 204 ? {} : resp.json();
}
async function verifyAndGrantPlayPurchase(userId, { tier, productId, purchaseToken }) {
  const expectedTier = tier === 'premium' || productId === playPremiumProductId ? 'premium' : (productId === playPackProductId ? 'pack' : '');
  if (!expectedTier) fail(400, 'Unsupported Google Play product.');
  const expectedProductId = expectedTier === 'premium' ? playPremiumProductId : playPackProductId;
  if (productId && productId !== expectedProductId) fail(400, 'Google Play product mismatch.');

  if (expectedTier === 'pack') {
    const data = await googlePlayApi('purchases/products/' + encodeURIComponent(expectedProductId) + '/tokens/' + encodeURIComponent(purchaseToken));
    if (data.obfuscatedExternalAccountId && data.obfuscatedExternalAccountId !== userId) {
      fail(403, 'This Google Play purchase belongs to another Aalayam account.');
    }
    if (data.purchaseState === 2) return { pending: true, tier: 'pack' };
    if (data.purchaseState !== 0) fail(400, 'Google Play purchase is cancelled or incomplete.');
    if (data.acknowledgementState === 0) {
      await googlePlayApi('purchases/products/' + encodeURIComponent(expectedProductId) + '/tokens/' + encodeURIComponent(purchaseToken) + ':acknowledge', 'POST', { developerPayload: userId }).catch(() => {});
    }
    await grantPlanForPayment(userId, 'pack', 'play:' + (data.orderId || hash(purchaseToken)), null);
    return { pending: false, tier: 'pack' };
  }

  const sub = await googlePlayApi('purchases/subscriptionsv2/tokens/' + encodeURIComponent(purchaseToken));
  const extId = sub.externalAccountIdentifiers?.obfuscatedExternalAccountId;
  if (extId && extId !== userId) fail(403, 'This Google Play subscription belongs to another Aalayam account.');
  if (Array.isArray(sub.lineItems) && !sub.lineItems.some(item => item.productId === expectedProductId)) {
    fail(400, 'Google Play subscription product mismatch.');
  }
  if (sub.subscriptionState === 'SUBSCRIPTION_STATE_PENDING') return { pending: true, tier: 'premium' };
  if (!['SUBSCRIPTION_STATE_ACTIVE', 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD'].includes(sub.subscriptionState)) {
    fail(400, 'This Google Play subscription is no longer active.');
  }
  if (sub.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_PENDING') {
    await googlePlayApi('purchases/subscriptions/' + encodeURIComponent(expectedProductId) + '/tokens/' + encodeURIComponent(purchaseToken) + ':acknowledge', 'POST', { developerPayload: userId }).catch(() => {});
  }
  const rawExp = sub.lineItems?.[0]?.expiryTime;
  const parsedPlayRenew = typeof rawExp === 'string' ? Date.parse(rawExp) : Number(rawExp || 0);
  const playRenewMs = Number.isFinite(parsedPlayRenew) && parsedPlayRenew > Date.now() ? parsedPlayRenew : (Date.now() + 30 * 86_400_000);
  await grantPlanForPayment(userId, 'premium', 'play:' + (sub.latestOrderId || hash(purchaseToken)), null, playRenewMs);
  return { pending: false, tier: 'premium' };
}
async function grantPlanForPayment(userId, tier, paymentId = null, subscriptionId = null, renewsAt = null, billingCycle = 'monthly', billingAmount = null) {
  const now = Date.now();
  await transaction(async tx => {
    if (paymentId) {
      const existing = await tx.get('SELECT user_id FROM processed_payments WHERE payment_id = ?', paymentId);
      if (existing && existing.user_id !== userId) fail(409, 'This payment is already linked to another account.');
      if (!existing) {
        await tx.run('INSERT INTO processed_payments (payment_id, user_id, tier, created_at) VALUES (?, ?, ?, ?)', paymentId, userId, tier, now);
      }
    }
    if (tier === 'pack') {
      await tx.run("UPDATE users SET has_pack = 1, plan = CASE WHEN plan = 'premium' THEN 'premium' ELSE 'pack' END, plan_updated_at = COALESCE(plan_updated_at, ?) WHERE id = ?", now, userId);
    } else if (tier === 'premium') {
      const cycle = billingCycle === 'yearly' ? 'yearly' : 'monthly';
      const amount = billingAmount || (cycle === 'yearly' ? 499 : 99);
      const nextRenew = Number.isFinite(Number(renewsAt)) && Number(renewsAt) > now ? Number(renewsAt) : (now + (cycle === 'yearly' ? 365 : 30) * 86_400_000);
      await tx.run("UPDATE users SET plan = 'premium', razorpay_subscription_id = COALESCE(?, razorpay_subscription_id), plan_updated_at = ?, plan_renews_at = ?, billing_cycle = ?, billing_amount = ? WHERE id = ?", subscriptionId, now, nextRenew, cycle, amount, userId);
    }
  });
}
async function razorpayWebhook(req, res) {
  if (!razorpayPackEnabled || !env.RAZORPAY_WEBHOOK_SECRET) fail(404, 'Webhook is unavailable.');
  const bytes = await raw(req, 1_000_000);
  const sig = String(req.headers['x-razorpay-signature'] || '');
  const expected = createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET).update(bytes).digest('hex');
  if (!/^[a-f0-9]{64}$/.test(sig) || !equal(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex'))) {
    fail(401, 'Invalid webhook signature.');
  }
  const event = JSON.parse(bytes.toString('utf8'));
  const pay = event.payload?.payment?.entity;
  const order = event.payload?.order?.entity;
  const sub = event.payload?.subscription?.entity;
  if (['order.paid', 'payment.captured'].includes(event.event) && pay?.id) {
    const notes = order?.notes || pay?.notes || {};
    if (notes.tier === 'pack' && notes.user_id && pay.amount === 9900 && pay.currency === 'INR') {
      await grantPlanForPayment(notes.user_id, 'pack', pay.id, null);
    }
  }
  if (['subscription.activated', 'subscription.charged'].includes(event.event) && sub?.id && sub.notes?.user_id) {
    const rzpEnd = sub.current_end ? Number(sub.current_end) * 1000 : null;
    await grantPlanForPayment(sub.notes.user_id, 'premium', pay?.id || null, sub.id, rzpEnd);
  }
  if (['subscription.cancelled', 'subscription.halted', 'subscription.completed', 'subscription.expired'].includes(event.event) && sub?.id) {
    await run("UPDATE users SET plan = CASE WHEN has_pack = 1 THEN 'pack' ELSE 'free' END, plan_renews_at = NULL WHERE razorpay_subscription_id = ?", sub.id);
  }
  return send(res, { received: true });
}
async function stripe(path, params, idempotencyKey) {
  const options = { headers: { Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY }, signal: AbortSignal.timeout(10_000) };
  if (params) {
    options.method = 'POST';
    options.body = new URLSearchParams(params);
    if (idempotencyKey) options.headers['Idempotency-Key'] = idempotencyKey;
  }
  const response = await fetch('https://api.stripe.com/v1/' + path, options);
  if (!response.ok) {
    console.error('Stripe request:', response.status, response.headers.get('request-id'));
    fail(502, 'Billing is temporarily unavailable.');
  }
  return response.json();
}
async function stripeWebhook(req, res) {
  if (!billingEnabled) fail(404, 'Billing is unavailable.');
  const bytes = await raw(req, 1_000_000);
  const parts = (req.headers['stripe-signature'] || '').split(',').map(part => part.split('='));
  const timestamp = parts.find(([key]) => key === 't')?.[1] || '';
  if (!/^\d+$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) fail(400, 'Invalid webhook.');
  const digest = createHmac('sha256', env.STRIPE_WEBHOOK_SECRET).update(timestamp + '.').update(bytes).digest();
  if (!parts.some(([key, value]) => key === 'v1' && /^[a-f0-9]{64}$/.test(value) && equal(Buffer.from(value, 'hex'), digest))) {
    fail(400, 'Invalid webhook.');
  }
  const event = JSON.parse(bytes);
  const obj = event.data?.object;
  const customer = obj?.customer;
  if (event.type === 'checkout.session.completed' && obj?.mode === 'payment' && obj?.payment_status === 'paid' && /^cus_\w+$/.test(customer || '')) {
    await run("UPDATE users SET plan = 'pack' WHERE stripe_customer = ? AND plan != 'premium'", customer);
  }
  if (/^customer\.subscription\.(created|updated|deleted|paused|resumed)$/.test(event.type) && /^cus_\w+$/.test(customer || '')) {
    await syncBilling(customer);
  }
  return send(res, { received: true });
}
const billingSyncs = new Map();
function syncBilling(customer) {
  const synced = (billingSyncs.get(customer) || Promise.resolve()).catch(() => {}).then(async () => {
    const row = await get('SELECT id, plan FROM users WHERE stripe_customer = ?', customer);
    if (!row) return;
    const params = new URLSearchParams({ customer, price: env.STRIPE_PRICE_ID, status: 'all', limit: '100' });
    let plan = row.plan === 'pack' ? 'pack' : 'free';
    while (true) {
      const result = await stripe('subscriptions?' + params);
      if (result.data.some(item => ['active', 'trialing'].includes(item.status))) { plan = 'premium'; break; }
      if (!result.has_more) break;
      params.set('starting_after', result.data.at(-1).id);
    }
    await run('UPDATE users SET plan = ? WHERE stripe_customer = ?', plan, customer);
  });
  billingSyncs.set(customer, synced);
  return synced.finally(() => { if (billingSyncs.get(customer) === synced) billingSyncs.delete(customer); });
}

const types = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8', txt: 'text/plain; charset=utf-8', xml: 'application/xml; charset=utf-8',
  webmanifest: 'application/manifest+json; charset=utf-8', svg: 'image/svg+xml; charset=utf-8',
  png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2'
};
const compressibleExt = new Set(['html', 'js', 'css', 'json', 'txt', 'xml', 'webmanifest', 'svg']);
const imageExts = new Set(['png', 'jpg', 'webp', 'svg', 'woff2']);
const staticCache = new Map();
const maxCachedBytes = 5 * 1024 * 1024;
const seoOrigin = 'https://aalayam.midhunmoorthiyedam.in';
const ssrLocales = {
  ml: {
    lang: 'ml',
    ogLocale: 'ml_IN',
    canonical: seoOrigin + '/ml',
    title: 'Aalayam — സൗജന്യ കുടുംബ വൃക്ഷം &amp; പാരമ്പര്യ ശേഖരം',
    description: 'Aalayam ഉപയോഗിച്ച് സ്വകാര്യ കുടുംബ വൃക്ഷം സൗജന്യമായി നിർമ്മിക്കൂ. ഫോട്ടോകളും ബന്ധങ്ങളും മലയാളം, ഇംഗ്ലീഷ്, ഹിന്ദി ഭാഷകളിൽ Web &amp; Android-ൽ സൂക്ഷിക്കൂ.',
    chooseLang: 'ആപ്പ് ഭാഷ',
    signIn: 'സൈൻ ഇൻ',
    heroTag: 'സ്വകാര്യ കുടുംബ ശേഖരം',
    heroTitle: 'തലമുറകളിലൂടെ നിങ്ങളുടെ കുടുംബ ചരിത്രം സംരക്ഷിക്കൂ.',
    heroDesc: 'മാതാപിതാക്കൾ, പങ്കാളി, സഹോദരങ്ങൾ, മക്കൾ തുടങ്ങി എല്ലാ ബന്ധങ്ങളും പ്രൊഫൈൽ ഫോട്ടോകളോടെ Web &amp; Android-ൽ (iOS ഉടൻ വരുന്നു) രേഖപ്പെടുത്തൂ.',
    createAccount: 'നിങ്ങളുടെ കുടുംബ വൃക്ഷം സൃഷ്ടിക്കുക',
    exploreSample: 'മാതൃകാ കുടുംബം കാണുക',
    featRelTitle: 'എല്ലാ ബന്ധങ്ങളും',
    featRelDesc: 'ഭർത്താവ്, ഭാര്യ, മകൻ, മകൾ, പിതാവ്, മാതാവ്, സഹോദരൻ, സഹോദരി.'
  },
  hi: {
    lang: 'hi',
    ogLocale: 'hi_IN',
    canonical: seoOrigin + '/hi',
    title: 'Aalayam — निःशुल्क निजी वंश वृक्ष और परिवार संग्रह',
    description: 'Aalayam के साथ अपना निजी वंश वृक्ष मुफ़्त बनाएं। माता-पिता, जीवनसाथी और बच्चों के रिश्ते व फ़ोटो हिंदी, अंग्रेज़ी और मलयालम में Web व Android पर सहेजें।',
    chooseLang: 'ऐप की भाषा',
    signIn: 'साइन इन',
    heroTag: 'निजी पारिवारिक संग्रह',
    heroTitle: 'पीढ़ियों तक अपने परिवार की कहानी को संजोकर रखें।',
    heroDesc: 'माता-पिता, जीवनसाथी, भाई-बहन और बच्चों सहित हर रिश्ते को प्रोफ़ाइल फ़ोटो और यादों के साथ Web और Android (iOS जल्द आ रहा है) पर जोड़ें।',
    createAccount: 'अपना वंश वृक्ष बनाएं',
    exploreSample: 'नमूना परिवार देखें',
    featRelTitle: 'सभी रिश्ते',
    featRelDesc: 'पति, पत्नी, बेटा, बेटी, पिता, माता, भाई और बहन।'
  }
};
function localizeIndexHtml(html, lang) {
  const loc = ssrLocales[lang];
  if (!loc) return html;
  return html
    .replace('<html lang="en">', '<html lang="' + loc.lang + '">')
    .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + loc.description + '">')
    .replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="' + loc.canonical + '">')
    .replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="' + loc.title + '">')
    .replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + loc.description + '">')
    .replace(/<meta property="og:url" content="[^"]*">/, '<meta property="og:url" content="' + loc.canonical + '">')
    .replace('<meta property="og:locale" content="en_US">', '<meta property="og:locale" content="' + loc.ogLocale + '">')
    .replace(/<meta name="twitter:title" content="[^"]*">/, '<meta name="twitter:title" content="' + loc.title + '">')
    .replace(/<meta name="twitter:description" content="[^"]*">/, '<meta name="twitter:description" content="' + loc.description + '">')
    .replace(/<title>[^<]*<\/title>/, '<title>' + loc.title + '</title>')
    .replace('data-ssr-lang="en"', 'data-ssr-lang="' + loc.lang + '"')
    .replace('aria-label="App language"', 'aria-label="' + loc.chooseLang + '"')
    .replace('<button type="button" class="lang-option active" data-action="set-lang" data-id="en" aria-pressed="true">EN</button>',
      '<button type="button" class="lang-option" data-action="set-lang" data-id="en" aria-pressed="false">EN</button>')
    .replace('<button type="button" class="lang-option" data-action="set-lang" data-id="' + loc.lang + '" aria-pressed="false">',
      '<button type="button" class="lang-option active" data-action="set-lang" data-id="' + loc.lang + '" aria-pressed="true">')
    .replace('data-action="login"><span>Sign in</span>', 'data-action="login"><span>' + loc.signIn + '</span>')
    .replace('<div class="section-label"><span></span>PRIVATE FAMILY ARCHIVE</div>',
      '<div class="section-label"><span></span>' + loc.heroTag + '</div>')
    .replace('<h1>Preserve your family’s living story across generations.</h1>',
      '<h1>' + loc.heroTitle + '</h1>')
    .replace('<p class="landing-desc">Build your private family tree free with Aalayam. Map every relationship — parents, spouses, siblings, and children — with profile photos, memories, and instant sync in English, Malayalam, and Hindi across Web &amp; Android (iOS coming soon).</p>',
      '<p class="landing-desc">' + loc.heroDesc + '</p>')
    .replace('data-action="register"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg><span>Create your family tree</span>',
      'data-action="register"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg><span>' + loc.createAccount + '</span>')
    .replace('<span>Explore sample family</span>', '<span>' + loc.exploreSample + '</span>')
    .replace('<h3>All Relationships</h3><p>Husband, Wife, Son, Daughter, Father, Mother, Brother &amp; Sister.</p>',
      '<h3>' + loc.featRelTitle + '</h3><p>' + loc.featRelDesc + '</p>');
}
function canonicalAudioMime(rawCt, bytes = null) {
  const ct = String(rawCt || '').split(';')[0].trim().toLowerCase();
  const alias = {
    'video/webm': 'audio/webm',
    'audio/mp3': 'audio/mpeg',
    'audio/x-mpeg': 'audio/mpeg',
    'audio/x-m4a': 'audio/mp4',
    'audio/m4a': 'audio/mp4',
    'audio/mp4a-latm': 'audio/mp4',
    'audio/x-wav': 'audio/wav',
    'audio/wave': 'audio/wav'
  };
  if (alias[ct]) return alias[ct];
  if (bytes && bytes.length >= 12) {
    if ((bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)) return 'audio/mpeg';
    if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) return 'audio/mp4';
    if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x41) return 'audio/wav';
    if (bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53) return 'audio/ogg';
    if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return 'audio/webm';
    if (bytes[0] === 0x66 && bytes[1] === 0x4c && bytes[2] === 0x61 && bytes[3] === 0x43) return 'audio/flac';
  }
  const allowedAudio = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg', 'audio/wav', 'audio/aac', 'audio/3gpp', 'audio/amr', 'audio/flac'];
  return allowedAudio.includes(ct) ? ct : '';
}
function sendAudioRange(req, res, bytes, mime, cacheControl, meta = {}) {
  const buf = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
  const total = buf.length;
  const contentType = canonicalAudioMime(mime, buf) || 'audio/mpeg';
  const etag = '"v-' + (meta.id || 'media') + '-' + total + '"';
  const lastModTs = Number(meta.createdAt || 0);
  const lastMod = new Date(lastModTs > 0 ? (lastModTs < 1e11 ? lastModTs * 1000 : lastModTs) : 1767139200000).toUTCString();
  const safeCache = cacheControl + ', no-transform';
  if (matchesEtag(req, etag) && !req.headers.range) {
    res.writeHead(304, { ETag: etag, 'Last-Modified': lastMod, 'Accept-Ranges': 'bytes', 'Cache-Control': safeCache, Vary: 'Range' });
    return res.end();
  }
  const rangeHeader = String(req.headers.range || '');
  const ifRange = String(req.headers['if-range'] || '').trim();
  const rangeAllowed = !ifRange || ifRange === etag || ifRange === lastMod;
  if (rangeHeader && rangeAllowed) {
    const firstPart = rangeHeader.replace(/^bytes=/i, '').split(',')[0].trim();
    const m = /^(\d*)-(\d*)$/.exec(firstPart);
    if (!m || (!m[1] && !m[2])) {
      res.writeHead(416, { 'Content-Range': 'bytes */' + total });
      return res.end();
    }
    let start = m[1] ? Number.parseInt(m[1], 10) : Math.max(0, total - Number.parseInt(m[2], 10));
    let end = m[1] && m[2] ? Number.parseInt(m[2], 10) : (total - 1);
    if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
      res.writeHead(416, { 'Content-Range': 'bytes */' + total });
      return res.end();
    }
    end = Math.min(end, total - 1);
    const chunk = buf.subarray(start, end + 1);
    res.writeHead(206, {
      'Content-Type': contentType,
      'Content-Length': chunk.length,
      'Content-Range': 'bytes ' + start + '-' + end + '/' + total,
      'Accept-Ranges': 'bytes',
      ETag: etag,
      'Last-Modified': lastMod,
      'Cache-Control': safeCache,
      Vary: 'Range'
    });
    return res.end(req.method === 'HEAD' ? undefined : chunk);
  }
  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': total,
    'Accept-Ranges': 'bytes',
    ETag: etag,
    'Last-Modified': lastMod,
    'Cache-Control': safeCache,
    Vary: 'Range'
  });
  return res.end(req.method === 'HEAD' ? undefined : buf);
}
const server = createServer(async (req, res) => {
  res._acceptGzip = acceptsGzip(req);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');
  res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self' https://checkout.razorpay.com https://pagead2.googlesyndication.com https://partner.googleadservices.com https://tpc.googlesyndication.com; style-src 'self' https://fonts.googleapis.com; style-src-attr 'unsafe-inline'; img-src 'self' blob: https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://cdn.razorpay.com; media-src 'self' blob:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com https://pagead2.googlesyndication.com; frame-src https://api.razorpay.com https://checkout.razorpay.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com; worker-src 'self'; manifest-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  if (production) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  const reqOrigin = req.headers.origin;
  if (reqOrigin && allowedOrigins.has(reqOrigin)) {
    res.setHeader('Access-Control-Allow-Origin', reqOrigin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Session-Mode');
    res.setHeader('Vary', 'Origin');
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }
  try {
    const url = new URL(req.url, origin);
    const method = req.method;
    const [, api, resource, id, subresource, subid] = url.pathname.split('/');
    if (api !== 'api') {
      if (method !== 'GET' && method !== 'HEAD') fail(405, 'Method not allowed.');
      if (url.pathname === '/shipping.html') {
        res.writeHead(301, { Location: '/terms.html' });
        return res.end();
      }
      if (url.pathname === '/ml/' || url.pathname === '/hi/') {
        res.writeHead(301, { Location: url.pathname.slice(0, -1) });
        return res.end();
      }
      const routeLang = url.pathname === '/ml' || url.pathname === '/hi'
        ? url.pathname.slice(1)
        : (url.pathname === '/' && ssrLocales[url.searchParams.get('lang')] ? url.searchParams.get('lang') : null);
      const name = (url.pathname === '/' || routeLang) ? 'index.html' : url.pathname.slice(1);
      const ext = name.split('.').at(-1);
      const type = types[ext];
      if (name !== basename(name) || !/^[\w.-]+$/.test(name) || !type) fail(404, 'Page not found.');
      const path = join(publicDir, name);
      const info = await stat(path).catch(() => null);
      if (!info?.isFile()) fail(404, 'Page not found.');
      const cacheKey = name + (routeLang ? ':' + routeLang : '');
      let entry = staticCache.get(cacheKey);
      if (!entry || entry.mtimeMs !== info.mtimeMs || entry.size !== info.size) {
        let rawContent = await readFile(path);
        if (routeLang) rawContent = Buffer.from(localizeIndexHtml(rawContent.toString('utf8'), routeLang), 'utf8');
        const etag = 'W/"' + createHash('sha1').update(rawContent).digest('base64url') + '"';
        const gzipped = compressibleExt.has(ext) && rawContent.length >= 512 ? await compressGzip(rawContent) : null;
        entry = { mtimeMs: info.mtimeMs, size: info.size, raw: rawContent, gzipped, etag };
        if (rawContent.length <= maxCachedBytes) staticCache.set(cacheKey, entry);
      }
      const cacheControl = imageExts.has(ext)
        ? 'public, max-age=3600'
        : /^chunk-[A-Za-z0-9_-]+\.js$/.test(name)
          ? 'public, max-age=31536000, immutable'
          : 'no-cache';
      if (matchesEtag(req, entry.etag)) {
        const headers = { ETag: entry.etag, 'Cache-Control': cacheControl };
        if (entry.gzipped) headers.Vary = varyHeader(res, 'Accept-Encoding');
        res.writeHead(304, headers);
        return res.end();
      }
      const useGzip = Boolean(res._acceptGzip && entry.gzipped);
      const bodyBuf = useGzip ? entry.gzipped : entry.raw;
      const headers = { 'Content-Type': type, 'Content-Length': bodyBuf.length, 'Cache-Control': cacheControl, ETag: entry.etag };
      if (entry.gzipped) headers.Vary = varyHeader(res, 'Accept-Encoding');
      if (useGzip) headers['Content-Encoding'] = 'gzip';
      res.writeHead(200, headers);
      return res.end(method === 'HEAD' ? undefined : bodyBuf);
    }
    if (resource === 'health' && method === 'GET') return send(res, await db.healthCheck());
    if (resource === 'stripe-webhook' && method === 'POST') return await stripeWebhook(req, res);
    if (resource === 'razorpay-webhook' && method === 'POST') return await razorpayWebhook(req, res);
    if (method !== 'GET' && req.headers.origin && !allowedOrigins.has(req.headers.origin)) fail(403, 'Open Kinfolk from its configured address.');
    const authHeader = String(req.headers.authorization || '');
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const token = bearerToken || cookies(req)[cookieName];
    const sessionHash = token ? hash(token) : null;
    const user = sessionHash && await get('SELECT u.* FROM users u JOIN sessions s ON s.user_id = u.id WHERE s.token = ? AND s.expires >= ?', sessionHash, Date.now());
    if (resource === 'session' && method === 'GET') {
      let sessionUser = null;
      if (user) {
        const [{ count: memberCount }] = [await get('SELECT COUNT(*) AS count FROM members m JOIN trees t ON t.id = m.tree_id WHERE t.user_id = ?', user.id)];
        const treeRow = await get('SELECT COUNT(*) AS count FROM trees WHERE user_id = ?', user.id);
        const photoRow = await get('SELECT COUNT(DISTINCT p.member_id) AS count FROM photos p JOIN members m ON m.id = p.member_id JOIN trees t ON t.id = m.tree_id WHERE t.user_id = ?', user.id);
        const memRow = await get('SELECT COUNT(*) AS count FROM memories mm JOIN trees t ON t.id = mm.tree_id WHERE t.user_id = ?', user.id);
        sessionUser = {
          ...profile(user),
          treeCount: Number(treeRow?.count || 0),
          memberCount: Number(memberCount || 0),
          photoCount: Number(photoRow?.count || 0),
          memoryCount: Number(memRow?.count || 0)
        };
      }
      return send(res, { user: sessionUser, limits, billingEnabled, packBillingEnabled, playBilling, emailEnabled, googleEnabled, ads, supportEmail: publicSupportEmail });
    }
    if (resource === 'share' && id && method === 'GET') {
      const sharedTree = await get('SELECT t.*, u.plan AS owner_plan FROM trees t JOIN users u ON u.id = t.user_id WHERE t.share_token = ?', id);
      if (!sharedTree) fail(404, 'Shared family tree not found or link has been revoked.');
      if (sharedTree.share_expires && Number(sharedTree.share_expires) < Date.now()) fail(410, 'This shared family link has expired.');
      if (sharedTree.owner_plan !== 'premium') fail(403, 'This shared family link is currently inactive.');
      return send(res, await treePayload(sharedTree, { readOnly: true }));
    }
    if (resource === 'share-photo' && id && method === 'GET') {
      const shareToken = field(url.searchParams.get('token'), 64, true);
      const photo = await get(`SELECT p.bytes, t.share_expires FROM photos p JOIN members m ON m.id = p.member_id
        JOIN trees t ON t.id = m.tree_id JOIN users u ON u.id = t.user_id
        WHERE p.id = ? AND t.share_token = ? AND u.plan = 'premium'`, id, shareToken);
      if (!photo || (photo.share_expires && Number(photo.share_expires) < Date.now())) fail(404, 'Photo not found.');
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=300' });
      return res.end(photo.bytes);
    }
    if (resource === 'share-memory' && id && method === 'GET') {
      const shareToken = field(url.searchParams.get('token'), 64, true);
      const mem = await get(`SELECT mm.bytes, t.share_expires FROM memories mm JOIN trees t ON t.id = mm.tree_id JOIN users u ON u.id = t.user_id
        WHERE mm.id = ? AND t.share_token = ? AND u.plan = 'premium'`, id, shareToken);
      if (!mem || (mem.share_expires && Number(mem.share_expires) < Date.now())) fail(404, 'Memory not found.');
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=300' });
      return res.end(mem.bytes);
    }
    if (resource === 'share-voice' && id && (method === 'GET' || method === 'HEAD')) {
      const shareToken = field(url.searchParams.get('token'), 64, true);
      const voice = await get(`SELECT v.id, v.bytes, v.mime, v.created_at, t.share_expires FROM voice_stories v JOIN trees t ON t.id = v.tree_id JOIN users u ON u.id = t.user_id
        WHERE v.id = ? AND t.share_token = ? AND u.plan = 'premium'`, id, shareToken);
      if (!voice || (voice.share_expires && Number(voice.share_expires) < Date.now())) fail(404, 'Voice story not found.');
      return sendAudioRange(req, res, voice.bytes, voice.mime, 'private, max-age=300', { id: voice.id, createdAt: voice.created_at });
    }
    if (resource === 'invite' && id && method === 'GET' && !subresource) {
      const invite = await get(`SELECT i.role, i.label, i.expires, t.name AS tree_name, u.name AS owner_name
        FROM tree_invites i JOIN trees t ON t.id = i.tree_id JOIN users u ON u.id = t.user_id
        WHERE i.token = ?`, id);
      if (!invite || Number(invite.expires) < Date.now()) fail(404, 'Invite link not found or has expired.');
      return send(res, { treeName: invite.tree_name, ownerName: invite.owner_name, role: invite.role, label: invite.label });
    }
    if (resource === 'claim' && id) {
      if (method === 'GET') {
        const link = await get(`SELECT c.expires, m.*, t.name AS tree_name
          FROM claim_links c JOIN members m ON m.id = c.member_id JOIN trees t ON t.id = c.tree_id
          WHERE c.token = ?`, id);
        if (!link || Number(link.expires) < Date.now()) fail(404, 'This profile update link has expired or was already used.');
        return send(res, {
          treeName: link.tree_name,
          member: {
            id: link.id, name: link.name, birth: link.birth, gender: link.gender,
            houseName: link.house_name || '', anniversary: link.anniversary || '',
            nakshatra: link.nakshatra || '', occupation: link.occupation || '',
            phone: link.phone || '', address: link.address || '', note: link.note || ''
          }
        });
      }
      if (method === 'POST') {
        await throttle('claim:' + clientIp(req), 20, 15);
        const input = await raw(req, 2 * 1024 * 1024).then(buf => {
          try { return JSON.parse(buf.toString('utf8')); } catch { fail(400, 'Invalid request.'); }
        });
        const link = await get('SELECT * FROM claim_links WHERE token = ?', id);
        if (!link || Number(link.expires) < Date.now()) fail(404, 'This profile update link has expired or was already used.');
        const birth = field(input.birth, 10);
        const anniversary = field(input.anniversary, 10);
        if (!validIsoDate(birth) || !validIsoDate(anniversary)) fail(400, 'Enter a valid date.');
        const gender = field(input.gender, 20).toLowerCase();
        if (gender && !['male', 'female', 'other'].includes(gender)) fail(400, 'Choose a valid gender option.');
        const payload = JSON.stringify({
          name: field(input.name, 120),
          birth,
          gender,
          houseName: field(input.houseName, 120),
          anniversary,
          nakshatra: field(input.nakshatra, 60),
          occupation: field(input.occupation, 100),
          phone: field(input.phone, 40),
          address: field(input.address, 500),
          note: field(input.note, 3000)
        });
        let photoBytes = null;
        if (typeof input.photoBase64 === 'string' && input.photoBase64) {
          const b64 = input.photoBase64.replace(/^data:image\/jpeg;base64,/, '');
          photoBytes = Buffer.from(b64, 'base64');
          if (photoBytes.length > 1_800_000) fail(413, 'Photo must be under 1.8 MB.');
          if (photoBytes.length < 4 || photoBytes[0] !== 255 || photoBytes[1] !== 216 || photoBytes.at(-2) !== 255 || photoBytes.at(-1) !== 217) {
            fail(400, 'Invalid JPEG photo.');
          }
        }
        const submittedBy = field(input.submittedBy, 100) || field(input.name, 100) || 'Relative';
        await transaction(async tx => {
          const deleted = (await tx.run('DELETE FROM claim_links WHERE token = ?', id)).changes;
          if (!deleted) fail(404, 'This profile update link was already used.');
          await tx.run(
            'INSERT INTO profile_claims (id, tree_id, member_id, submitted_by, payload, photo_bytes, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            randomUUID(), link.tree_id, link.member_id, submittedBy, payload, photoBytes, 'pending', Date.now()
          );
        });
        return send(res, { ok: true, message: 'Submitted! The family tree owner will review and publish your update.' }, 201);
      }
    }
    if (resource === 'auth' && id === 'google' && method === 'GET') return await googleAuth(req, res, url, subresource);
    if (resource === 'auth') return await auth(req, res, id, user, sessionHash);
    if (resource === 'beta-signup' && !id && method === 'POST') {
      await throttle('beta:' + clientIp(req), 12, 15);
      const input = await body(req);
      const email = emailAddress(input.email);
      const name = field(input.name, 100);
      const deviceNote = field(input.deviceNote, 120);
      const now = Date.now();
      await run(
        `INSERT INTO beta_signups (id, email, name, device_note, created_at) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (email) DO UPDATE SET name = CASE WHEN excluded.name != '' THEN excluded.name ELSE beta_signups.name END,
         device_note = CASE WHEN excluded.device_note != '' THEN excluded.device_note ELSE beta_signups.device_note END`,
        randomUUID(), email, name, deviceNote, now
      );
      if (emailEnabled) {
        sendEmail({
          to: supportEmail,
          replyTo: email,
          subject: '[Aalayam Android Beta] ' + email,
          text: 'Android Closed Beta Tester Request\n\nGoogle Play Email: ' + email +
            (name ? '\nName: ' + name : '') +
            (deviceNote ? '\nDevice: ' + deviceNote : '')
        }).catch(err => console.error('Beta notify error:', err.message));
      }
      return send(res, { ok: true, message: 'You’re on the Android closed beta list! Check your Gmail for the Google Play opt-in invite.' }, 201);
    }
    if (resource === 'support' && method === 'POST') {
      if (!emailEnabled) fail(503, 'Support email delivery is not configured in this environment.');
      await throttle('support:' + (user?.id || clientIp(req)), 30, 5);
      const input = await body(req);
      const rawCategory = field(input.category, 40) || 'Feedback';
      const category = ['Feedback', 'Support', 'Bug Report', 'Billing'].includes(rawCategory) ? rawCategory : 'Feedback';
      const subject = field(input.subject, 120, true);
      const msg = field(input.message, 3000, true);
      const replyEmail = user ? user.email : emailAddress(input.email);
      const lines = [
        'Category: ' + category,
        'From: ' + (user ? user.name + ' <' + user.email + '>' : replyEmail),
        'Plan: ' + (user ? (user.plan || 'free') : 'guest'),
        ...(user ? ['User ID: ' + user.id] : []),
        '',
        msg
      ];
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: env.MAIL_FROM,
          to: [supportEmail],
          reply_to: replyEmail,
          subject: '[Aalayam ' + category + '] ' + subject,
          text: lines.join('\n')
        }),
        signal: AbortSignal.timeout(8000)
      });
      if (!response.ok) {
        const detail = await response.text().catch(() => '');
        console.error('Support email error:', response.status, detail);
        fail(502, 'Could not send your message right now. Please try again shortly.');
      }
      return send(res, { ok: true });
    }
    if (!user) fail(401, 'Sign in to access your family.');
    if (resource === 'account' && !id && method === 'DELETE') {
      await throttle('delete-account:' + user.id, 15, 5);
      await run('DELETE FROM users WHERE id = ?', user.id);
      cookie(res, '', 0, req.headers.origin || '');
      return send(res, { ok: true });
    }
    if (resource === 'play' && id === 'verify' && method === 'POST') {
      if (!playServiceAccount) fail(503, 'Google Play Billing is not configured on the server.');
      await throttle('billing:' + user.id, 20, 10);
      const input = await body(req);
      const tier = input.tier === 'premium' ? 'premium' : 'pack';
      const productId = field(input.productId, 120);
      const purchaseToken = field(input.purchaseToken, 1024, true);
      const result = await verifyAndGrantPlayPurchase(user.id, { tier, productId, purchaseToken });
      return send(res, { ok: true, ...result });
    }
    if (resource === 'play' && id === 'restore' && method === 'POST') {
      if (!playServiceAccount) fail(503, 'Google Play Billing is not configured on the server.');
      await throttle('billing:' + user.id, 15, 10);
      const input = await body(req);
      const items = Array.isArray(input.purchases) ? input.purchases.slice(0, 10) : [];
      const restored = [];
      for (const item of items) {
        if (!item || typeof item !== 'object') continue;
        const productId = field(item.productId, 120);
        const purchaseToken = field(item.purchaseToken, 1024);
        if (!purchaseToken || (productId !== playPackProductId && productId !== playPremiumProductId)) continue;
        try {
          const outcome = await verifyAndGrantPlayPurchase(user.id, {
            tier: productId === playPremiumProductId ? 'premium' : 'pack',
            productId,
            purchaseToken
          });
          if (!outcome.pending) restored.push(outcome.tier);
        } catch (error) {
          console.warn('Play restore skip:', error.message);
        }
      }
      const updated = await get('SELECT plan FROM users WHERE id = ?', user.id);
      return send(res, { ok: true, restored, plan: updated?.plan || 'free' });
    }
    if (resource === 'razorpay' && id === 'verify' && method === 'POST') {
      if (!razorpayPackEnabled) fail(503, 'Razorpay is not configured.');
      await throttle('billing:' + user.id, 20, 10);
      const input = await body(req);
      const tier = input.tier === 'pack' ? 'pack' : 'premium';
      const paymentId = field(input.razorpay_payment_id, 64, true);
      const signature = field(input.razorpay_signature, 128, true);
      if (!/^pay_\w+$/.test(paymentId) || !/^[a-f0-9]{64}$/.test(signature)) fail(400, 'Invalid payment verification payload.');
      if (tier === 'pack') {
        const orderId = field(input.razorpay_order_id, 64, true);
        if (!/^order_\w+$/.test(orderId)) fail(400, 'Invalid order ID.');
        const expected = createHmac('sha256', env.RAZORPAY_KEY_SECRET).update(orderId + '|' + paymentId).digest('hex');
        if (!equal(Buffer.from(signature, 'hex'), Buffer.from(expected, 'hex'))) fail(400, 'Payment signature verification failed.');
        const [order, pay] = await Promise.all([razorpay('orders/' + orderId), razorpay('payments/' + paymentId)]);
        if (order.notes?.user_id !== user.id || order.notes?.tier !== 'pack') fail(403, 'Order does not belong to this account.');
        if (pay.order_id !== orderId || pay.amount !== 9900 || pay.currency !== 'INR' || !['captured', 'authorized'].includes(pay.status)) {
          fail(400, 'Payment has not been completed.');
        }
        await grantPlanForPayment(user.id, 'pack', paymentId, null);
        return send(res, { ok: true, plan: 'pack' });
      }
      if (!razorpaySubEnabled) fail(503, 'Razorpay subscriptions are not configured.');
      const subId = field(input.razorpay_subscription_id, 64, true);
      if (!/^sub_\w+$/.test(subId)) fail(400, 'Invalid subscription ID.');
      const expected = createHmac('sha256', env.RAZORPAY_KEY_SECRET).update(paymentId + '|' + subId).digest('hex');
      if (!equal(Buffer.from(signature, 'hex'), Buffer.from(expected, 'hex'))) fail(400, 'Subscription signature verification failed.');
      const [sub, pay] = await Promise.all([razorpay('subscriptions/' + subId), razorpay('payments/' + paymentId)]);
      if (sub.notes?.user_id !== user.id || sub.notes?.tier !== 'premium') fail(403, 'Subscription does not belong to this account.');
      if (!['captured', 'authorized'].includes(pay.status) || !['active', 'authenticated', 'created'].includes(sub.status)) {
        fail(400, 'Subscription payment has not been completed.');
      }
      const rzpEnd = sub.current_end ? Number(sub.current_end) * 1000 : null;
      await grantPlanForPayment(user.id, 'premium', paymentId, subId, rzpEnd);
      return send(res, { ok: true, plan: 'premium' });
    }
    if (resource === 'billing' && method === 'POST' && ['checkout', 'portal'].includes(id)) {
      if (!billingEnabled && !packBillingEnabled) fail(503, 'Online billing has not been configured.');
      await throttle('billing:' + user.id, 15, 10);
      if (id === 'portal') {
        if (!user.stripe_customer) fail(400, 'Manage or cancel UPI/card subscriptions from your Razorpay receipt or bank app.');
        const session = await stripe('billing_portal/sessions', { customer: user.stripe_customer, return_url: origin });
        return send(res, { url: session.url });
      }
      const reqBody = await body(req).catch(() => ({}));
      const tier = reqBody.tier === 'pack' ? 'pack' : 'premium';
      if (tier === 'pack' && !packBillingEnabled) fail(503, 'One-time pack billing has not been configured.');
      if (tier === 'premium' && !billingEnabled) fail(503, 'Subscription billing has not been configured.');
      const currentPlan = (await get('SELECT plan FROM users WHERE id = ?', user.id))?.plan;
      if (currentPlan === 'premium') fail(409, 'Your Premium subscription is already active.');
      if (tier === 'pack' && currentPlan === 'pack') fail(409, 'Your ₹99 Heritage Pack is already active.');
      if (tier === 'pack' && razorpayPackEnabled) {
        const order = await razorpay('orders', {
          amount: 9900,
          currency: 'INR',
          receipt: 'pack_' + user.id.slice(0, 12) + '_' + Date.now(),
          notes: { user_id: user.id, tier: 'pack' }
        });
        return send(res, { provider: 'razorpay', keyId: env.RAZORPAY_KEY_ID, tier: 'pack', orderId: order.id, amount: order.amount, currency: order.currency,
          prefill: { name: user.name, email: user.email } });
      }
      if (tier === 'premium' && razorpaySubEnabled) {
        const sub = await razorpay('subscriptions', {
          plan_id: env.RAZORPAY_PREMIUM_PLAN_ID,
          total_count: 120,
          customer_notify: 1,
          notes: { user_id: user.id, tier: 'premium' }
        });
        return send(res, { provider: 'razorpay', keyId: env.RAZORPAY_KEY_ID, tier: 'premium', subscriptionId: sub.id,
          prefill: { name: user.name, email: user.email } });
      }
      let customer = user.stripe_customer;
      if (!customer) {
        const result = await stripe('customers', { email: user.email, 'metadata[user_id]': user.id }, 'kinfolk-customer-' + user.id);
        await run('UPDATE users SET stripe_customer = ? WHERE id = ?', result.id, user.id);
        customer = result.id;
      }
      if (tier === 'premium' && stripeSubEnabled) await syncBilling(customer);
      const priceId = tier === 'pack' ? env.STRIPE_PACK_PRICE_ID : env.STRIPE_PRICE_ID;
      const mode = tier === 'pack' ? 'payment' : 'subscription';
      const session = await stripe('checkout/sessions', { customer, mode,
        'line_items[0][price]': priceId, 'line_items[0][quantity]': '1',
        'metadata[tier]': tier,
        success_url: origin + '/#billing-success', cancel_url: origin + '/#plans' },
      'kinfolk-checkout-' + tier + '-' + user.id + '-' + Math.floor(Date.now() / 3_600_000));
      return send(res, { url: session.url });
    }
    if (resource === 'invite' && id && subresource === 'accept' && method === 'POST') {
      const invite = await get('SELECT * FROM tree_invites WHERE token = ?', id);
      if (!invite || Number(invite.expires) < Date.now()) fail(404, 'Invite link not found or has expired.');
      const tree = await get('SELECT * FROM trees WHERE id = ?', invite.tree_id);
      if (!tree) fail(404, 'Family tree no longer exists.');
      if (tree.user_id === user.id) return send(res, { treeId: tree.id, role: 'owner' });
      const role = invite.role === 'editor' ? 'editor' : 'viewer';
      await run(
        `INSERT INTO tree_collaborators (tree_id, user_id, role, created_at) VALUES (?, ?, ?, ?)
         ON CONFLICT (tree_id, user_id) DO UPDATE SET role = excluded.role`,
        tree.id, user.id, role, Date.now()
      );
      return send(res, { treeId: tree.id, role });
    }
    if (resource === 'claims' && id && subresource === 'resolve' && method === 'POST') {
      const claim = await get('SELECT * FROM profile_claims WHERE id = ?', id);
      if (!claim) fail(404, 'Submission not found.');
      const access = await getTreeAccess(claim.tree_id, user.id);
      if (!access || access.role !== 'owner') fail(403, 'Only the tree owner can approve updates.');
      const actionInput = field((await body(req)).action, 20, true);
      if (!['approve', 'reject'].includes(actionInput)) fail(400, 'Choose approve or reject.');
      if (actionInput === 'reject') {
        await run("UPDATE profile_claims SET status = 'rejected' WHERE id = ?", id);
        return send(res, { status: 'rejected' });
      }
      const data = JSON.parse(claim.payload || '{}');
      await transaction(async tx => {
        const m = await tx.get('SELECT * FROM members WHERE id = ? AND tree_id = ?', claim.member_id, claim.tree_id);
        if (!m) fail(404, 'Member no longer exists.');
        await tx.run(
          `UPDATE members SET name = ?, birth = ?, gender = ?, house_name = ?, anniversary = ?, nakshatra = ?, occupation = ?, phone = ?, address = ?, note = ?
           WHERE id = ?`,
          data.name || m.name,
          data.birth || m.birth,
          data.gender || m.gender,
          data.houseName !== undefined ? data.houseName : m.house_name,
          data.anniversary !== undefined ? data.anniversary : m.anniversary,
          data.nakshatra !== undefined ? data.nakshatra : m.nakshatra,
          data.occupation !== undefined ? data.occupation : m.occupation,
          data.phone !== undefined ? data.phone : m.phone,
          data.address !== undefined ? data.address : m.address,
          data.note !== undefined ? data.note : m.note,
          m.id
        );
        if (claim.photo_bytes) {
          await tx.run('DELETE FROM photos WHERE member_id = ?', m.id);
          await tx.run('INSERT INTO photos (id, member_id, created_at, bytes) VALUES (?, ?, ?, ?)', randomUUID(), m.id, Date.now(), claim.photo_bytes);
        }
        await tx.run("UPDATE profile_claims SET status = 'approved' WHERE id = ?", id);
      });
      return send(res, { status: 'approved' });
    }
    if (resource === 'trees' && !id) {
      if (method === 'GET') {
        const owned = (await all('SELECT id, name, created_at FROM trees WHERE user_id = ? ORDER BY created_at, id', user.id))
          .map(t => ({ id: t.id, name: t.name, role: 'owner' }));
        const shared = (await all(
          `SELECT t.id, t.name, c.role FROM tree_collaborators c JOIN trees t ON t.id = c.tree_id
           WHERE c.user_id = ? ORDER BY c.created_at, t.id`,
          user.id
        )).map(t => ({ id: t.id, name: t.name, role: t.role }));
        return send(res, { trees: [...owned, ...shared] });
      }
      if (method === 'POST') {
        const name = field((await body(req)).name, 100, true);
        const treeId = randomUUID();
        await transaction(async tx => {
          const userPlan = (await tx.get('SELECT plan FROM users WHERE id = ?', user.id))?.plan || 'free';
          if (userPlan !== 'premium') {
            const cap = userPlan === 'pack' ? limits.packTrees : limits.trees;
            const { count } = await tx.get('SELECT COUNT(*) AS count FROM trees WHERE user_id = ?', user.id);
            if (Number(count) >= cap) {
              const label = userPlan === 'pack' ? 'Heritage Pack' : 'Free plan';
              fail(409, 'Your ' + label + ' allows up to ' + cap + (cap === 1 ? ' family tree.' : ' family trees.') + ' Upgrade to create more.');
            }
          }
          await tx.run('INSERT INTO trees (id, user_id, name, created_at) VALUES (?, ?, ?, ?)', treeId, user.id, name, Date.now());
        });
        return send(res, { id: treeId, name, role: 'owner' }, 201);
      }
    } else if (resource === 'trees') {
      const access = await getTreeAccess(id, user.id);
      if (!access) fail(404, 'Tree not found.');
      const { tree, role, meMemberId } = access;
      if (method === 'GET' && !subresource) return send(res, await treePayload(tree, { role, meMemberId }));
      if (method === 'PATCH' && !subresource) {
        if (role !== 'owner') fail(403, 'Only the tree owner can rename this tree.');
        const name = field((await body(req)).name, 100, true);
        await run('UPDATE trees SET name = ? WHERE id = ?', name, id);
        return send(res, { id, name });
      }
      if (method === 'DELETE' && !subresource) {
        if (role !== 'owner') fail(403, 'Only the tree owner can delete this tree.');
        await run('DELETE FROM trees WHERE id = ?', id);
        return send(res, {});
      }
      if (method === 'PATCH' && subresource === 'me') {
        const memberId = field((await body(req)).memberId, 36) || null;
        if (memberId) {
          const exists = await get('SELECT id FROM members WHERE id = ? AND tree_id = ?', memberId, id);
          if (!exists) fail(400, 'Choose a member from this tree.');
        }
        if (role === 'owner') await run('UPDATE trees SET me_member_id = ? WHERE id = ?', memberId, id);
        else await run('UPDATE tree_collaborators SET me_member_id = ? WHERE tree_id = ? AND user_id = ?', memberId, id, user.id);
        return send(res, { meMemberId: memberId });
      }
      if (subresource === 'collaborators') {
        if (method === 'GET') {
          if (role !== 'owner') fail(403, 'Only the tree owner can manage collaborators.');
          const collaborators = await all(
            `SELECT c.user_id AS id, c.role, u.name, u.email FROM tree_collaborators c
             JOIN users u ON u.id = c.user_id WHERE c.tree_id = ? ORDER BY c.created_at`,
            id
          );
          const invites = await all(
            'SELECT token, role, label, expires FROM tree_invites WHERE tree_id = ? AND expires >= ? ORDER BY created_at DESC',
            id, Date.now()
          );
          return send(res, { collaborators, invites });
        }
        if (method === 'DELETE' && subid) {
          if (role !== 'owner' && subid !== user.id) fail(403, 'Not allowed.');
          await run('DELETE FROM tree_collaborators WHERE tree_id = ? AND user_id = ?', id, subid);
          return send(res, {});
        }
      }
      if (subresource === 'invites') {
        if (role !== 'owner') fail(403, 'Only the tree owner can manage invite links.');
        if (method === 'POST') {
          if ((user.plan || 'free') !== 'premium') fail(403, 'Co-Editor & Viewer collaboration invites require Premium.');
          const input = await body(req);
          const invRole = input.role === 'editor' ? 'editor' : 'viewer';
          const label = field(input.label, 80);
          const days = Math.min(90, Math.max(1, Number.parseInt(input.expiresInDays || '14', 10) || 14));
          const expires = Date.now() + days * 86_400_000;
          const tokenStr = randomBytes(16).toString('base64url');
          await run(
            'INSERT INTO tree_invites (token, tree_id, role, label, created_by, created_at, expires) VALUES (?, ?, ?, ?, ?, ?, ?)',
            tokenStr, id, invRole, label, user.id, Date.now(), expires
          );
          return send(res, { token: tokenStr, role: invRole, label, expires }, 201);
        }
        if (method === 'DELETE' && subid) {
          await run('DELETE FROM tree_invites WHERE token = ? AND tree_id = ?', subid, id);
          return send(res, {});
        }
      }
      if (subresource === 'links' && method === 'GET') {
        if (role !== 'owner') fail(403, 'Only the tree owner can view active links.');
        const now = Date.now();
        const invites = await all(
          'SELECT token, role, label, created_at, expires FROM tree_invites WHERE tree_id = ? AND expires >= ? ORDER BY created_at DESC',
          id, now
        );
        const claimLinks = await all(
          `SELECT c.token, c.member_id, c.created_at, c.expires, m.name AS member_name
           FROM claim_links c JOIN members m ON m.id = c.member_id
           WHERE c.tree_id = ? AND c.expires >= ? ORDER BY c.created_at DESC`,
          id, now
        );
        const shareActive = Boolean(tree.share_token && (!tree.share_expires || Number(tree.share_expires) >= now));
        return send(res, {
          share: shareActive ? { token: tree.share_token, expires: tree.share_expires ? Number(tree.share_expires) : null } : null,
          invites: invites.map(i => ({ token: i.token, role: i.role, label: i.label, createdAt: Number(i.created_at || 0), expires: Number(i.expires) })),
          claimLinks: claimLinks.map(c => ({ token: c.token, memberId: c.member_id, memberName: c.member_name, createdAt: Number(c.created_at || 0), expires: Number(c.expires) }))
        });
      }
      if (subresource === 'claim-links') {
        if (role !== 'owner') fail(403, 'Only the tree owner can manage update links.');
        if (method === 'GET') {
          const rows = await all(
            `SELECT c.token, c.member_id, c.created_at, c.expires, m.name AS member_name
             FROM claim_links c JOIN members m ON m.id = c.member_id
             WHERE c.tree_id = ? AND c.expires >= ? ORDER BY c.created_at DESC`,
            id, Date.now()
          );
          return send(res, {
            links: rows.map(r => ({ token: r.token, memberId: r.member_id, memberName: r.member_name, createdAt: Number(r.created_at || 0), expires: Number(r.expires) }))
          });
        }
        if (method === 'DELETE' && subid) {
          await run('DELETE FROM claim_links WHERE token = ? AND tree_id = ?', subid, id);
          return send(res, { revoked: true });
        }
      }
      if (subresource === 'claims' && method === 'GET') {
        if (role !== 'owner') fail(403, 'Only the tree owner can review submissions.');
        const rows = await all(
          `SELECT c.id, c.member_id, c.submitted_by, c.payload, c.created_at, (c.photo_bytes IS NOT NULL) AS has_photo, m.name AS current_name
           FROM profile_claims c JOIN members m ON m.id = c.member_id
           WHERE c.tree_id = ? AND c.status = 'pending' ORDER BY c.created_at DESC`,
          id
        );
        return send(res, {
          claims: rows.map(r => ({
            id: r.id,
            memberId: r.member_id,
            currentName: r.current_name,
            submittedBy: r.submitted_by,
            hasPhoto: Boolean(r.has_photo),
            createdAt: Number(r.created_at || 0),
            fields: JSON.parse(r.payload || '{}')
          }))
        });
      }
      if (subresource === 'merge' && method === 'POST') {
        if (role === 'viewer') fail(403, 'Viewers cannot merge trees.');
        const ownerPlan = (await get('SELECT plan FROM users WHERE id = ?', tree.user_id))?.plan || 'free';
        if (ownerPlan !== 'premium') fail(403, 'Tree Merging requires Premium.');
        const input = await body(req);
        const sourceTreeId = field(input.sourceTreeId, 36, true);
        if (sourceTreeId === id) fail(400, 'Choose a different tree to merge from.');
        const sourceAccess = await getTreeAccess(sourceTreeId, user.id);
        if (!sourceAccess) fail(404, 'Source tree not found.');
        const bridgeSourceMemberId = field(input.bridgeSourceMemberId, 36) || null;
        const bridgeTargetMemberId = field(input.bridgeTargetMemberId, 36) || null;
        const relation = field(input.relation, 20);
        await transaction(async tx => {
          const sourceMembers = await tx.all('SELECT * FROM members WHERE tree_id = ? ORDER BY created_at, id', sourceTreeId);
          if (!sourceMembers.length) fail(400, 'The selected source tree has no members.');
          const ownerPlan = (await tx.get('SELECT plan FROM users WHERE id = ?', tree.user_id))?.plan || 'free';
          if (ownerPlan !== 'premium') {
            const cap = ownerPlan === 'pack' ? limits.packMembers : limits.members;
            const { count } = await tx.get('SELECT COUNT(*) AS count FROM members WHERE tree_id = ?', id);
            if (Number(count) + sourceMembers.length > cap) {
              fail(409, 'Merging adds ' + sourceMembers.length + ' members, exceeding the ' + cap + ' members/tree limit.');
            }
          }
          const idMap = new Map();
          const now = Date.now();
          for (const sm of sourceMembers) {
            const newId = randomUUID();
            idMap.set(sm.id, newId);
            await tx.run(
              `INSERT INTO members (id, tree_id, name, birth, death, address, note, parent_id, other_parent_id, spouse_id, gender, house_name, anniversary, nakshatra, occupation, phone, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, ?, ?, ?, ?, ?, ?, ?)`,
              newId, id, sm.name, sm.birth, sm.death, sm.address, sm.note, sm.gender || '',
              sm.house_name || '', sm.anniversary || '', sm.nakshatra || '', sm.occupation || '', sm.phone || '', now
            );
          }
          for (const sm of sourceMembers) {
            const newId = idMap.get(sm.id);
            const p1 = sm.parent_id ? (idMap.get(sm.parent_id) || null) : null;
            const p2 = sm.other_parent_id ? (idMap.get(sm.other_parent_id) || null) : null;
            const sp = sm.spouse_id ? (idMap.get(sm.spouse_id) || null) : null;
            if (p1 || p2 || sp) {
              await tx.run('UPDATE members SET parent_id = ?, other_parent_id = ?, spouse_id = ? WHERE id = ?', p1, p2, sp, newId);
            }
          }
          if (bridgeSourceMemberId && bridgeTargetMemberId && idMap.has(bridgeSourceMemberId)) {
            const targetRow = await tx.get('SELECT id, parent_id, other_parent_id FROM members WHERE id = ? AND tree_id = ?', bridgeTargetMemberId, id);
            const copiedBridgeId = idMap.get(bridgeSourceMemberId);
            if (targetRow && copiedBridgeId) {
              if (relation === 'spouse') {
                await syncSpouse(tx, copiedBridgeId, targetRow.id);
              } else if (relation === 'parent') {
                if (!targetRow.parent_id) await tx.run('UPDATE members SET parent_id = ? WHERE id = ?', copiedBridgeId, targetRow.id);
                else if (!targetRow.other_parent_id) await tx.run('UPDATE members SET other_parent_id = ? WHERE id = ?', copiedBridgeId, targetRow.id);
                else fail(400, 'The selected target member already has two parents.');
              } else if (relation === 'child') {
                const copiedRow = await tx.get('SELECT id, parent_id, other_parent_id FROM members WHERE id = ?', copiedBridgeId);
                if (copiedRow && !copiedRow.parent_id) await tx.run('UPDATE members SET parent_id = ? WHERE id = ?', targetRow.id, copiedBridgeId);
                else if (copiedRow && !copiedRow.other_parent_id) await tx.run('UPDATE members SET other_parent_id = ? WHERE id = ?', targetRow.id, copiedBridgeId);
                else fail(400, 'The selected person from the source tree already has two parents.');
              }
            }
          }
        });
        return send(res, { merged: true });
      }
      if (method === 'POST' && subresource === 'share') {
        if (role !== 'owner') fail(403, 'Only the tree owner can share this tree.');
        if ((user.plan || 'free') !== 'premium') fail(403, 'Read-only family share links require Premium.');
        const input = await body(req).catch(() => ({}));
        const days = input.expiresInDays === null || input.expiresInDays === 0 ? 0 : Math.min(365, Math.max(1, Number.parseInt(input.expiresInDays || '30', 10) || 30));
        const shareExpires = days > 0 ? Date.now() + days * 86_400_000 : null;
        const shareToken = tree.share_token || randomBytes(16).toString('base64url');
        await run('UPDATE trees SET share_token = ?, share_expires = ? WHERE id = ?', shareToken, shareExpires, id);
        return send(res, { shareToken, shareExpires });
      }
      if (method === 'DELETE' && subresource === 'share') {
        if (role !== 'owner') fail(403, 'Only the tree owner can revoke share links.');
        await run('UPDATE trees SET share_token = NULL, share_expires = NULL WHERE id = ?', id);
        return send(res, { shareToken: null, shareExpires: null });
      }
      if (method === 'POST' && subresource === 'members') {
        if (role === 'viewer') fail(403, 'Viewers cannot add members.');
        const input = await body(req);
        const memberId = randomUUID();
        const linkChildId = field(input.linkChildId, 36) || null;
        const rawChildIds = Array.isArray(input.childIds) ? input.childIds : [];
        const insertBetween = input.insertBetween && typeof input.insertBetween === 'object' ? input.insertBetween : null;
        const insertParentId = insertBetween ? (field(insertBetween.parentId, 36) || null) : null;
        const insertChildId = insertBetween ? (field(insertBetween.childId, 36) || null) : null;
        const linkSpouseWithParentId = field(input.linkSpouseWithParentId, 36) || null;
        const memberPayload = insertParentId && !input.parentId ? { ...input, parentId: insertParentId } : input;
        await transaction(async tx => {
          const ownerPlan = (await tx.get('SELECT plan FROM users WHERE id = ?', tree.user_id))?.plan || 'free';
          if (ownerPlan !== 'premium') {
            const cap = ownerPlan === 'pack' ? limits.packMembers : limits.members;
            const { count } = await tx.get('SELECT COUNT(*) AS count FROM members WHERE tree_id = ?', id);
            if (Number(count) >= cap) fail(409, 'This ' + (ownerPlan === 'pack' ? 'Heritage Pack' : 'Free') + ' tree allows ' + cap + ' members/tree. Upgrade to add more.');
          }
          const fields = await memberFields(memberPayload, tree, memberId, tx);
          const spouseId = fields[7];
          await tx.run(
            `INSERT INTO members (id, tree_id, name, birth, death, address, note, parent_id, other_parent_id, spouse_id, gender, house_name, anniversary, nakshatra, occupation, phone, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            memberId, id, ...fields, Date.now()
          );
          await syncSpouse(tx, memberId, spouseId);
          if (linkSpouseWithParentId && !spouseId) {
            await maybeLinkCoParentSpouse(tx, id, memberId, linkSpouseWithParentId);
          }
          if (insertParentId && insertChildId) {
            await applyInsertBetween(tx, id, memberId, insertParentId, insertChildId);
          }
          const combinedChildren = [...new Set([...(linkChildId ? [linkChildId] : []), ...rawChildIds])]
            .map(v => field(v, 36)).filter(cid => cid && cid !== insertChildId);
          if (combinedChildren.length) {
            await syncChildren(tx, id, memberId, combinedChildren, [fields[5], fields[6], fields[7]].filter(Boolean), false);
          }
        });
        return send(res, { id: memberId }, 201);
      }
      if (method === 'POST' && subresource === 'relations') {
        if (role === 'viewer') fail(403, 'Viewers cannot edit relationships.');
        const input = await body(req);
        const kind = field(input.kind, 24);
        const memberId = field(input.memberId, 36);
        const targetId = field(input.targetId, 36);
        const replaceParentId = field(input.replaceParentId, 36) || null;
        const linkSpouseWithParentId = field(input.linkSpouseWithParentId, 36) || null;
        if (!memberId || !targetId || memberId === targetId) fail(400, 'Choose two different members.');
        await transaction(async tx => {
          const rows = await tx.all('SELECT id, name, parent_id, other_parent_id, spouse_id FROM members WHERE tree_id = ?', id);
          const byId = new Map(rows.map(m => [m.id, m]));
          const anchor = byId.get(memberId);
          const target = byId.get(targetId);
          if (!anchor || !target) fail(404, 'Choose members from this tree.');
          if (kind === 'parent') {
            if (ancestorsOf(byId, targetId).has(memberId)) fail(400, 'This change would create a circular relationship.');
            if (anchor.spouse_id === targetId) fail(400, 'Spouse cannot also be listed as a parent.');
            await attachParent(tx, anchor, targetId);
            if (linkSpouseWithParentId) await maybeLinkCoParentSpouse(tx, id, targetId, linkSpouseWithParentId);
          } else if (kind === 'child') {
            if (ancestorsOf(byId, memberId).has(targetId)) fail(400, 'This change would create a circular relationship.');
            if (target.spouse_id === memberId) fail(400, 'Spouse cannot also be listed as a child.');
            await attachParent(tx, target, memberId);
          } else if (kind === 'spouse') {
            if (anchor.parent_id === targetId || anchor.other_parent_id === targetId || target.parent_id === memberId || target.other_parent_id === memberId) {
              fail(400, 'A parent and child cannot be linked as spouses.');
            }
            await tx.run('UPDATE members SET spouse_id = ? WHERE id = ?', targetId, memberId);
            await syncSpouse(tx, memberId, targetId);
          } else if (kind === 'sibling') {
            const aParents = [anchor.parent_id, anchor.other_parent_id].filter(Boolean);
            const tParents = [target.parent_id, target.other_parent_id].filter(Boolean);
            if (aParents.some(p => tParents.includes(p))) return;
            if (aParents.length && !tParents.length) {
              if (ancestorsOf(byId, aParents[0]).has(targetId)) fail(400, 'This change would create a circular relationship.');
              await tx.run('UPDATE members SET parent_id = ?, other_parent_id = ? WHERE id = ?', anchor.parent_id, anchor.other_parent_id, targetId);
            } else if (tParents.length && !aParents.length) {
              if (ancestorsOf(byId, tParents[0]).has(memberId)) fail(400, 'This change would create a circular relationship.');
              await tx.run('UPDATE members SET parent_id = ?, other_parent_id = ? WHERE id = ?', target.parent_id, target.other_parent_id, memberId);
            } else if (!aParents.length && !tParents.length) {
              fail(400, 'Add a parent to either member first so they can share a parent branch.');
            } else {
              fail(400, 'Both members already have different parents listed. Edit their profiles to adjust parents.');
            }
          } else if (kind === 'insert-between') {
            if (!replaceParentId) fail(400, 'Choose the parent-child link to insert between.');
            await applyInsertBetween(tx, id, targetId, replaceParentId, memberId);
          } else {
            fail(400, 'Unsupported relationship type.');
          }
        });
        return send(res, { linked: true });
      }
    } else if (resource === 'members' && id) {
      const access = await getMemberAccess(id, user.id);
      if (!access) fail(404, 'Member not found.');
      const { tree, role } = access;
      if (method === 'PATCH' && !subresource) {
        if (role === 'viewer') fail(403, 'Viewers cannot edit profiles.');
        const input = await body(req);
        await transaction(async tx => {
          if (!(await tx.get('SELECT id FROM members WHERE id = ?', id))) fail(404, 'Member not found.');
          const fields = await memberFields(input, tree, id, tx);
          const spouseId = fields[7];
          await tx.run(
            `UPDATE members SET name = ?, birth = ?, death = ?, address = ?, note = ?, parent_id = ?, other_parent_id = ?, spouse_id = ?, gender = ?,
             house_name = ?, anniversary = ?, nakshatra = ?, occupation = ?, phone = ? WHERE id = ?`,
            ...fields, id
          );
          await syncSpouse(tx, id, spouseId);
          if (Array.isArray(input.childIds)) {
            await syncChildren(tx, tree.id, id, input.childIds, [fields[5], fields[6], fields[7]].filter(Boolean), true);
          }
        });
        return send(res, {});
      }
      if (method === 'DELETE' && !subresource) {
        if (role === 'viewer') fail(403, 'Viewers cannot delete members.');
        await transaction(async tx => {
          await tx.run('UPDATE members SET spouse_id = NULL WHERE spouse_id = ?', id);
          await tx.run('UPDATE members SET parent_id = other_parent_id, other_parent_id = NULL WHERE parent_id = ?', id);
          await tx.run('DELETE FROM members WHERE id = ?', id);
        });
        return send(res, {});
      }
      if (method === 'GET' && subresource === 'claim-links') {
        if (role !== 'owner') fail(403, 'Only the tree owner can view update links.');
        const rows = await all(
          'SELECT token, created_at, expires FROM claim_links WHERE member_id = ? AND tree_id = ? AND expires >= ? ORDER BY created_at DESC',
          id, tree.id, Date.now()
        );
        return send(res, { links: rows.map(r => ({ token: r.token, createdAt: Number(r.created_at || 0), expires: Number(r.expires) })) });
      }
      if (method === 'POST' && subresource === 'claim-link') {
        if (role !== 'owner') fail(403, 'Only the tree owner can generate profile update links.');
        if (!['pack', 'premium'].includes(user.plan || 'free')) fail(403, 'Invite to update links require Heritage Pack or Premium.');
        const input = await body(req).catch(() => ({}));
        const days = Math.min(90, Math.max(1, Number.parseInt(input.expiresInDays || '14', 10) || 14));
        const expires = Date.now() + days * 86_400_000;
        const tokenStr = randomBytes(16).toString('base64url');
        await run(
          'INSERT INTO claim_links (token, tree_id, member_id, created_by, created_at, expires) VALUES (?, ?, ?, ?, ?, ?)',
          tokenStr, tree.id, id, user.id, Date.now(), expires
        );
        return send(res, { token: tokenStr, expires }, 201);
      }
      if (method === 'POST' && subresource === 'photos') {
        if (role === 'viewer') fail(403, 'Viewers cannot upload photos.');
        if (req.headers['content-type'] !== 'image/jpeg') fail(415, 'Upload a JPEG photo.');
        const bytes = await raw(req, 2 * 1024 * 1024);
        if (bytes.length < 4 || bytes[0] !== 255 || bytes[1] !== 216 || bytes.at(-2) !== 255 || bytes.at(-1) !== 217) fail(400, 'Invalid JPEG photo.');
        const photoId = randomUUID();
        await transaction(async tx => {
          if (!(await tx.get('SELECT id FROM members WHERE id = ?', id))) fail(404, 'Member not found.');
          const ownerPlan = (await tx.get('SELECT plan FROM users WHERE id = ?', tree.user_id))?.plan || 'free';
          if (ownerPlan !== 'premium') {
            const cap = ownerPlan === 'pack' ? limits.packPhotos : limits.photos;
            const { count } = await tx.get(
              'SELECT COUNT(DISTINCT p.member_id) AS count FROM photos p JOIN members m ON m.id = p.member_id WHERE m.tree_id = ? AND p.member_id != ?',
              tree.id, id
            );
            if (Number(count) >= cap) {
              fail(409, 'This ' + ownerPlan + ' tree allows profile photos for up to ' + cap + ' members. Upgrade to add more.');
            }
          }
          await tx.run('DELETE FROM photos WHERE member_id = ?', id);
          await tx.run('INSERT INTO photos (id, member_id, created_at, bytes) VALUES (?, ?, ?, ?)', photoId, id, Date.now(), bytes);
        });
        return send(res, { id: photoId }, 201);
      }
      if (method === 'POST' && subresource === 'memories') {
        if (role === 'viewer') fail(403, 'Viewers cannot upload memory photos.');
        const ownerPlan = (await get('SELECT plan FROM users WHERE id = ?', tree.user_id))?.plan || 'free';
        if (!['pack', 'premium'].includes(ownerPlan)) fail(403, 'Multi-photo Memory Albums require Heritage Pack or Premium.');
        if (ownerPlan === 'pack') {
          const { count } = await get('SELECT COUNT(*) AS count FROM memories WHERE tree_id = ?', tree.id);
          if (Number(count) >= limits.packMemories) fail(409, 'Heritage Pack allows up to ' + limits.packMemories + ' memory photos per tree. Upgrade to Premium for unlimited albums.');
        }
        if (req.headers['content-type'] !== 'image/jpeg') fail(415, 'Upload a JPEG photo.');
        const bytes = await raw(req, 2 * 1024 * 1024);
        if (bytes.length < 4 || bytes[0] !== 255 || bytes[1] !== 216 || bytes.at(-2) !== 255 || bytes.at(-1) !== 217) fail(400, 'Invalid JPEG photo.');
        const caption = field(url.searchParams.get('caption') || '', 200);
        const year = field(url.searchParams.get('year') || '', 12);
        const memoryId = randomUUID();
        await run(
          'INSERT INTO memories (id, tree_id, member_id, caption, year, created_at, bytes) VALUES (?, ?, ?, ?, ?, ?, ?)',
          memoryId, tree.id, id, caption, year, Date.now(), bytes
        );
        return send(res, { id: memoryId, url: '/api/memories/' + memoryId, caption, year }, 201);
      }
      if (method === 'POST' && subresource === 'voices') {
        if (role === 'viewer') fail(403, 'Viewers cannot upload voice stories.');
        const ownerPlan = (await get('SELECT plan FROM users WHERE id = ?', tree.user_id))?.plan || 'free';
        if (ownerPlan !== 'premium') fail(403, 'Elder Voice Stories require Premium.');
        const bytes = await raw(req, 2 * 1024 * 1024);
        if (bytes.length < 16) fail(400, 'Recording is empty.');
        const canonicalMime = canonicalAudioMime(req.headers['content-type'], bytes);
        if (!canonicalMime) fail(415, 'Upload an audio recording (WebM, MP4/M4A, OGG, MP3, or WAV).');
        const title = field(url.searchParams.get('title') || '', 120) || 'Voice story';
        const transcript = field(url.searchParams.get('transcript') || '', 2000);
        const durationSec = Math.max(0, Math.min(300, Number.parseInt(url.searchParams.get('duration') || '0', 10) || 0));
        const voiceId = randomUUID();
        const now = Date.now();
        await run(
          'INSERT INTO voice_stories (id, tree_id, member_id, title, transcript, mime, duration_sec, created_at, bytes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          voiceId, tree.id, id, title, transcript, canonicalMime, durationSec, now, bytes
        );
        return send(res, { id: voiceId, url: '/api/voices/' + voiceId, title, transcript, durationSec, createdAt: now }, 201);
      }
      if (method === 'POST' && subresource === 'tributes') {
        const input = await body(req);
        const message = field(input.message, 1000, true);
        const authorName = field(input.authorName, 100) || user.name || 'Family Member';
        const tributeId = randomUUID();
        const now = Date.now();
        await run(
          'INSERT INTO tributes (id, tree_id, member_id, author_name, author_id, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          tributeId, tree.id, id, authorName, user.id, message, now
        );
        return send(res, { id: tributeId, authorName, authorId: user.id, message, createdAt: now }, 201);
      }
    } else if (resource === 'photos' && id) {
      const photoRow = await get('SELECT p.bytes, m.tree_id FROM photos p JOIN members m ON m.id = p.member_id WHERE p.id = ?', id);
      const access = photoRow && await getTreeAccess(photoRow.tree_id, user.id);
      if (!access) fail(404, 'Photo not found.');
      if (method === 'GET') {
        const etag = '"' + id + '"';
        if (matchesEtag(req, etag)) {
          res.writeHead(304, { ETag: etag, 'Cache-Control': 'private, max-age=86400, immutable' });
          return res.end();
        }
        res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': photoRow.bytes.length, 'Cache-Control': 'private, max-age=86400, immutable', ETag: etag });
        return res.end(photoRow.bytes);
      }
      if (method === 'DELETE') {
        if (access.role === 'viewer') fail(403, 'Viewers cannot delete photos.');
        await run('DELETE FROM photos WHERE id = ?', id);
        return send(res, {});
      }
    } else if (resource === 'memories' && id) {
      const mem = await get('SELECT bytes, tree_id FROM memories WHERE id = ?', id);
      const access = mem && await getTreeAccess(mem.tree_id, user.id);
      if (!access) fail(404, 'Memory not found.');
      if (method === 'GET') {
        const etag = '"mem-' + id + '"';
        if (matchesEtag(req, etag)) {
          res.writeHead(304, { ETag: etag, 'Cache-Control': 'private, max-age=86400, immutable' });
          return res.end();
        }
        res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': mem.bytes.length, 'Cache-Control': 'private, max-age=86400, immutable', ETag: etag });
        return res.end(mem.bytes);
      }
      if (method === 'DELETE') {
        if (access.role === 'viewer') fail(403, 'Viewers cannot delete memories.');
        await run('DELETE FROM memories WHERE id = ?', id);
        return send(res, {});
      }
    } else if (resource === 'voices' && id) {
      const voice = await get('SELECT id, bytes, mime, tree_id, created_at, title, transcript FROM voice_stories WHERE id = ?', id);
      const access = voice && await getTreeAccess(voice.tree_id, user.id);
      if (!access) fail(404, 'Voice story not found.');
      if (method === 'GET' || method === 'HEAD') {
        return sendAudioRange(req, res, voice.bytes, voice.mime, 'private, max-age=86400', { id: voice.id, createdAt: voice.created_at });
      }
      if (method === 'PATCH') {
        if (access.role === 'viewer') fail(403, 'Viewers cannot edit voice stories.');
        const input = await body(req);
        const title = field(input.title, 120) || voice.title || 'Voice story';
        const transcript = input.transcript !== undefined ? field(input.transcript, 2000) : (voice.transcript || '');
        await run('UPDATE voice_stories SET title = ?, transcript = ? WHERE id = ?', title, transcript, id);
        return send(res, { id, title, transcript });
      }
      if (method === 'DELETE') {
        if (access.role === 'viewer') fail(403, 'Viewers cannot delete voice stories.');
        await run('DELETE FROM voice_stories WHERE id = ?', id);
        return send(res, {});
      }
    } else if (resource === 'tributes' && id) {
      const trib = await get('SELECT id, tree_id, author_id FROM tributes WHERE id = ?', id);
      const access = trib && await getTreeAccess(trib.tree_id, user.id);
      if (!access) fail(404, 'Tribute not found.');
      if (method === 'DELETE') {
        if (access.role === 'viewer' && trib.author_id !== user.id) fail(403, 'Not allowed to delete this tribute.');
        await run('DELETE FROM tributes WHERE id = ?', id);
        return send(res, {});
      }
    }
    fail(404, 'Page not found.');
  } catch (error) {
    if (!error.status) console.error(error);
    if (!res.headersSent) send(res, { error: error.status ? error.message : 'Something went wrong. Try again shortly.' }, error.status || 500);
    else res.end();
  }
});
server.requestTimeout = 30_000;
server.listen(port, host, () => {
  console.log(`Aalayam listening at ${origin} (db: ${db.client})`);
});

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Received ${signal}, closing server and database...`);
  server.close(async () => {
    await db.close().catch(err => console.error('Database close:', err.message));
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
