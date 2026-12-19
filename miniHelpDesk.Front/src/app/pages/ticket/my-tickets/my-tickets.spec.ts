import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';
import { TicketSummaryResponse } from '../../../models/response/ticket-summary-response';
import { SectorService } from '../../../services/sector-service';
import { TicketService } from '../../../services/ticket-service';
import { UserService } from '../../../services/user-service';
import { MyTickets } from './my-tickets';

describe('MyTickets', () => {
  let component: MyTickets;
  let fixture: ComponentFixture<MyTickets>;
  let tickets: Subject<TicketSummaryResponse[]>;

  beforeEach(async () => {
    tickets = new Subject<TicketSummaryResponse[]>();

    await TestBed.configureTestingModule({
      imports: [MyTickets],
      providers: [
        provideRouter([]),
        {
          provide: TicketService,
          useValue: {
            getTicketsFilters: () => of({ statuses: [], priorities: [], categories: [] }),
            getMyTickets: () => tickets,
            getMyTicketResume: () => of(null),
          },
        },
        { provide: SectorService, useValue: {} },
        { provide: UserService, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MyTickets);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  function ticket(overrides: Partial<TicketSummaryResponse> = {}): TicketSummaryResponse {
    return {
      id: 42,
      title: 'Problema na impressora',
      description: '',
      category: { id: 0, name: 'Hardware' },
      status: { id: 3, name: 'Em Progresso' },
      priority: { id: 3, name: 'Crítica' },
      sector: { id: 1, name: 'Support' },
      createdById: 1,
      createdBy: null,
      createdAt: new Date('2026-01-01T10:00:00Z'),
      updatedAt: new Date('2026-01-02T12:30:00Z'),
      progress: 65,
      ...overrides,
    };
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the ticket details and reflects the real priority and progress', () => {
    tickets.next([ticket()]);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    const row = element.querySelector('li')!;
    expect(row.textContent).toContain('Problema na impressora');
    expect(row.textContent).toContain('#42');
    expect(row.textContent).toContain('Em Progresso');
    expect(row.textContent).toContain('Crítica');
    expect(row.textContent).not.toContain('Média');
    expect(row.querySelector('time')?.dateTime).toBe('2026-01-02T12:30:00.000Z');
    expect(row.querySelector('time')?.textContent).toMatch(/\d{2}\/\d{2}\/\d{4}, \d{2}:\d{2}/);

    const progress = row.querySelector('[role="progressbar"]') as HTMLElement;
    expect(progress.getAttribute('aria-valuenow')).toBe('65');
    expect(progress.firstElementChild?.getAttribute('style')).toContain('width: 65%');
    expect(row.textContent).toContain('65%');
    expect(row.querySelector('a')?.getAttribute('href')).toBe('/ticket/42');
    expect(row.querySelector('button')?.textContent).toContain('Transferir');
    expect(row.querySelectorAll('a')[1].textContent).toContain('Atualizar');
  });

  it('renders different priority and status styles and handles missing update and progress', () => {
    tickets.next([
      ticket({ id: 1, priority: { id: 0, name: 'Baixa' }, status: { id: 2, name: 'Pausada' }, updatedAt: null, progress: null }),
      ticket({ id: 2, priority: { id: 2, name: 'Alta' }, status: { id: 5, name: 'Fechada' }, progress: 100 }),
    ]);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    const rows = element.querySelectorAll('li');
    expect(rows[0].textContent).toContain('Criado em');
    expect(rows[0].querySelector('time')?.dateTime).toBe('2026-01-01T10:00:00.000Z');
    expect(rows[0].textContent).toContain('Baixa');
    expect(rows[0].textContent).toContain('Pausada');
    expect(rows[0].querySelector('.text-neutral-600')).not.toBeNull();
    expect(rows[0].querySelector('.text-amber-800')).not.toBeNull();
    expect(rows[0].querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('0');
    expect(rows[0].querySelector('[role="progressbar"]')?.firstElementChild?.getAttribute('style')).toContain('width: 0%');
    expect(rows[1].textContent).toContain('Alta');
    expect(rows[1].textContent).toContain('Fechada');
    expect(rows[1].querySelector('.text-orange-700')).not.toBeNull();
    expect(rows[1].querySelector('.text-neutral-700')).not.toBeNull();
    expect(rows[1].querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('100');
    expect(rows[1].querySelector('[role="progressbar"]')?.firstElementChild?.getAttribute('style')).toContain('width: 100%');
  });
});
