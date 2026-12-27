import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from '../config/api.config';
import { TicketDetailResponse } from '../models/response/ticket-detail-response';
import { TicketSummaryResponse } from '../models/response/ticket-summary-response';
import { ApiResponse } from '../models/response/api-response';
import { TicketService } from './ticket-service';

describe('TicketService', () => {
  let service: TicketService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TicketService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('returns the ticket summaries from the API', () => {
    const tickets: TicketSummaryResponse[] = [{
      id: 1,
      title: 'Printer',
      description: 'Not printing',
      category: { id: 1, name: 'Hardware' },
      status: { id: 1, name: 'Aberto' },
      priority: { id: 2, name: 'Alta' },
      sector: { id: 1, name: 'TI' },
      createdById: 1,
      createdBy: null,
      createdAt: new Date('2026-01-01T00:00:00Z'),
    }];
    let result: TicketSummaryResponse[] | undefined;

    service.getTickets().subscribe((response) => {
      result = response;
    });

    const request = httpTesting.expectOne(`${API_BASE_URL}/tickets`);
    expect(request.request.method).toBe('GET');
    request.flush({ success: true, message: 'Chamados listados com sucesso.', data: tickets });
    expect(result).toEqual(tickets);
  });

  it('sends the search term with the selected personal filters', () => {
    service.getMyTickets({ title: ' #123 ', status: 2, createdByMe: true, sort: 0 }).subscribe();

    const request = httpTesting.expectOne((req) => req.url === `${API_BASE_URL}/tickets/me/summary`);
    expect(request.request.params.get('Title')).toBe('#123');
    expect(request.request.params.get('Status')).toBe('2');
    expect(request.request.params.get('CreatedByMe')).toBe('true');
    expect(request.request.params.get('SortBy')).toBe('0');
    expect(request.request.params.has('Sort')).toBe(false);
    request.flush({ success: true, message: 'Sucesso', data: [] });
  });

  it('returns the updated ticket from the progress response', () => {
    const update = { status: 1, category: 1, priority: 2, progress: 50 };
    const ticket = {
      id: 1,
      title: 'Printer',
      description: 'Not printing',
      category: { id: 1, name: 'Hardware' },
      status: { id: 1, name: 'Aberto' },
      priority: { id: 2, name: 'Alta' },
      sector: { id: 1, name: 'TI' },
      createdById: 1,
      createdBy: null,
      createdAt: new Date('2026-01-01T00:00:00Z'),
      progress: 50,
    };
    let result: ApiResponse<TicketDetailResponse> | undefined;

    service.updateProgress(1, update).subscribe((response) => result = response);

    const request = httpTesting.expectOne(`${API_BASE_URL}/tickets/1/progress`);
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual(update);
    request.flush({ success: true, message: 'Progresso atualizado.', data: ticket });
    expect(result).toEqual({ success: true, message: 'Progresso atualizado.', data: ticket });
  });

  it('preserves the API message and data for assignment and creation', () => {
    const ticket = { id: 1, title: 'Novo ticket' };
    const create = { title: 'Novo ticket', description: 'Descrição', category: 1, priority: 1, sectorId: 1 };
    let assigned: ApiResponse<TicketSummaryResponse> | undefined;
    let created: ApiResponse<TicketSummaryResponse> | undefined;

    service.assignTicket('1').subscribe((response) => assigned = response);
    service.CreateTicket(create).subscribe((response) => created = response);

    const assignRequest = httpTesting.expectOne(`${API_BASE_URL}/tickets/1/assign`);
    expect(assignRequest.request.method).toBe('PATCH');
    assignRequest.flush({ success: true, message: 'Chamado atribuído com sucesso.', data: ticket });
    const createRequest = httpTesting.expectOne(`${API_BASE_URL}/tickets`);
    expect(createRequest.request.method).toBe('POST');
    expect(createRequest.request.body).toEqual(create);
    createRequest.flush({ success: true, message: 'Chamado criado com sucesso.', data: ticket });

    expect(assigned?.message).toBe('Chamado atribuído com sucesso.');
    expect(created?.message).toBe('Chamado criado com sucesso.');
  });

  it('requests the selected ticket resume and unwraps its data', () => {
    const resume = {
      total: 1,
      initialBacklog: { value: 0, name: 'Backlog', qtd: 1 },
      backlog: { value: 1, name: 'Backlog do Usuário', qtd: 0 },
      paused: { value: 2, name: 'Pausada', qtd: 0 },
      inProgress: { value: 3, name: 'Em Progresso', qtd: 0 },
      resolved: { value: 4, name: 'Resolvida', qtd: 0 },
      closed: { value: 5, name: 'Fechada', qtd: 0 },
    };
    let createdTotal: number | undefined;
    let assignedTotal: number | undefined;

    service.getMyTicketResume(true).subscribe((response) => createdTotal = response.total);
    service.getMyTicketResume().subscribe((response) => assignedTotal = response.total);

    const createdRequest = httpTesting.expectOne((request) => request.url === `${API_BASE_URL}/tickets/me/resume` && request.params.get('CreatedByMe') === 'true');
    expect(createdRequest.request.method).toBe('GET');
    createdRequest.flush({ success: true, message: 'Resumo obtido.', data: resume });
    const assignedRequest = httpTesting.expectOne((request) => request.url === `${API_BASE_URL}/tickets/me/resume` && request.params.get('CreatedByMe') === 'false');
    assignedRequest.flush({ success: true, message: 'Resumo obtido.', data: { ...resume, total: 0 } });

    expect(createdTotal).toBe(1);
    expect(assignedTotal).toBe(0);
  });

  it('propagates a standard error response and its HTTP status', () => {
    const payload = { success: false, message: 'Chamado não encontrado.', code: 'ticket_not_found', data: null };
    let status: number | undefined;
    let errorBody: unknown;

    service.getTicket(42).subscribe({ error: (error) => {
      status = error.status;
      errorBody = error.error;
    }});

    httpTesting.expectOne(`${API_BASE_URL}/tickets/42`).flush(payload, { status: 404, statusText: 'Not Found' });
    expect(status).toBe(404);
    expect(errorBody).toEqual(payload);
  });
});
