import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { Profile } from './pages/profile/profile';
import { TicketCreate } from './pages/tickets/ticket-create/ticket-create';
import { TicketEdit } from './pages/tickets/ticket-edit/ticket-edit';

@Component({ imports: [RouterOutlet], template: '<router-outlet />' })
class TestLayout {}

@Component({ selector: 'test-create-page', template: '' })
class CreatePage {}

@Component({ selector: 'test-edit-page', template: '' })
class EditPage {}

describe('Ticket routes', () => {
  beforeEach(() => {
    const children = routes[0].children!.map((route) => ({
      ...route,
      component: route.component === TicketCreate ? CreatePage : route.component === TicketEdit ? EditPage : route.component,
    }));

    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '', component: TestLayout, children }])],
    });
  });

  it('opens creation instead of treating create as a ticket ID', async () => {
    const harness = await RouterTestingHarness.create('/ticket/create');
    expect(harness.routeDebugElement?.query(By.directive(CreatePage))).not.toBeNull();
    expect(harness.routeDebugElement?.query(By.directive(EditPage))).toBeNull();
  });

  it('still opens the edit route for a ticket ID', async () => {
    const harness = await RouterTestingHarness.create('/ticket/42');
    expect(harness.routeDebugElement?.query(By.directive(EditPage))).not.toBeNull();
    expect(harness.routeDebugElement?.query(By.directive(CreatePage))).toBeNull();
  });

  it('opens the profile and redirects its English alias', async () => {
    const harness = await RouterTestingHarness.create('/perfil');
    expect(harness.routeDebugElement?.query(By.directive(Profile))).not.toBeNull();
    await harness.navigateByUrl('/profile');
    expect(harness.routeDebugElement?.query(By.directive(Profile))).not.toBeNull();
  });
});
