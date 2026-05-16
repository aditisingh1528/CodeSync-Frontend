import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProjectService } from '../../core/services/project.service';
import { CollaborationService } from '../../core/services/collaboration.service';
import { Project, ProjectMetrics } from '../../shared/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page animate-fade-in">
      <div class="page-header flex justify-between items-center mb-8">
        <div>
          <h1 class="text-3xl font-bold mb-1">Dashboard</h1>
          <p class="text-muted">Welcome back. Here's what's happening with your projects.</p>
        </div>
        <button class="btn btn-primary" (click)="showCreate = !showCreate">
          <span class="font-bold text-lg leading-none">+</span> New Project
        </button>
      </div>

      <!-- Metrics Grid -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10" *ngIf="metrics">
        <div class="card glass">
          <div class="flex items-center gap-3 mb-2">
            <div class="w-10 h-10 rounded-lg flex items-center justify-center bg-accent/20 text-accent text-xl">📁</div>
            <div class="text-muted font-semibold text-sm uppercase tracking-wider">Total Projects</div>
          </div>
          <div class="text-4xl font-bold">{{ metrics.totalProjects }}</div>
        </div>
        <div class="card glass">
          <div class="flex items-center gap-3 mb-2">
            <div class="w-10 h-10 rounded-lg flex items-center justify-center bg-green/20 text-green text-xl">🌍</div>
            <div class="text-muted font-semibold text-sm uppercase tracking-wider">Public Projects</div>
          </div>
          <div class="text-4xl font-bold">{{ metrics.publicProjects }}</div>
        </div>
        <div class="card glass">
          <div class="flex items-center gap-3 mb-2">
            <div class="w-10 h-10 rounded-lg flex items-center justify-center bg-yellow/20 text-yellow text-xl">⭐</div>
            <div class="text-muted font-semibold text-sm uppercase tracking-wider">Stars Received</div>
          </div>
          <div class="text-4xl font-bold">{{ metrics.totalStarsReceived }}</div>
        </div>
      </div>

      <!-- Create Project Form -->
      <div class="card glass mb-10 animate-fade-in" *ngIf="showCreate" style="border-color: var(--accent);">
        <h3 class="text-lg font-bold mb-4">Create New Project</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div class="form-group mb-0">
            <label class="form-label">Project Name</label>
            <input type="text" [(ngModel)]="newName" placeholder="e.g. awesome-app" />
          </div>
          <div class="form-group mb-0">
            <label class="form-label">Description</label>
            <input type="text" [(ngModel)]="newDesc" placeholder="What are you building?" />
          </div>
          <div class="form-group mb-0">
            <label class="form-label">Language</label>
            <select [(ngModel)]="newLanguage">
              <option value="Plain Text">Plain Text</option>
              <option value="JavaScript">JavaScript</option>
              <option value="TypeScript">TypeScript</option>
              <option value="Python">Python</option>
              <option value="C">C</option>
              <option value="C++">C++</option>
              <option value="C#">C#</option>
              <option value="Java">Java</option>
              <option value="Go">Go</option>
              <option value="Rust">Rust</option>
              <option value="HTML">HTML / CSS</option>
            </select>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">Visibility</label>
            <select [(ngModel)]="newVisibility">
              <option value="Private">🔒 Private</option>
              <option value="Public">🌍 Public</option>
            </select>
          </div>
        </div>
        <div class="flex gap-2 justify-end">
          <button class="btn btn-ghost" (click)="showCreate = false">Cancel</button>
          <button class="btn btn-primary" (click)="create()" [disabled]="creating">{{ creating ? 'Creating…' : 'Create Project' }}</button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Recent Projects -->
        <div class="lg:col-span-2">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-xl font-bold">Recent Projects</h2>
            <span class="text-sm text-muted">{{ projects.length }} projects</span>
          </div>

          <div class="loading-state" *ngIf="loading">
            <div class="spinner"></div>
          </div>

          <div class="empty-state card glass" *ngIf="!loading && projects.length === 0">
            <div class="text-5xl mb-4 opacity-50">📂</div>
            <div class="text-lg font-bold mb-2">No projects yet</div>
            <div class="text-muted text-sm">Create your first project to start coding.</div>
            <button class="btn btn-primary mt-6" (click)="showCreate = true">Create Project</button>
          </div>

          <div class="flex flex-col gap-4" *ngIf="!loading && projects.length > 0">
            <div class="card glass p-0 overflow-hidden interactive group relative" *ngFor="let p of projects" (click)="open(p)">
              <div class="flex items-center p-5 relative z-10">
                <div class="w-12 h-12 rounded-lg flex items-center justify-center mr-4 shrink-0 font-bold text-lg shadow-sm" [style.background]="getColor(p.id, 0.2)" [style.color]="getColor(p.id, 1)">
                  {{ p.name.charAt(0).toUpperCase() }}
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-1">
                    <h3 class="font-bold text-lg truncate group-hover:text-accent transition-colors">{{ p.name }}</h3>
                    <span class="text-xs px-2 py-0.5 rounded-full border border-border text-muted flex items-center gap-1">
                      <span *ngIf="p.visibility === 'Private'">🔒 Private</span>
                      <span *ngIf="p.visibility === 'Public'">🌍 Public</span>
                    </span>
                  </div>
                  <p class="text-muted text-sm truncate">{{ p.description || 'No description provided.' }}</p>
                </div>
                <div class="flex flex-col items-end gap-2 shrink-0 ml-4">
                  <div class="flex items-center gap-3 text-xs font-mono text-muted">
                    <span class="flex items-center gap-1" title="Language">
                      <span class="w-2 h-2 rounded-full" [style.background]="getLanguageColor(p.language)"></span>
                      {{ p.language }}
                    </span>
                    <span class="flex items-center gap-1" title="Stars"><span class="text-yellow">⭐</span> {{ p.starsCount || 0 }}</span>
                    <span class="flex items-center gap-1" title="Forks"><span>⑂</span> {{ p.forksCount || 0 }}</span>
                  </div>
                  <span class="text-xs text-muted">Updated {{ p.updatedAt | date:'MMM d' }}</span>
                </div>
              </div>
              <!-- Hover actions -->
              <div class="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-20 flex gap-2">
                 <button class="btn btn-danger btn-sm" (click)="deleteProject($event, p)" title="Delete Project">✕</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Collaboration Sessions -->
        <div class="lg:col-span-1">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-xl font-bold flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-green animate-pulse"></span>
              Live Sessions
            </h2>
          </div>

          <div class="card glass" *ngIf="!sessionsLoading && sessions.length === 0">
             <div class="text-center py-8">
               <div class="text-3xl mb-3 opacity-50">👥</div>
               <div class="text-sm font-semibold mb-1">No active sessions</div>
               <div class="text-xs text-muted">You are not participating in any live sessions.</div>
             </div>
          </div>

          <div class="flex flex-col gap-3" *ngIf="!sessionsLoading && sessions.length > 0">
            <div class="card glass p-4 interactive relative overflow-hidden" *ngFor="let s of sessions">
               <div class="absolute top-0 left-0 w-1 h-full bg-green"></div>
               <div class="pl-2">
                 <h4 class="font-bold text-sm mb-1 text-white">Session {{ s.sessionId.substring(0,8) }}</h4>
                 <div class="flex items-center justify-between text-xs text-muted mt-2">
                   <div class="flex -space-x-1">
                     <div class="w-5 h-5 rounded-full bg-accent flex items-center justify-center text-[10px] text-white border border-surface z-10">O</div>
                     <div class="w-5 h-5 rounded-full bg-surface2 flex items-center justify-center text-[10px] border border-surface z-0" *ngIf="s.participants.length > 0">+{{ s.participants.length }}</div>
                   </div>
                   <button class="text-accent hover:text-accent-hover font-semibold" (click)="joinSession(s.sessionId)">Join Session</button>
                 </div>
               </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .spinner {
      width: 32px; height: 32px; margin: 0 auto;
      border: 2px solid var(--border); border-top-color: var(--accent);
      border-radius: 50%; animation: spin .7s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .empty-state { text-align: center; padding: 60px 20px; }
    .bg-accent\\/20 { background-color: rgba(59, 130, 246, 0.2); }
    .bg-green\\/20 { background-color: rgba(16, 185, 129, 0.2); }
    .bg-yellow\\/20 { background-color: rgba(245, 158, 11, 0.2); }
    .group:hover .group-hover\\:opacity-100 { opacity: 1; }
    .group:hover .group-hover\\:text-accent { color: var(--accent); }
    .transition-colors { transition-property: color, background-color, border-color, text-decoration-color, fill, stroke; transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); transition-duration: 150ms; }
    .transition-opacity { transition-property: opacity; transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); transition-duration: 150ms; }
    .-space-x-1 > :not([hidden]) ~ :not([hidden]) { margin-left: -0.25rem; }
    .text-\\[10px\\] { font-size: 10px; }
  `]
})
export class DashboardComponent implements OnInit {
  projects: Project[] = [];
  metrics: ProjectMetrics | null = null;
  sessions: any[] = [];

  loading = true;
  sessionsLoading = true;
  showCreate = false;
  
  newName = '';
  newDesc = '';
  newLanguage = 'Plain Text';
  newVisibility = 'Private';
  creating = false;

  private palette = ['#3b82f6','#8b5cf6','#10b981','#f59e0b','#ef4444','#f97316','#06b6d4'];

  constructor(
    private ps: ProjectService, 
    private cs: CollaborationService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading = true;
    this.ps.getAll().subscribe({
      next:  res => { this.projects = res.projects; this.loading = false; },
      error: ()  => { this.loading = false; }
    });

    this.ps.getMetrics().subscribe({
      next: res => { this.metrics = res.metrics; },
      error: () => {}
    });

    this.cs.getMySessions().subscribe({
      next: res => { this.sessions = res.sessions; this.sessionsLoading = false; },
      error: () => { this.sessionsLoading = false; }
    });
  }

  create() {
    if (!this.newName.trim()) return;
    this.creating = true;
    this.ps.create(this.newName.trim(), this.newDesc.trim(), this.newLanguage, this.newVisibility).subscribe({
      next: res => {
        this.projects.unshift(res.project);
        if (this.metrics) {
          this.metrics.totalProjects++;
          if (this.newVisibility === 'Public') this.metrics.publicProjects++;
        }
        this.newName = ''; this.newDesc = ''; this.newLanguage = 'Plain Text'; this.newVisibility = 'Private';
        this.showCreate = false; this.creating = false;
      },
      error: () => { this.creating = false; }
    });
  }

  open(p: Project) { this.router.navigate(['/project', p.id]); }

  deleteProject(e: Event, p: Project) {
    e.stopPropagation();
    if (!confirm(`Are you sure you want to delete "${p.name}"? This action cannot be undone.`)) return;
    this.ps.delete(p.id).subscribe(() => {
      this.projects = this.projects.filter(x => x.id !== p.id);
      if (this.metrics) {
        this.metrics.totalProjects = Math.max(0, this.metrics.totalProjects - 1);
        if (p.visibility === 'Public') this.metrics.publicProjects = Math.max(0, this.metrics.publicProjects - 1);
      }
    });
  }

  joinSession(sessionId: string) {
    // In a real app, you might need to know the projectId to route to the editor
    // If the session has it, we can navigate
    // We'll just alert for now, or if we have projectId we navigate:
    const session = this.sessions.find(s => s.sessionId === sessionId);
    if (session && session.projectId) {
      this.router.navigate(['/project', session.projectId], { queryParams: { session: sessionId } });
    }
  }

  getColor(id: number, opacity: number): string {
    const hex = this.palette[id % this.palette.length];
    if (opacity === 1) return hex;
    // Simple hex to rgba
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }

  getLanguageColor(lang: string): string {
    const colors: {[key:string]:string} = {
      'JavaScript': '#f7df1e',
      'TypeScript': '#3178c6',
      'Python': '#3572A5',
      'HTML': '#e34c26',
      'CSS': '#563d7c',
      'C#': '#178600',
      'Plain Text': '#a1a1aa'
    };
    return colors[lang] || colors['Plain Text'];
  }
}
