import { Component, inject, signal } from '@angular/core';
import { TicketService } from '../../../services/ticket-service';
import { ActivatedRoute } from '@angular/router';
import { Container } from '../../../components/container/container';
import { Modal } from '../../../components/modal/modal';
import { Button } from '../../../components/button/button';
import { TicketDetailResponse } from '../../../models/response/ticket-detail-response';
import { AuthorizationService } from '../../../services/authorization-service';
import { TransferTicket as TransferTicketComponent } from '../../../components/transfer-ticket/transfer-ticket';

@Component({
  imports: [Container, Modal, Button, TransferTicketComponent],
  selector: 'app-ticket-edit',
  templateUrl: './ticket-edit.html',
})
export class TicketEdit {
  readonly ticket = signal<TicketDetailResponse | null>(null);

  private route = inject(ActivatedRoute);
  private authorizationService = inject(AuthorizationService);

  ticketId = this.route.snapshot.paramMap.get('id');

  constructor(private ticketService: TicketService) {}

  ngOnInit(): void {
    this.getTicket();
  }

  getTicket(): void {
    console.log('Buscando chamado com ID:', this.ticketId);
    if (!this.ticketId) return;

    this.ticketService.getTicket(+this.ticketId).subscribe({
      next: (ticket) => {
        console.log('Chamado recebido:', ticket);
        this.ticket.set(ticket);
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
}
