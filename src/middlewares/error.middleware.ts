import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

export class ErrorMiddleware {
  static handle = (error: Error, req: Request, res: Response, next: NextFunction): void => {
    let statusCode = 500;
    let message = 'Internal Server Error';

    if (error instanceof ApiError) {
      statusCode = error.statusCode;
      message = error.message;
    } else if (error.name === 'ValidationError') {
      statusCode = 400;
      message = error.message;
    } else if (error.name === 'CastError') {
      statusCode = 400;
      message = 'Invalid ID format';
    }

    if (process.env.NODE_ENV === 'development') {
      console.error('Error:', error);
    }

    res.status(statusCode).json({
      success: false,
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    });
  };

  static notFound = (req: Request, res: Response): void => {
    res.status(404).json({
      success: false,
      message: `Route ${req.originalUrl} not found`
    });
  };
}