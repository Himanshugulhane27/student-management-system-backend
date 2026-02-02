import express, { Application } from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

import studentRoutes from './routes/student.routes';
import { ErrorMiddleware } from './middlewares/error.middleware';
import { AuthMiddleware } from './middlewares/auth.middleware';

dotenv.config();

export class App {
  public app: Application;

  constructor() {
    this.app = express();
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
    this.connectToDatabase();
  }

  private initializeMiddlewares(): void {
    this.app.use(cors());
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));
  }

  private initializeRoutes(): void {
    this.app.get('/', (req, res) => {
      res.json({
        name: 'Student Management System API',
        status: 'running',
        environment: 'local',
        version: '1.0.0'
      });
    });

    this.app.get('/health', (req, res) => {
      res.status(200).json({
        success: true,
        message: 'Student Management System API is running',
        timestamp: new Date().toISOString()
      });
    });

    this.app.post('/auth/token', (req, res) => {
      try {
        const { username } = req.body;
        if (!username) {
          return res.status(400).json({
            success: false,
            message: 'Username is required'
          });
        }

        const token = AuthMiddleware.generateToken({ username });
        return res.status(200).json({
          success: true,
          message: 'Token generated successfully',
          data: { token }
        });
      } catch (error) {
        return res.status(500).json({
          success: false,
          message: 'Failed to generate token'
        });
      }
    });

    this.app.use('/api/students', studentRoutes);
  }

  private initializeErrorHandling(): void {
    this.app.use((req, res) => {
      res.status(404).json({
        success: false,
        message: `Route ${req.path} not found`
      });
    });
    this.app.use(ErrorMiddleware.handle);
  }

  private async connectToDatabase(): Promise<void> {
    try {
      const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/student_management';
      await mongoose.connect(mongoUri);
      console.log('✅ Connected to MongoDB');
    } catch (error) {
      console.error('❌ MongoDB connection error:', error);
      process.exit(1);
    }
  }

  public listen(port: number): void {
    this.app.listen(port, () => {
      console.log(`🚀 Server running on port ${port}`);
      console.log(`📚 Student Management System API`);
      console.log(`🌐 Health check: http://localhost:${port}/health`);
    });
  }
}