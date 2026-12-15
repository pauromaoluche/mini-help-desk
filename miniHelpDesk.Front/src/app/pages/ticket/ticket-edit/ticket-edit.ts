import { Component, inject, signal } from '@angular/core';
import { NotFound } from '../../../components/not-found/not-found';
import { TicketService } from '../../../services/ticket-service';
import { ActivatedRoute } from '@angular/router';
import { Container } from '../../../components/container/container';
import { Modal } from '../../../components/modal/modal';
import { Button } from '../../../components/button/button';
import { TicketDetailResponse } from '../../../models/response/ticket-detail-response';
import { AuthorizationService } from '../../../services/authorization-service';
import { TransferTicket as TransferTicketComponent } from '../../../components/transfer-ticket/transfer-ticket';
import { TicketFiltersResponse } from '../../../models/response/ticket-filters-response';
import { Select } from '../../../components/select/select';
import { SelectOption } from '../../../components/select/select-option';
import { UpdateTicketProgressRequest } from '../../../models/request/update-ticket-progress-request';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';

@Component({
  imports: [Container, Modal, Button, TransferTicketComponent, Select, SelectOption, FormsModule, DatePipe, NotFound],
  selector: 'app-ticket-edit',
  templateUrl: './ticket-edit.html',
})
export class TicketEdit {
  readonly ticket = signal<TicketDetailResponse | null>(null);
  readonly filters = signal<TicketFiltersResponse | null>(null);

  private route = inject(ActivatedRoute);
  private authorizationService = inject(AuthorizationService);

  updateProgressData: UpdateTicketProgressRequest = {
    status: 0,
    priority: 0,
    category: 0,
    progress: 0,
  };

  ticketId = this.route.snapshot.paramMap.get('id');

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

    this.getTicket();
  }

  getTicket(): void {
    console.log('Buscando chamado com ID:', this.ticketId);
    if (!this.ticketId) return;

    this.ticketService.getTicket(+this.ticketId).subscribe({
      next: (ticket) => {
        console.log('Chamado recebido:', ticket);
        this.ticket.set(ticket);
        this.updateProgressData = {
          status: ticket.status.id,
          category: ticket.category.id,
          priority: ticket.priority.id,
          progress: ticket.progress,
        };
      },
      error: (error) => console.error('Erro ao buscar chamado:', error),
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

  updateProgress(): void {
    if (!this.ticketId || !this.updateProgressData) return;

    this.ticketService.updateProgress(+this.ticketId, this.updateProgressData).subscribe({
      next: () => {
        console.log('Progresso atualizado com sucesso');
        alert('Progresso atualizado com sucesso');
        this.getTicket();
      },
      error: (error) => console.error('Erro ao atualizar progresso:', error),
    });
  }

  goBack(): void {
    window.history.back();
  }
}
