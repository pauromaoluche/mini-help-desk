import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ApiResponse } from '../../models/response/api-response';
import { UserDetailResponse } from '../../models/response/user-detail-response';
import { UserSummaryResponse } from '../../models/response/user-summary-response';
import { UserService } from '../../services/user-service';
import { Profile } from './profile';

describe('Profile', () => {
  const user: UserDetailResponse = {
    id: 1, name: 'Maria Silva', email: 'maria@example.com', role: 'User',
    sectors: [{ id: 1, name: 'Suporte' }, { id: 2, name: 'Desenvolvimento' }],
  };
  const getMe = vi.fn<() => ReturnType<UserService['getMe']>>();
  const updateMe = vi.fn<UserService['updateMe']>();

  beforeEach(() => {
    getMe.mockReset().mockReturnValue(of(user));
    updateMe.mockReset();
    TestBed.configureTestingModule({
      imports: [Profile],
      providers: [{ provide: UserService, useValue: { getMe, updateMe } }],
    });
  });

  it('loads the logged in user and shows read-only role and sectors', async () => {
    const response = new Subject<UserDetailResponse | null>();
    getMe.mockReturnValue(response);
    const fixture = TestBed.createComponent(Profile);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('[role="status"]')?.textContent).toContain('Carregando perfil');

    response.next(user);
    response.complete();
    await fixture.whenStable();
    expect(getMe).toHaveBeenCalledTimes(1);
    expect(element.querySelector<HTMLInputElement>('#profile-name')?.value).toBe('Maria Silva');
    expect(element.querySelector<HTMLInputElement>('#profile-email')?.value).toBe('maria@example.com');
    expect(element.textContent).toContain('Usuário');
    expect(element.textContent).toContain('Suporte');
    expect(element.textContent).toContain('Desenvolvimento');
    expect(element.querySelector('section [aria-hidden="true"]')?.textContent).toBe('MS');
  });

  it('sends edits to the API and cancels back to the last saved information', async () => {
    const saved = new Subject<ApiResponse<UserSummaryResponse>>();
    updateMe.mockReturnValue(saved);
    const fixture = TestBed.createComponent(Profile);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const name = element.querySelector<HTMLInputElement>('#profile-name')!;
    const email = element.querySelector<HTMLInputElement>('#profile-email')!;
    const form = element.querySelector<HTMLFormElement>('form')!;
    const cancel = [...element.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent?.includes('Cancelar'))!;

    name.value = '  Ana  Costa ';
    name.dispatchEvent(new Event('input'));
    email.value = 'ana@example.com';
    email.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(updateMe).toHaveBeenCalledWith({ name: 'Ana Costa', email: 'ana@example.com' });
    expect(element.querySelector('h2')?.textContent).toBe('Maria Silva');
    expect(element.textContent).toContain('Salvando...');
    saved.next({ success: true, message: 'Usuário atualizado.', data: { id: 1, name: 'Ana Costa', email: 'ana@example.com' } });
    saved.complete();
    await fixture.whenStable();
    expect(name.value).toBe('Ana Costa');
    expect(element.querySelector('section [aria-hidden="true"]')?.textContent).toBe('AC');
    expect(element.querySelector('[role="status"]')?.textContent).toContain('Alterações salvas');
    expect(element.textContent).toContain('ana@example.com');
    expect(element.textContent).toContain('Suporte');

    name.value = 'Outra pessoa';
    name.dispatchEvent(new Event('input'));
    cancel.click();
    await fixture.whenStable();
    expect(name.value).toBe('Ana Costa');
    expect(email.value).toBe('ana@example.com');
    expect(element.querySelector('[role="status"]')).toBeNull();
  });

  it('rejects invalid data and does not change the displayed profile', async () => {
    const fixture = TestBed.createComponent(Profile);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const form = element.querySelector<HTMLFormElement>('form')!;

    fixture.componentInstance.form.controls.name.setValue('   ');
    fixture.componentInstance.form.controls.email.setValue('invalido');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(element.querySelector('#profile-name-error')?.textContent).toContain('Informe um nome');
    expect(element.querySelector('#profile-email-error')?.textContent).toContain('Informe um e-mail válido');
    expect(element.querySelector('[role="status"]')).toBeNull();
    expect(element.querySelector('h2')?.textContent).toBe('Maria Silva');
    expect(updateMe).not.toHaveBeenCalled();
  });

  it('keeps edits available and shows API errors if saving fails', async () => {
    updateMe.mockReturnValue(throwError(() => new HttpErrorResponse({
      status: 409, error: { message: 'Este e-mail já está em uso.' },
    })));
    const fixture = TestBed.createComponent(Profile);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    fixture.componentInstance.form.controls.email.setValue('outro@example.com');
    fixture.componentInstance.save();
    await fixture.whenStable();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('Este e-mail já está em uso.');
    expect(element.querySelector<HTMLInputElement>('#profile-email')?.value).toBe('outro@example.com');
    expect(element.querySelector('h2')?.textContent).toBe('Maria Silva');
    expect(element.querySelector('[role="status"]')).toBeNull();
  });

  it('shows a load error and allows retrying', async () => {
    getMe.mockReturnValueOnce(throwError(() => new HttpErrorResponse({ status: 500 }))).mockReturnValueOnce(of(user));
    const fixture = TestBed.createComponent(Profile);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('Não foi possível carregar seu perfil');

    element.querySelector<HTMLButtonElement>('button')!.click();
    await fixture.whenStable();
    expect(element.querySelector<HTMLInputElement>('#profile-name')?.value).toBe('Maria Silva');
  });
});
