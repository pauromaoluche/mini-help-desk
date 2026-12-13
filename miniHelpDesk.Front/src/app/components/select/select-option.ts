import { Component, Input, TemplateRef, ViewChild } from '@angular/core';

@Component({
  selector: 'app-option',
  template: '<ng-template #content><ng-content /></ng-template>',
})
export class SelectOption {
  @Input({ required: true }) value: unknown;
  @ViewChild('content', { static: true }) content!: TemplateRef<unknown>;
}
