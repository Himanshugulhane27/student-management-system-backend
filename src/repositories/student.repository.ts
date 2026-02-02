import { Student, IStudent } from '../models/student.model';
import { ApiError } from '../utils/ApiError';

export interface QueryOptions {
  page: number;
  limit: number;
  search?: string;
  course?: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export class StudentRepository {
  async create(studentData: Partial<IStudent>): Promise<IStudent> {
    try {
      const student = new Student(studentData);
      return await student.save();
    } catch (error: any) {
      if (error.code === 11000) {
        throw new ApiError('Email already exists', 400);
      }
      throw new ApiError(error.message, 400);
    }
  }

  async findAll(options: QueryOptions): Promise<PaginatedResult<IStudent>> {
    const { page, limit, search, course, sortBy, sortOrder } = options;
    
    const filter: any = {};
    
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }
    
    if (course) {
      filter.course = { $regex: course, $options: 'i' };
    }

    const sortOptions: any = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;
    
    const [students, totalItems] = await Promise.all([
      Student.find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .lean(),
      Student.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(totalItems / limit);

    return {
      data: students,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    };
  }

  async findById(id: string): Promise<IStudent | null> {
    return await Student.findById(id);
  }

  async update(id: string, updateData: Partial<IStudent>): Promise<IStudent | null> {
    try {
      return await Student.findByIdAndUpdate(id, updateData, { 
        new: true, 
        runValidators: true 
      });
    } catch (error: any) {
      if (error.code === 11000) {
        throw new ApiError('Email already exists', 400);
      }
      throw new ApiError(error.message, 400);
    }
  }

  async delete(id: string): Promise<IStudent | null> {
    return await Student.findByIdAndDelete(id);
  }

  async findByEmail(email: string): Promise<IStudent | null> {
    return await Student.findOne({ email });
  }
}