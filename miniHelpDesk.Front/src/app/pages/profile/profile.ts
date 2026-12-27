import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Button } from '../../components/button/button';
import { Container } from '../../components/container/container';
import { PageHeader } from '../../components/page-header/page-header';
import { apiErrorMessage } from '../../models/response/api-response';
import { UserDetailResponse } from '../../models/response/user-detail-response';
import { UserService } from '../../services/user-service';

@Component({
  selector: 'app-profile',
  imports: [Container, PageHeader, Button, ReactiveFormsModule],
  templateUrl: './profile.html',
})
export class Profile {
  private readonly formBuilder = inject(FormBuilder);
  private readonly userService = inject(UserService);

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.pattern(/.*\S.*/), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
  });
  readonly profile = signal<UserDetailResponse | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly saved = signal(false);
  readonly error = signal('');
  readonly initials = computed(() => {
    const parts = this.profile()?.name.trim().split(/\s+/).filter(Boolean) ?? [];
    const first = Array.from(parts[0] ?? '')[0] ?? '';
    const last = parts.length > 1 ? Array.from(parts[parts.length - 1])[0] : '';
    return `${first}${last}`.toUpperCase();
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  roleLabel(role: string): string {
    if (role === 'Admin') return 'Administrador';
    if (role === 'Manager') return 'Gerente';
    if (role === 'User') return 'Usuário';
    return role;
  }

  loadProfile(): void {
    this.loading.set(true);
    this.error.set('');
    this.userService.getMe().pipe(finalize(() => this.loading.set(false))).subscribe({
      next: (user) => {
        if (user) {
          this.profile.set(user);
          this.form.reset({ name: user.name, email: user.email });
        } else {
          this.error.set('Não foi possível carregar seu perfil.');
        }
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Não foi possível carregar seu perfil. Tente novamente.'));
      },
    });
  }

  save(): void {
    if (this.saving() || !this.profile()) return;

    this.saved.set(false);
    this.error.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const data = { name: value.name.trim().replace(/\s+/g, ' '), email: value.email.trim() };
    if (data.name.length < 3) {
      this.form.controls.name.setErrors({ minlength: true });
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.userService.updateMe(data).pipe(finalize(() => this.saving.set(false))).subscribe({
      next: (response) => {
        const user = this.profile();
        if (user) {
          this.profile.set({ ...user, name: response.data.name, email: response.data.email });
          this.form.reset({ name: response.data.name, email: response.data.email });
        }
        this.saved.set(true);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Não foi possível salvar seu perfil. Tente novamente.'));
      },
    });
  }

  cancel(): void {
    const user = this.profile();
    if (user) {
      this.form.reset({ name: user.name, email: user.email });
    }
    this.saved.set(false);
    this.error.set('');
  }
}
