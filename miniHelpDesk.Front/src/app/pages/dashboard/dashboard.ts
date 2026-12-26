import { Component, signal } from '@angular/core';
import { TicketFiltersResponse } from '../../models/response/ticket-filters-response';
import { Container } from '../../components/container/container';
import { TicketFilter } from '../../models/response/ticket-filter';
import { TicketSummaryResponse } from '../../models/response/ticket-summary-response';
import { TicketService } from '../../services/ticket-service';
import { RouterLink } from '@angular/router';
import { MyTicketsResumeResponse } from '../../models/response/my-tickets-resume-response';
import { NgClass, DatePipe } from '@angular/common';
import { TransferTicket } from '../../components/transfer-ticket/transfer-ticket';
import { DEFAULT_TICKET_PRIORITY_STYLE, DEFAULT_TICKET_STATUS_STYLE, TICKET_PRIORITY_STYLES, TICKET_STATUS_STYLES } from '../../components/tickets/ticket-styles';
import { PageHeader } from '../../components/page-header/page-header';
import { FormsModule } from '@angular/forms';
import { Select } from '../../components/select/select';
import { SelectOption } from '../../components/select/select-option';

@Component({
  imports: [Container, RouterLink, NgClass, TransferTicket, DatePipe, PageHeader, FormsModule, Select, SelectOption],
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  readonly selectedTicket = signal<TicketSummaryResponse | null>(null);
  readonly tickets = signal<TicketSummaryResponse[]>([]);
  readonly filters = signal<TicketFiltersResponse | null>(null);
  readonly resume = signal<MyTicketsResumeResponse | null>(null);

  readonly createdByMe = signal<boolean>(false);
  readonly ticketView = signal<'assigned' | 'created'>('assigned');
  readonly statusSelected = signal<string | number>('all');
  priority = '';
  sort = 'updated';

  readonly statusStyles = TICKET_STATUS_STYLES;
  readonly priorityStyles = TICKET_PRIORITY_STYLES;
  readonly defaultStatusStyle = DEFAULT_TICKET_STATUS_STYLE;
  readonly defaultPriorityStyle = DEFAULT_TICKET_PRIORITY_STYLE;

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

    this.getResume(this.createdByMe());
  }

  searchTickets(filters: TicketFilter = {}): void {
    const searchFilters = this.createdByMe() ? { createdByMe: true, ...filters } : filters;
    this.ticketService.getMyTickets(searchFilters).subscribe({
      next: (tickets) => {
        this.tickets.set(tickets);
        console.log('Chamados recebidos:', tickets);
      },
      error: (error) => console.error('Erro ao buscar chamados:', error),
    });
  }

  progressValue(progress: number | null | undefined): number {
    return Math.min(100, Math.max(0, progress ?? 0));
  }

  dateTime(date: Date | string): string {
    return date instanceof Date ? date.toISOString() : date;
  }

  setCreatedByMe(createdByMe: boolean): void {
    this.createdByMe.set(createdByMe);
    this.searchTickets({ createdByMe: createdByMe });
    this.getResume(createdByMe);
  }

  setStatus(status: string | number): void {
    this.statusSelected.set(status);
    if (status === 'all') {
      this.searchTickets();
    } else {
      this.searchTickets({ status: Number(status) });
    }
  }

  getResume(createdByMe: boolean) {
    this.ticketService.getMyTicketResume(createdByMe).subscribe({
      next: (resume) => {
        console.log('Resumo de chamados recebidos:', resume);
        this.resume.set(resume);
      },
      error: (error) => {
        console.error('Erro ao buscar resumo de chamados:', error);
      },
    });
  }
}
