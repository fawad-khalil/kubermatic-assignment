import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Database, Project, Cluster, CreateClusterRequest, UpdateClusterRequest } from '../types';

const DATA_DIR = path.join(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Helper function to read database
function loadDatabase(): Database {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading database:', error);
    return { projects: [], clusters: [] };
  }
}

// Helper function to save database
function saveDatabase(db: Database): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (error) {
    console.error('Error saving database:', error);
    throw error;
  }
}

export function loadProjects(): Project[] {
  const db = loadDatabase();
  return db.projects;
}

export function loadClusters(projectId?: string): Cluster[] {
  const db = loadDatabase();
  if (projectId) {
    return db.clusters.filter(cluster => cluster.projectId === projectId);
  }
  return db.clusters;
}

export function getClusterById(clusterId: string, projectId: string): Cluster | null {
  const db = loadDatabase();
  return db.clusters.find(c => c.id === clusterId && c.projectId === projectId) || null;
}

export function createCluster(projectId: string, clusterData: CreateClusterRequest): Cluster {
  const db = loadDatabase();
  
  // Check if cluster name is unique within the project
  const existingCluster = db.clusters.find(
    c => c.projectId === projectId && c.name === clusterData.name
  );
  
  if (existingCluster) {
    throw new Error('Cluster name must be unique within the project');
  }
  
  const now = new Date().toISOString();
  const newCluster: Cluster = {
    id: `c-${uuidv4()}`,
    projectId,
    name: clusterData.name,
    region: clusterData.region,
    version: clusterData.version,
    nodeCount: clusterData.nodeCount,
    status: 'pending',
    labels: clusterData.labels || {},
    createdAt: now,
    updatedAt: now
  };
  
  db.clusters.push(newCluster);
  saveDatabase(db);
  
  return newCluster;
}

export function updateCluster(
  clusterId: string,
  projectId: string,
  updates: UpdateClusterRequest
): Cluster {
  const db = loadDatabase();
  const clusterIndex = db.clusters.findIndex(
    c => c.id === clusterId && c.projectId === projectId
  );
  
  if (clusterIndex === -1) {
    throw new Error('Cluster not found');
  }
  
  const updatedCluster: Cluster = {
    ...db.clusters[clusterIndex],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  
  db.clusters[clusterIndex] = updatedCluster;
  saveDatabase(db);
  
  return updatedCluster;
}

export function deleteCluster(clusterId: string, projectId: string): void {
  const db = loadDatabase();
  const clusterIndex = db.clusters.findIndex(
    c => c.id === clusterId && c.projectId === projectId
  );
  
  if (clusterIndex === -1) {
    throw new Error('Cluster not found');
  }
  
  db.clusters.splice(clusterIndex, 1);
  saveDatabase(db);
}


