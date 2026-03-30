import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface Account {
  id: string;
  name: string;
  companyCode: string | null;
  industry: string | null;
  logoUrl: string | null;
  secondaryLogoUrl: string | null;
  faviconUrl: string | null;
  brandColor: string | null;
  vatStatus: string | null;
  tin: string | null;
  birExemptionCertRef: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string;
  zipCode: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  inceptionDate: string | null;
  terminationDate: string | null;
  accountType: string | null;
  alias: string | null;
  companyAliases: string[];
  primaryOffice: string | null;
  managerId: string | null;
  parentAccountId: string | null;
  billingAddress: string | null;
  billingCity: string | null;
  billingState: string | null;
  billingZipCode: string | null;
  billingCountry: string | null;
  billingSameAsMailing: boolean;
  infomercialsFormat: string | null;
  categorySetId?: string | null;
}

export interface Contract {
  id: string;
  accountId: string;
  contractNumber: string;
  startDate: string;
  endDate: string;
  sessionLimit: number;
  sessionsUsed: number;
  status: string;
  programType: string | null;
  dependentsIncluded: boolean;
  postEmploymentDays: number;
  description: string | null;
  contractType: string | null;
  clientType: string | null;
  currency: string;
  rate: number | null;
  rateType: string | null;
  dataDestructionRequired: boolean;
  retentionPeriodMonths: number | null;
  premiumAccess: boolean;
  contractedHeadcount: number;
  mobilizationFee: number | null;
  mobilizationFeeNotes: string | null;
  serviceTypeAllocations:
    | {
        serviceCodeId: string;
        billingType: 'plan' | 'ppu';
        /** New dynamic format: array of active modality reference-data values. */
        modalities?: string[];
        /** New dynamic format: per-modality prices keyed by reference-data value. */
        modalityPrices?: Record<string, number | null>;
        /** Legacy: single modality string. */
        modality?: string;
        /** Legacy: price per face-to-face session. */
        faceToFacePrice?: number | null;
        /** Legacy: price per online session. */
        onlinePrice?: number | null;
        sessionLimit: number | null;
      }[]
    | null;
  billingFrequency: string | null;
  billingTiming: string | null;
  postEmploymentSessionsAllowed: number | null;
  casesCompletionWindowMonths: number | null;
  isExtension: boolean | null;
  createdAt: string;
  updatedAt: string;
}

export interface AccountPoc {
  id: string;
  accountId: string;
  code: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  designation: string | null;
  authorizations: string[] | null;
  isActive: boolean;
  isPrimary: boolean;
  jobTitle: string | null;
  contactLevel: string | null;
  address: string | null;
  department: string | null;
  status: 'pending' | 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
  userId?: string | null; // linked user account ID (set when POC has CMS login access)
}

export interface HeadcountHistory {
  id: string;
  accountId: string;
  contractId: string | null;
  headcount: number;
  separatedEmployees: number;
  effectiveDate: string;
  source: string;
  notes: string | null;
  createdAt: string;
}

export interface ProgramScope {
  id: string;
  contractId: string;
  serviceCodeId: string;
  mode: string;
  subModality: string | null;
  sessionsIncluded: number;
  ppuRate: number | null;
}

export interface AccountDocument {
  id: string;
  accountId: string;
  label: string;
  originalFilename: string;
  storagePath: string;
  mimeType: string | null;
  fileSize: number | null;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
}

