import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

export interface JwtMockHelpers {
  createExpiredToken: (sub?: string, email?: string) => string;
  createWrongSecretToken: (sub?: string, email?: string) => string;
  createMalformedPayloadToken: (payload: Record<string, unknown>) => string;
  tamperToken: (validToken: string) => string;
}

export function createJwtMocks(secret: string): JwtMockHelpers {
  return {
    createExpiredToken(sub = crypto.randomUUID(), email = 'expired@br-autos.test'): string {
      return jwt.sign({ sub, email }, secret, { expiresIn: -10 });
    },

    createWrongSecretToken(
      sub = crypto.randomUUID(),
      email = 'wrong-secret@br-autos.test',
    ): string {
      return jwt.sign({ sub, email }, `${secret}-wrong-signature-key`, { expiresIn: '1h' });
    },

    createMalformedPayloadToken(payload: Record<string, unknown>): string {
      return jwt.sign(payload, secret, { expiresIn: '1h' });
    },

    tamperToken(validToken: string): string {
      const parts = validToken.split('.');
      if (parts.length !== 3) {
        return `${validToken}tampered`;
      }
      const flipped = parts[2].startsWith('a') ? `b${parts[2].slice(1)}` : `a${parts[2].slice(1)}`;
      return `${parts[0]}.${parts[1]}.${flipped}`;
    },
  };
}
