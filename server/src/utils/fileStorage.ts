import fs from 'fs';
import path from 'path';

import axios from 'axios';

import { config } from '../config';

const ensureDir = (dirPath: string) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

export const ensureDataDir = () => ensureDir(config.dataDir);

export interface DownloadResult {
  filename: string;
  absolutePath: string;
  relativePath: string;
}

export const downloadToFile = async (url: string, filename: string): Promise<DownloadResult> => {
  ensureDataDir();
  const filePath = path.join(config.dataDir, filename);

  const response = await axios.get(url, { responseType: 'stream' });

  await new Promise<void>((resolve, reject) => {
    const stream = response.data.pipe(fs.createWriteStream(filePath));
    stream.on('finish', () => resolve());
    stream.on('error', reject);
  });

  return {
    filename,
    absolutePath: filePath,
    relativePath: `songs/${filename}`
  };
};
