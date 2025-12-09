import { Router } from 'express';

import { SongsRepository } from '../db/repositories/songsRepository';

export const createLibraryRouter = (songsRepository: SongsRepository) => {
  const router = Router();

  router.get('/', (_req, res) => {
    const songs = songsRepository.list();
    res.json(songs);
  });

  return router;
};
