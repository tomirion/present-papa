import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';

import { config } from '../config';
import { createAuthToken, readTokenFromRequest, verifyAuthToken } from '../utils/authToken';

const loginSchema = z.object({
  passphrase: z.string().min(4).max(128)
});

export const createAuthRouter = () => {
  const router = Router();

  router.post('/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({ error: 'Passphrase is required.' });
    }

    const provided = parsed.data.passphrase.trim();

    try {
      const isValid = await bcrypt.compare(provided, config.accessHash);
      if (!isValid) {
        return res.status(401).json({ error: 'Invalid passphrase.' });
      }
    } catch (error) {
      console.error('[AuthRouter] Failed to compare hashed passphrase', error);
      return res.status(500).json({ error: 'Authentication unavailable. Try again later.' });
    }

    const tokenResult = createAuthToken();

    return res.json(tokenResult);
  });

  router.get('/verify', (req, res) => {
    const token = readTokenFromRequest(req);
    if (!token) {
      return res.status(401).json({ valid: false });
    }

    const verification = verifyAuthToken(token);
    if (!verification.valid) {
      return res.status(401).json({ valid: false });
    }

    return res.json({ valid: true, expiresAt: verification.expiresAt });
  });

  return router;
};
