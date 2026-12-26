import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule, NgModel } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { SelectOption } from './select-option';
import { Select } from './select';

@Component({
  imports: [FormsModule, Select, SelectOption],
  template: `
    <form>
      <app-select [(ngModel)]="selected" name="priority" selectId="ticket-priority" ariaLabel="Prioridade" [disabled]="disabled()">
        @for (option of options(); track option.value) {
          <app-option [value]="option.value">{{ option.label }}</app-option>
        }
      </app-select>
    </form>
  `,
})
class TestHost {
  selected = signal<number | string>(2);
  disabled = signal(false);
  options = signal<{ value: number | string; label: string }[]>([]);
}

describe('Select', () => {
  it('selects asynchronously loaded options and preserves their value types', async () => {
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');

    fixture.componentInstance.options.set([
      { value: 1, label: 'Baixa' },
      { value: 2, label: 'Alta' },
      { value: '2', label: 'Texto' },
    ]);
    await fixture.whenStable();

    expect(select.options[select.selectedIndex].textContent).toBe('Alta');
    select.selectedIndex = 2;
    select.dispatchEvent(new Event('change'));
    expect(fixture.componentInstance.selected()).toBe('2');

    fixture.componentInstance.selected.set(1);
    await fixture.whenStable();
    expect(select.options[select.selectedIndex].textContent).toBe('Baixa');
  });

  it('updates projected labels and propagates disabled and touched states', async () => {
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.options.set([{ value: 2, label: 'Alta' }]);
    await fixture.whenStable();
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    const model = fixture.debugElement.query(By.directive(Select)).injector.get(NgModel);

    expect(select.id).toBe('ticket-priority');
    expect(select.name).toBe('priority');
    expect(select.getAttribute('aria-label')).toBe('Prioridade');

    fixture.componentInstance.options.set([{ value: 2, label: 'Urgente' }]);
    await fixture.whenStable();
    expect(select.options[0].textContent).toBe('Urgente');

    select.dispatchEvent(new Event('blur'));
    expect(model.touched).toBe(true);

    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();
    expect(select.disabled).toBe(true);
  });
});
