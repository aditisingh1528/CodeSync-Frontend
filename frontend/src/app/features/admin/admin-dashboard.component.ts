import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6 h-screen overflow-y-auto bg-bg text-text">
      <h1 class="text-2xl font-bold mb-6">Admin Dashboard</h1>

      <div class="grid grid-cols-2 gap-4 mb-8">
        <div class="card p-4">
          <h2 class="text-lg font-semibold text-muted mb-2">Total Users</h2>
          <div class="text-3xl font-mono text-accent">{{ analytics?.totalUsers || 0 }}</div>
        </div>
        <div class="card p-4">
          <h2 class="text-lg font-semibold text-muted mb-2">Active Sessions</h2>
          <div class="text-3xl font-mono text-green">{{ analytics?.activeSessions || 0 }}</div>
        </div>
      </div>

      <h2 class="text-xl font-bold mb-4 mt-8 border-b border-border pb-2">Active Sessions</h2>
      <div class="table-container">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="bg-surface2 text-muted uppercase">
              <th class="p-3">User</th>
              <th class="p-3">Created</th>
              <th class="p-3">Last Active</th>
              <th class="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let s of sessions" class="border-b border-border hover:bg-surface2">
              <td class="p-3">{{ s.username }} (ID: {{ s.userId }})</td>
              <td class="p-3 text-mono text-muted">{{ s.createdAt | date:'short' }}</td>
              <td class="p-3 text-mono text-muted">{{ s.lastAccessedAt | date:'short' }}</td>
              <td class="p-3 text-right">
                <button class="btn btn-danger btn-sm" (click)="endSession(s.id)">End Session</button>
              </td>
            </tr>
            <tr *ngIf="sessions.length === 0">
              <td colspan="4" class="p-4 text-center text-muted">No active sessions</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 class="text-xl font-bold mb-4 mt-8 border-b border-border pb-2">User Management</h2>
      <div class="table-container">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="bg-surface2 text-muted uppercase">
              <th class="p-3">User</th>
              <th class="p-3">Email</th>
              <th class="p-3">Role</th>
              <th class="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let u of users" class="border-b border-border hover:bg-surface2">
              <td class="p-3">{{ u.username }} (ID: {{ u.id }})</td>
              <td class="p-3 text-muted">{{ u.email }}</td>
              <td class="p-3">
                <span class="px-2 py-1 bg-surface rounded text-xs" [ngClass]="{'text-accent': u.role === 'Admin'}">{{ u.role }}</span>
              </td>
              <td class="p-3 text-right gap-2 flex justify-end">
                <button class="btn btn-primary btn-sm" *ngIf="u.role !== 'Admin'" (click)="updateRole(u.id, 'Admin')">Make Admin</button>
                <button class="btn btn-ghost btn-sm" *ngIf="u.role === 'Admin'" (click)="updateRole(u.id, 'User')">Revoke Admin</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  analytics: any;
  sessions: any[] = [];
  users: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.http.get<any>(`${environment.apiUrl}/admin/analytics`).subscribe(res => this.analytics = res);
    this.http.get<any[]>(`${environment.apiUrl}/admin/sessions`).subscribe(res => this.sessions = res);
    this.http.get<any>(`${environment.apiUrl}/admin/users`).subscribe(res => this.users = res.users);
  }

  endSession(id: number) {
    if (!confirm('End this session?')) return;
    this.http.post(`${environment.apiUrl}/admin/sessions/${id}/end`, {}).subscribe(() => this.loadData());
  }

  updateRole(userId: number, role: string) {
    if (!confirm(`Change role to ${role}?`)) return;
    this.http.post(`${environment.apiUrl}/admin/update-role`, { userId, role }).subscribe(() => this.loadData());
  }
}
