import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../config/api.config';
import { HttpClient } from '@angular/common/http';
import { map, Subject, tap } from 'rxjs';
import { UpdateUserRequest } from '../models/request/update-user-request';
import { ApiResponse } from '../models/response/api-response';
import { UserSummaryResponse } from '../models/response/user-summary-response';
import { UserDetailResponse } from '../models/response/user-detail-response';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${API_BASE_URL}/users`;
  readonly userUpdated = new Subject<UserSummaryResponse>();

  getMe() {
    return this.http.get<ApiResponse<UserDetailResponse | null>>(`${this.apiUrl}/me`).pipe(map((response) => response.data));
  }

  updateMe(data: UpdateUserRequest) {
    return this.http.put<ApiResponse<UserSummaryResponse>>(`${this.apiUrl}/me`, data).pipe(
      tap((response) => this.userUpdated.next(response.data)),
    );
  }

  getUsersBySector(sectorId: number) {
    return this.http.get<UserSummaryResponse[]>(`${this.apiUrl}/sector/${sectorId}`);
  }
}
