import { Request, Response, NextFunction } from 'express';
import { DispatchSurveyRemindersUseCase } from '../../../application/usecase/DispatchSurveyRemindersUseCase';

export class DispatchController {
  constructor(private useCase: DispatchSurveyRemindersUseCase) {}

  async run(req: Request, res: Response, next: NextFunction) {
    try {
      const { id_encuesta, id_template, filtro, id_group } = req.body;
      
      // Nota 4: id_group es opcional; si llega, solo filtra a los participantes de ese grupo.
      if (!Number.isInteger(Number(id_encuesta)) || !Number.isInteger(Number(id_template))) {
        return res.status(400).json({ error: { status: '400', title: 'Bad Request', detail: 'id_encuesta e id_template deben ser numeros' } });
      }
      const idGrupo = id_group === undefined || id_group === null || id_group === '' ? undefined : Number(id_group);
      if (idGrupo !== undefined && !Number.isInteger(idGrupo)) {
        return res.status(400).json({ error: { status: '400', title: 'Bad Request', detail: 'id_group debe ser un numero' } });
      }

      const result = await this.useCase.execute({
        id_encuesta: Number(id_encuesta),
        id_template: Number(id_template),
        filtro,
        id_group: idGrupo
      });
      res.status(200).json({ data: result });
    } catch (err) {
      next(err);
    }
  }
}
