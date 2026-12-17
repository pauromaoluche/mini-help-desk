import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, Subject } from 'rxjs';
import { vi } from 'vitest';
import { TicketDetailResponse } from '../../../models/response/ticket-detail-response';
import { AuthorizationService } from '../../../services/authorization-service';
import { SectorService } from '../../../services/sector-service';
import { TicketService } from '../../../services/ticket-service';
import { UserService } from '../../../services/user-service';
import { TicketEdit } from './ticket-edit';

describe('TicketEdit loading states', () => {
  let fixture: ComponentFixture<TicketEdit>;
  let response: Subject<TicketDetailResponse | null>;
  const getTicket = vi.fn();
  const canUpdateProgress = vi.fn();
  const updateProgress = vi.fn();

  beforeEach(async () => {
    response = new Subject<TicketDetailResponse | null>();
    getTicket.mockReset().mockReturnValue(response);
    canUpdateProgress.mockReset().mockReturnValue(false);
    updateProgress.mockReset();

    await TestBed.configureTestingModule({
      imports: [TicketEdit],
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '80' }) } } },
        { provide: TicketService, useValue: { getTicket, updateProgress, getTicketsFilters: () => of({ statuses: [], priorities: [], categories: [] }) } },
        { provide: AuthorizationService, useValue: { canTransferTicket: () => false, canUpdateProgress } },
        { provide: SectorService, useValue: {} },
        { provide: UserService, useValue: {} },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(TicketEdit);
    fixture.detectChanges();
  });

  it('shows loading instead of not found until the ticket arrives', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.textContent).toContain('Carregando ticket');
    expect(element.textContent).not.toContain('Ticket não encontrado');

    response.next({
      id: 80,
      title: 'Problema na impressora',
      description: '',
      category: { id: 1, name: 'Hardware' },
      priority: { id: 1, name: 'Normal' },
      status: { id: 1, name: 'Aberto' },
      sector: { id: 1, name: 'Suporte' },
      createdById: 1,
      createdBy: null,
      createdAt: new Date('2026-01-01'),
      progress: 0,
    });
    fixture.detectChanges();
    expect(element.textContent).toContain('Problema na impressora');
    expect(element.textContent).not.toContain('Carregando ticket');
    expect(element.textContent).not.toContain('Ticket não encontrado');
  });

  it.each(['empty', '404'])('shows not found only after an %s response', (kind) => {
    if (kind === 'empty') {
      response.next(null);
    } else {
      response.error(new HttpErrorResponse({ status: 404 }));
    }
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Ticket não encontrado');
    expect(fixture.nativeElement.textContent).not.toContain('Carregando ticket');
  });

  it('shows an error and allows retrying after other failures', () => {
    response.error(new HttpErrorResponse({ status: 500 }));
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.textContent).toContain('Não foi possível carregar o ticket');
    expect(element.textContent).not.toContain('Ticket não encontrado');

    getTicket.mockReturnValue(new Subject<TicketDetailResponse | null>());
    element.querySelector('button')?.click();
    fixture.detectChanges();
    expect(getTicket).toHaveBeenCalledTimes(2);
    expect(element.textContent).toContain('Carregando ticket');
  });

  it('disables editing without permission and enables it after assignment', async () => {
    response.next({
      id: 80,
      title: 'Problema na impressora',
      description: '',
      category: { id: 1, name: 'Hardware' },
      priority: { id: 1, name: 'Normal' },
      status: { id: 1, name: 'Aberto' },
      sector: { id: 1, name: 'Suporte' },
      assignedToId: null,
      createdById: 1,
      createdBy: null,
      createdAt: new Date('2026-01-01'),
      progress: 25,
    });
    fixture.detectChanges();
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    const fieldset = element.querySelector('fieldset')!;
    const controls = Array.from(fieldset.querySelectorAll('input, select, textarea, button'));
    expect(controls.length).toBeGreaterThan(0);
    expect(controls.every((control) => control.matches(':disabled'))).toBe(true);
    expect(element.textContent).toContain('Você só pode alterar este atendimento');
    expect((element.querySelector('app-button button') as HTMLButtonElement).disabled).toBe(false);
    const alert = vi.spyOn(window, 'alert').mockImplementation(() => {});
    fixture.componentInstance.updateProgress();
    expect(updateProgress).not.toHaveBeenCalled();
    alert.mockRestore();

    canUpdateProgress.mockReturnValue(true);
    fixture.componentInstance.ticket.update((ticket) => ticket && { ...ticket, assignedToId: 1 });
    fixture.detectChanges();
    await fixture.whenStable();
    expect(controls.filter((control) => control.matches(':disabled')).map((control) => control.outerHTML)).toEqual([]);
    expect(element.textContent).not.toContain('Você só pode alterar este atendimento');
  });
});
