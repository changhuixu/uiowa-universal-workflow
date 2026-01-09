import { JsonPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { finalize } from 'rxjs';
import { WorkflowService } from './workflow.service';

@Component({
  selector: 'uw-routing-history',
  imports: [JsonPipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="uw-panel">
      <div class="uw-panel-heading">
        <div>Workflow Routing History</div>
        <div>Package ID #{{ packageId() }}</div>
      </div>
      <div class="uw-panel-body">
        @if (loading()) {
          <div style="height: 20rem" class="uw-placeholder"></div>
        } @else {
          <routing-history [attr.history]="history() | json" />
        }
      </div>
    </div>
  `,
  styles: [
    `
      .uw-panel {
        background-color: #fff;
        border: 1px solid #ddd;
        border-radius: 4px;
      }
      .uw-panel-heading {
        background: #fff4ad;
        padding: 0.75rem 1rem;
        border-bottom: 1px solid #ddd;
        display: flex;
        justify-content: space-between;
        font-family: 'Segoe UI', 'Roboto', Arial, Helvetica, sans-serif;
        font-weight: 600;
      }
      .uw-panel-body {
        padding: 1rem;
      }
    `,
    `
      .uw-placeholder {
        position: relative;
        overflow: hidden;
        height: 100%;
      }
      .uw-placeholder::before {
        content: '';
        display: block;
        position: absolute;
        left: -200px;
        top: 0;
        height: 100%;
        width: 200px;
        background: linear-gradient(to right, transparent 0%, #f8f8f8 30%, transparent 100%);
        animation: load 1s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      }
      @keyframes load {
        from {
          left: -200px;
        }
        to {
          left: 100%;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UwRoutingHistory implements OnInit {
  packageId = input<number>(0);
  loading = signal(true);
  history = signal('');

  constructor(private readonly svc: WorkflowService) {}

  ngOnInit(): void {
    this.svc.lazyLoadHistoryWidget().subscribe((_) => {
      this.svc
        .getPackageRoutingHistory(this.packageId() || 0)
        .pipe(finalize(() => this.loading.set(false)))
        .subscribe((x) => this.history.set(x));
    });
  }
}
