import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Header } from './header';

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('highlights the current navigation item', async () => {
    const router = TestBed.inject(Router);
    router.resetConfig([{ path: 'my-tickets', component: Header }]);
    await router.navigateByUrl('/my-tickets');
    await fixture.whenStable();

    const links: NodeListOf<HTMLAnchorElement> = fixture.nativeElement.querySelectorAll('a[href="/my-tickets"]');
    expect(links.length).toBe(2);
    links.forEach((link) => expect(link.classList.contains('bg-neutral-100')).toBe(true));
  });
});
