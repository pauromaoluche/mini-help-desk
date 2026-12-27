import { EnumFilterOptionResponse } from './enum-filter-option-response';
export interface TicketFiltersResponse {
  statuses: EnumFilterOptionResponse[];
  categories: EnumFilterOptionResponse[];
  priorities: EnumFilterOptionResponse[];
  sortOptions: EnumFilterOptionResponse[];
}
