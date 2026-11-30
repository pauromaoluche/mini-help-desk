import { Component, inject, signal } from '@angular/core';
import { TicketService } from '../../../services/ticket-service';
import { ActivatedRoute } from '@angular/router';
import { Container } from '../../../components/container/container';
import { Modal } from '../../../components/modal/modal';
import { TicketDetailResponse } from '../../../models/response/ticket-detail-response';

@Component({
  imports: [Container, Modal],
  selector: 'app-ticket-edit',
  templateUrl: './ticket-edit.html',
})
export class TicketEdit {
  readonly ticket = signal<TicketDetailResponse | null>(null);

  private route = inject(ActivatedRoute);

  ticketId = this.route.snapshot.paramMap.get('id');

  constructor(private ticketService: TicketService) {}

  ngOnInit(): void {
    this.getTicket();

/*     this.ticketService.getMyTicketResume().subscribe({
      next: (resume) => {
        console.log('Resumo de chamados recebidos:', resume);
      },
      error: (error) => {
        console.error('Erro ao buscar resumo de chamados:', error);
      },
    }); */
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
}
