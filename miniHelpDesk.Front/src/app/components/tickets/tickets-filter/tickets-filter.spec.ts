import { TestBed } from '@angular/core/testing';
import { TicketsFilter } from './tickets-filter';

describe('TicketsFilter', () => {
  it('renders API options and submits numeric values through the shared select', async () => {
    const fixture = TestBed.createComponent(TicketsFilter);
    fixture.componentRef.setInput('filterOptions', {
      categories: [{ value: 0, name: 'Bug' }],
      priorities: [{ value: 2, name: 'Alta' }],
      statuses: [{ value: 3, name: 'Em progresso' }],
    });
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    const priority = element.querySelector<HTMLSelectElement>('select[name="priority"]')!;
    const category = element.querySelector<HTMLSelectElement>('select[name="category"]')!;
    const status = element.querySelector<HTMLSelectElement>('select[name="status"]')!;
    const emitted = vi.fn();
    fixture.componentInstance.search.subscribe(emitted);

    expect(priority.getAttribute('aria-label')).toBe('Prioridade');
    expect(priority.selectedOptions[0].textContent).toBe('Prioridade: todas');
    expect(category.options[1].textContent).toBe('Bug');
    expect(status.options[1].textContent).toBe('Em progresso');

    for (const select of [priority, category, status]) {
      select.selectedIndex = 1;
      select.dispatchEvent(new Event('change'));
    }
    element.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(emitted).toHaveBeenCalledWith({ priority: 2, category: 0, status: 3, assigned: 'empty' });
  });
});
