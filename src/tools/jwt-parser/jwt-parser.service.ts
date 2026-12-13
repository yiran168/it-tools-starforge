import jwtDecode from 'jwt-decode';
import _ from 'lodash';
import { ALGORITHM_DESCRIPTIONS, CLAIM_DESCRIPTIONS } from './jwt-parser.constants';

type Claims = Record<string, unknown>;

export function decodeJwt({ jwt }: { jwt: string }) {
  const token = jwt.trim();
  if (!/^[\w-]+\.[\w-]+\.[\w-]*$/.test(token)) {
    throw new Error('Expected three JWT parts');
  }
  const rawHeader = jwtDecode<Claims>(token, { header: true });
  const rawPayload = jwtDecode<Claims>(token);
  if (!_.isPlainObject(rawHeader) || !_.isPlainObject(rawPayload)) {
    throw new TypeError('Expected JSON objects');
  }

  return {
    header: parseClaims(rawHeader),
    payload: parseClaims(rawPayload),
    rawPayload,
    json: JSON.stringify({ header: rawHeader, payload: rawPayload }, null, 2),
  };
}

function parseClaims(claims: Claims) {
  return Object.entries(claims).map(([claim, value]) => ({
    claim,
    value: typeof value === 'string' ? value : JSON.stringify(value, null, 2),
    claimDescription: Object.prototype.hasOwnProperty.call(CLAIM_DESCRIPTIONS, claim) ? CLAIM_DESCRIPTIONS[claim] : undefined,
    friendlyValue: getFriendlyValue({ claim, value }),
  }));
}

function getFriendlyValue({ claim, value }: { claim: string; value: unknown }) {
  if (['exp', 'nbf', 'iat'].includes(claim)) {
    return numericDate(value)?.toISOString() ?? 'Invalid NumericDate';
  }
  if (claim === 'alg' && typeof value === 'string' && Object.prototype.hasOwnProperty.call(ALGORITHM_DESCRIPTIONS, value)) {
    return ALGORITHM_DESCRIPTIONS[value];
  }
}

export function numericDate(value: unknown) {
  if (typeof value !== 'number') {
    return undefined;
  }
  const date = new Date(value * 1000);
  return Number.isFinite(date.getTime()) ? date : undefined;
}

export function timeStatus(payload: Claims, now: number) {
  const { exp, nbf } = payload;
  if ((exp !== undefined && !numericDate(exp)) || (nbf !== undefined && !numericDate(nbf))) {
    return 'invalid';
  }
  if (typeof exp === 'number' && typeof nbf === 'number' && exp <= nbf) {
    return 'conflict';
  }
  if (typeof exp === 'number' && now >= exp * 1000) {
    return 'expired';
  }
  if (typeof nbf === 'number' && now < nbf * 1000) {
    return 'early';
  }
  return exp === undefined ? 'missing' : 'beforeExpiry';
}
