import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { tap } from 'rxjs';
import { TicketFilter } from '../models/response/ticket-filter';
import { TicketDetailResponse } from '../models/response/ticket-detail-response';

import { API_BASE_URL } from '../config/api.config';
import { TicketSummaryResponse } from '../models/response/ticket-summary-response';
import { MyTicketsResumeResponse } from '../models/response/my-tickets-resume-response';
import { TicketFiltersResponse } from '../models/response/ticket-filters-response';
import { TransferTicket } from '../models/request/transfer-ticket';
import { UpdateTicketProgressRequest } from '../models/request/update-ticket-progress-request';
import { CreateTicketRequest } from '../models/request/create-ticket-request';

@Injectable({
  providedIn: 'root',
})
export class TicketService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${API_BASE_URL}/tickets`;

  getTickets(filters: TicketFilter = {}) {
    let params = new HttpParams();

    if (filters.status != null) {
      params = params.set('Status', filters.status);
    }

    if (filters.priority != null) {
      params = params.set('Priority', filters.priority);
    }

    if (filters.assigned != null) {
      params = params.set('Assigned', filters.assigned);
    }

    if (filters.category != null) {
      params = params.set('Category', filters.category);
    }

    if (filters.mySectors != null) {
      params = params.set('MySectors', filters.mySectors);
    }

    return this.http.get<TicketSummaryResponse[]>(this.apiUrl, { params });
  }

  getTicket(ticketId: number) {
    return this.http.get<TicketDetailResponse | null>(`${this.apiUrl}/${ticketId}`);
  }

  getMyTickets(filters: TicketFilter = {}) {
    let params = new HttpParams();

    if (filters.status != null) {
      params = params.set('Status', filters.status);
    }

    if (filters.priority != null) {
      params = params.set('Priority', filters.priority);
    }

    if (filters.category != null) {
      params = params.set('Category', filters.category);
    }

    return this.http.get<TicketSummaryResponse[]>(`${this.apiUrl}/me/summary`, { params });
  }

  getMyTicketResume() {
    return this.http.get<MyTicketsResumeResponse>(`${this.apiUrl}/me/resume`).pipe(tap((resume) => {}));
  }

  getTicketsFilters() {
    return this.http.get<TicketFiltersResponse>(`${this.apiUrl}/filters`);
  }

  assignTicket(ticketId: string) {
    return this.http.patch(`${this.apiUrl}/${ticketId}/assign`, {});
  }

  transferTicket(ticketId: number, filters: TransferTicket) {
    return this.http.patch(`${this.apiUrl}/${ticketId}/transfer`, filters);
  }

  updateProgress(ticketId: number, data: UpdateTicketProgressRequest) {
    return this.http.patch(`${this.apiUrl}/${ticketId}/progress`, data);
  }

  CreateTicket(data: CreateTicketRequest) {
    return this.http.post(`${this.apiUrl}`, data);
  }
}
