import { JsonPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, finalize, switchMap, throwError } from 'rxjs';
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
        } @else if (error()) {
          <div class="uw-routing-history-error" role="alert">{{ error() }}</div>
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
        font-family: sans-serif;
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
      .uw-routing-history-error {
        color: #a01916;
        background: #f2dede;
        border: 1px solid #ebccd1;
        border-radius: 4px;
        padding: 0.75rem 1rem;
        font-family: sans-serif;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UwRoutingHistory implements OnInit {
  /** Read once during initialization; keep this input unchanged while the component is mounted. */
  readonly packageId = input<number>(0);
  loading = signal(true);
  history = signal<unknown>(null);
  error = signal<string | null>(null);

  private readonly destroyRef = inject(DestroyRef);
  private readonly svc = inject(WorkflowService);

  ngOnInit(): void {
    const packageId = this.packageId();
    if (!Number.isSafeInteger(packageId) || packageId <= 0) {
      this.loading.set(false);
      this.error.set('A valid workflow package ID is required.');
      return;
    }

    this.svc
      .lazyLoadHistoryWidget()
      .pipe(
        switchMap((loaded) =>
          loaded
            ? this.svc.getPackageRoutingHistory(packageId)
            : throwError(() => new Error('The routing history widget failed to load.')),
        ),
        catchError(() => {
          this.error.set('Unable to load the workflow routing history.');
          return EMPTY;
        }),
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((history) => this.history.set(history));
  }
}
