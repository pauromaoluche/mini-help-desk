import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, contentChildren, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { SelectOption } from './select-option';

@Component({
  imports: [FormsModule, NgTemplateOutlet],
  selector: 'app-select',
  templateUrl: './select.html',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Select), multi: true },
  ],
})
export class Select implements ControlValueAccessor {
  readonly options = contentChildren(SelectOption);
  readonly value = signal<unknown>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly selectId = input<string>();
  readonly name = input<string>();
  readonly ariaLabel = input<string>();
  readonly ariaInvalid = input<boolean | null>(null);
  readonly ariaDescribedBy = input<string | null>(null);
  readonly selectClass = input('mt-1 w-full rounded-md border border-border bg-neutral-50 px-2 py-1.5 focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/30');
  readonly formDisabled = signal(false);

  private onChange: (value: unknown) => void = () => {};
  onTouched: () => void = () => {};

  writeValue(value: unknown): void {
    this.value.set(value);
  }

  registerOnChange(fn: (value: unknown) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  selectValue(value: unknown): void {
    this.value.set(value);
    this.onChange(value);
  }
}
