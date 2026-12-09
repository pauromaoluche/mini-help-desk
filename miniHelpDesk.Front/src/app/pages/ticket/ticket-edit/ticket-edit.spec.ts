import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { TicketService } from '../../../services/ticket-service';
import { AuthorizationService } from '../../../services/authorization-service';
import { TicketEdit } from './ticket-edit';

describe('TicketEdit', () => {
  let component: TicketEdit;
  let fixture: ComponentFixture<TicketEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TicketEdit],
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({}) } } },
        { provide: TicketService, useValue: {} },
        { provide: AuthorizationService, useValue: { canTransferTicket: () => false } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TicketEdit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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
      createdAt: '2026-01-01',
    });
    fixture.detectChanges();
    expect(button.disabled).toBe(false);

    component.ticket.update((ticket) => ticket && { ...ticket, assignedToId: 1 });
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
  });

});
