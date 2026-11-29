import { Component } from '@angular/core';
import { Container } from '../../../components/container/container';
import { Modal } from '../../../components/modal/modal';

@Component({
  imports: [Container, Modal],
  selector: 'app-ticket-edit',
  templateUrl: './ticket-edit.html',
})
export class TicketEdit {}
