import { Router } from 'express';
import { assignSurveyController } from '../controller/assignSurveyController';
import { assignSurveyGroupController } from '../controller/assignSurveyGroupController';
import { listSurveyParticipantsController } from '../controller/listSurveyParticipantsController';
import { revokeSurveyAccessController } from '../controller/revokeSurveyAccessController';
import { revokeAllSurveyAccessController } from '../controller/revokeAllSurveyAccessController';
import { restoreSurveyAccessController, restoreAllSurveyAccessController } from '../controller/restoreSurveyAccessController';
import { getGroupsAssignedController } from '../controller/getGroupsAssignedController';
import { assignmentDependencies } from '../../dependencies';

const assignmentRouter = Router({ mergeParams: true });
assignmentRouter.post('/asignar', assignSurveyController(assignmentDependencies.assignSurvey));
assignmentRouter.post('/asignar/grupo', assignSurveyGroupController(assignmentDependencies.assignSurveyGroup));
assignmentRouter.get('/participantes', listSurveyParticipantsController(assignmentDependencies.listSurveyParticipants));
assignmentRouter.get('/grupos', getGroupsAssignedController(assignmentDependencies.getGroupsAssignedToSurvey));
assignmentRouter.delete('/participantes/:uuid', revokeSurveyAccessController(assignmentDependencies.revokeSurveyAccess));
assignmentRouter.delete('/participantes', revokeAllSurveyAccessController(assignmentDependencies.revokeAllSurveyAccess));
assignmentRouter.patch('/participantes/restaurar', restoreAllSurveyAccessController(assignmentDependencies.restoreSurveyAccess));
assignmentRouter.patch('/participantes/:uuid/restaurar', restoreSurveyAccessController(assignmentDependencies.restoreSurveyAccess));

export default assignmentRouter;
