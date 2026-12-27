import { DatePipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { PageHeader } from '../../components/page-header/page-header';
import { finalize } from 'rxjs';
import { TicketFilterRequest } from '../../models/request/ticket-filter-request';
import { TicketFiltersResponse } from '../../models/response/ticket-filters-response';
import { EnumFilterOptionResponse } from '../../models/response/enum-filter-option-response';
import { Resume } from '../../components/resume/resume';
import { TicketService } from '../../services/ticket-service';
import { Container } from '../../components/container/container';
import { TicketsTable } from '../../components/tickets/tickets-table/tickets-table';
import { TicketSummaryResponse } from '../../models/response/ticket-summary-response';
import { MyTicketsResumeResponse } from '../../models/response/my-tickets-resume-response';
import { Modal } from '../../components/modal/modal';

@Component({
  selector: 'app-tickets',
  imports: [Container, TicketsTable, Resume, Modal, DatePipe, PageHeader],
  templateUrl: './tickets.html',
})
export class Tickets {
  readonly filters = signal<TicketFiltersResponse | null>(null);
  readonly tickets = signal<TicketSummaryResponse[]>([]);

  readonly resume = signal<MyTicketsResumeResponse | null>(null);

  readonly loadingTickets = signal(false);
  readonly selectedTicket = signal<TicketSummaryResponse | null>(null);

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

  searchTickets(filters: TicketFilterRequest = { assigned: 'empty', mySectors: true }): void {
    if (this.loadingTickets()) return;

    this.loadingTickets.set(true);

    this.ticketService
      .getTickets(filters)
      .pipe(finalize(() => this.loadingTickets.set(false)))
      .subscribe({
        next: (tickets) => {
          console.log('Chamados recebidos:', tickets);
          this.tickets.set(tickets);
        },
        error: (error) => console.error('Erro ao buscar chamados:', error),
      });
  }

  filterName(options: EnumFilterOptionResponse[] | null | undefined, value: number): string | number {
    return options?.find((option) => option.value === value)?.name ?? value;
  }

  previewTicket(ticket: TicketSummaryResponse, modal: Modal): void {
    this.selectedTicket.set(ticket);
    modal.open();
  }
}
