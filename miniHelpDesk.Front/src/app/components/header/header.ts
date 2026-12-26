import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { UserService } from '../../services/user-service';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header',
  templateUrl: './header.html',
})
export class Header {
  private readonly userService = inject(UserService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly userName = signal('');
  private readonly failed = signal(false);

  readonly initials = computed(() => {
    const parts = this.userName().trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';

    const first = Array.from(parts[0])[0];
    const last = parts.length > 1 ? Array.from(parts[parts.length - 1])[0] : '';
    return `${first}${last}`.toUpperCase();
  });

  readonly userLabel = computed(() => this.userName() || (this.failed() ? 'Não foi possível carregar o usuário' : 'Usuário atual'));

  ngOnInit(): void {
    this.userService.getMe().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (user) => {
        if (user?.name.trim()) {
          this.userName.set(user.name.trim().replace(/\s+/g, ' '));
        } else {
          this.failed.set(true);
        }
      },
      error: (error: unknown) => {
        this.failed.set(true);
        console.error('Erro ao buscar usuário logado:', error);
      },
    });
  }
}
