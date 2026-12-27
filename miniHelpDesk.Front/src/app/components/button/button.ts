import { booleanAttribute, Component, ElementRef, Input, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';

type ButtonVariant = 'neutral' | 'primary' | 'unstyled';
type ButtonSize = 'sm' | 'md' | 'lg';
type ButtonType = 'button' | 'submit' | 'reset';

@Component({
  imports: [NgTemplateOutlet, RouterLink],
  selector: 'app-button',
  templateUrl: './button.html',
})
export class Button {
  @Input() variant: ButtonVariant = 'neutral';
  @Input() size: ButtonSize = 'md';
  @Input() type: ButtonType = 'button';
  @Input({ transform: booleanAttribute }) disabled = false;
  @Input() title: string | null = null;
  @Input() routerLink: string | (string | number)[] | null = null;
  @Input('class') buttonClass = '';

  private readonly linkControl = viewChild<ElementRef<HTMLAnchorElement>>('linkControl');
  private readonly buttonControl = viewChild<ElementRef<HTMLButtonElement>>('buttonControl');

  readonly variants: Record<ButtonVariant, string> = {
    neutral: 'border border-border bg-white text-body hover:bg-neutral-50 focus-visible:ring-border',
    primary: 'border border-transparent bg-primary text-primary-foreground hover:bg-primary/80 focus-visible:ring-primary',
    unstyled: '',
  };

  readonly sizes: Record<ButtonSize, string> = {
    sm: 'h-7 px-2',
    md: 'h-9 px-3',
    lg: 'h-12 px-4 py-2',
  };

  focus(): void {
    (this.linkControl()?.nativeElement ?? this.buttonControl()?.nativeElement)?.focus();
  }
}
