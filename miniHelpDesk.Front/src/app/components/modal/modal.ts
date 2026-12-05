import { Component, Input, signal } from '@angular/core';

type ModalSize = 'small' | 'medium' | 'large';

@Component({
  imports: [],
  selector: 'app-modal',
  templateUrl: './modal.html',
})
export class Modal {
  @Input() title = '';
  @Input() size: ModalSize = 'medium';

  sizes: Record<ModalSize, string> = {
    small: 'max-w-md',
    medium: 'max-w-lg',
    large: 'max-w-xl',
  };

  get sizeClass(): string {
    return this.sizes[this.size];
  }

  isOpen = signal(false);

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  toggle(): void {
    this.isOpen.update((value) => !value);
  }
}
