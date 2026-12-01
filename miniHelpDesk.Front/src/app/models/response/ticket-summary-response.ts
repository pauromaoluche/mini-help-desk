export interface TicketSummaryResponse {
  id: number;
  title: string;
  description: string;
  category: number;
  status: number;
  priority: number;
  sectorId: number;
  sectorName?: string | null;
  assignedToId?: number | null;
  assignedToName?: string | null;
  progress?: number | null;
  createdById?: number | null;
  createdByName?: string | null;
  createdAt: string;
  updatedAt?: string | null;
}
