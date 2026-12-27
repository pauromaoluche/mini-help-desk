import { afterNextRender, Component, computed, DestroyRef, ElementRef, inject, Injector, signal, viewChild } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../services/auth-service';
import { UserService } from '../../services/user-service';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header',
  templateUrl: './header.html',
  host: { '(document:click)': 'closeMenuOnOutsideClick($event)' },
})
export class Header {
  private readonly userService = inject(UserService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly userName = signal('');
  private readonly failed = signal(false);
  private readonly userMenu = viewChild.required<ElementRef<HTMLElement>>('userMenu');
  private readonly avatarButton = viewChild.required<ElementRef<HTMLButtonElement>>('avatarButton');
  private readonly logoutButton = viewChild.required<ElementRef<HTMLButtonElement>>('logoutButton');

  readonly menuOpen = signal(false);

  readonly initials = computed(() => {
    const parts = this.userName().trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';

    const first = Array.from(parts[0])[0];
    const last = parts.length > 1 ? Array.from(parts[parts.length - 1])[0] : '';
    return `${first}${last}`.toUpperCase();
  });

  readonly userLabel = computed(() => this.userName() || (this.failed() ? 'Não foi possível carregar o usuário' : 'Usuário atual'));

  toggleMenu(): void {
    if (this.menuOpen()) {
      this.closeMenu();
    } else {
      this.openMenu();
    }
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  closeMenuOnOutsideClick(event: MouseEvent): void {
    if (event.target instanceof Node && !this.userMenu().nativeElement.contains(event.target)) {
      this.closeMenu();
    }
  }

  closeMenuOnFocusOut(event: FocusEvent): void {
    if (event.relatedTarget instanceof Node && !this.userMenu().nativeElement.contains(event.relatedTarget)) {
      this.closeMenu();
    }
  }

  onMenuKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'Escape':
        if (this.menuOpen()) {
          event.preventDefault();
          event.stopPropagation();
          this.closeMenu();
          this.avatarButton().nativeElement.focus();
        }
        break;
      case 'ArrowDown':
      case 'ArrowUp':
      case 'Home':
      case 'End':
        event.preventDefault();
        this.openMenu();
        break;
      case 'Tab':
        this.closeMenu();
        break;
    }
  }

  logout(): void {
    this.closeMenu();
    this.authService.logout();
    void this.router.navigateByUrl('/login');
  }

  private openMenu(): void {
    this.menuOpen.set(true);
    afterNextRender(() => {
      if (this.menuOpen()) {
        this.logoutButton().nativeElement.focus();
      }
    }, { injector: this.injector });
  }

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
