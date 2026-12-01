import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Subject } from 'rxjs';
import { Dashboard } from './dashboard';
import { Modal } from '../../components/modal/modal';
import { TicketService } from '../../services/ticket-service';
import { TicketSummaryResponse } from '../../models/response/ticket-summary-response';
import { MyTicketsResumeResponse } from '../../models/response/my-tickets-resume-response';
import { TicketFiltersResponse } from '../../models/response/ticket-filters-response';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  let ticketsSubject: Subject<TicketSummaryResponse[]>;
  let filtersSubject: Subject<TicketFiltersResponse>;
  let getTickets: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    ticketsSubject = new Subject<TicketSummaryResponse[]>();
    filtersSubject = new Subject<TicketFiltersResponse>();
    getTickets = vi.fn(() => ticketsSubject.asObservable());

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        {
          provide: TicketService,
          useValue: {
            getTickets,
            getTicketsFilters: () => filtersSubject.asObservable(),
            getMyTicketResume: () =>
              new Subject<MyTicketsResumeResponse>().asObservable(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('requests unassigned tickets on initial load', () => {
    expect(getTickets).toHaveBeenNthCalledWith(1, { assigned: 'empty' });
  });

  it('renders tickets when the API response arrives', async () => {
    ticketsSubject.next([
      {
        id: 1,
        title: 'Printer',
        description: 'Not printing',
        category: 0,
        status: 0,
        priority: 2,
        sectorId: 1,
        createdAt: '2026-01-01T00:00:00Z',
      },
    ]);

    await fixture.whenStable();

    const rows: NodeListOf<HTMLTableRowElement> = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('Printer');
  });

  it('updates preview labels when filters arrive and falls back for unknown IDs', () => {
    const ticket: TicketSummaryResponse = {
      id: 1,
      title: 'Printer',
      description: 'Not printing',
      category: 4,
      status: 2,
      priority: 3,
      sectorId: 1,
      createdAt: '2026-01-01T00:00:00Z',
    };
    const modal: Modal = fixture.debugElement.query(By.directive(Modal)).componentInstance;
    component.previewTicket(ticket, modal);
    fixture.detectChanges();

    let fields: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('dl dd');
    expect(fields[0].textContent?.trim()).toBe('2');
    expect(fields[1].textContent?.trim()).toBe('3');
    expect(fields[2].textContent?.trim()).toBe('4');

    filtersSubject.next({
      statuses: [{ id: 2, name: 'Pausado' }],
      priorities: [{ id: 3, name: 'Alta' }],
      categories: [],
    });
    fixture.detectChanges();

    fields = fixture.nativeElement.querySelectorAll('dl dd');
    expect(fields[0].textContent?.trim()).toBe('Pausado');
    expect(fields[1].textContent?.trim()).toBe('Alta');
    expect(fields[2].textContent?.trim()).toBe('4');
    expect(fixture.nativeElement.querySelector('h3 + span').textContent.trim()).toBe('Pausado');
  });

  it('requests tickets with the selected filters when the form is submitted', async () => {
    const statusSelect: HTMLSelectElement =
      fixture.nativeElement.querySelector('select[name="status"]');
    const prioritySelect: HTMLSelectElement =
      fixture.nativeElement.querySelector('select[name="priority"]');

    statusSelect.selectedIndex = 4;
    statusSelect.dispatchEvent(new Event('change'));
    prioritySelect.selectedIndex = 3;
    prioritySelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    ticketsSubject.complete();
    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
    form.dispatchEvent(new Event('submit'));

    expect(getTickets).toHaveBeenCalledTimes(2);
    expect(getTickets).toHaveBeenLastCalledWith({
      status: 3,
      priority: 2,
      category: null,
      assigned: 'empty',
    });
  });
});
