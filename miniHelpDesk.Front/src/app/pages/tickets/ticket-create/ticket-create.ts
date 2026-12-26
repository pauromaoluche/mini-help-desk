import { Container } from '../../../components/container/container';
import { Component, signal } from '@angular/core';
import { CreateTicketRequest } from '../../../models/request/create-ticket-request';
import { PageHeader } from '../../../components/page-header/page-header';
import { TicketService } from '../../../services/ticket-service';
import { SectorService } from '../../../services/sector-service';
import { SectorSummaryResponse } from '../../../models/response/sector-summary-response';
import { TicketFiltersResponse } from '../../../models/response/ticket-filters-response';
import { FormsModule } from '@angular/forms';
import { Select } from '../../../components/select/select';
import { SelectOption } from '../../../components/select/select-option';

type TicketCreateForm = Omit<CreateTicketRequest, 'category' | 'priority' | 'sectorId'> & {
  category: number | null;
  priority: number | null;
  sectorId: number | null;
};

@Component({
  imports: [Container, PageHeader, FormsModule, Select, SelectOption],
  selector: 'app-ticket-create',
  templateUrl: './ticket-create.html',
})
export class TicketCreate {
  CreateTicketRequest: TicketCreateForm = {
    title: '',
    description: '',
    category: null,
    priority: null,
    sectorId: null,
  };

  readonly sectors = signal<SectorSummaryResponse[]>([]);
  readonly filters = signal<TicketFiltersResponse | null>(null);

  constructor(
    private ticketService: TicketService,
    private sectorService: SectorService,
  ) {}

  ngOnInit() {
    this.sectorService.getSectors().subscribe({
      next: (sectors) => {
        this.sectors.set(sectors);
        console.log('Setores recebidos:', sectors);
      },
      error: (error) => console.error('Erro ao buscar setores:', error),
    });

    this.ticketService.getTicketsFilters().subscribe({
      next: (filters) => {
        this.filters.set(filters);
        console.log('Filtros de chamados recebidos:', filters);
      },
      error: (error) => console.error('Erro ao buscar filtros de chamados:', error),
    });
  }

  createTicket() {
    const requestData: CreateTicketRequest = {
      title: this.CreateTicketRequest.title,
      description: this.CreateTicketRequest.description,
      category: this.CreateTicketRequest.category!,
      priority: this.CreateTicketRequest.priority!,
      sectorId: this.CreateTicketRequest.sectorId!,
    };

    this.ticketService.CreateTicket(requestData).subscribe({
      next: (response) => {
        console.log('Chamado criado com sucesso:', response);
      },
      error: (error) => {
        console.error('Erro ao criar chamado:', error);
      },
    });
  }
}
