import { AssignmentRepository } from '../../domain/port/assignmentRepository';
import { MysqlConnection } from '../../../core/db/mysl/connection';

export type ModoAsignacion = 'sumar' | 'reemplazar';
type ResultadoAsignacion = { created: number; reactivated: number; skipped: number; removed: number };

export class AssignSurveyGroup {
  constructor(private assignmentRepo: AssignmentRepository) { }

  async execute(
    idEncuesta: number,
    idGroup: number,
    modo: ModoAsignacion = 'sumar'
  ): Promise<ResultadoAsignacion> {
    if (modo !== 'reemplazar') {
      return this.asignarGrupo(MysqlConnection, idEncuesta, idGroup, 0);
    }

    // B5: reemplazar va en una transaccion; si algo falla, la encuesta queda como estaba
    const conexion = await MysqlConnection.getConnection();
    try {
      await conexion.beginTransaction();
      const [activos]: [any[], any] = await conexion.query(
        'SELECT COUNT(*) AS total FROM encuesta_egresados WHERE id_encuesta = ? AND is_active = 1',
        [idEncuesta]
      );
      const removed = Number(activos[0]?.total ?? 0);
      // Se desactiva a los actuales (sin marcarlos como quitados a mano)
      await this.assignmentRepo.deactivateAllAssignmentsForSurvey(idEncuesta, conexion);
      const resultado = await this.asignarGrupo(conexion, idEncuesta, idGroup, removed);
      await conexion.commit();
      return resultado;
    } catch (error) {
      await conexion.rollback();
      throw error;
    } finally {
      conexion.release();
    }
  }

  private async asignarGrupo(db: any, idEncuesta: number, idGroup: number, removed: number): Promise<ResultadoAsignacion> {
    // Obtener todos los egresados del grupo
    const [rows]: [any[], any] = await db.query('SELECT id_egresado FROM grupo_miembro WHERE id_grupo = ?', [idGroup]);
    const egresados = rows.map((r: any) => r.id_egresado);
    if (!egresados.length) return { created: 0, reactivated: 0, skipped: 0, removed };

    const result = await this.assignmentRepo.assignToGraduates(idEncuesta, egresados, { porGrupo: true, idGrupo: idGroup, conexion: db });
    return { ...result, removed };
  }
}