export const accountsService = {
  list: (params?: PaginationParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<Account>>('/api/v1/accounts', { params, signal }),

  getById: (id: string, signal?: AbortSignal) =>
    api.get<{ data: Account }>(`/api/v1/accounts/${id}`, { signal }),

  getSubAccounts: (parentId: string, signal?: AbortSignal) =>
    api.get<{ data: Account[] }>(`/api/v1/accounts/${parentId}/sub-accounts`, { signal }),

  getHierarchy: (id: string, signal?: AbortSignal) =>
    api.get<{ data: { account: Account; parentAccount: Account | null; subAccounts: Account[] } }>(
      `/api/v1/accounts/${id}/hierarchy`,
      { signal },
    ),

  checkCompanyCode: (code: string, excludeId?: string, signal?: AbortSignal) =>
    api.get<{ available: boolean; existingAccountName?: string }>(
      '/api/v1/accounts/check-company-code',
      { params: { code, ...(excludeId ? { excludeId } : {}) }, signal },
    ),

  create: (data: Partial<Account>) => api.post<{ data: Account }>('/api/v1/accounts', data),

  update: (id: string, data: Partial<Account>) =>
    api.patch<{ data: Account }>(`/api/v1/accounts/${id}`, data),

  archive: (id: string) => api.delete(`/api/v1/accounts/${id}`),

  getContracts: (id: string, signal?: AbortSignal) =>
    api.get<{ data: Contract[] }>(`/api/v1/accounts/${id}/contracts`, { signal }),

  getPocs: (id: string, signal?: AbortSignal) =>
    api.get<{ data: AccountPoc[] }>(`/api/v1/accounts/${id}/pocs`, { signal }),

  createPoc: (accountId: string, data: Partial<AccountPoc>) =>
    api.post<{ data: AccountPoc }>(`/api/v1/accounts/${accountId}/pocs`, data),

  getHeadcount: (id: string, signal?: AbortSignal) =>
    api.get<{ data: HeadcountHistory[] }>(`/api/v1/accounts/${id}/headcount-history`, { signal }),

  getScopes: (accountId: string, contractId: string, signal?: AbortSignal) =>
    api.get<{ data: ProgramScope[] }>(
      `/api/v1/accounts/${accountId}/contracts/${contractId}/scopes`,
      { signal },
    ),

  createScope: (accountId: string, contractId: string, data: Partial<ProgramScope>) =>
    api.post<{ data: ProgramScope }>(
      `/api/v1/accounts/${accountId}/contracts/${contractId}/scopes`,
      data,
    ),

  getContractById: (accountId: string, contractId: string, signal?: AbortSignal) =>
    api.get<{ data: Contract }>(`/api/v1/accounts/${accountId}/contracts/${contractId}`, {
      signal,
    }),

  createContract: (accountId: string, data: Partial<Contract>) =>
    api.post<{ data: Contract }>(`/api/v1/accounts/${accountId}/contracts`, data),

  updateContract: (accountId: string, contractId: string, data: Partial<Contract>) =>
    api.patch<{ data: Contract }>(`/api/v1/accounts/${accountId}/contracts/${contractId}`, data),

  updateContractStatus: (accountId: string, contractId: string, status: string) =>
    api.patch<{ data: Contract }>(`/api/v1/accounts/${accountId}/contracts/${contractId}/status`, {
      status,
    }),

  updatePoc: (accountId: string, pocId: string, data: Partial<AccountPoc>) =>
    api.patch<{ data: AccountPoc }>(`/api/v1/accounts/${accountId}/pocs/${pocId}`, data),

  deletePoc: (accountId: string, pocId: string) =>
    api.delete(`/api/v1/accounts/${accountId}/pocs/${pocId}`),

  sendPocCredentials: (accountId: string, pocId: string) =>
    api.post<{ data: { queued: boolean } }>(
      `/api/v1/accounts/${accountId}/pocs/${pocId}/send-credentials`,
    ),

  submitHeadcount: (
    accountId: string,
    contractId: string,
    data: { headcount: number; separatedEmployees?: number; effectiveDate: string; notes?: string },
  ) =>
    api.post<{ data: HeadcountHistory }>(
      `/api/v1/accounts/${accountId}/contracts/${contractId}/headcount`,
      data,
    ),

  getContractHeadcount: (accountId: string, contractId: string, signal?: AbortSignal) =>
    api.get<{ data: HeadcountHistory[] }>(
      `/api/v1/accounts/${accountId}/contracts/${contractId}/headcount-history`,
      { signal },
    ),

  getActiveContract: (accountId: string, signal?: AbortSignal) =>
    api.get<{ data: Contract | null }>(`/api/v1/accounts/${accountId}/active-contract`, {
      signal,
    }),

  updateScope: (
    accountId: string,
    contractId: string,
    scopeId: string,
    data: Partial<ProgramScope>,
  ) =>
    api.patch<{ data: ProgramScope }>(
      `/api/v1/accounts/${accountId}/contracts/${contractId}/scopes/${scopeId}`,
      data,
    ),

  deleteScope: (accountId: string, contractId: string, scopeId: string) =>
    api.delete(`/api/v1/accounts/${accountId}/contracts/${contractId}/scopes/${scopeId}`),

  updateBrandColor: (accountId: string, brandColor: string) =>
    api.patch<{ data: Account }>(`/api/v1/accounts/${accountId}/branding/color`, { brandColor }),

  // --- Documents ---

  listDocuments: (accountId: string, signal?: AbortSignal) =>
    api.get<{ data: AccountDocument[] }>(`/api/v1/accounts/${accountId}/documents`, { signal }),

  uploadDocument: (accountId: string, formData: FormData) =>
    api.post<AccountDocument>(`/api/v1/accounts/${accountId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  updateDocumentLabel: (accountId: string, docId: string, label: string) =>
    api.patch<{ data: AccountDocument }>(`/api/v1/accounts/${accountId}/documents/${docId}/label`, {
      label,
    }),

  deleteDocument: (accountId: string, docId: string) =>
    api.delete(`/api/v1/accounts/${accountId}/documents/${docId}`),

  getDocumentDownloadUrl: (accountId: string, docId: string) =>
    `/api/v1/accounts/${accountId}/documents/${docId}/download`,

  getDocumentViewUrl: (accountId: string, docId: string) =>
    `/api/v1/accounts/${accountId}/documents/${docId}/view`,
};
