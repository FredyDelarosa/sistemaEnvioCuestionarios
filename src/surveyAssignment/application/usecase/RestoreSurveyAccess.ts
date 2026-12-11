import { AssignmentRepository } from '../../domain/port/assignmentRepository';

export class RestoreSurveyAccess {
  constructor(private assignmentRepo: AssignmentRepository) {}

  // Nota 3: devuelve a la encuesta a una persona quitada
  async execute(idEncuesta: number, uuid: string): Promise<boolean> {
    return this.assignmentRepo.restoreAccess(idEncuesta, uuid);
  }

  // Nota 3: devuelve a todos los que se quitaron a mano
  async executeAll(idEncuesta: number): Promise<number> {
    return this.assignmentRepo.restoreAllForSurvey(idEncuesta);
  }
}
