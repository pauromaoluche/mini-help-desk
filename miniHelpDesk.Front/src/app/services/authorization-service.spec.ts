import { TestBed } from '@angular/core/testing';
import { Mock, vi } from 'vitest';
import { AuthService } from './auth-service';
import { AuthorizationService } from './authorization-service';

describe('AuthorizationService', () => {
  let service: AuthorizationService;
  let authService: Pick<AuthService, 'getToken'> & { getToken: Mock<() => string | null> };

  function tokenWithClaims(claims: Record<string, unknown>): string {
    const payload = btoa(JSON.stringify(claims)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `header.${payload}.signature`;
  }

  beforeEach(() => {
    authService = { getToken: vi.fn<() => string | null>() };
    TestBed.configureTestingModule({
      providers: [{ provide: AuthService, useValue: authService }],
    });
    service = TestBed.inject(AuthorizationService);
  });

  it('allows the assigned user to transfer a ticket', () => {
    authService.getToken.mockReturnValue(tokenWithClaims({ id: '42', role: 'User' }));

    expect(service.canTransferTicket(42)).toBe(true);
    expect(service.canTransferTicket(7)).toBe(false);
  });

  it('allows admins and managers to transfer any ticket', () => {
    authService.getToken.mockReturnValue(tokenWithClaims({ id: '42', role: 'Manager' }));
    expect(service.canTransferTicket(null)).toBe(true);

    authService.getToken.mockReturnValue(tokenWithClaims({ id: '42', role: 'Admin' }));
    expect(service.canTransferTicket(null)).toBe(true);
  });

  it('denies access when there is no valid token', () => {
    authService.getToken.mockReturnValue(null);
    expect(service.canTransferTicket(42)).toBe(false);
  });
});
