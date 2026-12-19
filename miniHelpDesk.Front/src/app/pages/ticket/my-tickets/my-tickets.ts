import { Component, signal } from '@angular/core';
import { TicketFiltersResponse } from '../../../models/response/ticket-filters-response';
import { Container } from '../../../components/container/container';
import { TicketFilter } from '../../../models/response/ticket-filter';
import { TicketSummaryResponse } from '../../../models/response/ticket-summary-response';
import { TicketService } from '../../../services/ticket-service';
import { RouterLink } from '@angular/router';
import { MyTicketsResumeResponse } from '../../../models/response/my-tickets-resume-response';
import { NgClass, DatePipe } from '@angular/common';
import { TransferTicket } from '../../../components/transfer-ticket/transfer-ticket';

const STATUS_STYLES: Record<number, string> = {
  0: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  1: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  2: 'border-amber-200 bg-amber-50 text-amber-800',
  3: 'border-blue-200 bg-blue-50 text-blue-800',
  4: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  5: 'border-neutral-200 bg-neutral-100 text-neutral-700',
};

const PRIORITY_STYLES: Record<number, string> = {
  0: 'text-neutral-600',
  1: 'text-amber-700',
  2: 'text-orange-700',
  3: 'text-red-700',
};

@Component({
  imports: [Container, RouterLink, NgClass, TransferTicket, DatePipe],
  selector: 'app-my-tickets',
  templateUrl: './my-tickets.html',
})
export class MyTickets {
  readonly selectedTicket = signal<TicketSummaryResponse | null>(null);
  readonly tickets = signal<TicketSummaryResponse[]>([]);
  readonly filters = signal<TicketFiltersResponse | null>(null);
  readonly resume = signal<MyTicketsResumeResponse | null>(null);

  readonly statusSelected = signal<string | number>('all');

  readonly statusStyles = STATUS_STYLES;
  readonly priorityStyles = PRIORITY_STYLES;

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

  progressValue(progress: number | null | undefined): number {
    return Math.min(100, Math.max(0, progress ?? 0));
  }

  dateTime(date: Date | string): string {
    return date instanceof Date ? date.toISOString() : date;
  }

  setStatus(status: string | number): void {
    this.statusSelected.set(status);
    if (status === 'all') {
      this.searchTickets();
    } else {
      this.searchTickets({ status: Number(status) });
    }
  }
}
