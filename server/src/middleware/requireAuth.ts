import type { NextFunction, Request, Response } from 'express';

import { readTokenFromRequest, verifyAuthToken } from '../utils/authToken';

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const token = readTokenFromRequest(req);

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const verification = verifyAuthToken(token);

  if (!verification.valid) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  return next();
};
