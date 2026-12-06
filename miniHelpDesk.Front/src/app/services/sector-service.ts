import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';
import { SectorSummaryResponse } from '../models/response/sector-summary-response';

@Injectable({
  providedIn: 'root',
})
export class SectorService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${API_BASE_URL}/sectors`;

  getSectors() {
    return this.http.get<SectorSummaryResponse[]>(this.apiUrl);
  }
}
