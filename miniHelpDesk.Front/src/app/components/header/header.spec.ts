import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';
import { UserDetailResponse } from '../../models/response/user-detail-response';
import { UserService } from '../../services/user-service';
import { Header } from './header';

describe('Header', () => {
  const getMe = vi.fn<() => ReturnType<UserService['getMe']>>();
  const user = (name: string): UserDetailResponse => ({ id: 1, name, email: 'user@example.com', role: 'User', sectors: [] });

  beforeEach(() => {
    getMe.mockReset();
    TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([]), { provide: UserService, useValue: { getMe } }],
    });
  });

  it('shows the initials and name of the logged in user', async () => {
    const response = new Subject<UserDetailResponse | null>();
    getMe.mockReturnValue(response);
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const avatar = fixture.nativeElement.querySelector('[title]') as HTMLElement;

    expect(avatar.textContent).toBe('?');
    expect(avatar.title).toBe('Usuário atual');

    response.next(user('  Maria  da Silva  '));
    await fixture.whenStable();
    expect(getMe).toHaveBeenCalledTimes(1);
    expect(avatar.textContent).toBe('MS');
    expect(avatar.title).toBe('Maria da Silva');
    expect(avatar.getAttribute('aria-label')).toBe('Maria da Silva');
  });

  it('supports single names and uppercase accented initials', async () => {
    getMe.mockReturnValue(of(user('Érica')));
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[title]').textContent).toBe('É');

    getMe.mockReturnValue(of(user('Érica Ávila')));
    const second = TestBed.createComponent(Header);
    await second.whenStable();
    expect(second.nativeElement.querySelector('[title]').textContent).toBe('ÉÁ');
  });

  it('does not show another user when the profile is unavailable', async () => {
    getMe.mockReturnValue(of(null));
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const avatar = fixture.nativeElement.querySelector('[title]') as HTMLElement;
    expect(avatar.textContent).toBe('?');
    expect(avatar.title).toBe('Não foi possível carregar o usuário');

    const error = new Error('API indisponível');
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    getMe.mockReturnValue(throwError(() => error));
    const second = TestBed.createComponent(Header);
    await second.whenStable();
    expect(second.nativeElement.querySelector('[title]').title).toBe('Não foi possível carregar o usuário');
    expect(log).toHaveBeenCalledWith('Erro ao buscar usuário logado:', error);
    log.mockRestore();
  });
});
