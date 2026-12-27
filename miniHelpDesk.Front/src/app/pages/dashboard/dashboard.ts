import { Component, computed, OnDestroy, signal } from '@angular/core';
import { finalize, Subscription } from 'rxjs';
import { Button } from '../../components/button/button';
import { TicketFiltersResponse } from '../../models/response/ticket-filters-response';
import { Container } from '../../components/container/container';
import { TicketFilterRequest } from '../../models/request/ticket-filter-request';
import { TicketSummaryResponse } from '../../models/response/ticket-summary-response';
import { CLOSED_TICKET_STATUS } from '../../models/ticket-status';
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
  imports: [Container, RouterLink, NgClass, TransferTicket, DatePipe, PageHeader, FormsModule, Select, SelectOption, Button],
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnDestroy {
  readonly selectedTicket = signal<TicketSummaryResponse | null>(null);
  readonly tickets = signal<TicketSummaryResponse[]>([]);
  readonly filters = signal<TicketFiltersResponse | null>(null);
  readonly resume = signal<MyTicketsResumeResponse | null>(null);
  private readonly loadingTickets = signal(false);
  private readonly loadingResume = signal(false);
  readonly loading = computed(() => this.loadingTickets() || this.loadingResume());
  readonly ticketsError = signal(false);
  private ticketsRequest?: Subscription;
  private resumeRequest?: Subscription;

  ticketFilters: TicketFilterRequest = {
    status: null,
    priority: null,
    sortBy: 0,
  };

  readonly createdByMe = signal<boolean>(false);
  readonly ticketView = signal<'assigned' | 'created'>('assigned');
  readonly statusSelected = signal<string | number>('all');
  priority = '';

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

  searchTickets(): void {
    console.log('Buscando chamados com filtros:', this.ticketFilters);
    if (this.ticketFilters.title?.trim()) {
      this.ticketFilters.title = this.ticketFilters.title.trim();
    } else {
      delete this.ticketFilters.title;
    }
    this.ticketsRequest?.unsubscribe();
    this.tickets.set([]);
    this.ticketsError.set(false);
    this.loadingTickets.set(true);

    this.ticketsRequest = this.ticketService.getMyTickets({ ...this.ticketFilters }).pipe(
      finalize(() => this.loadingTickets.set(false)),
    ).subscribe({
      next: (tickets) => {
        this.tickets.set(tickets);
        console.log('Chamados recebidos:', tickets);
      },
      error: (error) => {
        this.ticketsError.set(true);
        console.error('Erro ao buscar chamados:', error);
      },
    });
  }

  progressValue(progress: number | null | undefined): number {
    return Math.min(100, Math.max(0, progress ?? 0));
  }

  dateTime(date: Date | string): string {
    return date instanceof Date ? date.toISOString() : date;
  }

  isClosed(ticket: TicketSummaryResponse): boolean {
    return ticket.status.id === CLOSED_TICKET_STATUS;
  }

  setCreatedByMe(createdByMe: boolean): void {
    this.createdByMe.set(createdByMe);
    this.statusSelected.set('all');
    this.clearFilters();
    this.searchTickets();
    this.getResume(createdByMe);
  }

  setStatus(status: string | number): void {
    this.statusSelected.set(status);
    this.ticketFilters.status = status === 'all' ? null : Number(status);
    this.searchTickets();
    /* this.clearFilters(); */
  }

  ngOnDestroy(): void {
    this.ticketsRequest?.unsubscribe();
    this.resumeRequest?.unsubscribe();
    this.ticketFilters.title = '';
  }

  clearFilters(): void {
    this.ticketFilters = {
      title: '',
      status: null,
      priority: null,
      sortBy: null,
      createdByMe: this.createdByMe(),
    };
  }

  getResume(createdByMe: boolean) {
    this.resumeRequest?.unsubscribe();
    this.resume.set(null);
    this.loadingResume.set(true);

    this.resumeRequest = this.ticketService.getMyTicketResume(createdByMe).pipe(
      finalize(() => this.loadingResume.set(false)),
    ).subscribe({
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
