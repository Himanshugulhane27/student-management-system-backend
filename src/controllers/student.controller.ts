import { Request, Response, NextFunction } from 'express';
import { StudentService } from '../services/student.service';
import { StudentValidator } from '../validators/student.validator';
import { ApiError } from '../utils/ApiError';

export class StudentController {
  private studentService: StudentService;

  constructor() {
    this.studentService = new StudentService();
  }

  createStudent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { error, value } = StudentValidator.createStudent.validate(req.body);
      if (error) {
        throw new ApiError(error.details[0].message, 400);
      }

      const student = await this.studentService.createStudent(value);
      
      res.status(201).json({
        success: true,
        message: 'Student created successfully',
        data: student
      });
    } catch (error) {
      next(error);
    }
  };

  getAllStudents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { error, value } = StudentValidator.queryParams.validate(req.query);
      if (error) {
        throw new ApiError(error.details[0].message, 400);
      }

      const result = await this.studentService.getAllStudents(value);
      
      res.status(200).json({
        success: true,
        message: 'Students retrieved successfully',
        ...result
      });
    } catch (error) {
      next(error);
    }
  };

  getStudentById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const student = await this.studentService.getStudentById(id);
      
      res.status(200).json({
        success: true,
        message: 'Student retrieved successfully',
        data: student
      });
    } catch (error) {
      next(error);
    }
  };

  updateStudent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { error, value } = StudentValidator.updateStudent.validate(req.body);
      if (error) {
        throw new ApiError(error.details[0].message, 400);
      }

      const student = await this.studentService.updateStudent(id, value);
      
      res.status(200).json({
        success: true,
        message: 'Student updated successfully',
        data: student
      });
    } catch (error) {
      next(error);
    }
  };

  deleteStudent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      await this.studentService.deleteStudent(id);
      
      res.status(200).json({
        success: true,
        message: 'Student deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  };

  searchStudents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { search } = req.query;
      if (!search) {
        throw new ApiError('Search term is required', 400);
      }

      const { error, value } = StudentValidator.queryParams.validate(req.query);
      if (error) {
        throw new ApiError(error.details[0].message, 400);
      }

      const result = await this.studentService.searchStudents(search as string, value);
      
      res.status(200).json({
        success: true,
        message: 'Search results retrieved successfully',
        ...result
      });
    } catch (error) {
      next(error);
    }
  };
}