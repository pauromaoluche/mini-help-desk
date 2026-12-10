export interface UpdateTicketProgressRequest {
  status: number;
  category: number;
  priority: number;
  progress: number;
  comment?: string | null;
}
