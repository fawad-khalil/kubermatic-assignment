import { Router, Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';

const router = Router();
const REGIONS_FILE = path.join(__dirname, '../../data/regions.json');

router.get('/', (_req: Request, res: Response) => {
  try {
    const regions = JSON.parse(fs.readFileSync(REGIONS_FILE, 'utf-8'));
    res.json(regions);
  } catch (error) {
    console.error('Error loading regions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

