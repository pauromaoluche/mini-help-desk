import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { Button } from './button';

@Component({
  imports: [Button],
  template: '<app-button size="sm" disabled title="Indisponível">Assinar ticket</app-button>',
})
class ButtonHost {}

describe('Button', () => {
  let component: Button;
  let fixture: ComponentFixture<Button>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Button],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Button);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses the neutral variant and medium size by default', () => {
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    expect(button.type).toBe('button');
    expect(button.classList.contains('bg-white')).toBe(true);
    expect(button.classList.contains('text-body')).toBe(true);
    expect(button.classList.contains('h-9')).toBe(true);
    expect(button.disabled).toBe(false);
  });

  it('updates the variant, size, type and disabled state', () => {
    fixture.componentRef.setInput('variant', 'primary');
    fixture.componentRef.setInput('size', 'lg');
    fixture.componentRef.setInput('type', 'submit');
    fixture.componentRef.setInput('disabled', '');
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    expect(button.classList.contains('bg-primary')).toBe(true);
    expect(button.classList.contains('text-primary-foreground')).toBe(true);
    expect(button.classList.contains('h-12')).toBe(true);
    expect(button.classList.contains('bg-white')).toBe(false);
    expect(button.type).toBe('submit');
    expect(button.disabled).toBe(true);

    fixture.componentRef.setInput('size', 'sm');
    fixture.componentRef.setInput('disabled', false);
    fixture.detectChanges();
    expect(button.classList.contains('h-7')).toBe(true);
    expect(button.disabled).toBe(false);
  });

  it('projects content and applies attributes to the native button', () => {
    const host = TestBed.createComponent(ButtonHost);
    host.detectChanges();
    const button: HTMLButtonElement = host.nativeElement.querySelector('button');

    expect(button.textContent?.trim()).toBe('Assinar ticket');
    expect(button.classList.contains('h-7')).toBe(true);
    expect(button.disabled).toBe(true);
    expect(button.title).toBe('Indisponível');
  });

  it('renders an Angular link and focuses the native control', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture.componentRef.setInput('routerLink', '/perfil');
    fixture.componentRef.setInput('title', 'Perfil');
    fixture.detectChanges();
    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;

    expect(link.getAttribute('href')).toBe('/perfil');
    expect(link.getAttribute('role')).toBeNull();
    expect(link.getAttribute('tabindex')).toBeNull();
    expect(link.title).toBe('Perfil');
    component.focus();
    expect(document.activeElement).toBe(link);
    link.click();
    expect(navigate.mock.calls[0]?.[0].toString()).toBe('/perfil');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });

  it('supports command links and a disabled link without navigation', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture.componentRef.setInput('routerLink', ['/ticket', 42]);
    fixture.detectChanges();
    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/ticket/42');

    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(link.getAttribute('href')).toBeNull();
    expect(link.getAttribute('aria-disabled')).toBe('true');
    link.click();
    expect(navigate).not.toHaveBeenCalled();
  });
});
