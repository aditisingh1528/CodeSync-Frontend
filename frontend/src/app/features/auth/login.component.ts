import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, CommonModule],
  template: `
    <div class="auth-page flex min-h-screen">
      <!-- Left side: Branding -->
      <div class="auth-brand hidden md:flex flex-col justify-center p-12 w-1/2 relative overflow-hidden">
        <div class="absolute inset-0 bg-gradient-to-br from-accent/20 to-accent2/20 blur-3xl opacity-50"></div>
        <div class="relative z-10 max-w-md mx-auto">
          <div class="flex items-center gap-3 mb-8">
            <span class="text-4xl text-accent">⬡</span>
            <span class="text-3xl font-bold text-white tracking-wide">CodeSync</span>
          </div>
          <h1 class="text-4xl font-bold text-white mb-6 leading-tight">Build the future,<br/>together.</h1>
          <p class="text-lg text-muted mb-12 leading-relaxed">
            Join thousands of developers collaborating in real-time, executing code securely, and managing projects effortlessly.
          </p>
          <div class="flex items-center gap-4 text-sm font-medium text-muted">
            <div class="flex -space-x-2">
              <div class="w-8 h-8 rounded-full border-2 border-surface bg-accent flex items-center justify-center text-white font-bold text-xs">J</div>
              <div class="w-8 h-8 rounded-full border-2 border-surface bg-green flex items-center justify-center text-white font-bold text-xs">A</div>
              <div class="w-8 h-8 rounded-full border-2 border-surface bg-yellow flex items-center justify-center text-white font-bold text-xs">S</div>
            </div>
            <span>+2,000 developers online</span>
          </div>
        </div>
      </div>

      <!-- Right side: Form -->
      <div class="auth-form-container flex flex-col justify-center items-center p-8 w-full md:w-1/2 bg-surface">
        <div class="w-full max-w-sm">
          <!-- Mobile logo -->
          <div class="flex md:hidden items-center justify-center gap-2 mb-8">
            <span class="text-3xl text-accent">⬡</span>
            <span class="text-2xl font-bold text-white">CodeSync</span>
          </div>

          <h2 class="text-2xl font-bold text-white mb-2 text-center md:text-left">Welcome back</h2>
          <p class="text-muted text-sm mb-8 text-center md:text-left">Sign in to your account to continue</p>

          <div class="flex gap-4 mb-6">
            <button class="btn btn-ghost flex-1 justify-center py-2">
              <span class="font-bold">G</span> Google
            </button>
            <button class="btn btn-ghost flex-1 justify-center py-2">
              <span class="font-bold">GH</span> GitHub
            </button>
          </div>

          <div class="flex items-center gap-4 mb-6">
            <div class="flex-1 h-px bg-border"></div>
            <span class="text-xs text-muted font-medium uppercase tracking-wider">Or continue with</span>
            <div class="flex-1 h-px bg-border"></div>
          </div>

          <div class="form-group mb-4">
            <label class="form-label text-xs">Email address</label>
            <input type="email" [(ngModel)]="email" placeholder="you@example.com" class="w-full bg-surface2 border-border focus:border-accent rounded-lg px-4 py-2 text-white" />
          </div>

          <div class="form-group mb-6 relative">
            <div class="flex justify-between items-center mb-1">
              <label class="form-label text-xs mb-0">Password</label>
              <a href="#" class="text-xs text-accent hover:underline">Forgot?</a>
            </div>
            <div class="relative">
              <input [type]="showPassword ? 'text' : 'password'" [(ngModel)]="password" placeholder="••••••••" (keyup.enter)="login()" class="w-full bg-surface2 border-border focus:border-accent rounded-lg px-4 py-2 pr-10 text-white" />
              <button (click)="showPassword = !showPassword" class="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white text-xs font-mono">
                {{ showPassword ? 'HIDE' : 'SHOW' }}
              </button>
            </div>
          </div>

          <div class="auth-error bg-red-500/10 border border-red-500/30 text-red-500 rounded-lg p-3 text-sm mb-6" *ngIf="error">
            {{ error }}
          </div>

          <button class="btn btn-primary w-full py-3 mb-6" (click)="login()" [disabled]="loading">
            {{ loading ? 'Signing in…' : 'Sign in to CodeSync' }}
          </button>

          <p class="text-center text-sm text-muted">
            Don't have an account? <a routerLink="/register" class="text-accent hover:underline font-medium">Create one</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .min-h-screen { min-height: 100vh; }
    .w-full { width: 100%; }
    .max-w-sm { max-width: 24rem; }
    .max-w-md { max-width: 28rem; }
    .flex-1 { flex: 1 1 0%; }
    .flex-col { flex-direction: column; }
    .hidden { display: none; }
    .relative { position: relative; }
    .absolute { position: absolute; }
    .inset-0 { top: 0; right: 0; bottom: 0; left: 0; }
    .overflow-hidden { overflow: hidden; }
    .z-10 { z-index: 10; }
    .mx-auto { margin-left: auto; margin-right: auto; }
    .w-8 { width: 2rem; }
    .h-8 { height: 2rem; }
    .w-1\\/2 { width: 50%; }
    .h-px { height: 1px; }
    .bg-border { background-color: var(--border); }
    .bg-surface { background-color: var(--surface); }
    .bg-surface2 { background-color: var(--surface2); }
    .bg-accent { background-color: var(--accent); }
    .bg-green { background-color: var(--green); }
    .bg-yellow { background-color: var(--yellow); }
    .text-white { color: #fff; }
    .text-accent { color: var(--accent); }
    .text-xs { font-size: 0.75rem; line-height: 1rem; }
    .text-sm { font-size: 0.875rem; line-height: 1.25rem; }
    .text-lg { font-size: 1.125rem; line-height: 1.75rem; }
    .text-2xl { font-size: 1.5rem; line-height: 2rem; }
    .text-3xl { font-size: 1.875rem; line-height: 2.25rem; }
    .text-4xl { font-size: 2.25rem; line-height: 2.5rem; }
    .font-bold { font-weight: 700; }
    .font-medium { font-weight: 500; }
    .tracking-wide { letter-spacing: 0.025em; }
    .tracking-wider { letter-spacing: 0.05em; }
    .uppercase { text-transform: uppercase; }
    .leading-tight { line-height: 1.25; }
    .leading-relaxed { line-height: 1.625; }
    .rounded-full { border-radius: 9999px; }
    .rounded-lg { border-radius: 0.5rem; }
    .border-2 { border-width: 2px; }
    .border-surface { border-color: var(--surface); }
    .border-border { border: 1px solid var(--border); }
    .-space-x-2 > :not([hidden]) ~ :not([hidden]) { margin-left: -0.5rem; }
    .p-3 { padding: 0.75rem; }
    .p-8 { padding: 2rem; }
    .p-12 { padding: 3rem; }
    .px-4 { padding-left: 1rem; padding-right: 1rem; }
    .py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
    .py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }
    .pr-10 { padding-right: 2.5rem; }
    .mb-0 { margin-bottom: 0; }
    .mb-1 { margin-bottom: 0.25rem; }
    .mb-2 { margin-bottom: 0.5rem; }
    .mb-4 { margin-bottom: 1rem; }
    .mb-6 { margin-bottom: 1.5rem; }
    .mb-8 { margin-bottom: 2rem; }
    .mb-12 { margin-bottom: 3rem; }
    .right-3 { right: 0.75rem; }
    .top-1\\/2 { top: 50%; }
    .-translate-y-1\\/2 { transform: translateY(-50%); }
    .hover\\:underline:hover { text-decoration: underline; }
    .hover\\:text-white:hover { color: #fff; }
    .focus\\:border-accent:focus { border-color: var(--accent); }
    .blur-3xl { filter: blur(64px); }
    .opacity-50 { opacity: 0.5; }
    .bg-gradient-to-br { background-image: linear-gradient(to bottom right, var(--tw-gradient-stops)); }
    .from-accent\\/20 { --tw-gradient-from: rgba(59, 130, 246, 0.2); --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to, rgba(59, 130, 246, 0)); }
    .to-accent2\\/20 { --tw-gradient-to: rgba(139, 92, 246, 0.2); }
    .bg-red-500\\/10 { background-color: rgba(239, 68, 68, 0.1); }
    .border-red-500\\/30 { border-color: rgba(239, 68, 68, 0.3); }
    .text-red-500 { color: rgb(239, 68, 68); }
    
    @media (min-width: 768px) {
      .md\\:flex { display: flex; }
      .md\\:hidden { display: none; }
      .md\\:w-1\\/2 { width: 50%; }
      .md\\:text-left { text-align: left; }
    }
  `]
})
export class LoginComponent {
  email    = '';
  password = '';
  showPassword = false;
  loading  = false;
  error    = '';

  constructor(private auth: AuthService, private router: Router) {}

  login() {
    if (!this.email || !this.password) { this.error = 'Email and password required.'; return; }
    this.loading = true;
    this.error   = '';
    this.auth.login(this.email, this.password).subscribe({
      next:  () => this.router.navigate(['/dashboard']),
      error: err => {
        this.loading = false;
        this.error   = err.error?.message ?? 'Login failed. Check credentials.';
      }
    });
  }
}
