import { HttpErrorResponse } from '@angular/common/http';
import { apiErrorMessage } from './api-response';

describe('apiErrorMessage', () => {
  it('uses the .NET message and provides fallbacks for network and unknown errors', () => {
    const fallback = 'Não foi possível concluir a operação.';
    expect(apiErrorMessage(new HttpErrorResponse({ status: 400, error: {
      success: false, message: 'O chamado já está atribuído.', code: 'ticket_already_assigned', data: null,
    } }), fallback)).toBe('O chamado já está atribuído.');
    expect(apiErrorMessage(new HttpErrorResponse({ status: 0, error: new ProgressEvent('error') }), fallback)).toContain('Não foi possível conectar');
    expect(apiErrorMessage(new HttpErrorResponse({ status: 500, error: { message: ' ' } }), fallback)).toBe(fallback);
    expect(apiErrorMessage(new HttpErrorResponse({ status: 500, error: 'Internal Server Error' }), fallback)).toBe(fallback);
  });
});
