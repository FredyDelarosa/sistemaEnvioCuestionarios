import { AssignmentRepository } from '../../../domain/port/assignmentRepository';

export abstract class BaseAssignmentRepository implements AssignmentRepository {
  assignToGraduates(_idEncuesta: number, _egresados: number[], _opciones?: { porGrupo?: boolean; idGrupo?: number; conexion?: unknown }): Promise<{ created: number; reactivated: number; skipped: number }> {
    return Promise.reject(new Error('Method not implemented'));
  }
  deactivateAllAssignmentsForSurvey(_idEncuesta: number, _conexion?: unknown): Promise<void> {
    return Promise.reject(new Error('Method not implemented'));
  }
  listParticipants(_idEncuesta: number, _options: any): Promise<{ meta: any; data: any[] }> {
    return Promise.reject(new Error('Method not implemented'));
  }
  revokeAccess(_uuid: string): Promise<void> {
    return Promise.reject(new Error('Method not implemented'));
  }
  revokeAllForSurvey(_idEncuesta: number): Promise<number> {
    return Promise.reject(new Error('Method not implemented'));
  }
  restoreAccess(_idEncuesta: number, _uuid: string): Promise<boolean> {
    return Promise.reject(new Error('Method not implemented'));
  }
  restoreAllForSurvey(_idEncuesta: number): Promise<number> {
    return Promise.reject(new Error('Method not implemented'));
  }
  getGroupsAssignedToSurvey(_idEncuesta: number): Promise<any[]> {
    return Promise.reject(new Error('Method not implemented'));
  }
}
