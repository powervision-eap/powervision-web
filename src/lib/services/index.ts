export { appInsightsService } from './appInsights';

export { accountsService } from './accounts';
export type {
  Account,
  Contract,
  AccountPoc,
  HeadcountHistory,
  ProgramScope,
  AccountDocument,
} from './accounts';

export { employeesService } from './employees';
export type { Employee, ImportJob, ImportJobError, EmployeeCountsByStatus } from './employees';

export { casesService } from './cases';
export type { Case, CaseNote } from './cases';

export { sessionsService } from './sessions';
export type { Session, SessionLimit, ProviderSchedule } from './sessions';

export { providersService } from './providers';
export type {
  Provider,
  ProviderSuggestion,
  ProviderAvailability,
  ServiceAssignment,
  OutlookEvent,
} from './providers';

export { hotlineService } from './hotline';
export type { HotlineLog, EmployeeLookupResult } from './hotline';

export { criticalCasesService } from './critical-cases';
export type { CriticalCase, RiskFactor, SafetyPlan, CriticalCaseDashboard } from './critical-cases';

export { reportsService } from './reports';
export type {
  DashboardReport,
  UtilizationReport,
  UtilizationDetailed,
  AccountReport,
  AccountsListingItem,
  HrDashboard,
  EngagementReport,
  UserSummaryReport,
  AccountSummaryReport,
} from './reports';

export { usersService } from './users';

export { rolesService } from './roles';
export type { Role, RolePermission } from './roles';

export { assessmentsService } from './assessments';
export type {
  AssessmentTemplate,
  AssessmentQuestion,
  AssessmentResult,
  AssessmentConfig,
} from './assessments';

export { emailTemplatesService } from './email-templates';
export type { EmailTemplate } from './email-templates';

export { auditLogsService } from './audit-logs';
export type { AuditLog, AuditLogParams } from './audit-logs';

export { categorySetsService } from './category-sets';
export type { CategorySet, Category } from './category-sets';

export { serviceCodesService } from './service-codes';
export type { ServiceCode } from './service-codes';

export { serviceOrdersService } from './service-orders';
export type { ServiceOrder, CreateServiceOrderDto, UpdateServiceOrderDto } from './service-orders';

export { problemCategoriesService } from './problem-categories';
export type { ProblemCategory } from './problem-categories';

export { sourceTriggersService } from './source-triggers';
export type { SourceTrigger } from './source-triggers';

export { surveysService } from './surveys';
export type { Survey, SurveyResult } from './surveys';

export { referenceDataService } from './reference-data';
export { customFieldsService } from './custom-fields';
export type { ReferenceItem } from './reference-data';

export { signalRService } from './signalr';
export type {
  SignalRNotification,
  SignalRChatMessage,
  SignalRDashboardUpdate,
  SignalRSessionStatusChange,
  SignalRCaseAssignment,
  SignalRCriticalCaseAlert,
} from './signalr';
