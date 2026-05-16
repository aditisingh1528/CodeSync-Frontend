import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink, CommonModule],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-logo"><span>⬡</span> CodeSync</div>
        <h2 class="auth-title">Create account</h2>
        <p class="auth-sub">Start coding collaboratively</p>

        <div class="form-group">
          <label class="form-label">Username</label>
          <input type="text" [(ngModel)]="username" placeholder="yourname" />
        </div>
        <div class="form-group">
          <label class="form-label">Email</label>
          <input type="email" [(ngModel)]="email" placeholder="you@example.com" />
        </div>
        <div class="form-group">
          <label class="form-label">Password</label>
          <input type="password" [(ngModel)]="password" placeholder="min 6 characters" (keyup.enter)="register()" />
        </div>

        <div class="auth-error" *ngIf="error">{{ error }}</div>
        <div class="auth-success" *ngIf="success">Account created! <a routerLink="/login">Sign in</a></div>

        <button class="btn btn-primary auth-submit" (click)="register()" [disabled]="loading || !!success">
          {{ loading ? 'Creating…' : 'Create account' }}
        </button>
        <p class="auth-footer">Have an account? <a routerLink="/login">Sign in</a></p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh; display: flex; align-items: center;
      justify-content: center; background: var(--bg);
      background-image: radial-gradient(ellipse at 70% 20%, rgba(124,92,252,.06) 0%, transparent 60%);
    }
    .auth-card {
      width: 100%; max-width: 380px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 16px; padding: 36px;
    }
    .auth-logo { display: flex; align-items: center; gap: 8px; font-size: 18px; font-weight: 700; color: var(--accent2); margin-bottom: 28px; }
    .auth-title { font-size: 20px; font-weight: 700; margin-bottom: 6px; }
    .auth-sub   { color: var(--muted); font-size: 13px; margin-bottom: 28px; }
    .auth-error { background: rgba(255,92,92,.1); border: 1px solid rgba(255,92,92,.3); color: var(--red); border-radius: 8px; padding: 10px 14px; font-size: 12px; margin-bottom: 14px; }
    .auth-success { background: rgba(61,214,140,.1); border: 1px solid rgba(61,214,140,.3); color: var(--green); border-radius: 8px; padding: 10px 14px; font-size: 12px; margin-bottom: 14px; }
    .auth-success a { color: var(--green); font-weight: 600; }
    .auth-submit { width: 100%; justify-content: center; padding: 12px; font-size: 14px; margin-top: 4px; }
    .auth-footer { text-align: center; margin-top: 20px; color: var(--muted); font-size: 12px; }
    .auth-footer a { color: var(--accent); font-weight: 600; }
  `]
})
export class RegisterComponent {
  username = '';
  email    = '';
  password = '';
  loading  = false;
  error    = '';
  success  = false;

  constructor(private auth: AuthService, private router: Router) {}

  register() {
    if (!this.username || !this.email || !this.password) { this.error = 'All fields required.'; return; }
    this.loading = true;
    this.error   = '';
    this.auth.register(this.username, this.email, this.password).subscribe({
      next:  () => { this.loading = false; this.success = true; },
      error: err => { this.loading = false; this.error = err.error?.message ?? 'Registration failed.'; }
    });
  }
}
