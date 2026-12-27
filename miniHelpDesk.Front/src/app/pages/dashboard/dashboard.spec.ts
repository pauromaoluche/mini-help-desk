import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';
import { vi } from 'vitest';
import { MyTicketsResumeResponse } from '../../models/response/my-tickets-resume-response';
import { TicketSummaryResponse } from '../../models/response/ticket-summary-response';
import { TicketService } from '../../services/ticket-service';
import { Dashboard } from './dashboard';

describe('Dashboard ticket actions', () => {
  const ticket = (id: number, title: string): TicketSummaryResponse => ({
    id, title, description: '',
    category: { id: 1, name: 'Feature' }, status: { id: 1, name: 'Backlog' },
    priority: { id: 1, name: 'Alta' }, sector: { id: 1, name: 'TI' },
    createdById: 1, createdBy: null, assignedTo: { id: '2', name: 'Maria Silva' },
    createdAt: new Date(), progress: 25,
  });
  const resume = (total: number): MyTicketsResumeResponse => ({
    total,
    initialBacklog: { value: 1, name: 'InitialBacklog', qtd: 0 },
    backlog: { value: 2, name: 'Backlog', qtd: 0 },
    paused: { value: 3, name: 'Paused', qtd: 0 },
    inProgress: { value: 4, name: 'InProgress', qtd: 0 },
    resolved: { value: 5, name: 'Resolved', qtd: 0 },
    closed: { value: 6, name: 'Closed', qtd: 0 },
  });

  it('shows update and transfer only for assigned tickets, while keeping created tickets accessible', async () => {
    const getMyTickets = vi.fn().mockReturnValue(of([ticket(1, 'Ticket de exemplo')]));
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        { provide: TicketService, useValue: {
          getMyTickets,
          getTicketsFilters: () => of({ categories: [], priorities: [], statuses: [], sortOptions: [] }),
          getMyTicketResume: () => of(null),
        } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    let row = element.querySelector<HTMLElement>('#list > li')!;
    const buttons = [...element.querySelectorAll<HTMLButtonElement>('button')];
    const created = buttons.find((button) => button.textContent?.includes('Criados por mim'))!;
    const assigned = buttons.find((button) => button.textContent?.includes('Atendendo'))!;

    expect(row.classList.contains('lg:grid-cols-12')).toBe(true);
    expect(row.children[0].classList.contains('lg:col-span-3')).toBe(true);
    expect(row.textContent).toContain('Transferir');
    expect(row.querySelector('a[href="/ticket/1"]')?.textContent).toContain('Ticket de exemplo');
    expect(row.textContent).toContain('Atualizar');
    expect(row.textContent).not.toContain('Responsável');

    created.click();
    await fixture.whenStable();
    row = element.querySelector<HTMLElement>('#list > li')!;
    expect(getMyTickets).toHaveBeenLastCalledWith({ createdByMe: true, status: null, priority: null, sortBy: null });
    expect(row.textContent).not.toContain('Transferir');
    expect(row.textContent).not.toContain('Atualizar');
    expect(row.textContent).toContain('Responsável');
    expect(row.textContent).toContain('Maria Silva');
    expect(row.querySelector('a[href="/ticket/1"]')?.textContent).toContain('Ticket de exemplo');
    expect(row.children.length).toBe(5);
    expect(row.children[0].classList.contains('lg:col-span-4')).toBe(true);

    assigned.click();
    await fixture.whenStable();
    row = element.querySelector<HTMLElement>('#list > li')!;
    expect(row.textContent).toContain('Transferir');
    expect(row.textContent).toContain('Atualizar');
    expect(row.textContent).not.toContain('Responsável');
  });

  it('shows only a view action for closed assigned tickets', async () => {
    const closed = { ...ticket(1, 'Chamado fechado'), status: { id: 5, name: 'Fechada' } };
    const open = ticket(2, 'Chamado aberto');
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        { provide: TicketService, useValue: {
          getMyTickets: () => of([closed, open]),
          getTicketsFilters: () => of({ categories: [], priorities: [], statuses: [], sortOptions: [] }),
          getMyTicketResume: () => of(null),
        } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const rows = element.querySelectorAll<HTMLElement>('#list > li');
    expect(rows[0].textContent).not.toContain('Transferir');
    expect(rows[0].textContent).not.toContain('Atualizar');
    expect(rows[0].querySelector('a[href="/ticket/1"]')?.textContent).toContain('Chamado fechado');
    expect(rows[0].textContent).toContain('Visualizar');
    expect(rows[1].textContent).toContain('Transferir');
    expect(rows[1].textContent).toContain('Atualizar');
  });

  it('searches by text or ID while keeping the selected status and view', async () => {
    const getMyTickets = vi.fn().mockReturnValue(of([]));
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        { provide: TicketService, useValue: {
          getMyTickets,
          getTicketsFilters: () => of({
            categories: [], priorities: [{ value: 2, name: 'Alta' }], statuses: [],
            sortOptions: [{ value: 0, name: 'Mais Recentes' }, { value: 3, name: 'Menor Prioridade' }],
          }),
          getMyTicketResume: () => of(null),
        } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();
    const component = fixture.componentInstance;
    const input = fixture.nativeElement.querySelector('#fSearch') as HTMLInputElement;
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    component.setCreatedByMe(true);
    component.setStatus(2);
    input.value = '#123';
    input.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(getMyTickets).toHaveBeenLastCalledWith({ createdByMe: true, status: 2, title: '#123', priority: null, sortBy: null });

    input.value = 'Impressora';
    input.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(getMyTickets).toHaveBeenLastCalledWith({ createdByMe: true, status: 2, title: 'Impressora', priority: null, sortBy: null });

    input.value = '';
    input.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(getMyTickets).toHaveBeenLastCalledWith({ createdByMe: true, status: 2, priority: null, sortBy: null });
  });

  it('submits all filters with the button and Enter and clears the status for Todos', async () => {
    const getMyTickets = vi.fn().mockReturnValue(of([]));
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        { provide: TicketService, useValue: {
          getMyTickets,
          getTicketsFilters: () => of({
            categories: [], priorities: [{ value: 2, name: 'Alta' }], statuses: [],
            sortOptions: [{ value: 0, name: 'Mais Recentes' }, { value: 3, name: 'Menor Prioridade' }],
          }),
          getMyTicketResume: () => of(null),
        } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const form = element.querySelector<HTMLFormElement>('form')!;
    const title = element.querySelector<HTMLInputElement>('#fSearch')!;
    const priority = element.querySelector<HTMLSelectElement>('#fPrio')!;
    const sort = element.querySelector<HTMLSelectElement>('#fSort')!;
    const submit = form.querySelector<HTMLButtonElement>('button')!;

    expect(title.name).toBe('title');
    expect(priority.name).toBe('priority');
    expect(sort.name).toBe('sortBy');
    expect(submit.type).toBe('submit');
    expect(sort.selectedOptions[0].textContent).toBe('Mais Recentes');

    fixture.componentInstance.setCreatedByMe(true);
    fixture.componentInstance.setStatus(2);
    title.value = 'Impressora';
    title.dispatchEvent(new Event('input'));
    priority.selectedIndex = 1;
    priority.dispatchEvent(new Event('change'));
    sort.selectedIndex = 1;
    sort.dispatchEvent(new Event('change'));
    submit.click();
    await fixture.whenStable();
    expect(getMyTickets).toHaveBeenLastCalledWith({ createdByMe: true, status: 2, title: 'Impressora', priority: 2, sortBy: 3 });

    fixture.componentInstance.setStatus('all');
    expect(getMyTickets).toHaveBeenLastCalledWith({ createdByMe: true, status: null, title: 'Impressora', priority: 2, sortBy: 3 });
  });

  it('shows loading instead of previous tickets and waits for the selected view and resume', async () => {
    const assigned = new Subject<TicketSummaryResponse[]>();
    const created = new Subject<TicketSummaryResponse[]>();
    const assignedAgain = new Subject<TicketSummaryResponse[]>();
    const assignedResume = new Subject<MyTicketsResumeResponse>();
    const createdResume = new Subject<MyTicketsResumeResponse>();
    const assignedResumeAgain = new Subject<MyTicketsResumeResponse>();
    const getMyTickets = vi.fn().mockReturnValueOnce(assigned).mockReturnValueOnce(of([ticket(1, 'Ticket atribuído')])).mockReturnValueOnce(created).mockReturnValueOnce(assignedAgain);
    const getMyTicketResume = vi.fn().mockReturnValueOnce(assignedResume).mockReturnValueOnce(createdResume).mockReturnValueOnce(assignedResumeAgain);
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        { provide: TicketService, useValue: {
          getMyTickets, getMyTicketResume,
          getTicketsFilters: () => of({ categories: [], priorities: [], statuses: [], sortOptions: [] }),
        } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const buttons = [...element.querySelectorAll<HTMLButtonElement>('button')];
    const createdButton = buttons.find((button) => button.textContent?.includes('Criados por mim'))!;
    const assignedButton = buttons.find((button) => button.textContent?.includes('Atendendo'))!;
    const status = () => element.querySelector('[role="status"]');
    const list = () => element.querySelector('#list');

    expect(status()?.textContent).toContain('Carregando tickets...');
    expect(list()).toBeNull();
    assigned.next([ticket(1, 'Ticket atribuído')]);
    assigned.complete();
    await fixture.whenStable();
    expect(status()).not.toBeNull();
    assignedResume.next(resume(10));
    assignedResume.complete();
    await fixture.whenStable();
    expect(list()?.textContent).toContain('Ticket atribuído');
    expect(status()).toBeNull();

    fixture.componentInstance.setStatus(2);
    await fixture.whenStable();
    createdButton.click();
    await fixture.whenStable();
    expect(createdButton.getAttribute('aria-pressed')).toBe('true');
    expect(fixture.componentInstance.statusSelected()).toBe('all');
    expect(status()?.textContent).toContain('Carregando tickets...');
    expect(list()).toBeNull();
    expect(element.querySelector('#empty')).toBeNull();
    expect(getMyTickets).toHaveBeenLastCalledWith({ createdByMe: true, status: null, priority: null, sortBy: null });
    expect(getMyTicketResume).toHaveBeenLastCalledWith(true);
    expect(element.textContent).not.toContain('10');

    assignedButton.click();
    await fixture.whenStable();
    expect(assignedButton.getAttribute('aria-pressed')).toBe('true');
    expect(getMyTickets).toHaveBeenLastCalledWith({ createdByMe: false, status: null, priority: null, sortBy: null });
    expect(getMyTicketResume).toHaveBeenLastCalledWith(false);
    created.next([ticket(2, 'Ticket antigo')]);
    created.complete();
    createdResume.next(resume(20));
    createdResume.complete();
    await fixture.whenStable();
    expect(status()).not.toBeNull();
    expect(list()).toBeNull();
    expect(element.textContent).not.toContain('Ticket antigo');

    assignedAgain.next([ticket(3, 'Ticket atual')]);
    assignedAgain.complete();
    await fixture.whenStable();
    expect(status()).not.toBeNull();
    assignedResumeAgain.next(resume(30));
    assignedResumeAgain.complete();
    await fixture.whenStable();
    expect(status()).toBeNull();
    expect(list()?.textContent).toContain('Ticket atual');
    expect(element.textContent).not.toContain('Ticket antigo');
    expect(element.textContent).toContain('30');
  });

  it('shows empty and error states only after loading ends', async () => {
    const created = new Subject<TicketSummaryResponse[]>();
    const assigned = new Subject<TicketSummaryResponse[]>();
    const getMyTickets = vi.fn().mockReturnValueOnce(of([ticket(1, 'Ticket inicial')])).mockReturnValueOnce(created).mockReturnValueOnce(assigned);
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        { provide: TicketService, useValue: {
          getMyTickets,
          getMyTicketResume: () => of(null),
          getTicketsFilters: () => of({ categories: [], priorities: [], statuses: [], sortOptions: [] }),
        } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    fixture.componentInstance.setCreatedByMe(true);
    await fixture.whenStable();
    expect(element.querySelector('[role="status"]')).not.toBeNull();
    expect(element.querySelector('#empty')).toBeNull();
    created.next([]);
    created.complete();
    await fixture.whenStable();
    expect(element.querySelector('[role="status"]')).toBeNull();
    expect(element.querySelector('#empty')?.textContent).toContain('Nenhum ticket encontrado');

    fixture.componentInstance.setCreatedByMe(false);
    await fixture.whenStable();
    expect(element.querySelector('[role="status"]')).not.toBeNull();
    const error = new Error('API indisponível');
    assigned.error(error);
    await fixture.whenStable();
    expect(element.querySelector('[role="status"]')).toBeNull();
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('Não foi possível carregar os tickets');
    expect(element.querySelector('#empty')).toBeNull();
    expect(log).toHaveBeenCalledWith('Erro ao buscar chamados:', error);
    log.mockRestore();
  });
});
