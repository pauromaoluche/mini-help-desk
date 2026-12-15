import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { TicketService } from '../../../services/ticket-service';
import { AuthorizationService } from '../../../services/authorization-service';
import { SectorService } from '../../../services/sector-service';
import { UserService } from '../../../services/user-service';
import { of, Subject } from 'rxjs';
import { vi } from 'vitest';
import { TicketEdit } from './ticket-edit';

describe('TicketEdit', () => {
  let component: TicketEdit;
  let fixture: ComponentFixture<TicketEdit>;
  const canTransferTicket = vi.fn();
  const getUsersBySector = vi.fn();
  const getSectors = vi.fn();
  const getTicketsFilters = vi.fn();
  const getTicket = vi.fn();
  const transferTicket = vi.fn();

  beforeEach(async () => {
    canTransferTicket.mockReset().mockReturnValue(false);
    getUsersBySector.mockReset().mockReturnValue(of([]));
    getSectors.mockReset().mockReturnValue(of([{ id: 4, name: 'Suporte' }, { id: 5, name: 'Financeiro' }]));
    getTicketsFilters.mockReset().mockReturnValue(of({
      statuses: [],
      categories: [{ value: 2, name: 'Software' }],
      priorities: [{ value: 3, name: 'Alta' }],
    }));
    getTicket.mockReset();
    transferTicket.mockReset();
    await TestBed.configureTestingModule({
      imports: [TicketEdit],
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({}) } } },
        { provide: TicketService, useValue: { getTicket, getTicketsFilters, transferTicket } },
        { provide: SectorService, useValue: { getSectors } },
        { provide: UserService, useValue: { getUsersBySector } },
        { provide: AuthorizationService, useValue: { canTransferTicket } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TicketEdit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('highlights only progress buttons below the current value', () => {
    const buttons = Array.from(fixture.nativeElement.querySelectorAll('app-button button') as NodeListOf<HTMLButtonElement>)
      .filter((button) => ['0%', '25%', '50%', '75%', '100%'].includes(button.textContent?.trim() ?? ''));

    component.updateProgressData.progress = 25;
    fixture.detectChanges();
    expect(buttons.map((button) => button.classList.contains('bg-primary'))).toEqual([true, false, false, false, false]);

    component.updateProgressData.progress = 100;
    fixture.detectChanges();
    expect(buttons.map((button) => button.classList.contains('bg-primary'))).toEqual([true, true, true, true, false]);

    buttons[2].click();
    fixture.detectChanges();
    expect(component.updateProgressData.progress).toBe(50);
    expect(buttons.map((button) => button.classList.contains('bg-primary'))).toEqual([true, true, false, false, false]);
  });

  it('updates the ticket priority through the nested select', async () => {
    component.filters.set({
      statuses: [],
      categories: [],
      priorities: [{ value: 1, name: 'Baixa' }, { value: 3, name: 'Alta' }],
    });
    component.ticketId = '1';
    getTicket.mockReturnValue(of({
      id: 1, title: 'Ticket', description: '', category: 2, priority: 3, status: 0,
      sectorId: 4, createdById: 1, createdBy: null, createdAt: '2026-01-01', progress: 0,
    }));
    component.getTicket();
    await fixture.whenStable();

    const select: HTMLSelectElement = fixture.nativeElement.querySelectorAll('app-select select')[1];
    expect(select.options[select.selectedIndex].textContent).toBe('Alta');
    select.selectedIndex = 0;
    select.dispatchEvent(new Event('change'));
    expect(component.updateProgressData.priority).toBe(1);
  });

  it('only enables assignment after an unassigned ticket is loaded', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('app-button button');
    expect(button.disabled).toBe(true);

    component.ticket.set({
      id: 1,
      title: 'Ticket',
      description: 'Descrição',
      category: 0,
      priority: 0,
      status: 0,
      sectorId: 1,
      assignedToId: null,
      createdById: 1,
      createdBy: null,
      createdAt: '2026-01-01',
      progress: 0,
    });
    fixture.detectChanges();
    expect(button.disabled).toBe(false);

    component.ticket.update((ticket) => ticket && { ...ticket, assignedToId: 1 });
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
  });

  it('loads transfer options on opening and users for the selected sector', async () => {
    canTransferTicket.mockReturnValue(true);
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelectorAll('app-button button')[1];
    expect(button.disabled).toBe(true);

    component.ticket.set({
      id: 1,
      title: 'Ticket',
      description: 'Descrição',
      category: 2,
      priority: 3,
      status: 0,
      sectorId: 4,
      createdById: 1,
      createdBy: null,
      createdAt: '2026-01-01',
      progress: 0,
    });
    fixture.detectChanges();
    expect(button.disabled).toBe(false);
    expect(getSectors).not.toHaveBeenCalled();
    expect(getTicketsFilters).not.toHaveBeenCalled();

    button.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('[role="dialog"]')?.textContent).toContain('#1 Ticket');
    expect(fixture.nativeElement.querySelector('[role="dialog"]')?.textContent).toContain('Suporte');
    expect(fixture.nativeElement.querySelector('[role="dialog"]')?.textContent).toContain('Software');
    expect(fixture.nativeElement.querySelector('[role="dialog"]')?.textContent).toContain('Alta');
    expect(getSectors).toHaveBeenCalledOnce();
    expect(getTicketsFilters).toHaveBeenCalledOnce();
    expect(getUsersBySector).toHaveBeenCalledWith(4);
    const sector: HTMLSelectElement = fixture.nativeElement.querySelector('select[name="sectorId"]');
    sector.selectedIndex = 1;
    sector.dispatchEvent(new Event('change'));
    expect(getUsersBySector).toHaveBeenCalledWith(5);
    fixture.nativeElement.querySelector('[aria-label="Fechar modal"]').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
  });

  it('refreshes the ticket and closes the modal only after a successful transfer', () => {
    const response = new Subject<void>();
    transferTicket.mockReturnValue(response);
    canTransferTicket.mockReturnValue(true);
    const refresh = vi.spyOn(component, 'getTicket');
    const alert = vi.spyOn(window, 'alert').mockImplementation(() => {});
    component.ticket.set({
      id: 1,
      title: 'Ticket',
      description: 'Descrição',
      category: 2,
      priority: 3,
      status: 0,
      sectorId: 4,
      createdById: 1,
      createdBy: null,
      createdAt: '2026-01-01',
      progress: 0,
    });
    fixture.detectChanges();
    fixture.nativeElement.querySelectorAll('app-button button')[1].click();
    fixture.detectChanges();

    fixture.nativeElement.querySelector('[role="dialog"] form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(transferTicket).toHaveBeenCalledWith(1, { sectorId: 4, category: 2, priority: 3 });
    expect(refresh).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).not.toBeNull();

    response.next();
    fixture.detectChanges();
    expect(refresh).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
    alert.mockRestore();
  });

});
