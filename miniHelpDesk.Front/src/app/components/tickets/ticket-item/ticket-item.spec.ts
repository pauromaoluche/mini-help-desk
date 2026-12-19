import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TicketFiltersResponse } from '../../../models/response/ticket-filters-response';
import { TicketSummaryResponse } from '../../../models/response/ticket-summary-response';
import { TicketItem } from './ticket-item';

@Component({
  imports: [TicketItem],
  template: '<table><tbody><tr app-ticket-item [ticket]="ticket()" [filterOptions]="filters()" (preview)="previewed = $event"></tr></tbody></table>',
})
class Host {
  readonly ticket = signal<TicketSummaryResponse>({
    id: 42,
    title: 'Problema na impressora',
    description: '',
    category: { id: 0, name: 'Hardware' },
    status: { id: 3, name: 'Em Progresso' },
    priority: { id: 3, name: 'Crítica' },
    sector: { id: 1, name: 'Support' },
    createdById: 1,
    createdBy: null,
    createdAt: new Date('2026-01-01'),
  });
  readonly filters = signal<TicketFiltersResponse | null>(null);
  previewed: TicketSummaryResponse | null = null;
}

describe('TicketItem', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('shows priority and status with their API names and colors before filters load', () => {
    const cells = (fixture.nativeElement as HTMLElement).querySelectorAll('td');
    expect(cells[1].textContent).toContain('Crítica');
    expect(cells[1].querySelector('.text-red-700')).not.toBeNull();
    expect(cells[3].textContent).toContain('Em Progresso');
    expect(cells[3].querySelector('.text-blue-800')).not.toBeNull();
  });

  it('uses filter names and updates colors when the ticket changes', () => {
    host.filters.set({
      statuses: [{ value: 2, name: 'Pausada' }],
      priorities: [{ value: 1, name: 'Média' }],
      categories: [],
    });
    host.ticket.set({ ...host.ticket(), priority: { id: 1, name: 'Anterior' }, status: { id: 2, name: 'Anterior' } });
    fixture.detectChanges();

    const cells = (fixture.nativeElement as HTMLElement).querySelectorAll('td');
    expect(cells[1].textContent).toContain('Média');
    expect(cells[1].querySelector('.text-amber-700')).not.toBeNull();
    expect(cells[3].textContent).toContain('Pausada');
    expect(cells[3].querySelector('.text-amber-800')).not.toBeNull();

    host.ticket.set({ ...host.ticket(), priority: { id: 99, name: 'Outra' }, status: { id: 99, name: 'Outro' } });
    fixture.detectChanges();

    expect(cells[1].querySelector('.text-neutral-600')).not.toBeNull();
    expect(cells[3].querySelector('.text-neutral-700')).not.toBeNull();
  });

  it('keeps preview and ticket navigation available', () => {
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/ticket/42');
    element.querySelector('button')?.click();
    expect(host.previewed).toBe(host.ticket());
  });
});
