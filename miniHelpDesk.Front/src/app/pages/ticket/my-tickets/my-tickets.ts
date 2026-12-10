import { Component, signal } from '@angular/core';
import { UserSummaryResponse } from '../../../models/response/user-summary-response';
import { SectorService } from '../../../services/sector-service';
import { TicketFiltersResponse } from '../../../models/response/ticket-filters-response';
import { Container } from '../../../components/container/container';
import { TicketFilter } from '../../../models/response/ticket-filter';
import { TicketSummaryResponse } from '../../../models/response/ticket-summary-response';
import { TicketService } from '../../../services/ticket-service';
import { RouterLink } from '@angular/router';
import { MyTicketsResumeResponse } from '../../../models/response/my-tickets-resume-response';
import { NgClass } from '@angular/common';
import { SectorSummaryResponse } from '../../../models/response/sector-summary-response';
import { UserService } from '../../../services/user-service';
import { TransferTicket } from '../../../components/transfer-ticket/transfer-ticket';

@Component({
  imports: [Container, RouterLink, NgClass, TransferTicket],
  selector: 'app-my-tickets',
  templateUrl: './my-tickets.html',
})
export class MyTickets {
  readonly selectedTicket = signal<TicketSummaryResponse | null>(null);
  readonly tickets = signal<TicketSummaryResponse[]>([]);
  readonly filters = signal<TicketFiltersResponse | null>(null);
  readonly resume = signal<MyTicketsResumeResponse | null>(null);
  readonly sectors = signal<SectorSummaryResponse[]>([]);
  readonly users = signal<UserSummaryResponse[]>([]);

  readonly statusSelected = signal<string | number>('all');

  constructor(private ticketService: TicketService, private sectorService: SectorService, private userService: UserService) {}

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

    this.getSectors();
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

  getSectors(): void {
    this.sectorService.getSectors().subscribe({
      next: (sectors) => {
        this.sectors.set(sectors);
        console.log('Setores recebidos:', sectors);
      },
      error: (error) => console.error('Erro ao buscar setores:', error),
    });
  }

  getUsersBySector(sectorId: number): void {
    this.userService.getUsersBySector(sectorId).subscribe({
      next: (users) => {
        this.users.set(users);
        console.log('Usuários recebidos:', users);
      },
      error: (error) => console.error('Erro ao buscar usuários:', error),
    });
  }

  openTransferTicket(ticket: TicketSummaryResponse, modal: TransferTicket): void {
    this.selectedTicket.set(ticket);
    this.getUsersBySector(ticket.sectorId);
    modal.open();
  }
}
