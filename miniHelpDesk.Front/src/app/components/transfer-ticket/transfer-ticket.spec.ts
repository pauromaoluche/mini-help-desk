import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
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
  firstTicket = {
    id: 1, title: 'Primeiro ticket', description: '', category: 1, status: 1,
    priority: 1, sectorId: 1, createdAt: '',
  };
  secondTicket = { ...this.firstTicket, id: 2, title: 'Segundo ticket' };
}

describe('TransferTicket', () => {
  it('renders the selected ticket when first opened and when reopened for another ticket', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
      providers: [
        { provide: TicketService, useValue: { getTicketsFilters: () => of({ categories: [], priorities: [] }) } },
        { provide: SectorService, useValue: { getSectors: () => of([]) } },
        { provide: UserService, useValue: { getUsersBySector: () => of([]) } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const buttons = element.querySelectorAll('button');

    buttons[0].click();
    await fixture.whenStable();
    expect(element.querySelector('[role="dialog"] form')?.textContent).toContain('#1 Primeiro ticket');

    element.querySelector<HTMLButtonElement>('[aria-label="Fechar modal"]')!.click();
    await fixture.whenStable();
    buttons[1].click();
    await fixture.whenStable();
    expect(element.querySelector('[role="dialog"] form')?.textContent).toContain('#2 Segundo ticket');
  });
});
