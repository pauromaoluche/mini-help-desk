import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotFound } from './not-found';

describe('NotFound', () => {
  let component: NotFound;
  let fixture: ComponentFixture<NotFound>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotFound],
    }).compileComponents();

    fixture = TestBed.createComponent(NotFound);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders the provided content and emits the optional action', async () => {
    fixture.componentRef.setInput('title', 'Ticket não encontrado');
    fixture.componentRef.setInput('description', 'Este ticket não existe.');
    fixture.componentRef.setInput('actionLabel', 'Voltar para tickets');
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h1')?.textContent).toContain('Ticket não encontrado');
    expect(element.querySelector('p')?.textContent).toContain('Este ticket não existe.');
    const button = element.querySelector('button');
    expect(button?.textContent).toContain('Voltar para tickets');

    const action = vi.spyOn(component.action, 'emit');
    button?.click();
    expect(action).toHaveBeenCalledOnce();
  });

  it('does not render an action when no label is provided', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('button')).toBeNull();
  });
});
