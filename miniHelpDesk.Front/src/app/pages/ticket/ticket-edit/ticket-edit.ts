import { Component, inject, signal } from '@angular/core';
import { TicketService } from '../../../services/ticket-service';
import { SectorService } from '../../../services/sector-service';
import { UserService } from '../../../services/user-service';
import { ActivatedRoute } from '@angular/router';
import { Container } from '../../../components/container/container';
import { Modal } from '../../../components/modal/modal';
import { Button } from '../../../components/button/button';
import { TicketDetailResponse } from '../../../models/response/ticket-detail-response';
import { AuthorizationService } from '../../../services/authorization-service';
import { UserSummaryResponse } from '../../../models/response/user-summary-response';
import { SectorSummaryResponse } from '../../../models/response/sector-summary-response';
import { TicketFiltersResponse } from '../../../models/response/ticket-filters-response';
import { TransferTicket } from '../../../models/request/transfer-ticket';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [Container, Modal, Button, FormsModule],
  selector: 'app-ticket-edit',
  templateUrl: './ticket-edit.html',
})
export class TicketEdit {
  readonly ticket = signal<TicketDetailResponse | null>(null);
  readonly sectors = signal<SectorSummaryResponse[]>([]);
  readonly users = signal<UserSummaryResponse[]>([]);
  readonly filters = signal<TicketFiltersResponse | null>(null);

  private route = inject(ActivatedRoute);
  private authorizationService = inject(AuthorizationService);

  transferData: TransferTicket = {};

  ticketId = this.route.snapshot.paramMap.get('id');

  constructor(
    private ticketService: TicketService,
    private sectorService: SectorService,
    private userService: UserService,
  ) {}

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

    this.getTicket();
    this.getSectors();
  }

  getTicket(): void {
    console.log('Buscando chamado com ID:', this.ticketId);
    if (!this.ticketId) return;

    this.ticketService.getTicket(this.ticketId).subscribe({
      next: (ticket) => {
        console.log('Chamado recebido:', ticket);
        this.ticket.set(ticket);
      },
      error: (error) => console.error('Erro ao buscar chamado:', error),
    });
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

  canTransferTicket(): boolean {
    return this.authorizationService.canTransferTicket(this.ticket()?.assignedToId);
  }

  assignTicket(): void {
    if (!this.ticketId) return;

    this.ticketService.assignTicket(this.ticketId).subscribe({
      next: () => {
        console.log('Chamado assinado com sucesso');
        alert('Chamado assinado com sucesso');
        this.getTicket();
      },
      error: (error) => console.error('Erro ao assinar chamado:', error),
    });
  }

  openTransferTicket(modal: Modal): void {
    const ticket = this.ticket();
    if (!ticket) return;

    this.transferData = {
      sectorId: ticket.sectorId,
      category: ticket.category,
      priority: ticket.priority,
    };

    this.getUsersBySector(ticket.sectorId);
    modal.open();
  }

  transferTicket(): void {
    if (!this.ticketId) return;

    this.ticketService.transferTicket(this.ticketId, this.transferData).subscribe({
      next: () => {
        console.log('Chamado transferido com sucesso');
        alert('Chamado transferido com sucesso');
        this.getTicket();
      },
      error: (error) => console.error('Erro ao transferir chamado:', error),
    });

    this.getTicket();
  }
}
