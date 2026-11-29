
export interface AssignmentRepository {
  assignToGraduates(
    idEncuesta: number,
    egresados: number[],
    opciones?: { porGrupo?: boolean; idGrupo?: number; conexion?: unknown }
  ): Promise<{ created: number; reactivated: number; skipped: number }>;

  deactivateAllAssignmentsForSurvey(idEncuesta: number, conexion?: unknown): Promise<void>;

  listParticipants(
    idEncuesta: number,
    options: {
      page: number;
      limit: number;
      filtro_acceso?: 'activos' | 'revocados' | 'todos';
      estado_respuesta?: 'pendiente' | 'contestada';
      busqueda?: string;
    }
  ): Promise<{ meta: any; data: any[] }>;

  revokeAccess(uuid: string): Promise<void>;

  revokeAllForSurvey(idEncuesta: number): Promise<number>;
  restoreAccess(idEncuesta: number, uuid: string): Promise<boolean>;
  restoreAllForSurvey(idEncuesta: number): Promise<number>;

  getGroupsAssignedToSurvey(idEncuesta: number): Promise<any[]>;
}
