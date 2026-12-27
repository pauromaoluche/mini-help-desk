import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { TicketSummaryResponse } from '../../models/response/ticket-summary-response';
import { SectorService } from '../../services/sector-service';
import { TicketService } from '../../services/ticket-service';
import { UserService } from '../../services/user-service';
import { TransferTicket } from './transfer-ticket';

@Component({
  imports: [TransferTicket],
  template: `
    <button (click)="modal.open(firstTicket)">Primeiro</button>
    <button (click)="modal.open(secondTicket)">Segundo</button>
    <app-transfer-ticket #modal />
  `,
})
class TestHost {
  firstTicket: TicketSummaryResponse = {
    id: 1, title: 'Primeiro ticket', description: '',
    category: { id: 1, name: 'Feature' }, status: { id: 1, name: 'Aberto' },
    priority: { id: 1, name: 'Média' }, sector: { id: 1, name: 'Suporte' },
    createdById: 1, createdBy: null, createdAt: new Date(), updatedAt: null, progress: null,
  };
  secondTicket = { ...this.firstTicket, id: 2, title: 'Segundo ticket' };
}

describe('TransferTicket', () => {
  it('renders the selected ticket when first opened and when reopened for another ticket', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
      providers: [
        { provide: TicketService, useValue: { getTicketsFilters: () => of({
          categories: [{ value: 1, name: 'Feature' }, { value: 2, name: 'Melhoria' }],
          priorities: [{ value: 1, name: 'Média' }],
          statuses: [],
        }) } },
        { provide: SectorService, useValue: { getSectors: () => of([{ id: 1, name: 'Suporte' }, { id: 2, name: 'TI' }]) } },
        { provide: UserService, useValue: { getUsersBySector: () => of([{ id: 3, name: 'Ana' }]) } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const buttons = element.querySelectorAll('button');

    buttons[0].click();
    await fixture.whenStable();
    expect(element.querySelector('[role="dialog"] form')?.textContent).toContain('#1 Primeiro ticket');
    const sector = element.querySelector<HTMLSelectElement>('select[name="sectorId"]')!;
    const category = element.querySelector<HTMLSelectElement>('select[name="category"]')!;
    const priority = element.querySelector<HTMLSelectElement>('select[name="priority"]')!;
    const user = element.querySelector<HTMLSelectElement>('select[name="newAssignedToId"]')!;
    expect(sector.selectedOptions[0].textContent).toContain('Suporte (Atual)');
    expect(category.selectedOptions[0].textContent).toContain('Feature (Atual)');
    expect(priority.selectedOptions[0].textContent).toContain('Média (Atual)');
    expect(user.selectedOptions[0].textContent).toBe('Nenhum');
    sector.selectedIndex = 1;
    sector.dispatchEvent(new Event('change'));
    category.selectedIndex = 1;
    category.dispatchEvent(new Event('change'));
    user.selectedIndex = 1;
    user.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(sector.selectedOptions[0].textContent).toContain('TI');
    expect(category.selectedOptions[0].textContent).toContain('Melhoria');
    expect(user.selectedOptions[0].textContent).toContain('Ana');

    element.querySelector<HTMLButtonElement>('[aria-label="Fechar modal"]')!.click();
    await fixture.whenStable();
    buttons[1].click();
    await fixture.whenStable();
    expect(element.querySelector('[role="dialog"] form')?.textContent).toContain('#2 Segundo ticket');
  });

  it('does not open or transfer a closed ticket', async () => {
    const transferTicket = vi.fn();
    await TestBed.configureTestingModule({
      imports: [TransferTicket],
      providers: [
        { provide: TicketService, useValue: { transferTicket } },
        { provide: SectorService, useValue: {} },
        { provide: UserService, useValue: {} },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(TransferTicket);
    await fixture.whenStable();
    const closed = { ...new TestHost().firstTicket, status: { id: 5, name: 'Fechada' } };

    fixture.componentInstance.open(closed);
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
    fixture.componentInstance.ticket.set(closed);
    fixture.componentInstance.transferTicket();
    expect(transferTicket).not.toHaveBeenCalled();
  });
});
