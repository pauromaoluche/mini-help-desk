import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';
import { UserDetailResponse } from '../../models/response/user-detail-response';
import { UserSummaryResponse } from '../../models/response/user-summary-response';
import { AuthService } from '../../services/auth-service';
import { UserService } from '../../services/user-service';
import { Header } from './header';

describe('Header', () => {
  const getMe = vi.fn<() => ReturnType<UserService['getMe']>>();
  const logout = vi.fn();
  let userUpdated: Subject<UserSummaryResponse>;
  const user = (name: string): UserDetailResponse => ({ id: 1, name, email: 'user@example.com', role: 'User', sectors: [] });

  beforeEach(() => {
    getMe.mockReset();
    logout.mockReset();
    userUpdated = new Subject<UserSummaryResponse>();
    TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { logout } },
        { provide: UserService, useValue: { getMe, userUpdated } },
      ],
    });
  });

  it('shows the initials and name of the logged in user', async () => {
    const response = new Subject<UserDetailResponse | null>();
    getMe.mockReturnValue(response);
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const avatar = fixture.nativeElement.querySelector('[title]') as HTMLElement;

    expect(avatar.textContent?.trim()).toBe('?');
    expect(avatar.title).toBe('Usuário atual');

    response.next(user('  Maria  da Silva  '));
    await fixture.whenStable();
    expect(getMe).toHaveBeenCalledTimes(1);
    expect(avatar.textContent?.trim()).toBe('MS');
    expect(avatar.title).toBe('Maria da Silva');
    expect(avatar.getAttribute('aria-label')).toBe('Maria da Silva');
  });

  it('updates the avatar when the logged in user is edited', async () => {
    getMe.mockReturnValue(of(user('Maria Silva')));
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    userUpdated.next({ id: 1, name: 'Ana Costa', email: 'ana@example.com' });
    await fixture.whenStable();
    const avatar = fixture.nativeElement.querySelector('[title]') as HTMLElement;
    expect(avatar.textContent?.trim()).toBe('AC');
    expect(avatar.title).toBe('Ana Costa');
  });

  it('logs out and removes the local session', async () => {
    getMe.mockReturnValue(of(user('Maria Silva')));
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const avatar = fixture.nativeElement.querySelector('[title]') as HTMLButtonElement;
    const menu = fixture.nativeElement.querySelector('#user-menu') as HTMLElement;
    const items = menu.querySelectorAll<HTMLElement>('a, button');
    const logoutButton = items[1] as HTMLButtonElement;

    expect(menu.hidden).toBe(true);
    expect(avatar.getAttribute('aria-expanded')).toBe('false');
    expect(logout).not.toHaveBeenCalled();
    avatar.click();
    await fixture.whenStable();
    expect(menu.hidden).toBe(false);
    expect(avatar.getAttribute('aria-expanded')).toBe('true');
    expect(items).toHaveLength(2);
    expect(items[0].textContent?.trim()).toBe('Perfil');
    expect(items[0].getAttribute('href')).toBe('/perfil');
    expect(logoutButton.textContent?.trim()).toBe('Sair');
    expect(document.activeElement).toBe(items[0]);

    logoutButton.click();
    await fixture.whenStable();
    expect(logout).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('/login');
    expect(menu.hidden).toBe(true);
  });

  it('closes the menu when opening the profile', async () => {
    getMe.mockReturnValue(of(user('Maria Silva')));
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const avatar = fixture.nativeElement.querySelector('[title]') as HTMLButtonElement;
    const menu = fixture.nativeElement.querySelector('#user-menu') as HTMLElement;
    const profile = menu.querySelector<HTMLAnchorElement>('a')!;
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    avatar.click();
    await fixture.whenStable();
    profile.click();
    await fixture.whenStable();
    expect(menu.hidden).toBe(true);
    expect(navigate.mock.calls[0]?.[0].toString()).toBe('/perfil');
    expect(logout).not.toHaveBeenCalled();
  });

  it('closes the menu when toggled, clicked outside or focused outside', async () => {
    getMe.mockReturnValue(of(user('Maria Silva')));
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const avatar = fixture.nativeElement.querySelector('[title]') as HTMLButtonElement;
    const menu = fixture.nativeElement.querySelector('#user-menu') as HTMLElement;

    avatar.click();
    await fixture.whenStable();
    avatar.click();
    await fixture.whenStable();
    expect(menu.hidden).toBe(true);

    avatar.click();
    await fixture.whenStable();
    document.body.click();
    await fixture.whenStable();
    expect(menu.hidden).toBe(true);

    avatar.click();
    await fixture.whenStable();
    avatar.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
    await fixture.whenStable();
    expect(menu.hidden).toBe(true);
  });

  it('supports keyboard opening, Escape and tabbing out of the menu', async () => {
    getMe.mockReturnValue(of(user('Maria Silva')));
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const avatar = fixture.nativeElement.querySelector('[title]') as HTMLButtonElement;
    const menu = fixture.nativeElement.querySelector('#user-menu') as HTMLElement;
    const items = menu.querySelectorAll<HTMLElement>('a, button');
    const profile = items[0];
    const logoutButton = items[1] as HTMLButtonElement;
    const press = (element: HTMLElement, key: string) => element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

    avatar.focus();
    press(avatar, 'ArrowDown');
    await fixture.whenStable();
    expect(menu.hidden).toBe(false);
    expect(document.activeElement).toBe(profile);

    press(profile, 'ArrowDown');
    await fixture.whenStable();
    expect(document.activeElement).toBe(logoutButton);
    press(logoutButton, 'ArrowDown');
    await fixture.whenStable();
    expect(document.activeElement).toBe(profile);
    press(profile, 'Escape');
    await fixture.whenStable();
    expect(menu.hidden).toBe(true);
    expect(document.activeElement).toBe(avatar);

    press(avatar, 'ArrowUp');
    await fixture.whenStable();
    expect(menu.hidden).toBe(false);
    expect(document.activeElement).toBe(logoutButton);

    press(logoutButton, 'Home');
    await fixture.whenStable();
    expect(document.activeElement).toBe(profile);
    press(logoutButton, 'Tab');
    await fixture.whenStable();
    expect(menu.hidden).toBe(true);
  });

  it('supports single names and uppercase accented initials', async () => {
    getMe.mockReturnValue(of(user('Érica')));
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[title]').textContent.trim()).toBe('É');

    getMe.mockReturnValue(of(user('Érica Ávila')));
    const second = TestBed.createComponent(Header);
    await second.whenStable();
    expect(second.nativeElement.querySelector('[title]').textContent.trim()).toBe('ÉÁ');
  });

  it('does not show another user when the profile is unavailable', async () => {
    getMe.mockReturnValue(of(null));
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    const avatar = fixture.nativeElement.querySelector('[title]') as HTMLElement;
    expect(avatar.textContent?.trim()).toBe('?');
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
