import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TicketSummaryResponse } from '../../../models/response/ticket-summary-response';
import { TicketFiltersResponse } from '../../../models/response/ticket-filters-response';
import { EnumFilterOptionResponse } from '../../../models/response/enum-filter-option-response';

@Component({
  imports: [NgClass, RouterLink],
  selector: 'tr[app-ticket-item]',
  templateUrl: './ticket-item.html',
})
export class TicketItem {
  @Input({ required: true }) ticket!: TicketSummaryResponse;
  @Output() preview = new EventEmitter<TicketSummaryResponse>();
  @Input() filterOptions: TicketFiltersResponse | null = null;

    filterName(options: EnumFilterOptionResponse[] | null | undefined, value: number): string | number {
      return options?.find((option) => option.value === value)?.name ?? value;
    }
}
