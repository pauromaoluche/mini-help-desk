import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TicketSummaryResponse } from '../../../models/response/ticket-summary-response';

@Component({
  imports: [NgClass, RouterLink],
  selector: 'tr[app-ticket-item]',
  templateUrl: './ticket-item.html',
})
export class TicketItem {
  @Input({ required: true }) ticket!: TicketSummaryResponse;
  @Output() preview = new EventEmitter<TicketSummaryResponse>();

  protected readonly priorities = ['Low', 'Medium', 'High', 'Critical'];
  protected readonly statuses = ['Backlog', 'UserBacklog', 'Paused', 'InProgress', 'Resolved', 'Closed'];
  protected readonly categories = ['Bug', 'Feature', 'Improvement', 'Maintenance'];
}
