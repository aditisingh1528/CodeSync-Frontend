import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProjectService } from '../../core/services/project.service';
import { Project } from '../../shared/models/models';

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page animate-fade-in">
      <div class="page-header flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 class="text-3xl font-bold mb-1">Explore</h1>
          <p class="text-muted">Discover and contribute to public projects.</p>
        </div>
      </div>

      <!-- Filters & Search -->
      <div class="card glass mb-8 flex flex-col md:flex-row gap-4 p-4">
        <div class="flex-1">
          <div class="relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-muted">🔍</span>
            <input type="text" [(ngModel)]="searchQuery" (keyup.enter)="loadProjects()" placeholder="Search projects by name or description..." class="w-full pl-10 bg-surface2 border-border focus:border-accent" />
          </div>
        </div>
        <div class="flex gap-4">
          <select [(ngModel)]="languageFilter" (change)="loadProjects()" class="w-auto bg-surface2 border-border focus:border-accent">
            <option value="">All Languages</option>
            <option value="JavaScript">JavaScript</option>
            <option value="TypeScript">TypeScript</option>
            <option value="Python">Python</option>
            <option value="HTML">HTML / CSS</option>
            <option value="C#">C#</option>
            <option value="Plain Text">Plain Text</option>
          </select>
          <select [(ngModel)]="sortBy" (change)="loadProjects()" class="w-auto bg-surface2 border-border focus:border-accent">
            <option value="updated">Recently Updated</option>
            <option value="stars">Most Stars</option>
            <option value="forks">Most Forks</option>
          </select>
          <button class="btn btn-primary" (click)="loadProjects()">Search</button>
        </div>
      </div>

      <div class="loading-state" *ngIf="loading">
        <div class="spinner"></div>
      </div>

      <div class="empty-state card glass py-16" *ngIf="!loading && projects.length === 0">
        <div class="text-5xl mb-4 opacity-50">🔭</div>
        <div class="text-xl font-bold mb-2">No projects found</div>
        <div class="text-muted">Try adjusting your search or filters to find what you're looking for.</div>
        <button class="btn btn-ghost mt-6" (click)="clearFilters()">Clear Filters</button>
      </div>

      <!-- Projects Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" *ngIf="!loading && projects.length > 0">
        <div class="card glass interactive flex flex-col" *ngFor="let p of projects">
          <div class="flex items-start justify-between mb-3">
            <div class="flex items-center gap-3 min-w-0">
               <div class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 font-bold text-lg shadow-sm" [style.background]="getColor(p.id, 0.2)" [style.color]="getColor(p.id, 1)">
                  {{ p.name.charAt(0).toUpperCase() }}
               </div>
               <div class="truncate">
                 <h3 class="font-bold text-lg truncate hover:text-accent cursor-pointer transition-colors" (click)="open(p)">{{ p.name }}</h3>
                 <div class="text-xs text-muted flex items-center gap-2">
                   <span>By User #{{ p.ownerId }}</span>
                   <span>•</span>
                   <span>{{ p.updatedAt | date:'MMM d, y' }}</span>
                 </div>
               </div>
            </div>
          </div>
          
          <p class="text-sm text-muted mb-6 flex-1 line-clamp-3">
            {{ p.description || 'No description provided.' }}
          </p>

          <div class="flex items-center justify-between mt-auto pt-4 border-t border-border">
            <div class="flex items-center gap-4 text-xs font-mono text-muted">
              <span class="flex items-center gap-1.5" title="Language">
                <span class="w-2 h-2 rounded-full" [style.background]="getLanguageColor(p.language)"></span>
                {{ p.language }}
              </span>
              <span class="flex items-center gap-1 cursor-pointer hover:text-yellow transition-colors" title="Star" (click)="toggleStar(p)">
                <span [class.text-yellow]="true">⭐</span> {{ p.starsCount || 0 }}
              </span>
              <span class="flex items-center gap-1 cursor-pointer hover:text-white transition-colors" title="Fork" (click)="forkProject(p)">
                <span>⑂</span> {{ p.forksCount || 0 }}
              </span>
            </div>
            
            <button class="btn btn-ghost btn-sm" (click)="open(p)">View</button>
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
    .loading-state { padding: 80px 0; }
    .line-clamp-3 {
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;  
      overflow: hidden;
    }
    .hover\\:text-yellow:hover { color: var(--yellow); }
    .hover\\:text-white:hover { color: white; }
    .text-yellow { color: var(--yellow); }
  `]
})
export class ExploreComponent implements OnInit {
  projects: Project[] = [];
  loading = true;

  searchQuery = '';
  languageFilter = '';
  sortBy = 'updated';

  private palette = ['#3b82f6','#8b5cf6','#10b981','#f59e0b','#ef4444','#f97316','#06b6d4'];

  constructor(private ps: ProjectService, private router: Router) {}

  ngOnInit() {
    this.loadProjects();
  }

  loadProjects() {
    this.loading = true;
    this.ps.getPublic(this.searchQuery, this.languageFilter, this.sortBy).subscribe({
      next: res => { this.projects = res.projects; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  clearFilters() {
    this.searchQuery = '';
    this.languageFilter = '';
    this.sortBy = 'updated';
    this.loadProjects();
  }

  open(p: Project) {
    // Navigate to read-only view or editor if they have access
    this.router.navigate(['/project', p.id]);
  }

  toggleStar(p: Project) {
    this.ps.toggleStar(p.id).subscribe({
      next: () => {
        // Optimistic UI update
        // Need to check if it was starred or unstarred ideally, 
        // but simple increment for demo or reload
        this.loadProjects();
      }
    });
  }

  forkProject(p: Project) {
    if(!confirm(`Fork "${p.name}" to your account?`)) return;
    this.ps.fork(p.id).subscribe({
      next: res => {
        alert('Project forked successfully!');
        this.router.navigate(['/dashboard']);
      },
      error: err => {
        alert(err.error?.message || 'Failed to fork project');
      }
    });
  }

  getColor(id: number, opacity: number): string {
    const hex = this.palette[id % this.palette.length];
    if (opacity === 1) return hex;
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
