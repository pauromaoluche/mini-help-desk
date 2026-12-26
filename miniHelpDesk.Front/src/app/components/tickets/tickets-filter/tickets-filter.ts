import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TicketFilter } from '../../../models/response/ticket-filter';
import { TicketFiltersResponse } from '../../../models/response/ticket-filters-response';
import { Select } from '../../select/select';
import { SelectOption } from '../../select/select-option';

@Component({
  selector: 'app-tickets-filter',
  imports: [FormsModule, Select, SelectOption],
  templateUrl: './tickets-filter.html',
})
export class TicketsFilter {
  @Input() filterOptions: TicketFiltersResponse | null = null;
  @Input() loading = false;
  @Output() search = new EventEmitter<TicketFilter>();

  filters: TicketFilter = {
    status: null,
    priority: null,
    category: null,
    assigned: 'empty',
  };

  searchTickets(): void {
    this.search.emit({ ...this.filters });
  }
}
