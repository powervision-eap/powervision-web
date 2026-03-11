import { emailTemplatesService } from '@/lib/services/email-templates';
import api from '@/lib/api';

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockApi = api as jest.Mocked<typeof api>;

describe('emailTemplatesService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/email-templates with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await emailTemplatesService.list({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/email-templates', {
      params: { page: 1, limit: 10 },
    });
  });

  it('list calls GET /api/v1/email-templates without params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await emailTemplatesService.list();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/email-templates', { params: undefined });
  });

  it('getById calls GET /api/v1/email-templates/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await emailTemplatesService.getById('template-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/email-templates/template-123', {
      signal: undefined,
    });
  });

  it('create calls POST /api/v1/email-templates', async () => {
    const payload = {
      name: 'Welcome Email',
      subject: 'Welcome to PowerVision',
      body: '<h1>Welcome</h1>',
      type: 'welcome',
      variables: ['{{firstName}}', '{{accountName}}'],
    };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await emailTemplatesService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/email-templates', payload);
  });

  it('update calls PATCH /api/v1/email-templates/:id', async () => {
    const payload = {
      name: 'Updated Welcome Email',
      body: '<h1>Welcome Back</h1>',
    };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await emailTemplatesService.update('template-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/email-templates/template-123', payload);
  });

  it('archive calls DELETE /api/v1/email-templates/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await emailTemplatesService.archive('template-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/email-templates/template-123');
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Network error'));
    await expect(emailTemplatesService.getById('bad-id')).rejects.toThrow('Network error');
  });
});
