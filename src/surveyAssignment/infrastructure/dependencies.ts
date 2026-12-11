import { AssignmentRepositoryMySQL } from './database/mysql/AssignmentRepositoryMySQL';
import { AssignSurvey } from '../application/usecase/AssignSurvey';
import { AssignSurveyGroup } from '../application/usecase/AssignSurveyGroup';
import { ListSurveyParticipants } from '../application/usecase/ListSurveyParticipants';
import { RevokeSurveyAccess } from '../application/usecase/RevokeSurveyAccess';
import { RevokeAllSurveyAccess } from '../application/usecase/RevokeAllSurveyAccess';
import { RestoreSurveyAccess } from '../application/usecase/RestoreSurveyAccess';
import { GetGroupsAssignedToSurvey } from '../application/usecase/GetGroupsAssignedToSurvey';

const assignmentRepository = new AssignmentRepositoryMySQL();
const assignSurvey = new AssignSurvey(assignmentRepository);
const assignSurveyGroup = new AssignSurveyGroup(assignmentRepository);
const listSurveyParticipants = new ListSurveyParticipants(assignmentRepository);
const revokeSurveyAccess = new RevokeSurveyAccess(assignmentRepository);
const revokeAllSurveyAccess = new RevokeAllSurveyAccess(assignmentRepository);
const restoreSurveyAccess = new RestoreSurveyAccess(assignmentRepository);
const getGroupsAssignedToSurvey = new GetGroupsAssignedToSurvey(assignmentRepository);

export const assignmentDependencies = {
  assignSurvey,
  assignSurveyGroup,
  listSurveyParticipants,
  revokeSurveyAccess,
  revokeAllSurveyAccess,
  restoreSurveyAccess,
  getGroupsAssignedToSurvey,
};
