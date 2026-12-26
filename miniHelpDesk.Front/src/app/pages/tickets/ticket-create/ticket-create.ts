import { Container } from '../../../components/container/container';
import { Component, signal } from '@angular/core';
import { CreateTicketRequest } from '../../../models/request/create-ticket-request';
import { PageHeader } from '../../../components/page-header/page-header';
import { TicketService } from '../../../services/ticket-service';
import { SectorService } from '../../../services/sector-service';
import { SectorSummaryResponse } from '../../../models/response/sector-summary-response';
import { TicketFiltersResponse } from '../../../models/response/ticket-filters-response';
import { FormsModule, NgForm } from '@angular/forms';
import { Select } from '../../../components/select/select';
import { SelectOption } from '../../../components/select/select-option';
import { ToastService } from '../../../services/toast-service';
import { apiErrorMessage } from '../../../models/response/api-response';
import { finalize } from 'rxjs';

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
  readonly creating = signal(false);

  constructor(
    private ticketService: TicketService,
    private sectorService: SectorService,
    private toast: ToastService,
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

  createTicket(form?: NgForm) {
    form?.control.markAllAsTouched();
    const { title, description, category, priority, sectorId } = this.CreateTicketRequest;

    if (form?.invalid || this.creating() || !title.trim() || !description.trim() || category == null || priority == null || sectorId == null) return;

    const requestData: CreateTicketRequest = {
      title,
      description,
      category,
      priority,
      sectorId,
    };

    this.creating.set(true);
    this.ticketService.CreateTicket(requestData).pipe(finalize(() => this.creating.set(false))).subscribe({
      next: (response) => {
        this.toast.success(response?.message || 'Chamado criado com sucesso.');
      },
      error: (error: unknown) => {
        this.toast.error(apiErrorMessage(error, 'Não foi possível criar o chamado. Tente novamente.'));
      },
    });
  }
}
