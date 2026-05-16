import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../core/services/notification.service';
import { Notification } from '../../shared/models/models';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <div class="page-title">Notifications</div>
          <div class="text-muted" style="font-size:12px;margin-top:4px;">
            {{ unread }} unread of {{ notifications.length }}
          </div>
        </div>
        <div class="flex gap-2">
          <button class="btn btn-ghost btn-sm" (click)="load()">↻ Refresh</button>
        </div>
      </div>

      <div class="loading-state" *ngIf="loading">
        <div class="spinner"></div>
      </div>

      <div class="empty-state" *ngIf="!loading && notifications.length === 0">
        <div class="empty-icon">◉</div>
        <div>All caught up</div>
        <div class="text-muted" style="font-size:12px;margin-top:4px;">No notifications</div>
      </div>

      <div class="notif-list" *ngIf="!loading && notifications.length > 0">
        <div class="notif-item" *ngFor="let n of notifications" [class.unread]="!n.isRead">
          <div class="notif-dot" *ngIf="!n.isRead"></div>
          <div class="notif-body">
            <div class="notif-title">{{ n.title }}</div>
            <div class="notif-msg text-muted">{{ n.message }}</div>
            <div class="notif-time text-muted text-mono">{{ n.createdAt | date:'MMM d, HH:mm' }}</div>
          </div>
          <button class="btn btn-ghost btn-sm" *ngIf="!n.isRead" (click)="markRead(n)">Mark read</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .notif-list { display: flex; flex-direction: column; gap: 2px; }
    .notif-item {
      display: flex; align-items: flex-start; gap: 14px;
      padding: 16px 20px;
      background: var(--surface); border: 1px solid var(--border); border-radius: 10px;
      margin-bottom: 8px; transition: border-color .15s;
      &.unread { border-left: 3px solid var(--accent); background: rgba(79,156,249,.04); }
    }
    .notif-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: var(--accent); flex-shrink: 0; margin-top: 5px;
    }
    .notif-body { flex: 1; min-width: 0; }
    .notif-title { font-size: 13px; font-weight: 700; margin-bottom: 4px; }
    .notif-msg   { font-size: 12px; margin-bottom: 6px; }
    .notif-time  { font-size: 10px; }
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
export class NotificationsComponent implements OnInit {
  notifications: Notification[] = [];
  loading = true;

  get unread() { return this.notifications.filter(n => !n.isRead).length; }

  constructor(private notifService: NotificationService) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.notifService.getAll().subscribe({
      next: res => {
        this.notifications = res.data.sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.loading = false;
        this.notifService.unreadCount.set(this.unread);
      },
      error: () => { this.loading = false; }
    });
  }

  markRead(n: Notification) {
    this.notifService.markRead(n.id).subscribe(() => {
      n.isRead = true;
      this.notifService.unreadCount.set(this.unread);
    });
  }
}
