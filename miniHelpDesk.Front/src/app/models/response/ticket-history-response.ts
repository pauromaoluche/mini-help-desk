import { ReferenceResponse } from './reference-response';
import { UserReferenceResponse } from './user-reference-response';

export interface TicketHistoryResponse {
  id: number;
  changedBy: UserReferenceResponse;
  oldAssignedTo?: UserReferenceResponse | null;
  newAssignedTo?: UserReferenceResponse | null;
  oldStatus?: ReferenceResponse | null;
  newStatus?: ReferenceResponse | null;
  oldCategory?: ReferenceResponse | null;
  newCategory?: ReferenceResponse | null;
  oldPriority?: ReferenceResponse | null;
  newPriority?: ReferenceResponse | null;
  comment?: string | null;
  createdAt: string;
}
