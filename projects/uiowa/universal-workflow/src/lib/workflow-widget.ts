import { ChangeDetectionStrategy, Component, input, OnInit } from '@angular/core';
import { WorkflowService } from './workflow.service';

declare global {
  interface Window {
    /**
     * Global WorkflowWidget object
     * https://docs.ais.its.uiowa.edu/workflow/widget.html
     */
    WorkflowWidget: {
      package_id: number;
      client_id: string;
    };
  }
}

@Component({
  selector: 'workflow-widget',
  imports: [],
  template: `<div id="widgetContainer"></div>`,
  styles: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkflowWidget implements OnInit {
  packageId = input<number>(0);

  constructor(private readonly svc: WorkflowService) {}

  ngOnInit(): void {
    this.svc.getWorkflowWidgetConfig().subscribe((c) => {
      window.WorkflowWidget = {
        package_id: this.packageId(),
        client_id: c.clientId,
      };
      this.svc.lazyLoadWorkflowWidget().subscribe();
    });
  }
}
