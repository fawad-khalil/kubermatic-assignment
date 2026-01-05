import { Router, Request, Response } from 'express';
import {
  loadClusters,
  getClusterById,
  createCluster,
  updateCluster,
  deleteCluster
} from '../services/dataService';
import { CreateClusterRequest, UpdateClusterRequest } from '../types';

const router = Router();

// GET /api/projects/:projectId/clusters
router.get('/:projectId/clusters', (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const clusters = loadClusters(projectId);
    res.json(clusters);
  } catch (error) {
    console.error('Error loading clusters:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/projects/:projectId/clusters
router.post('/:projectId/clusters', (req: Request<{ projectId: string }, {}, CreateClusterRequest>, res: Response) => {
  try {
    const { projectId } = req.params;
    const clusterData = req.body;
    
    // Validate required fields
    if (!clusterData.name || !clusterData.region || !clusterData.version || !clusterData.nodeCount) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }
    
    // Validate nodeCount range
    if (clusterData.nodeCount < 1 || clusterData.nodeCount > 100) {
      res.status(400).json({ error: 'Node count must be between 1 and 100' });
      return;
    }
    
    const newCluster = createCluster(projectId, clusterData);
    res.status(201).json(newCluster);
  } catch (error: any) {
    console.error('Error creating cluster:', error);
    if (error.message === 'Cluster name must be unique within the project') {
      res.status(409).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

// PUT /api/projects/:projectId/clusters/:clusterId
router.put('/:projectId/clusters/:clusterId', (req: Request<{ projectId: string; clusterId: string }, {}, UpdateClusterRequest>, res: Response) => {
  try {
    const { projectId, clusterId } = req.params;
    const updates = req.body;
    
    // Validate nodeCount range if provided
    if (updates.nodeCount !== undefined && (updates.nodeCount < 1 || updates.nodeCount > 100)) {
      res.status(400).json({ error: 'Node count must be between 1 and 100' });
      return;
    }
    
    const updatedCluster = updateCluster(clusterId, projectId, updates);
    res.json(updatedCluster);
  } catch (error: any) {
    console.error('Error updating cluster:', error);
    if (error.message === 'Cluster not found') {
      res.status(404).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

// DELETE /api/projects/:projectId/clusters/:clusterId
router.delete('/:projectId/clusters/:clusterId', (req: Request, res: Response) => {
  try {
    const { projectId, clusterId } = req.params;
    deleteCluster(clusterId, projectId);
    res.status(204).send();
  } catch (error: any) {
    console.error('Error deleting cluster:', error);
    if (error.message === 'Cluster not found') {
      res.status(404).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

// GET /api/projects/:projectId/clusters/:clusterId
router.get('/:projectId/clusters/:clusterId', (req: Request, res: Response) => {
  try {
    const { projectId, clusterId } = req.params;
    const cluster = getClusterById(clusterId, projectId);
    
    if (!cluster) {
      res.status(404).json({ error: 'Cluster not found' });
      return;
    }
    
    res.json(cluster);
  } catch (error) {
    console.error('Error loading cluster:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;


