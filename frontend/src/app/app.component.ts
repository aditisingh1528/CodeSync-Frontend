import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/services/auth.service';
import { NotificationService } from './core/services/notification.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    <div class="app-shell">
      <nav class="sidebar" *ngIf="auth.isLoggedIn()">
        <div class="logo">
          <span class="logo-icon">⬡</span>
          <span class="logo-text" style="background: linear-gradient(135deg, var(--accent), var(--accent2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">CodeSync</span>
        </div>
        
        <div class="nav-links mt-4">
          <div class="nav-section-title" style="padding: 0 16px; font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Main Menu</div>
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📊</span><span>Dashboard</span>
          </a>
          <a routerLink="/explore" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">🌍</span><span>Explore</span>
          </a>
          
          <div class="nav-section-title" style="padding: 0 16px; font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; margin-top: 16px; margin-bottom: 8px;">Workspace</div>
          <a routerLink="/executions" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">▶</span><span>Executions</span>
          </a>
          <a routerLink="/notifications" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">🔔</span>
            <span>Alerts</span>
            <span class="badge" *ngIf="notifService.unreadCount() > 0">{{ notifService.unreadCount() }}</span>
          </a>
          
          <div class="nav-section-title" *ngIf="auth.isAdmin()" style="padding: 0 16px; font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; margin-top: 16px; margin-bottom: 8px;">System</div>
          <a routerLink="/admin" routerLinkActive="active" class="nav-item" *ngIf="auth.isAdmin()">
            <span class="nav-icon">⚙️</span><span>Admin Panel</span>
          </a>
        </div>
        
        <div class="sidebar-footer">
          <div class="user-chip p-2 rounded-lg" style="background: var(--surface2); border: 1px solid var(--border);">
            <span class="user-avatar" style="background: linear-gradient(135deg, var(--accent), var(--accent2)); color: white;">{{ initials() }}</span>
            <div class="flex-col" style="flex: 1; min-width: 0; padding-right: 8px;">
              <span class="user-name" style="color: var(--text);">{{ auth.currentUser()?.username }}</span>
              <span style="font-size: 10px; color: var(--muted);" class="truncate">{{ auth.currentUser()?.role }}</span>
            </div>
            <button class="logout-btn" (click)="auth.logout()" title="Logout" style="border: none; background: transparent; padding: 4px;">
              <span style="font-size: 16px;">⎋</span>
            </button>
          </div>
        </div>
      </nav>
      <main class="main-content" [class.no-sidebar]="!auth.isLoggedIn()">
        <router-outlet />
      </main>
    </div>
  `
})
export class AppComponent implements OnInit {
  constructor(
    public auth: AuthService,
    public notifService: NotificationService
  ) {}

  ngOnInit() {
    if (this.auth.isLoggedIn()) {
      this.notifService.refreshCount();
    }
  }

  initials(): string {
    const u = this.auth.currentUser();
    return u?.username?.charAt(0).toUpperCase() ?? '?';
  }
}
