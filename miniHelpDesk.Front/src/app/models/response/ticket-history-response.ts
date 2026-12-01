export interface TicketHistoryResponse {
  id: number;
  changedById: number;
  changedByName: string;
  oldAssignedToId?: number | null;
  newAssignedToId?: number | null;
  oldAssignedToName?: string | null;
  newAssignedToName?: string | null;
  oldStatus?: number | null;
  newStatus?: number | null;
  oldCategory?: number | null;
  newCategory?: number | null;
  oldPriority?: number | null;
  newPriority?: number | null;
  comment?: string | null;
  createdAt: string;
}
