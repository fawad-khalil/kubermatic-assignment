import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import projectsRoutes from './routes/projects';
import clustersRoutes from './routes/clusters';
import regionsRoutes from './routes/regions';
import versionsRoutes from './routes/versions';
import { authMiddleware } from './middleware/auth';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Public routes
app.use('/api/auth', authRoutes);

// Protected routes
app.use('/api/projects', authMiddleware, projectsRoutes);
app.use('/api/projects', authMiddleware, clustersRoutes);
app.use('/api/regions', authMiddleware, regionsRoutes);
app.use('/api/versions', authMiddleware, versionsRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});


