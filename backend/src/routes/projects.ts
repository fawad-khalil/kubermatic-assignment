import { Router, Request, Response } from 'express';
import { loadProjects } from '../services/dataService';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  try {
    const projects = loadProjects();
    res.json(projects);
  } catch (error) {
    console.error('Error loading projects:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;


