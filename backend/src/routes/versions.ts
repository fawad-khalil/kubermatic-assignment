import { Router, Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';

const router = Router();
const VERSIONS_FILE = path.join(__dirname, '../../data/versions.json');

router.get('/', (_req: Request, res: Response) => {
  try {
    const versions = JSON.parse(fs.readFileSync(VERSIONS_FILE, 'utf-8'));
    res.json(versions);
  } catch (error) {
    console.error('Error loading versions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

