import { TestBed } from '@angular/core/testing';
import { NgForm, NgModel } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { Select } from '../../../components/select/select';
import { SectorService } from '../../../services/sector-service';
import { TicketService } from '../../../services/ticket-service';
import { TicketCreate } from './ticket-create';

describe('TicketCreate', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TicketCreate],
      providers: [
        { provide: SectorService, useValue: { getSectors: () => of([{ id: 1, name: 'Suporte' }]) } },
        { provide: TicketService, useValue: { getTicketsFilters: () => of({
          categories: [{ value: 1, name: 'Feature' }],
          priorities: [{ value: 1, name: 'Média' }],
          statuses: [],
        }) } },
      ],
    }).compileComponents();
  });

  it('requires a category and clears the error when a category is selected', async () => {
    const fixture = TestBed.createComponent(TicketCreate);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const select = element.querySelector<HTMLSelectElement>('#category')!;
    const category = fixture.debugElement.query(By.directive(Select)).injector.get(NgModel);

    expect(select.required).toBe(true);
    expect(category.hasError('required')).toBe(true);
    expect(element.querySelector('#category-error')).toBeNull();

    element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    expect(element.querySelector('#category-error')?.textContent).toContain('Selecione uma categoria.');
    expect(select.getAttribute('aria-invalid')).toBe('true');
    expect(select.getAttribute('aria-describedby')).toBe('category-error');

    select.selectedIndex = 1;
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(fixture.componentInstance.CreateTicketRequest.category).toBe(1);
    expect(category.hasError('required')).toBe(false);
    expect(element.querySelector('#category-error')).toBeNull();
    expect(select.getAttribute('aria-invalid')).toBe('false');
    expect(select.getAttribute('aria-describedby')).toBeNull();

    select.selectedIndex = 0;
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(fixture.componentInstance.CreateTicketRequest.category).toBeNull();
    expect(category.hasError('required')).toBe(true);
    expect(element.querySelector('#category-error')).not.toBeNull();
  });

  it('requires all fields, rejects whitespace-only text and becomes valid when all are filled', async () => {
    const fixture = TestBed.createComponent(TicketCreate);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const form = fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm);
    const fields = ['title', 'description', 'category', 'priority', 'sector'];

    for (const field of fields) {
      expect(form.controls[field].hasError('required')).toBe(true);
      expect(element.querySelector(`#${field}-error`)).toBeNull();
    }
    expect(form.invalid).toBe(true);

    element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    for (const field of fields) {
      const control = element.querySelector<HTMLElement>(`#${field}`)!;
      expect(form.controls[field].touched).toBe(true);
      expect(element.querySelector(`#${field}-error`)).not.toBeNull();
      expect(control.getAttribute('aria-invalid')).toBe('true');
      expect(control.getAttribute('aria-describedby')).toBe(`${field}-error`);
    }

    const title = element.querySelector<HTMLInputElement>('#title')!;
    const description = element.querySelector<HTMLTextAreaElement>('#description')!;
    title.value = '   ';
    description.value = ' \n ';
    title.dispatchEvent(new Event('input'));
    description.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(form.controls['title'].hasError('pattern')).toBe(true);
    expect(form.controls['description'].hasError('pattern')).toBe(true);

    title.value = 'Novo ticket';
    description.value = 'Primeira linha\nSegunda linha';
    title.dispatchEvent(new Event('input'));
    description.dispatchEvent(new Event('input'));
    for (const field of ['category', 'priority', 'sector']) {
      const select = element.querySelector<HTMLSelectElement>(`#${field}`)!;
      expect(select.required).toBe(true);
      select.selectedIndex = 1;
      select.dispatchEvent(new Event('change'));
    }
    await fixture.whenStable();

    expect(form.valid).toBe(true);
    expect(form.value).toEqual({
      title: 'Novo ticket',
      description: 'Primeira linha\nSegunda linha',
      category: 1,
      priority: 1,
      sector: 1,
    });
    for (const field of fields) {
      const control = element.querySelector<HTMLElement>(`#${field}`)!;
      expect(element.querySelector(`#${field}-error`)).toBeNull();
      expect(control.getAttribute('aria-invalid')).toBe('false');
      expect(control.getAttribute('aria-describedby')).toBeNull();
    }

    for (const field of ['priority', 'sector']) {
      const select = element.querySelector<HTMLSelectElement>(`#${field}`)!;
      select.selectedIndex = 0;
      select.dispatchEvent(new Event('change'));
    }
    await fixture.whenStable();
    expect(form.controls['priority'].hasError('required')).toBe(true);
    expect(form.controls['sector'].hasError('required')).toBe(true);
  });
});
