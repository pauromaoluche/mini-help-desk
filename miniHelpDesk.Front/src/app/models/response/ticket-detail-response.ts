import { TicketHistoryResponse } from "./ticket-history-response";
import { UserReferenceResponse } from "./user-reference-response";

export interface TicketDetailResponse {
  id: number;
  title: string;
  description: string;
  category: number;
  priority: number;
  status: number;
  sectorId: number;
  assignedToId?: number | null;
  assignedTo?: UserReferenceResponse | null;
  createdById: number;
  createdBy: UserReferenceResponse | null;
  createdAt: string;
  updatedAt?: string | null;
  progress: number;
  history?: TicketHistoryResponse[] | null;
}
