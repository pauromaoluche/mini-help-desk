import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { SectorSummaryResponse } from '../../../models/response/sector-summary-response';
import { TicketFiltersResponse } from '../../../models/response/ticket-filters-response';
import { SectorService } from '../../../services/sector-service';
import { TicketService } from '../../../services/ticket-service';
import { TicketCreate } from './ticket-create';

describe('TicketCreate', () => {
  let fixture: ComponentFixture<TicketCreate>;
  let filters: Subject<TicketFiltersResponse>;
  let sectors: Subject<SectorSummaryResponse[]>;

  beforeEach(async () => {
    filters = new Subject<TicketFiltersResponse>();
    sectors = new Subject<SectorSummaryResponse[]>();

    await TestBed.configureTestingModule({
      imports: [TicketCreate],
      providers: [
        { provide: TicketService, useValue: { getTicketsFilters: () => filters } },
        { provide: SectorService, useValue: { getSectors: () => sectors } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TicketCreate);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  function select(name: string): HTMLSelectElement {
    return fixture.nativeElement.querySelector(`select[name="${name}"]`);
  }

  function optionLabels(select: HTMLSelectElement): string[] {
    return Array.from(select.options, (option) => option.textContent?.trim() ?? '');
  }

  function choose(select: HTMLSelectElement, index: number): void {
    select.selectedIndex = index;
    select.dispatchEvent(new Event('change'));
  }

  it('renders asynchronously loaded options and keeps placeholders selected', async () => {
    expect(select('category').selectedIndex).toBe(0);
    expect(select('priority').selectedIndex).toBe(0);
    expect(select('sector').selectedIndex).toBe(0);

    filters.next({
      categories: [{ value: 0, name: 'Bug' }, { value: 1, name: 'Nova funcionalidade' }],
      priorities: [{ value: 0, name: 'Baixa' }, { value: 3, name: 'Crítica' }],
      statuses: [],
    });
    sectors.next([{ id: 2, name: 'Suporte' }, { id: 5, name: 'TI' }]);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(optionLabels(select('category'))).toEqual(['Selecione uma categoria', 'Bug', 'Nova funcionalidade']);
    expect(optionLabels(select('priority'))).toEqual(['Selecione uma prioridade', 'Baixa', 'Crítica']);
    expect(optionLabels(select('sector'))).toEqual(['Selecione um setor', 'Suporte', 'TI']);
    expect(select('category').selectedIndex).toBe(0);
    expect(select('priority').selectedIndex).toBe(0);
    expect(select('sector').selectedIndex).toBe(0);
  });

  it('preserves numeric option values including zero and can clear the selection', async () => {
    filters.next({
      categories: [{ value: 0, name: 'Bug' }, { value: 1, name: 'Nova funcionalidade' }],
      priorities: [{ value: 0, name: 'Baixa' }, { value: 3, name: 'Crítica' }],
      statuses: [],
    });
    sectors.next([{ id: 2, name: 'Suporte' }]);
    fixture.detectChanges();
    await fixture.whenStable();

    choose(select('category'), 1);
    choose(select('priority'), 2);
    choose(select('sector'), 1);

    expect(fixture.componentInstance.CreateTicketRequest.category).toBe(0);
    expect(fixture.componentInstance.CreateTicketRequest.priority).toBe(3);
    expect(fixture.componentInstance.CreateTicketRequest.sectorId).toBe(2);

    choose(select('category'), 0);
    choose(select('priority'), 0);
    choose(select('sector'), 0);

    expect(fixture.componentInstance.CreateTicketRequest.category).toBeNull();
    expect(fixture.componentInstance.CreateTicketRequest.priority).toBeNull();
    expect(fixture.componentInstance.CreateTicketRequest.sectorId).toBeNull();
  });
});
