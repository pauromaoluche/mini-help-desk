import { afterNextRender, Component, computed, DestroyRef, ElementRef, inject, Injector, signal, viewChild } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../services/auth-service';
import { UserService } from '../../services/user-service';
import { Button } from '../button/button';

@Component({
  imports: [RouterLink, RouterLinkActive, Button],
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
  private readonly profileItem = viewChild.required<Button>('profileItem');
  private readonly logoutButton = viewChild.required<Button>('logoutButton');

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
      this.openMenu('first');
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
        event.preventDefault();
        if (this.menuOpen() && event.target !== this.avatarButton().nativeElement) {
          this.focusMenuItem(event.key === 'ArrowDown' ? 'next' : 'previous');
        } else {
          this.openMenu(event.key === 'ArrowDown' ? 'first' : 'last');
        }
        break;
      case 'Home':
      case 'End':
        event.preventDefault();
        this.openMenu(event.key === 'Home' ? 'first' : 'last');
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

  private openMenu(position: 'first' | 'last'): void {
    this.menuOpen.set(true);
    afterNextRender(() => {
      if (this.menuOpen()) {
        this.focusMenuItem(position);
      }
    }, { injector: this.injector });
  }

  private focusMenuItem(position: 'first' | 'last' | 'next' | 'previous'): void {
    const items = [this.profileItem(), this.logoutButton()];
    const controls = Array.from(this.userMenu().nativeElement.querySelectorAll('#user-menu a, #user-menu button'));
    const currentIndex = controls.findIndex((control) => control === document.activeElement);
    const index = position === 'first' ? 0 : position === 'last' ? items.length - 1
      : position === 'next' ? (currentIndex + 1) % items.length : (currentIndex - 1 + items.length) % items.length;
    items[index].focus();
  }

  ngOnInit(): void {
    this.userService.userUpdated.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((user) => {
      this.userName.set(user.name.trim().replace(/\s+/g, ' '));
      this.failed.set(false);
    });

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
