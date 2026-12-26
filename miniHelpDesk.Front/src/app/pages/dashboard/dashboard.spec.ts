import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { TicketSummaryResponse } from '../../models/response/ticket-summary-response';
import { TicketService } from '../../services/ticket-service';
import { Dashboard } from './dashboard';

describe('Dashboard ticket actions', () => {
  it('shows update and transfer only for assigned tickets, while keeping created tickets accessible', async () => {
    const ticket: TicketSummaryResponse = {
      id: 1, title: 'Ticket de exemplo', description: '',
      category: { id: 1, name: 'Feature' }, status: { id: 1, name: 'Backlog' },
      priority: { id: 1, name: 'Alta' }, sector: { id: 1, name: 'TI' },
      createdById: 1, createdBy: null, assignedTo: { id: '2', name: 'Maria Silva' },
      createdAt: new Date(), progress: 25,
    };
    const getMyTickets = vi.fn().mockReturnValue(of([ticket]));
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        { provide: TicketService, useValue: {
          getMyTickets,
          getTicketsFilters: () => of({ categories: [], priorities: [], statuses: [] }),
          getMyTicketResume: () => of(null),
        } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const row = element.querySelector<HTMLElement>('#list > li')!;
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
    expect(getMyTickets).toHaveBeenLastCalledWith({ createdByMe: true });
    expect(row.textContent).not.toContain('Transferir');
    expect(row.textContent).not.toContain('Atualizar');
    expect(row.textContent).toContain('Responsável');
    expect(row.textContent).toContain('Maria Silva');
    expect(row.querySelector('a[href="/ticket/1"]')?.textContent).toContain('Ticket de exemplo');
    expect(row.children.length).toBe(5);
    expect(row.children[0].classList.contains('lg:col-span-4')).toBe(true);

    assigned.click();
    await fixture.whenStable();
    expect(row.textContent).toContain('Transferir');
    expect(row.textContent).toContain('Atualizar');
    expect(row.textContent).not.toContain('Responsável');
  });
});
