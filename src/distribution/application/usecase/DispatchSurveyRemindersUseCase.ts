import { ParticipantRepository, ParticipantFilter } from '../../domain/port/ParticipantRepository';
import { TemplateRepository } from '../../domain/port/TemplateRepository';
import { MailingServiceClient } from '../../domain/port/MailingServiceClient';
import { TemplateEngineService } from '../service/TemplateEngineService';

export class DispatchSurveyRemindersUseCase {
  constructor(
    private participantRepo: ParticipantRepository,
    private templateRepo: TemplateRepository,
    private mailingClient: MailingServiceClient,
    private templateEngine: TemplateEngineService
  ) {}

  async execute(payload: { id_encuesta: number; id_template: number; filtro: ParticipantFilter; id_group?: number }) {
    const { id_encuesta, id_template, filtro, id_group } = payload;
    const template = await this.templateRepo.findById(id_template);
    if (!template) throw new Error('Template no encontrado.');

    // Nota 4: el envio ya no reasigna grupos; id_group solo filtra.
    const participants = await this.participantRepo.findBySurvey(id_encuesta, filtro, id_group);
    const batchSize = Number(process.env.DISTRIBUTION_BATCH_SIZE || 50);

    const chunks: Array<typeof participants> = [];
    for (let i = 0; i < participants.length; i += batchSize) {
      chunks.push(participants.slice(i, i + batchSize));
    }

    let successCount = 0;
    let failedCount = 0;
    for (const chunk of chunks) {
      await Promise.all(
        chunk.map(async (participant) => {
          try {
            const baseBody = template.cuerpo || '';
            const assembledHtml = template.layout_html
              ? template.layout_html.replace('{{DYNAMIC_CONTENT}}', baseBody)
              : baseBody;
            const html = this.templateEngine.render(assembledHtml, participant);
            const subject = this.templateEngine.render(template.asunto, participant);
            await this.mailingClient.sendEmail({
              to: participant.email,
              subject,
              html
            });
            successCount += 1;
          } catch {
            // error parcial: no detiene el lote, pero se cuenta
            failedCount += 1;
          }
        })
      );
    }

    return {
      survey_id: id_encuesta,
      target_filter: filtro,
      total_participants: participants.length,
      batches_processed: chunks.length,
      sent_count: successCount,
      failed_count: failedCount,
      message: failedCount
        ? `Se enviaron ${successCount} de ${participants.length} correos. Fallaron ${failedCount}.`
        : `Despacho completado. Se enviaron ${successCount} correos exitosamente.`
    };
  }
}
