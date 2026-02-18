import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface Account {
  id: string;
  name: string;
  companyCode: string;
  industry: string;
  logoUrl: string | null;
  brandColor: string | null;
  headcount: number;
  vatStatus: string | null;
  tin: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Contract {
  id: string;
  accountId: string;
  contractNumber: string;
  startDate: string;
  endDate: string;
  sessionLimit: number;
  sessionsUsed: number;
  programType: string;
  createdAt: string;
}

export interface AccountPoc {
  id: string;
  accountId: string;
  code: string;
  firstName: string;
  lastName: string;
  email: string;
  designation: string;
  createdAt: string;
}

export interface HeadcountHistory {
  id: string;
  accountId: string;
  headcount: number;
  effectiveDate: string;
}

export interface ProgramScope {
  id: string;
  contractId: string;
  serviceCodeId: string;
  mode: string;
  sessionsIncluded: number;
  ppuRate: number | null;
}

export const accountsService = {
  list: (params?: PaginationParams) =>
    api.get<PaginatedResponse<Account>>('/api/v1/accounts', { params }),

  getById: (id: string) => api.get<{ data: Account }>(`/api/v1/accounts/${id}`),

  create: (data: Partial<Account>) => api.post<{ data: Account }>('/api/v1/accounts', data),

  update: (id: string, data: Partial<Account>) =>
    api.patch<{ data: Account }>(`/api/v1/accounts/${id}`, data),

  archive: (id: string) => api.delete(`/api/v1/accounts/${id}`),

  getContracts: (id: string) => api.get<{ data: Contract[] }>(`/api/v1/accounts/${id}/contracts`),

  getPocs: (id: string) => api.get<{ data: AccountPoc[] }>(`/api/v1/accounts/${id}/pocs`),

  createPoc: (accountId: string, data: Partial<AccountPoc>) =>
    api.post<{ data: AccountPoc }>(`/api/v1/accounts/${accountId}/pocs`, data),

  getHeadcount: (id: string) =>
    api.get<{ data: HeadcountHistory[] }>(`/api/v1/accounts/${id}/headcount-history`),

  getScopes: (accountId: string, contractId: string) =>
    api.get<{ data: ProgramScope[] }>(
      `/api/v1/accounts/${accountId}/contracts/${contractId}/scopes`,
    ),

  createScope: (accountId: string, contractId: string, data: Partial<ProgramScope>) =>
    api.post<{ data: ProgramScope }>(
      `/api/v1/accounts/${accountId}/contracts/${contractId}/scopes`,
      data,
    ),
};
