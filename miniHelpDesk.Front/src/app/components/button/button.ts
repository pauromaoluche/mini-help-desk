import { booleanAttribute, Component, Input } from '@angular/core';

type ButtonVariant = 'neutral' | 'primary';
type ButtonSize = 'sm' | 'md' | 'lg';
type ButtonType = 'button' | 'submit' | 'reset';

@Component({
  imports: [],
  selector: 'app-button',
  templateUrl: './button.html',
})
export class Button {
  @Input() variant: ButtonVariant = 'neutral';
  @Input() size: ButtonSize = 'md';
  @Input() type: ButtonType = 'button';
  @Input({ transform: booleanAttribute }) disabled = false;
  @Input() title: string | null = null;
  @Input('class') buttonClass = '';

  readonly variants: Record<ButtonVariant, string> = {
    neutral: 'border border-border bg-white text-body hover:bg-neutral-50 focus-visible:ring-border',
    primary: 'border border-transparent bg-primary text-primary-foreground hover:bg-primary/80 focus-visible:ring-primary',
  };

  readonly sizes: Record<ButtonSize, string> = {
    sm: 'h-7 px-2',
    md: 'h-9 px-3',
    lg: 'h-12 px-4 py-2',
  };
}
