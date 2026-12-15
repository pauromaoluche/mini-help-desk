import { ReferenceResponse } from "./reference-response";
import { UserReferenceResponse } from "./user-reference-response";

export interface TicketSummaryResponse {
  id: number;
  title: string;
  description: string;
  category: ReferenceResponse;
  status: ReferenceResponse;
  priority: ReferenceResponse;
  sector: ReferenceResponse;
  assignedToId?: number | null;
  assignedTo?: UserReferenceResponse | null;
  progress?: number | null;
  createdById: number;
  createdBy: UserReferenceResponse | null;
  createdAt: Date;
  updatedAt?: Date | null;
}
