import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';
import { HttpClient } from '@angular/common/http';
import { UserSummaryResponse } from '../models/response/user-summary-response';
import { UserDetailResponse } from '../models/response/user-detail-response';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${API_BASE_URL}/users`;

  getMe() {
    return this.http.get<UserDetailResponse | null>(`${this.apiUrl}/me`);
  }

  getUsersBySector(sectorId: number) {
    return this.http.get<UserSummaryResponse[]>(`${this.apiUrl}/sector/${sectorId}`);
  }
}
