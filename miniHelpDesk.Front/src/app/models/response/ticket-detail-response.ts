import { TicketHistoryResponse } from "./ticket-history-response";
import { UserReferenceResponse } from "./user-reference-response";
import { ReferenceResponse } from "./reference-response";

export interface TicketDetailResponse {
  id: number;
  title: string;
  description: string;
  category: ReferenceResponse;
  priority: ReferenceResponse;
  status: ReferenceResponse;
  sector: ReferenceResponse;
  assignedToId?: number | null;
  assignedTo?: UserReferenceResponse | null;
  createdById: number;
  createdBy: UserReferenceResponse | null;
  createdAt: Date;
  updatedAt?: Date | null;
  progress: number;
  history?: TicketHistoryResponse[] | null;
}
