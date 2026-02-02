import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/ApiError';

interface AuthRequest extends Request {
  user?: any;
}

export class AuthMiddleware {
  static authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
    try {
      const token = req.header('Authorization')?.replace('Bearer ', '');
      
      if (!token) {
        throw new ApiError('Access denied. No token provided', 401);
      }

      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        throw new ApiError('JWT secret not configured', 500);
      }

      const decoded = jwt.verify(token, jwtSecret);
      req.user = decoded;
      next();
    } catch (error: any) {
      if (error.name === 'JsonWebTokenError') {
        next(new ApiError('Invalid token', 401));
      } else if (error.name === 'TokenExpiredError') {
        next(new ApiError('Token expired', 401));
      } else {
        next(error);
      }
    }
  };

  static generateToken = (payload: object): string => {
    const jwtSecret = process.env.JWT_SECRET;
    
    if (!jwtSecret) {
      throw new ApiError('JWT secret not configured', 500);
    }

    return jwt.sign(payload, jwtSecret, { 
      expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as any 
    });
  };
}