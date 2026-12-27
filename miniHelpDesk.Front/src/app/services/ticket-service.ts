import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { TicketFilterRequest } from '../models/request/ticket-filter-request';
import { TicketDetailResponse } from '../models/response/ticket-detail-response';

import { API_BASE_URL } from '../config/api.config';
import { TicketSummaryResponse } from '../models/response/ticket-summary-response';
import { MyTicketsResumeResponse } from '../models/response/my-tickets-resume-response';
import { TicketFiltersResponse } from '../models/response/ticket-filters-response';
import { TransferTicket } from '../models/request/transfer-ticket';
import { UpdateTicketProgressRequest } from '../models/request/update-ticket-progress-request';
import { CreateTicketRequest } from '../models/request/create-ticket-request';
import { ApiResponse } from '../models/response/api-response';

@Injectable({
  providedIn: 'root',
})
export class TicketService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${API_BASE_URL}/tickets`;

  getTickets(filters: TicketFilterRequest = {}) {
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

    if (filters.sortBy != null) {
      params = params.set('SortBy', filters.sortBy);
    }

    if (filters.mySectors != null) {
      params = params.set('MySectors', filters.mySectors);
    }

    return this.http.get<ApiResponse<TicketSummaryResponse[]>>(this.apiUrl, { params }).pipe(map((response) => response.data));
  }

  getTicket(ticketId: number) {
    return this.http.get<ApiResponse<TicketDetailResponse>>(`${this.apiUrl}/${ticketId}`).pipe(map((response) => response.data));
  }

  getMyTickets(filters: TicketFilterRequest = {}) {
    let params = new HttpParams();

    if (filters.title?.trim()) {
      params = params.set('Title', filters.title.trim());
    }

    if (filters.status != null) {
      params = params.set('Status', filters.status);
    }

    if (filters.priority != null) {
      params = params.set('Priority', filters.priority);
    }

    if (filters.category != null) {
      params = params.set('Category', filters.category);
    }

    if (filters.createdByMe != null) {
      params = params.set('CreatedByMe', filters.createdByMe);
    }

    if (filters.sortBy != null) {
      params = params.set('SortBy', filters.sortBy);
    }

    return this.http.get<ApiResponse<TicketSummaryResponse[]>>(`${this.apiUrl}/me/summary`, { params }).pipe(map((response) => response.data));
  }

  getMyTicketResume(createdByMe = false) {
    const params = new HttpParams().set('CreatedByMe', createdByMe);
    return this.http.get<ApiResponse<MyTicketsResumeResponse>>(`${this.apiUrl}/me/resume`, { params }).pipe(map((response) => response.data));
  }

  getTicketsFilters() {
    return this.http.get<ApiResponse<TicketFiltersResponse>>(`${this.apiUrl}/filters`).pipe(map((response) => response.data));
  }

  assignTicket(ticketId: string) {
    return this.http.patch<ApiResponse<TicketSummaryResponse>>(`${this.apiUrl}/${ticketId}/assign`, {});
  }

  transferTicket(ticketId: number, filters: TransferTicket) {
    return this.http.patch<ApiResponse<TicketSummaryResponse>>(`${this.apiUrl}/${ticketId}/transfer`, filters).pipe(map((response) => response.data));
  }

  updateProgress(ticketId: number, data: UpdateTicketProgressRequest) {
    return this.http.patch<ApiResponse<TicketDetailResponse>>(`${this.apiUrl}/${ticketId}/progress`, data);
  }

  CreateTicket(data: CreateTicketRequest) {
    return this.http.post<ApiResponse<TicketSummaryResponse>>(this.apiUrl, data);
  }
}
