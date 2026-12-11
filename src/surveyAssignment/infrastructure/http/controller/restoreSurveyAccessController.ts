import { Request, Response, NextFunction } from 'express';
import { RestoreSurveyAccess } from '../../../application/usecase/RestoreSurveyAccess';

const idInvalido = (res: Response) =>
  res.status(400).json({ error: { status: '400', title: 'Bad Request', detail: 'El id de la encuesta no es válido' } });

// Nota 3: PATCH /participantes/:uuid/restaurar
export const restoreSurveyAccessController = (restoreSurveyAccess: RestoreSurveyAccess) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    const idEncuesta = Number(req.params.id);
    if (!Number.isInteger(idEncuesta) || idEncuesta <= 0) {
      idInvalido(res);
      return;
    }
    const restaurado = await restoreSurveyAccess.execute(idEncuesta, String(req.params.uuid));
    if (!restaurado) {
      res.status(404).json({ error: { status: '404', title: 'Not Found', detail: 'El participante no existe en esta encuesta' } });
      return;
    }
    res.status(200).json({ data: { type: 'restauracion', attributes: { id_encuesta: idEncuesta, uuid: req.params.uuid, restaurado: true } } });
  } catch (error) {
    next(error);
  }
};

// Nota 3: PATCH /participantes/restaurar (todos los quitados a mano)
export const restoreAllSurveyAccessController = (restoreSurveyAccess: RestoreSurveyAccess) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    const idEncuesta = Number(req.params.id);
    if (!Number.isInteger(idEncuesta) || idEncuesta <= 0) {
      idInvalido(res);
      return;
    }
    const restaurados = await restoreSurveyAccess.executeAll(idEncuesta);
    res.status(200).json({ data: { type: 'restauracion', attributes: { id_encuesta: idEncuesta, restaurados } } });
  } catch (error) {
    next(error);
  }
};
