import { Container } from '../../../components/container/container';
import { Component } from '@angular/core';
import { PageHeader } from '../../../components/page-header/page-header';

@Component({
  imports: [Container, PageHeader],
  selector: 'app-ticket-create',
  templateUrl: './ticket-create.html',
})
export class TicketCreate {}
