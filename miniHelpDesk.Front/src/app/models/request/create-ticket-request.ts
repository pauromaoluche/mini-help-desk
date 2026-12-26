export interface CreateTicketRequest {
  title: string;
  description: string;
  category: number;
  priority: number;
  sectorId: number
}
