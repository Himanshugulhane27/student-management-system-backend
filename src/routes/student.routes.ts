import { Router } from 'express';
import { StudentController } from '../controllers/student.controller';
import { AuthMiddleware } from '../middlewares/auth.middleware';

export class StudentRoutes {
  public router: Router;
  private studentController: StudentController;

  constructor() {
    this.router = Router();
    this.studentController = new StudentController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get('/', this.studentController.getAllStudents);
    this.router.get('/search', this.studentController.searchStudents);
    this.router.get('/:id', this.studentController.getStudentById);

    this.router.post('/', AuthMiddleware.authenticate, this.studentController.createStudent);
    this.router.put('/:id', AuthMiddleware.authenticate, this.studentController.updateStudent);
    this.router.delete('/:id', AuthMiddleware.authenticate, this.studentController.deleteStudent);
  }
}

export default new StudentRoutes().router;