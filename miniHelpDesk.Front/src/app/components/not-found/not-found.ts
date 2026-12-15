import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Button } from '../button/button';

@Component({
  imports: [Button],
  selector: 'app-not-found',
  templateUrl: './not-found.html',
})
export class NotFound {
  @Input() title = 'Não encontrado';
  @Input() description = 'Não foi possível encontrar o que você procura.';
  @Input() actionLabel = '';
  @Output() action = new EventEmitter<void>();
}
