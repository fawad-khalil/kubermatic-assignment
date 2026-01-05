import { Router, Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { generateToken } from '../services/tokenService';
import { User, LoginRequest, LoginResponse } from '../types';

const router = Router();
const USERS_FILE = path.join(__dirname, '../../data/users.json');

interface UsersData {
  users: User[];
}

router.post('/login', (req: Request<{}, LoginResponse, LoginRequest>, res: Response) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' } as any);
      return;
    }
    
    const usersData: UsersData = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
    const user = usersData.users.find(u => u.email === email && u.password === password);
    
    if (!user) {
      res.status(401).json({ error: 'Invalid credentials' } as any);
      return;
    }
    
    const token = generateToken({
      email: user.email,
      role: user.role,
      name: user.name
    });
    
    res.json({
      token,
      user: {
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' } as any);
  }
});

router.post('/logout', (_req: Request, res: Response) => {
  res.json({ message: 'Logged out successfully' });
});

export default router;


