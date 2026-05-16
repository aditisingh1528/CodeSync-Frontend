import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExecutionService } from '../../core/services/execution.service';
import { ExecutionJob } from '../../shared/models/models';

@Component({
  selector: 'app-execution-history',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-title">Execution History</div>
          <div class="text-muted" style="font-size:12px;margin-top:4px;">{{ jobs.length }} total runs</div>
        </div>
        <button class="btn btn-ghost btn-sm" (click)="load()">↻ Refresh</button>
      </div>

      <div class="loading-state" *ngIf="loading">
        <div class="spinner"></div>
      </div>

      <div class="empty-state" *ngIf="!loading && jobs.length === 0">
        <div class="empty-icon">▶</div>
        <div>No executions yet</div>
        <div class="text-muted" style="font-size:12px;margin-top:4px;">Open a file in a project and hit Run</div>
      </div>

      <div class="job-list" *ngIf="!loading && jobs.length > 0">
        <div class="job-card card" *ngFor="let j of jobs" (click)="toggle(j)">
          <div class="job-header">
            <span class="lang-badge">{{ j.language }}</span>
            <span class="status" [class]="'status-' + j.status">{{ j.status }}</span>
            <span class="text-muted text-mono" style="font-size:11px;margin-left:auto;">
              {{ j.createdAt | date:'MMM d, HH:mm:ss' }}
            </span>
          </div>
          <pre class="job-code">{{ j.code | slice:0:160 }}{{ (j.code.length > 160) ? '…' : '' }}</pre>
          <div class="job-output" *ngIf="expanded[j.id]">
            <div class="output-section" *ngIf="j.output">
              <div class="output-label">stdout</div>
              <pre class="output-pre green">{{ j.output }}</pre>
            </div>
            <div class="output-section" *ngIf="j.errorOutput">
              <div class="output-label">stderr</div>
              <pre class="output-pre red">{{ j.errorOutput }}</pre>
            </div>
            <div class="text-muted" style="font-size:11px;padding-top:6px;" *ngIf="!j.output && !j.errorOutput">
              No output recorded
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .job-list { display: flex; flex-direction: column; gap: 12px; }
    .job-card { cursor: pointer; transition: border-color .15s; &:hover { border-color: var(--accent); } }
    .job-header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
    .lang-badge {
      background: var(--surface2); border: 1px solid var(--border);
      padding: 2px 8px; border-radius: 6px; font-size: 11px; font-family: var(--mono); font-weight: 600;
    }
    .job-code {
      font-family: var(--mono); font-size: 11px; color: var(--muted);
      white-space: pre-wrap; word-break: break-all; line-height: 1.6;
    }
    .job-output { margin-top: 14px; border-top: 1px solid var(--border); padding-top: 14px; }
    .output-section { margin-bottom: 10px; }
    .output-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .5px; color: var(--muted); margin-bottom: 6px; }
    .output-pre {
      font-family: var(--mono); font-size: 11px; white-space: pre-wrap;
      background: var(--surface2); padding: 10px; border-radius: 6px; line-height: 1.6;
      &.green { color: var(--green); }
      &.red   { color: var(--red); }
    }
    .loading-state { display: flex; justify-content: center; padding: 60px; }
    .spinner {
      width: 32px; height: 32px;
      border: 2px solid var(--border); border-top-color: var(--accent);
      border-radius: 50%; animation: spin .7s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .empty-state { text-align: center; padding: 80px 20px; font-size: 15px; font-weight: 600; }
    .empty-icon  { font-size: 40px; color: var(--border); margin-bottom: 16px; }
  `]
})
export class ExecutionHistoryComponent implements OnInit {
  jobs: ExecutionJob[] = [];
  loading = true;
  expanded: Record<number, boolean> = {};

  constructor(private execService: ExecutionService) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.execService.getHistory().subscribe({
      next: res => { this.jobs = res.jobs; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  toggle(j: ExecutionJob) {
    this.expanded[j.id] = !this.expanded[j.id];
  }
}
