import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth-service';

const roleClaimUri = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

@Injectable({
  providedIn: 'root',
})
export class AuthorizationService {
  private readonly authService = inject(AuthService);

  canTransferTicket(assignedToId?: number | null): boolean {
    const claims = this.getClaims();

    if (!claims) {
      return false;
    }

    const roleClaim = claims['role'] ?? claims['roles'] ?? claims[roleClaimUri];
    const roles = Array.isArray(roleClaim) ? roleClaim : [roleClaim];

    if (roles.some((role) => typeof role === 'string' && ['admin', 'manager'].includes(role.toLowerCase()))) {
      return true;
    }

    const currentUserId = Number(claims['id']);
    return Number.isInteger(currentUserId) && assignedToId != null && currentUserId === assignedToId;
  }

  canUpdateProgress(assignedToId?: number | null): boolean {
    const claims = this.getClaims();

    if (!claims) {
      return false;
    }

    const currentUserId = Number(claims['id']);
    return Number.isInteger(currentUserId) && assignedToId != null && currentUserId === assignedToId;
  }

  private getClaims(): Record<string, unknown> | null {
    const token = this.authService.getToken();
    const payload = token?.split('.')[1];

    if (!payload) {
      return null;
    }

    try {
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(atob(base64)) as unknown;
      return typeof decoded === 'object' && decoded !== null ? (decoded as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  }
}
