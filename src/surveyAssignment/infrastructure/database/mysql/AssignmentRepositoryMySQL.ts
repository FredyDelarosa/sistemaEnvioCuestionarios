import { BaseAssignmentRepository } from './BaseAssignmentRepository';
import { MysqlConnection } from '../../../../core/db/mysl/connection';
import { v4 as uuidv4 } from 'uuid';
import { listParticipantsQuery } from './AssignmentRepositoryMySQL.participants';

export class AssignmentRepositoryMySQL extends BaseAssignmentRepository {
  async assignToGraduates(
    idEncuesta: number,
    egresados: number[],
    opciones: { porGrupo?: boolean; idGrupo?: number; conexion?: unknown } = {}
  ): Promise<{ created: number; reactivated: number; skipped: number }> {
    if (!egresados.length) return { created: 0, reactivated: 0, skipped: 0 };
    // B5: si llega la conexion de una transaccion, se usa esa
    const db: any = opciones.conexion ?? MysqlConnection;

    // 1. Consultar los egresados ya asignados a la encuesta
    const [rows]: any = await db.query(
      `SELECT id_egresado, is_active, revocado_manual FROM encuesta_egresados WHERE id_encuesta = ? AND id_egresado IN (${egresados.map(() => '?').join(',')})`,
      [idEncuesta, ...egresados]
    );
    const yaAsignados = new Map<number, { activo: boolean; revocadoManual: boolean }>();
    for (const row of rows) {
      yaAsignados.set(row.id_egresado, {
        activo: !!row.is_active,
        revocadoManual: !!row.revocado_manual
      });
    }

    let created = 0, reactivated = 0, skipped = 0;
    const inserts: number[] = [];
    const updates: number[] = [];
    for (const idEgresado of egresados) {
      const actual = yaAsignados.get(idEgresado);
      if (!actual) {
        inserts.push(idEgresado);
        created++;
      } else if (actual.activo) {
        skipped++;
      } else if (actual.revocadoManual && opciones.porGrupo) {
        // Lo quitó un administrador a mano: al asignar por grupo no vuelve
        skipped++;
      } else {
        updates.push(idEgresado);
        reactivated++;
      }
    }

    // 2. Insertar nuevos
    if (inserts.length) {
      const placeholders = inserts.map(() => '(?, 1, ?, ?, ?)').join(', ');
      const params: Array<string | number | null> = [];
      for (const idEgresado of inserts) {
        params.push(uuidv4(), idEncuesta, idEgresado, opciones.idGrupo ?? null);
      }
      const sql = `INSERT INTO encuesta_egresados (id_encuesta_egresados, is_active, id_encuesta, id_egresado, id_grupo) VALUES ${placeholders}`;
      await db.query(sql, params);
    }
    // 3. Reactivar los revocados (y quitarles la marca de "quitado a mano")
    if (updates.length) {
      const sql = `UPDATE encuesta_egresados SET is_active = 1, revocado_manual = 0, id_grupo = ? WHERE id_encuesta = ? AND id_egresado IN (${updates.map(() => '?').join(',')})`;
      await db.query(sql, [opciones.idGrupo ?? null, idEncuesta, ...updates]);
    }

    return { created, reactivated, skipped };
  }

  async deactivateAllAssignmentsForSurvey(idEncuesta: number, conexion?: unknown): Promise<void> {
    const db: any = conexion ?? MysqlConnection;
    await db.query(
      'UPDATE encuesta_egresados SET is_active = 0 WHERE id_encuesta = ? AND is_active = 1',
      [idEncuesta]
    );
  }

  async listParticipants(idEncuesta: number, options: any): Promise<{ meta: any; data: any[] }> {
    return listParticipantsQuery(idEncuesta, options);
  }

  async revokeAccess(uuid: string): Promise<void> {
    await MysqlConnection.query(
      'UPDATE encuesta_egresados SET is_active = 0, revocado_manual = 1 WHERE id_encuesta_egresados = ?',
      [uuid]
    );
  }

  async revokeAllForSurvey(idEncuesta: number): Promise<number> {
    const [rows]: [any[], any] = await MysqlConnection.query(
      'SELECT COUNT(*) AS total FROM encuesta_egresados WHERE id_encuesta = ? AND is_active = 1',
      [idEncuesta]
    );
    await MysqlConnection.query(
      'UPDATE encuesta_egresados SET is_active = 0, revocado_manual = 1 WHERE id_encuesta = ?',
      [idEncuesta]
    );
    return Number(rows[0]?.total ?? 0);
  }

  // Nota 3: devolver a la encuesta a una persona quitada (a mano o por reemplazo)
  async restoreAccess(idEncuesta: number, uuid: string): Promise<boolean> {
    const [result]: any = await MysqlConnection.query(
      'UPDATE encuesta_egresados SET is_active = 1, revocado_manual = 0 WHERE id_encuesta_egresados = ? AND id_encuesta = ?',
      [uuid, idEncuesta]
    );
    return Number(result.affectedRows ?? 0) > 0;
  }

  // Nota 3: devolver a todos los que se quitaron a mano
  async restoreAllForSurvey(idEncuesta: number): Promise<number> {
    const [result]: any = await MysqlConnection.query(
      'UPDATE encuesta_egresados SET is_active = 1, revocado_manual = 0 WHERE id_encuesta = ? AND revocado_manual = 1',
      [idEncuesta]
    );
    return Number(result.affectedRows ?? 0);
  }

  async getGroupsAssignedToSurvey(idEncuesta: number): Promise<any[]> {
    const sql = `
      SELECT DISTINCT
        ge.id_grupo,
        ge.nombre,
        COUNT(DISTINCT ee.id_egresado) as cantidad_participantes,
        SUM(CASE WHEN r.id_respuesta IS NOT NULL THEN 1 ELSE 0 END) as contestadas,
        SUM(CASE WHEN r.id_respuesta IS NULL THEN 1 ELSE 0 END) as pendientes
      FROM encuesta_egresados ee
      INNER JOIN grupo_egresado ge ON ge.id_grupo = ee.id_grupo
      INNER JOIN encuesta ON encuesta.id_encuesta = ee.id_encuesta
      LEFT JOIN respuesta r ON (r.id_egresado = ee.id_egresado AND r.id_formulario = encuesta.id_formulario)
      WHERE ee.id_encuesta = ? AND ee.is_active = 1
      GROUP BY ge.id_grupo, ge.nombre
      ORDER BY ge.nombre ASC
    `;
    const [rows]: any = await MysqlConnection.query(sql, [idEncuesta]);
    return rows.map((row: any) => ({
      type: 'grupo-encuesta',
      id: row.id_grupo,
      attributes: {
        id_grupo: row.id_grupo,
        nombre: row.nombre,
        cantidad_participantes: row.cantidad_participantes,
        estado_respuesta: {
          contestadas: row.contestadas,
          pendientes: row.pendientes
        }
      }
    }));
  }
}