import { StudentRepository, QueryOptions, PaginatedResult } from '../repositories/student.repository';
import { IStudent } from '../models/student.model';
import { ApiError } from '../utils/ApiError';

export class StudentService {
  private studentRepository: StudentRepository;

  constructor() {
    this.studentRepository = new StudentRepository();
  }

  async createStudent(studentData: Partial<IStudent>): Promise<IStudent> {
    const existingStudent = await this.studentRepository.findByEmail(studentData.email!);
    if (existingStudent) {
      throw new ApiError('Student with this email already exists', 400);
    }

    return await this.studentRepository.create(studentData);
  }

  async getAllStudents(options: QueryOptions): Promise<PaginatedResult<IStudent>> {
    return await this.studentRepository.findAll(options);
  }

  async getStudentById(id: string): Promise<IStudent> {
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      throw new ApiError('Invalid student ID format', 400);
    }

    const student = await this.studentRepository.findById(id);
    if (!student) {
      throw new ApiError('Student not found', 404);
    }

    return student;
  }

  async updateStudent(id: string, updateData: Partial<IStudent>): Promise<IStudent> {
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      throw new ApiError('Invalid student ID format', 400);
    }

    if (updateData.email) {
      const existingStudent = await this.studentRepository.findByEmail(updateData.email);
      if (existingStudent && existingStudent._id.toString() !== id) {
        throw new ApiError('Email already exists', 400);
      }
    }

    const updatedStudent = await this.studentRepository.update(id, updateData);
    if (!updatedStudent) {
      throw new ApiError('Student not found', 404);
    }

    return updatedStudent;
  }

  async deleteStudent(id: string): Promise<void> {
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      throw new ApiError('Invalid student ID format', 400);
    }

    const deletedStudent = await this.studentRepository.delete(id);
    if (!deletedStudent) {
      throw new ApiError('Student not found', 404);
    }
  }

  async searchStudents(searchTerm: string, options: Omit<QueryOptions, 'search'>): Promise<PaginatedResult<IStudent>> {
    const queryOptions: QueryOptions = {
      ...options,
      search: searchTerm
    };

    return await this.studentRepository.findAll(queryOptions);
  }

  async filterStudentsByCourse(course: string, options: Omit<QueryOptions, 'course'>): Promise<PaginatedResult<IStudent>> {
    const queryOptions: QueryOptions = {
      ...options,
      course
    };

    return await this.studentRepository.findAll(queryOptions);
  }
}