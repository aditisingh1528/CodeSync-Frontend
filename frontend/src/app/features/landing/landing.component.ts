import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="landing-page min-h-screen flex-col">
      <!-- Navbar -->
      <nav class="landing-nav flex justify-between items-center p-6 glass sticky top-0 z-50">
        <div class="logo flex items-center gap-2">
          <span class="logo-icon text-accent text-2xl">⬡</span>
          <span class="logo-text font-bold text-lg" style="background: linear-gradient(135deg, var(--accent), var(--accent2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">CodeSync</span>
        </div>
        <div class="nav-actions flex gap-4">
          <a routerLink="/login" class="btn btn-ghost">Log In</a>
          <a routerLink="/register" class="btn btn-primary">Start Coding Free</a>
        </div>
      </nav>

      <!-- Hero Section -->
      <header class="hero-section flex-col items-center justify-center text-center p-8 mt-16 animate-fade-in">
        <div class="inline-block px-4 py-1 rounded-full mb-6 text-sm font-semibold text-accent" style="background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.2);">
          ✨ The new standard for collaborative development
        </div>
        <h1 class="text-3xl md:text-5xl lg:text-6xl font-bold mb-6 max-w-4xl leading-tight">
          Collaborate on Code in <br/>
          <span style="background: linear-gradient(135deg, var(--accent), var(--accent2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">Real Time.</span>
        </h1>
        <p class="text-lg text-muted max-w-2xl mb-10">
          Build, review, run, and version code together. A powerful sandboxed environment with seamless real-time syncing for developers and teams.
        </p>
        <div class="flex gap-4 mb-16 delay-200 animate-fade-in" style="opacity: 0;">
          <a routerLink="/register" class="btn btn-primary btn-lg px-8 py-4 text-lg">Start Coding Now</a>
          <a routerLink="/explore" class="btn btn-ghost btn-lg px-8 py-4 text-lg">Explore Projects</a>
        </div>

        <!-- Animated Editor Preview -->
        <div class="editor-preview glass rounded-xl w-full max-w-4xl text-left delay-300 animate-fade-in" style="opacity: 0; box-shadow: var(--shadow-glow);">
          <div class="editor-header flex items-center gap-2 p-3 border-b" style="border-color: var(--border);">
            <div class="circle w-3 h-3 rounded-full bg-red-500" style="background: var(--red);"></div>
            <div class="circle w-3 h-3 rounded-full bg-yellow-500" style="background: var(--yellow);"></div>
            <div class="circle w-3 h-3 rounded-full bg-green-500" style="background: var(--green);"></div>
            <span class="text-muted text-sm ml-4 font-mono">server.ts - Live Session</span>
          </div>
          <div class="editor-body p-6 font-mono text-sm leading-relaxed" style="color: var(--text);">
            <div class="code-line"><span class="text-accent2">import</span> &#123; serve &#125; <span class="text-accent2">from</span> <span class="text-green">'&#64;hono/node-server'</span>;</div>
            <div class="code-line"><span class="text-accent2">import</span> &#123; Hono &#125; <span class="text-accent2">from</span> <span class="text-green">'hono'</span>;</div>
            <br/>
            <div class="code-line"><span class="text-accent">const</span> app = <span class="text-accent2">new</span> Hono();</div>
            <br/>
            <div class="code-line">app.get(<span class="text-green">'/'</span>, (c) =&gt; &#123;</div>
            <div class="code-line pl-4 text-muted">// Wait, let me fix this route... <span class="cursor animate-pulse text-accent">|</span></div>
            <div class="code-line pl-4"><span class="text-accent2">return</span> c.text(<span class="text-green">'Hello from CodeSync!'</span>);</div>
            <div class="code-line">&#125;);</div>
          </div>
        </div>
      </header>

      <!-- Features Grid -->
      <section class="features-section p-8 py-24 w-full max-w-6xl mx-auto mt-16">
        <div class="text-center mb-16">
          <h2 class="text-3xl font-bold mb-4">Everything you need to ship faster</h2>
          <p class="text-muted text-lg">Built for modern developer workflows.</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div class="card glass interactive">
            <div class="text-3xl mb-4">⚡</div>
            <h3 class="text-xl font-bold mb-2">Real-Time Collaboration</h3>
            <p class="text-muted">Code together with multiple cursors. See exactly what your teammates are typing instantly.</p>
          </div>
          <div class="card glass interactive">
            <div class="text-3xl mb-4">🐳</div>
            <h3 class="text-xl font-bold mb-2">Docker Code Sandboxes</h3>
            <p class="text-muted">Run your code securely in isolated Docker containers with full standard I/O support.</p>
          </div>
          <div class="card glass interactive">
            <div class="text-3xl mb-4">🌍</div>
            <h3 class="text-xl font-bold mb-2">Public Project Explorer</h3>
            <p class="text-muted">Discover open-source projects, star your favorites, and fork repositories with one click.</p>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .min-h-screen { min-height: 100vh; }
    .sticky { position: sticky; top: 0; }
    .z-50 { z-index: 50; }
    .px-4 { padding-left: 16px; padding-right: 16px; }
    .py-1 { padding-top: 4px; padding-bottom: 4px; }
    .px-8 { padding-left: 32px; padding-right: 32px; }
    .py-4 { padding-top: 16px; padding-bottom: 16px; }
    .py-24 { padding-top: 96px; padding-bottom: 96px; }
    .rounded-full { border-radius: 9999px; }
    .rounded-xl { border-radius: 12px; }
    .max-w-2xl { max-width: 42rem; }
    .max-w-4xl { max-width: 56rem; }
    .max-w-6xl { max-width: 72rem; }
    .mx-auto { margin-left: auto; margin-right: auto; }
    .leading-tight { line-height: 1.2; }
    .leading-relaxed { line-height: 1.6; }
    .pl-4 { padding-left: 16px; }
    .border-b { border-bottom: 1px solid; }
    
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0; }
    }
    .animate-pulse { animation: pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
    
    @media (min-width: 768px) {
      .md\\:grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
      .md\\:text-5xl { font-size: 48px; }
    }
    @media (min-width: 1024px) {
      .lg\\:grid-cols-3 { grid-template-columns: repeat(3, 1fr); }
      .lg\\:text-6xl { font-size: 60px; }
    }
  `]
})
export class LandingComponent {}
