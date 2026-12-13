import { NgTemplateOutlet } from '@angular/common';
import { Component, contentChildren, forwardRef, signal } from '@angular/core';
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
  readonly disabled = signal(false);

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
    this.disabled.set(disabled);
  }

  selectValue(value: unknown): void {
    this.value.set(value);
    this.onChange(value);
  }
}
