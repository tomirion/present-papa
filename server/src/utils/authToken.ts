import crypto from 'crypto';
import type { Request } from 'express';

import { config } from '../config';

const base64UrlEncode = (input: Buffer | string) =>
  Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');

const base64UrlDecode = (input: string) => {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
  return Buffer.from(padded, 'base64');
};

interface AuthTokenPayload {
  exp: number;
  iat: number;
  nonce: string;
}

export interface AuthTokenResult {
  token: string;
  expiresAt: string;
  ttlSeconds: number;
}

export interface VerificationResult {
  valid: boolean;
  expiresAt?: string;
  reason?: string;
}

const signSegment = (payloadSegment: string) =>
  crypto
    .createHmac('sha256', config.authTokenSecret)
    .update(payloadSegment)
    .digest();

const serializePayload = (payload: AuthTokenPayload) => base64UrlEncode(JSON.stringify(payload));

export const createAuthToken = (): AuthTokenResult => {
  const now = Date.now();
  const ttlMs = config.authTokenTtlMinutes * 60 * 1000;
  const payload: AuthTokenPayload = {
    iat: now,
    exp: now + ttlMs,
    nonce: typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex')
  };

  const payloadSegment = serializePayload(payload);
  const signature = base64UrlEncode(signSegment(payloadSegment));
  const token = `${payloadSegment}.${signature}`;

  return {
    token,
    expiresAt: new Date(payload.exp).toISOString(),
    ttlSeconds: Math.floor(ttlMs / 1000)
  };
};

export const verifyAuthToken = (token: string): VerificationResult => {
  try {
    const [payloadSegment, signatureSegment] = token.split('.');
    if (!payloadSegment || !signatureSegment) {
      return { valid: false, reason: 'malformed' };
    }

    const expectedSignature = signSegment(payloadSegment);
    const providedSignature = base64UrlDecode(signatureSegment);

    if (expectedSignature.length !== providedSignature.length) {
      return { valid: false, reason: 'mismatch' };
    }

    if (!crypto.timingSafeEqual(expectedSignature, providedSignature)) {
      return { valid: false, reason: 'mismatch' };
    }

    const payloadJson = base64UrlDecode(payloadSegment).toString('utf-8');
    const payload = JSON.parse(payloadJson) as AuthTokenPayload;

    if (typeof payload.exp !== 'number' || Date.now() >= payload.exp) {
      return { valid: false, reason: 'expired' };
    }

    return {
      valid: true,
      expiresAt: new Date(payload.exp).toISOString()
    };
  } catch (error) {
    console.error('[auth] Failed to verify token', error);
    return { valid: false, reason: 'error' };
  }
};

export const readTokenFromRequest = (req: Request): string | null => {
  const header = req.headers.authorization;
  if (typeof header === 'string' && header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }

  const direct = req.headers['x-access-token'];
  if (typeof direct === 'string' && direct.trim().length > 0) {
    return direct.trim();
  }

  return null;
};
