import { Component, EventEmitter, inject, Output, ViewChild, signal } from '@angular/core';
import { TransferTicket as TransferTicketData } from '../../models/request/transfer-ticket';
import { Modal } from '../modal/modal';
import { TicketDetailResponse } from '../../models/response/ticket-detail-response';
import { TicketFiltersResponse } from '../../models/response/ticket-filters-response';
import { UserSummaryResponse } from '../../models/response/user-summary-response';
import { SectorSummaryResponse } from '../../models/response/sector-summary-response';
import { UserService } from '../../services/user-service';
import { TicketService } from '../../services/ticket-service';
import { SectorService } from '../../services/sector-service';
import { FormsModule } from '@angular/forms';
import { TicketSummaryResponse } from '../../models/response/ticket-summary-response';
import { Select } from '../select/select';
import { SelectOption } from '../select/select-option';
import { CLOSED_TICKET_STATUS } from '../../models/ticket-status';
import { apiErrorMessage } from '../../models/response/api-response';
import { ToastService } from '../../services/toast-service';

@Component({
  imports: [Modal, FormsModule, Select, SelectOption],
  selector: 'app-transfer-ticket',
  templateUrl: './transfer-ticket.html',
})
export class TransferTicket {
  readonly ticket = signal<TicketDetailResponse | TicketSummaryResponse | null>(null);
  @Output() transferred = new EventEmitter<void>();
  @ViewChild('openTransferModal') private modal!: Modal;
  private readonly toast = inject(ToastService);

  readonly sectors = signal<SectorSummaryResponse[]>([]);
  readonly users = signal<UserSummaryResponse[]>([]);
  readonly filters = signal<TicketFiltersResponse | null>(null);

  transferData: TransferTicketData = {};

  constructor(
    private ticketService: TicketService,
    private userService: UserService,
    private sectorService: SectorService,
  ) {}

  open(ticket: TicketDetailResponse | TicketSummaryResponse | null): void {
    if (!ticket) return;
    if (ticket.status.id === CLOSED_TICKET_STATUS) {
      this.toast.warning('Este chamado está fechado e não pode ser alterado.');
      return;
    }

    this.ticket.set(ticket);

    this.transferData = {
      sectorId: ticket.sector.id,
      category: ticket.category.id,
      priority: ticket.priority.id,
      newAssignedToId: null,
    };

    this.getSectors();
    this.getUsersBySector(ticket.sector.id);
    this.getFilters();
    this.modal.open();
  }

  getFilters(): void {
    this.ticketService.getTicketsFilters().subscribe({
      next: (filters) => {
        this.filters.set(filters);
        console.log('Filtros de chamados recebidos:', filters);
      },
      error: (error) => console.error('Erro ao buscar filtros de chamados:', error),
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

  transferTicket(): void {
    const ticket = this.ticket();
    if (!ticket) return;
    if (ticket.status.id === CLOSED_TICKET_STATUS) {
      this.toast.warning('Este chamado está fechado e não pode ser alterado.');
      return;
    }

    this.ticketService.transferTicket(ticket.id, this.transferData).subscribe({
      next: () => {
        console.log('Chamado transferido com sucesso');
        alert('Chamado transferido com sucesso');
        this.modal.close();
        this.transferred.emit();
      },
      error: (error) => this.toast.error(apiErrorMessage(error, 'Não foi possível transferir o chamado. Tente novamente.')),
    });
  }
}
