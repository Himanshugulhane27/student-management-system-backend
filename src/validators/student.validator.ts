import Joi from 'joi';

export class StudentValidator {
  static createStudent = Joi.object({
    name: Joi.string().min(2).max(50).required().messages({
      'string.min': 'Name must be at least 2 characters long',
      'string.max': 'Name must be less than 50 characters',
      'any.required': 'Name is required'
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email',
      'any.required': 'Email is required'
    }),
    age: Joi.number().integer().min(16).max(100).required().messages({
      'number.min': 'Age must be at least 16',
      'number.max': 'Age must be less than 100',
      'any.required': 'Age is required'
    }),
    course: Joi.string().min(2).max(100).required().messages({
      'string.min': 'Course must be at least 2 characters long',
      'string.max': 'Course must be less than 100 characters',
      'any.required': 'Course is required'
    })
  });

  static updateStudent = Joi.object({
    name: Joi.string().min(2).max(50).optional(),
    email: Joi.string().email().optional(),
    age: Joi.number().integer().min(16).max(100).optional(),
    course: Joi.string().min(2).max(100).optional()
  }).min(1);

  static queryParams = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    search: Joi.string().optional(),
    course: Joi.string().optional(),
    sortBy: Joi.string().valid('createdAt', 'age', 'name').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc')
  });
}