import { sign } from 'node:crypto';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SHEETS_URL = 'https://sheets.googleapis.com/v4/spreadsheets';
const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';
const MAX_BODY_LENGTH = 40_000;
const REQUIRED_ENV = ['GOOGLE_SERVICE_ACCOUNT_EMAIL', 'GOOGLE_PRIVATE_KEY', 'SHEET_ID'];
const REQUIRED_FIELDS = new Set(['contact', 'problem']);

export const LIMITS = { name: 100, contact: 200, problem: 5000 };

// Its message is written to the logs, so it never carries answers, credentials or text from Google.
class SaveError extends Error {}

function reply(status, body) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

function parseObject(text) {
  try {
    const value = JSON.parse(text);
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

function readAnswers(body) {
  const answers = {};
  const invalid = [];
  for (const [field, limit] of Object.entries(LIMITS)) {
    const value = body[field] ?? '';
    const text = typeof value === 'string' ? value.trim() : null;
    if (text === null || text.length > limit || (!text && REQUIRED_FIELDS.has(field))) invalid.push(field);
    else answers[field] = text;
  }
  return { answers, invalid };
}

function signedAssertion(env, now) {
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const issuedAt = Math.floor(now.getTime() / 1000);
  const claims = { iss: env.GOOGLE_SERVICE_ACCOUNT_EMAIL, scope: SHEETS_SCOPE, aud: TOKEN_URL, iat: issuedAt, exp: issuedAt + 600 };
  const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode(claims)}`;
  try {
    const key = env.GOOGLE_PRIVATE_KEY.replaceAll('\\n', '\n');
    return `${unsigned}.${sign('RSA-SHA256', Buffer.from(unsigned), key).toString('base64url')}`;
  } catch {
    throw new SaveError('GOOGLE_PRIVATE_KEY could not be used to sign');
  }
}

export function createProblemHandler({ env = process.env, fetch: send = globalThis.fetch, now = () => new Date(), log = console.error, timeoutMs = 8000 } = {}) {
  async function askGoogle(step, url, options) {
    let response;
    try {
      response = await send(url, { ...options, method: 'POST', signal: AbortSignal.timeout(timeoutMs) });
    } catch (error) {
      throw new SaveError(`${step} request failed (${error.name})`);
    }
    const body = await response.json().catch(() => null);
    if (response.ok && body) return body;
    const code = body?.error?.status ?? body?.error;
    throw new SaveError(`${step} request answered ${response.status}${typeof code === 'string' ? ` ${code}` : ''}`);
  }

  async function save(answers) {
    const missing = REQUIRED_ENV.filter(name => !env[name]);
    if (missing.length) throw new SaveError(`missing environment variables: ${missing.join(', ')}`);

    const submittedAt = now();
    const { access_token: token } = await askGoogle('token', TOKEN_URL, {
      body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: signedAssertion(env, submittedAt) })
    });
    if (!token) throw new SaveError('token response held no token');

    // RAW keeps an answer that looks like a formula as plain text.
    const url = `${SHEETS_URL}/${encodeURIComponent(env.SHEET_ID)}/values/A:D:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;
    const { updates } = await askGoogle('append', url, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ values: [[submittedAt.toISOString(), answers.name, answers.contact, answers.problem]] })
    });
    if (updates?.updatedRows !== 1) throw new SaveError('append response did not confirm a new row');
  }

  return async function handleProblem(request) {
    // Browsers cannot send JSON to another origin without a preflight, which this endpoint never grants.
    if (!/^application\/json\s*(;|$)/i.test(request.headers.get('content-type') ?? '')) return reply(415, { error: 'unsupported' });
    if (Number(request.headers.get('content-length')) > MAX_BODY_LENGTH) return reply(413, { error: 'too_large' });
    const text = await request.text();
    if (text.length > MAX_BODY_LENGTH) return reply(413, { error: 'too_large' });
    const body = parseObject(text);
    if (!body) return reply(400, { error: 'malformed' });
    if (body.website) return reply(200, { ok: true });

    const { answers, invalid } = readAnswers(body);
    if (invalid.length) return reply(422, { error: 'invalid', fields: invalid });
    try {
      await save(answers);
      return reply(200, { ok: true });
    } catch (error) {
      log(`Problem form: ${error instanceof SaveError ? error.message : `unexpected ${error.name}`}`);
      return reply(502, { error: 'not_saved' });
    }
  };
}
