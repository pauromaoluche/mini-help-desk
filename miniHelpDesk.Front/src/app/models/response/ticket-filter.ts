import { TicketPriority, TicketStatus, TicketCategory } from '../response/ticket-summary-response';

export interface TicketFilter {
  status?: TicketStatus | null;
  priority?: TicketPriority | null;
  category?: TicketCategory | null;
  assigned?: string | null;
}
