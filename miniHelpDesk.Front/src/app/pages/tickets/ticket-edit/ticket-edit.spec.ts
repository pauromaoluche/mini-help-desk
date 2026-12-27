import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AuthorizationService } from '../../../services/authorization-service';
import { TicketService } from '../../../services/ticket-service';
import { ToastService } from '../../../services/toast-service';
import { TicketDetailResponse } from '../../../models/response/ticket-detail-response';
import { CLOSED_TICKET_STATUS } from '../../../models/ticket-status';
import { TicketEdit } from './ticket-edit';

describe('TicketEdit notifications', () => {
  const getTicket = vi.fn();
  const assignTicket = vi.fn();
  const updateProgress = vi.fn();
  const canUpdateProgress = vi.fn();
  const canTransferTicket = vi.fn();
  const getTicketsFilters = vi.fn();
  const ticket = (status: number): TicketDetailResponse => ({
    id: 1, title: 'Ticket', description: 'Descrição', status: { id: status, name: status === CLOSED_TICKET_STATUS ? 'Fechada' : 'Resolvida' },
    category: { id: 1, name: 'Feature' }, priority: { id: 1, name: 'Alta' }, sector: { id: 1, name: 'TI' },
    assignedToId: 1, createdById: 1, createdBy: null, createdAt: new Date(), progress: 50, history: [],
  });

  beforeEach(() => {
    vi.clearAllMocks();
    getTicket.mockReturnValue(of(null));
    canUpdateProgress.mockReturnValue(true);
    canTransferTicket.mockReturnValue(true);
    getTicketsFilters.mockReturnValue(of({ categories: [], priorities: [], statuses: [], sortOptions: [] }));
    TestBed.configureTestingModule({
      imports: [TicketEdit],
      providers: [
        provideHttpClient(),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '1' }) } } },
        { provide: AuthorizationService, useValue: { canUpdateProgress, canTransferTicket } },
        { provide: TicketService, useValue: { getTicket, assignTicket, updateProgress, getTicketsFilters } },
      ],
    });
  });

  it('shows API messages for assignment and progress and refreshes after success', () => {
    const component = TestBed.runInInjectionContext(() => new TicketEdit(TestBed.inject(TicketService)));
    const toast = TestBed.inject(ToastService);
    assignTicket.mockReturnValue(of({ success: true, message: 'Chamado atribuído com sucesso.' }));
    updateProgress.mockReturnValue(of({ success: true, message: 'Progresso do chamado atualizado com sucesso.' }));

    component.assignTicket();
    component.updateProgress();

    expect(assignTicket).toHaveBeenCalledWith('1');
    expect(updateProgress).toHaveBeenCalledWith(1, component.updateProgressData);
    expect(getTicket).toHaveBeenCalledTimes(2);
    expect(toast.toasts()).toMatchObject([
      { type: 'success', message: 'Chamado atribuído com sucesso.' },
      { type: 'success', message: 'Progresso do chamado atualizado com sucesso.' },
    ]);
  });

  it('shows API errors and a warning when the user cannot update progress', () => {
    const component = TestBed.runInInjectionContext(() => new TicketEdit(TestBed.inject(TicketService)));
    const toast = TestBed.inject(ToastService);
    assignTicket.mockReturnValue(throwError(() => new HttpErrorResponse({
      status: 400, error: { success: false, code: 'ticket_already_assigned', message: 'O chamado já está atribuído.' },
    })));
    updateProgress.mockReturnValue(throwError(() => new HttpErrorResponse({
      status: 400, error: { success: false, code: 'ticket_not_updated', message: 'Nenhuma alteração foi feita no chamado.' },
    })));

    component.assignTicket();
    component.updateProgress();
    expect(toast.toasts()).toMatchObject([
      { type: 'error', message: 'O chamado já está atribuído.' },
      { type: 'error', message: 'Nenhuma alteração foi feita no chamado.' },
    ]);
    expect(getTicket).not.toHaveBeenCalled();
    expect(component.assigning()).toBe(false);
    expect(component.updating()).toBe(false);

    canUpdateProgress.mockReturnValue(false);
    component.updateProgress();
    expect(updateProgress).toHaveBeenCalledTimes(1);
    expect(toast.toasts()[2]).toMatchObject({ type: 'warning', message: 'Você não tem permissão para atualizar o progresso deste chamado.' });
  });

  it('only allows viewing a closed ticket and never sends changes', async () => {
    getTicket.mockReturnValue(of(ticket(CLOSED_TICKET_STATUS)));
    const fixture = TestBed.createComponent(TicketEdit);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const component = fixture.componentInstance;

    expect(element.textContent).toContain('Este chamado está fechado e não pode ser alterado.');
    expect(element.textContent).toContain('Ver Histórico');
    expect(element.textContent).not.toContain('Assinar ticket');
    expect(element.textContent).not.toContain('Encaminhar');
    expect(element.textContent).not.toContain('Salvar');
    expect(element.querySelector<HTMLFieldSetElement>('fieldset')?.disabled).toBe(true);
    expect(component.canTransferTicket()).toBe(false);
    expect(component.canUpdateProgress()).toBe(false);

    component.assignTicket();
    component.updateProgress();
    expect(assignTicket).not.toHaveBeenCalled();
    expect(updateProgress).not.toHaveBeenCalled();
  });

  it('allows editing and transfer for a resolved ticket', async () => {
    getTicket.mockReturnValue(of(ticket(4)));
    const fixture = TestBed.createComponent(TicketEdit);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent).toContain('Encaminhar');
    expect(element.textContent).toContain('Salvar');
    expect(element.querySelector<HTMLFieldSetElement>('fieldset')?.disabled).toBe(false);
    expect(fixture.componentInstance.canTransferTicket()).toBe(true);
    expect(fixture.componentInstance.canUpdateProgress()).toBe(true);
  });
});
