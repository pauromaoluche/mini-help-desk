import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AuthorizationService } from '../../../services/authorization-service';
import { TicketService } from '../../../services/ticket-service';
import { ToastService } from '../../../services/toast-service';
import { TicketEdit } from './ticket-edit';

describe('TicketEdit notifications', () => {
  const getTicket = vi.fn();
  const assignTicket = vi.fn();
  const updateProgress = vi.fn();
  const canUpdateProgress = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    getTicket.mockReturnValue(of(null));
    canUpdateProgress.mockReturnValue(true);
    TestBed.configureTestingModule({
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '1' }) } } },
        { provide: AuthorizationService, useValue: { canUpdateProgress } },
        { provide: TicketService, useValue: { getTicket, assignTicket, updateProgress } },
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
});
