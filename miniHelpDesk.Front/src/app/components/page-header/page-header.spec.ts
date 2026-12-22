import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PageHeader } from './page-header';

describe('PageHeader', () => {
  let fixture: ComponentFixture<PageHeader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageHeader],
    }).compileComponents();

    fixture = TestBed.createComponent(PageHeader);
  });

  it('renders the default title, subtitle and breadcrumb', () => {
    fixture.detectChanges();
    const header: HTMLElement = fixture.nativeElement;

    expect(header.querySelector('h1')?.textContent).toBe('Dashboard');
    expect(header.querySelector('p')?.textContent).toBe('Acompanhe os tickets e o andamento dos atendimentos.');
    expect(Array.from(header.querySelectorAll('a'), (link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Workspace', '/'],
    ]);
    expect(header.querySelector('[aria-current="page"]')?.textContent).toBe('Dashboard');
  });

  it('links only previous breadcrumbs and renders the last label without a link', () => {
    fixture.componentRef.setInput('title', 'Criar ticket');
    fixture.componentRef.setInput('subtitle', 'Abra uma nova solicitação.');
    fixture.componentRef.setInput('breadcrumb', [
      { label: 'Início', url: '/' },
      { label: 'Tickets', url: '/my-tickets' },
      { label: 'Criar ticket', url: '/ticket/create' },
    ]);
    fixture.detectChanges();
    const header: HTMLElement = fixture.nativeElement;
    const links = Array.from(header.querySelectorAll('a'));

    expect(header.querySelector('h1')?.textContent).toBe('Criar ticket');
    expect(header.querySelector('p')?.textContent).toBe('Abra uma nova solicitação.');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Início', '/'],
      ['Tickets', '/my-tickets'],
    ]);
    expect(header.querySelectorAll('nav span[aria-hidden="true"]')).toHaveLength(2);
    expect(links.map((link) => link.getAttribute('aria-current'))).toEqual([null, null]);
    const current = header.querySelector('[aria-current="page"]');
    expect(current?.tagName).toBe('SPAN');
    expect(current?.textContent).toBe('Criar ticket');
  });

  it('renders a single breadcrumb as plain text', () => {
    fixture.componentRef.setInput('breadcrumb', [{ label: 'Página atual', url: '/atual' }]);
    fixture.detectChanges();
    const header: HTMLElement = fixture.nativeElement;

    expect(header.querySelector('nav a')).toBeNull();
    expect(header.querySelector('nav [aria-hidden="true"]')).toBeNull();
    expect(header.querySelector('nav [aria-current="page"]')?.textContent).toBe('Página atual');
  });

  it('omits the breadcrumb when no items are provided', () => {
    fixture.componentRef.setInput('breadcrumb', []);
    fixture.detectChanges();
    const header: HTMLElement = fixture.nativeElement;

    expect(header.querySelector('nav')).toBeNull();
    expect(header.querySelector('h1')).not.toBeNull();
  });
});
