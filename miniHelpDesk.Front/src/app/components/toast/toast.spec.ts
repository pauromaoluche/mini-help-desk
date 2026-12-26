import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ToastService } from '../../services/toast-service';
import { Toast } from './toast';

describe('Toast', () => {
  it('renders success and error notifications and allows dismissing them', async () => {
    const fixture = TestBed.createComponent(Toast);
    const service = TestBed.inject(ToastService);
    const element: HTMLElement = fixture.nativeElement;

    service.success('Chamado criado com sucesso.');
    service.error('Chamado não encontrado.');
    await fixture.whenStable();

    expect(element.querySelector('[role="status"]')?.textContent).toContain('Chamado criado com sucesso.');
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('Chamado não encontrado.');
    element.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await fixture.whenStable();
    expect(element.querySelector('[role="alert"]')).toBeNull();
    expect(element.querySelector('[role="status"]')).not.toBeNull();
  });

  it('automatically dismisses notifications and cancels their timers when dismissed', () => {
    vi.useFakeTimers();
    try {
      const service = TestBed.inject(ToastService);
      service.success('Sucesso');
      service.error('Erro');
      vi.advanceTimersByTime(5000);
      expect(service.toasts().map((toast) => toast.message)).toEqual(['Erro']);
      vi.advanceTimersByTime(3000);
      expect(service.toasts()).toEqual([]);

      service.info('Informação');
      service.dismiss(service.toasts()[0].id);
      vi.advanceTimersByTime(5000);
      expect(service.toasts()).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });
});
