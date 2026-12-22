import { Component, Input } from '@angular/core';

export interface BreadcrumbItem {
  label: string;
  url: string;
}

@Component({
  imports: [],
  selector: 'app-page-header',
  templateUrl: './page-header.html',
})
export class PageHeader {
  @Input() title = 'Dashboard';
  @Input() subtitle = 'Acompanhe os tickets e o andamento dos atendimentos.';
  @Input() breadcrumb: BreadcrumbItem[] = [];
}
