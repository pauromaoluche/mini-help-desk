import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TicketSummaryResponse } from '../../../models/response/ticket-summary-response';
import { TicketFiltersResponse } from '../../../models/response/ticket-filters-response';
import { EnumFilterOptionResponse } from '../../../models/response/enum-filter-option-response';
import { DEFAULT_TICKET_PRIORITY_STYLE, DEFAULT_TICKET_STATUS_STYLE, TICKET_PRIORITY_STYLES, TICKET_STATUS_STYLES } from '../ticket-styles';

@Component({
  imports: [RouterLink, DatePipe, NgClass],
  selector: 'tr[app-ticket-item]',
  templateUrl: './ticket-item.html',
})
export class TicketItem {
  @Input({ required: true }) ticket!: TicketSummaryResponse;
  @Output() preview = new EventEmitter<TicketSummaryResponse>();
  @Input() filterOptions: TicketFiltersResponse | null = null;

  readonly statusStyles = TICKET_STATUS_STYLES;
  readonly priorityStyles = TICKET_PRIORITY_STYLES;
  readonly defaultStatusStyle = DEFAULT_TICKET_STATUS_STYLE;
  readonly defaultPriorityStyle = DEFAULT_TICKET_PRIORITY_STYLE;

  filterName(options: EnumFilterOptionResponse[] | null | undefined, value: number, fallback?: string): string | number {
    return options?.find((option) => option.value === value)?.name ?? (fallback || value);
  }
}
