import { Component, signal } from '@angular/core';
import { TicketFiltersResponse } from '../../../models/response/ticket-filters-response';
import { Container } from '../../../components/container/container';
import { TicketFilter } from '../../../models/response/ticket-filter';
import { TicketSummaryResponse } from '../../../models/response/ticket-summary-response';
import { TicketService } from '../../../services/ticket-service';
import { RouterLink } from '@angular/router';
import { MyTicketsResumeResponse } from '../../../models/response/my-tickets-resume-response';
import { NgClass } from '@angular/common';
import { Modal } from '../../../components/modal/modal';

@Component({
  imports: [Container, RouterLink, NgClass, Modal],
  selector: 'app-my-tickets',
  templateUrl: './my-tickets.html',
})
export class MyTickets {
  readonly selectedTicket = signal<TicketSummaryResponse | null>(null);
  readonly tickets = signal<TicketSummaryResponse[]>([]);
  readonly filters = signal<TicketFiltersResponse | null>(null);
  readonly resume = signal<MyTicketsResumeResponse | null>(null);

  readonly statusSelected = signal<string | number>('all');

  constructor(private ticketService: TicketService) {}

  ngOnInit(): void {
    this.ticketService.getTicketsFilters().subscribe({
      next: (filters) => {
        console.log('Filtros de chamados recebidos:', filters);
        this.filters.set(filters);
      },
      error: (error) => {
        console.error('Erro ao buscar filtros de chamados:', error);
      },
    });

    this.searchTickets();

    this.ticketService.getMyTicketResume().subscribe({
      next: (resume) => {
        console.log('Resumo de chamados recebidos:', resume);
        this.resume.set(resume);
      },
      error: (error) => {
        console.error('Erro ao buscar resumo de chamados:', error);
      },
    });
  }

  searchTickets(filters: TicketFilter = {}): void {
    this.ticketService.getMyTickets(filters).subscribe({
      next: (tickets) => {
        this.tickets.set(tickets);
        console.log('Chamados recebidos:', tickets);
      },
      error: (error) => console.error('Erro ao buscar chamados:', error),
    });
  }

  setStatus(status: string | number): void {
    this.statusSelected.set(status);
    if (status === 'all') {
      this.searchTickets();
    } else {
      this.searchTickets({ status: Number(status) });
    }
  }

    openTransferTicket(ticket: TicketSummaryResponse, modal: Modal): void {
      this.selectedTicket.set(ticket);
      modal.open();
    }
}
