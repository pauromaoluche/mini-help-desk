export interface TicketFilter {
  status?: number | null;
  priority?: number | null;
  category?: number | null;
  assigned?: string | null;
  mySectors?: boolean | null;
  createdByMe?: boolean | null;
}
