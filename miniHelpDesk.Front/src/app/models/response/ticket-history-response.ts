import { TicketStatus, TicketCategory, TicketPriority } from './ticket-summary-response';

export interface TicketHistoryResponse {
  id: number;
  changedById: number;
  changedByName: string;
  oldAssignedToId?: number | null;
  newAssignedToId?: number | null;
  oldAssignedToName?: string | null;
  newAssignedToName?: string | null;
  oldStatus?: TicketStatus | null;
  newStatus?: TicketStatus | null;
  oldCategory?: TicketCategory | null;
  newCategory?: TicketCategory | null;
  oldPriority?: TicketPriority | null;
  newPriority?: TicketPriority | null;
  comment?: string | null;
  createdAt: string;
}
