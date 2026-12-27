import { Component, inject, signal } from '@angular/core';
import { NotFound } from '../../../components/not-found/not-found';
import { PageHeader } from '../../../components/page-header/page-header';
import { TicketService } from '../../../services/ticket-service';
import { ActivatedRoute } from '@angular/router';
import { Container } from '../../../components/container/container';
import { Modal } from '../../../components/modal/modal';
import { Button } from '../../../components/button/button';
import { TicketDetailResponse } from '../../../models/response/ticket-detail-response';
import { CLOSED_TICKET_STATUS } from '../../../models/ticket-status';
import { AuthorizationService } from '../../../services/authorization-service';
import { TransferTicket as TransferTicketComponent } from '../../../components/transfer-ticket/transfer-ticket';
import { TicketFiltersResponse } from '../../../models/response/ticket-filters-response';
import { Select } from '../../../components/select/select';
import { SelectOption } from '../../../components/select/select-option';
import { UpdateTicketProgressRequest } from '../../../models/request/update-ticket-progress-request';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastService } from '../../../services/toast-service';
import { apiErrorMessage } from '../../../models/response/api-response';
import { finalize } from 'rxjs';

@Component({
  imports: [Container, Modal, Button, TransferTicketComponent, Select, SelectOption, FormsModule, DatePipe, NotFound, PageHeader],
  selector: 'app-ticket-edit',
  templateUrl: './ticket-edit.html',
})
export class TicketEdit {
  readonly ticket = signal<TicketDetailResponse | null>(null);
  readonly filters = signal<TicketFiltersResponse | null>(null);
  readonly ticketState = signal<'loading' | 'loaded' | 'not-found' | 'error'>('loading');
  readonly assigning = signal(false);
  readonly updating = signal(false);

  private route = inject(ActivatedRoute);
  private authorizationService = inject(AuthorizationService);
  private toast = inject(ToastService);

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
    if (!this.ticketId) {
      this.ticket.set(null);
      this.ticketState.set('error');
      return;
    }

    this.ticketState.set('loading');
    this.ticketService.getTicket(+this.ticketId).subscribe({
      next: (ticket) => {
        console.log('Chamado recebido:', ticket);
        this.ticket.set(ticket);
        if (!ticket) {
          this.ticketState.set('not-found');
          return;
        }
        this.updateProgressData = {
          status: ticket.status.id,
          category: ticket.category.id,
          priority: ticket.priority.id,
          progress: ticket.progress,
        };
        this.ticketState.set('loaded');
      },
      error: (error: unknown) => {
        console.error('Erro ao buscar chamado:', error);
        this.ticket.set(null);
        this.ticketState.set(error instanceof HttpErrorResponse && error.status === 404 ? 'not-found' : 'error');
      },
    });
  }

  canTransferTicket(): boolean {
    return !this.isClosed() && this.authorizationService.canTransferTicket(this.ticket()?.assignedToId);
  }

  canUpdateProgress(): boolean {
    return !this.isClosed() && this.authorizationService.canUpdateProgress(this.ticket()?.assignedToId);
  }

  isClosed(): boolean {
    return this.ticket()?.status.id === CLOSED_TICKET_STATUS;
  }

  assignTicket(): void {
    if (!this.ticketId || this.assigning()) return;
    if (this.isClosed()) {
      this.toast.warning('Este chamado está fechado e não pode ser alterado.');
      return;
    }

    this.assigning.set(true);
    this.ticketService.assignTicket(this.ticketId).pipe(finalize(() => this.assigning.set(false))).subscribe({
      next: (response) => {
        this.toast.success(response?.message || 'Chamado atribuído com sucesso.');
        this.getTicket();
      },
      error: (error: unknown) => {
        this.toast.error(apiErrorMessage(error, 'Não foi possível assinar o chamado. Tente novamente.'));
      },
    });
  }

  updateProgress(): void {
    if (!this.ticketId || !this.updateProgressData || this.updating()) return;

    if (this.isClosed()) {
      this.toast.warning('Este chamado está fechado e não pode ser alterado.');
      return;
    }

    if (!this.canUpdateProgress()) {
      this.toast.warning('Você não tem permissão para atualizar o progresso deste chamado.');
      return;
    }

    this.updating.set(true);
    this.ticketService.updateProgress(+this.ticketId, this.updateProgressData).pipe(finalize(() => this.updating.set(false))).subscribe({
      next: (response) => {
        this.toast.success(response?.message || 'Progresso do chamado atualizado com sucesso.');
        this.getTicket();
      },
      error: (error: unknown) => {
        this.toast.error(apiErrorMessage(error, 'Não foi possível atualizar o progresso do chamado. Tente novamente.'));
      },
    });
  }

  goBack(): void {
    window.history.back();
  }
}
