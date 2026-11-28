import { MysqlParticipantRepository } from './database/mysql/MysqlParticipantRepository';
import { MysqlTemplateRepository } from './database/mysql/MysqlTemplateRepository';
import { RestMailingService } from './adapter/RestMailingService';
import { TemplateEngineService } from '../application/service/TemplateEngineService';
import { DispatchSurveyRemindersUseCase } from '../application/usecase/DispatchSurveyRemindersUseCase';
import { DispatchBirthdayCongratsUseCase } from '../application/usecase/DispatchBirthdayCongratsUseCase';
import { DispatchController } from './http/controller/DispatchController';
import { DispatchBirthdayController } from './http/controller/DispatchBirthdayController';
import { DispatchBirthdayTestController } from './http/controller/DispatchBirthdayTestController';

const participantRepository = new MysqlParticipantRepository();
const templateRepository = new MysqlTemplateRepository();
const mailingClient = new RestMailingService();
const templateEngine = new TemplateEngineService();

export const dispatchSurveyRemindersUseCase = new DispatchSurveyRemindersUseCase(
  participantRepository,
  templateRepository,
  mailingClient,
  templateEngine
);

export const dispatchBirthdayCongratsUseCase = new DispatchBirthdayCongratsUseCase(
  participantRepository,
  templateRepository,
  mailingClient,
  templateEngine
);

export const dispatchController = new DispatchController(dispatchSurveyRemindersUseCase);
export const dispatchBirthdayController = new DispatchBirthdayController(dispatchBirthdayCongratsUseCase);
export const dispatchBirthdayTestController = new DispatchBirthdayTestController(dispatchBirthdayCongratsUseCase);
