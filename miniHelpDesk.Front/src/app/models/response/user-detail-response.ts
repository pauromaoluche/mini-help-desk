import { SectorSummaryResponse } from './sector-summary-response';
import { UserSummaryResponse } from './user-summary-response';

export interface UserDetailResponse extends UserSummaryResponse {
  role: string;
  sectors: SectorSummaryResponse[];
}
