import { Request, Response, NextFunction } from 'express';
import { UpdateFormularioCompleto } from '../../../application/usecase/UpdateFormularioCompleto';
import { handlePostError } from '../../../../core/middleware/errorHandler';

/**
 * Fix B1/F2 (actualizar): PUT /api/formulario/:id/completo
 * Reemplaza el formulario completo (título + preguntas + opciones) en una sola
 * transacción, con el mismo cuerpo que el endpoint de creación.
 */
export const updateFormularioCompletoController = (
  updateFormularioCompleto: UpdateFormularioCompleto
) => async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (!id || Number.isNaN(id)) {
      res.status(400).json({ error: { status: '400', title: 'Bad Request', detail: 'Id de formulario inválido' } });
      return;
    }

    if (!req.body?.data?.attributes) {
      res.status(400).json({ error: { status: '400', title: 'Bad Request', detail: 'Formato JSON API esperado' } });
      return;
    }

    const attrs = req.body.data.attributes;
    const updated = await updateFormularioCompleto.execute(id, {
      titulo: attrs.titulo,
      descripcion: attrs.descripcion ?? null,
      is_active: attrs.is_active,
      preguntas: attrs.preguntas,
    });

    res.status(200).json({
      data: {
        type: 'formularios',
        id: updated.id_formulario?.toString(),
        attributes: {
          titulo: updated.titulo,
          descripcion: updated.descripcion,
          is_active: updated.is_active,
          fecha_creacion: updated.fecha_creacion,
        },
      },
    });
  } catch (error: any) {
    if (error.message.includes('no existe')) {
      res.status(404).json({ error: { status: '404', title: 'Not Found', detail: error.message } });
    } else if (error.message.includes('Ya existe')) {
      res.status(409).json({ error: { status: '409', title: 'Conflict', detail: error.message } });
    } else if (
      error.message.includes('obligatorio') ||
      error.message.includes('vacío') ||
      error.message.includes('al menos una pregunta') ||
      error.message.includes('no tiene texto') ||
      error.message.includes('tipo de pregunta inválido') ||
      error.message.includes('opción múltiple') ||
      error.message.includes('descripción')
    ) {
      res.status(400).json({ error: { status: '400', title: 'Bad Request', detail: error.message } });
    } else {
      handlePostError(error, req, res, next);
    }
  }
};
