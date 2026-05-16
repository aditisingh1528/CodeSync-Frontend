import { Component, OnInit, OnDestroy, AfterViewInit, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FileService } from '../../core/services/file.service';
import { ExecutionService } from '../../core/services/execution.service';
import { VersionService } from '../../core/services/version.service';
import { CodeFile, ExecutionJob, Snapshot } from '../../shared/models/models';
import { MonacoEditorModule } from 'ngx-monaco-editor-v2';
import { CollaborationService } from '../../core/services/collaboration.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-editor-shell',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [CommonModule, FormsModule, MonacoEditorModule],
  template: `
    <div class="editor-shell">

      <!-- File Explorer -->
      <aside class="file-explorer">
        <div class="explorer-header">
          <span style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;">Explorer</span>
          <div class="flex gap-2">
            <button class="icon-btn" title="New File" (click)="promptCreate(false)">+F</button>
            <button class="icon-btn" title="New Folder" (click)="promptCreate(true)">+D</button>
          </div>
        </div>

        <div class="tree-input" *ngIf="creating !== null">
          <input #createInput type="text" [(ngModel)]="createName"
            [placeholder]="creating ? 'folder-name' : 'file.ts'"
            (keyup.enter)="doCreate()" (keyup.escape)="creating = null" autofocus />
        </div>

        <div class="tree-loading" *ngIf="treeLoading">Loading…</div>
        <div class="tree-empty" *ngIf="!treeLoading && tree.length === 0">Empty project</div>
        <div class="tree" *ngIf="!treeLoading">
          <ng-container *ngFor="let node of tree">
            <ng-container *ngTemplateOutlet="treeNode; context: { node: node, depth: 0 }"></ng-container>
          </ng-container>
        </div>

        <ng-template #treeNode let-node="node" let-depth="depth">
          <div class="tree-item" [class.active]="activeFile?.id === node.id"
            [style.padding-left.px]="16 + depth * 14"
            (click)="selectNode(node)">
            <span class="tree-icon">{{ node.isFolder ? (expanded[node.id] ? '▾' : '▸') : fileIcon(node.name) }}</span>
            <span class="tree-name">{{ node.name }}</span>
            <button class="tree-delete" (click)="deleteNode($event, node)">✕</button>
          </div>
          <div *ngIf="node.isFolder && expanded[node.id]">
            <ng-container *ngFor="let child of node.children">
              <ng-container *ngTemplateOutlet="treeNode; context: { node: child, depth: depth + 1 }"></ng-container>
            </ng-container>
          </div>
        </ng-template>
      </aside>

      <!-- Editor Area -->
      <div class="editor-area">
        <div class="editor-topbar" *ngIf="activeFile">
          <span class="file-tab">{{ activeFile.name }}</span>
          <div class="flex gap-2 ml-auto">
            <select class="lang-select" [(ngModel)]="language">
              <option *ngFor="let l of languages" [value]="l">{{ l }}</option>
            </select>
            <input type="text" class="lang-select" style="width: 140px; background: #000; border: 1px solid #333;" [(ngModel)]="executionInput" placeholder="stdin arg1..." [disabled]="running" (keydown.enter)="runCode(); showExecutionPanel = true" title="Standard Input" />
            <button class="btn btn-success btn-sm" (click)="runCode(); showExecutionPanel = true" [disabled]="running">
              {{ running ? '▶ Running…' : '▶ Run Code' }}
            </button>
            <button class="btn btn-ghost btn-sm" (click)="showExecutionPanel = !showExecutionPanel">Terminal</button>
            <button class="btn btn-info btn-sm" (click)="showCollab = !showCollab">👥 Collaborate</button>
            <button class="btn btn-ghost btn-sm" (click)="saveSnapshot()">⬡ Snapshot</button>
            <button class="btn btn-ghost btn-sm" (click)="showHistory = !showHistory">History</button>
          </div>
        </div>

        <div class="no-file" *ngIf="!activeFile">
          <div class="no-file-icon">◫</div>
          <div>Select a file to start editing</div>
        </div>

        <div class="code-wrap" *ngIf="activeFile && !activeFile.isFolder" [style.height.px]="editorHeight">
          <ngx-monaco-editor class="fill-editor" [style.height.px]="editorHeight" [options]="editorOptions" [(ngModel)]="editorContent" (onInit)="onEditorInit($event)" (ngModelChange)="onContentChange()"></ngx-monaco-editor>
        </div>

        <div class="save-bar" *ngIf="dirty && activeFile">
          <span class="text-muted" style="font-size:12px;">Unsaved changes</span>
          <button class="btn btn-primary btn-sm" (click)="saveFile()" [disabled]="saving">
            {{ saving ? 'Saving…' : 'Save' }}
          </button>
        </div>

        <!-- Terminal Output Panel -->
        <div class="terminal-panel" *ngIf="showExecutionPanel || lastJob">

          <!-- Terminal titlebar -->
          <div class="terminal-bar">
            <div class="terminal-dots">
              <span class="tdot tdot-red"></span>
              <span class="tdot tdot-yellow"></span>
              <span class="tdot tdot-green"></span>
            </div>
            <span class="terminal-title">
              <span style="opacity:.5;">▶</span>&nbsp;
              {{ activeFile?.name ?? 'Terminal' }}
              &nbsp;·&nbsp;
              <span [class]="'tbadge tbadge-' + (lastJob?.status ?? 'idle')">{{ lastJob?.status ?? 'IDLE' }}</span>
            </span>
            <div class="terminal-actions">
              <button class="icon-btn" title="Clear" (click)="lastJob = null; showExecutionPanel = false">⨯</button>
            </div>
          </div>

          <!-- stdin + run row -->
          <div class="terminal-stdin" *ngIf="!running && (!lastJob || lastJob.status === 'COMPLETED' || lastJob.status === 'FAILED' || lastJob.status === 'QUEUED')">
            <span class="stdin-label">stdin</span>
            <textarea class="stdin-area" [(ngModel)]="executionInput" placeholder="type input here (one value per line)…" rows="1" (keydown.enter)="$event.preventDefault(); executionInput = executionInput + '\n'"></textarea>
            <button class="btn-run" (click)="runCode()" [disabled]="!activeFile">▶ Run</button>
          </div>

          <!-- Cancel row -->
          <div class="terminal-stdin" *ngIf="running || lastJob?.status === 'RUNNING'">
            <span class="stdin-label" style="color:var(--yellow);">running</span>
            <div style="flex:1;color:var(--muted);font-size:11px;font-family:var(--mono);">Executing in Docker sandbox…</div>
            <button class="btn-cancel" (click)="cancelExecution()">■ Cancel</button>
          </div>

          <!-- Output window -->
          <div class="terminal-output">
            <!-- Waiting spinner -->
            <div class="term-line term-system" *ngIf="lastJob && !lastJob.output && !lastJob.errorOutput && lastJob.status !== 'FAILED'">
              <span class="blink">▋</span> Waiting for output…
            </div>

            <!-- stdout -->
            <ng-container *ngIf="lastJob?.output">
              <div class="term-line term-system">$ {{ activeFile?.name }} · {{ lastJob?.status }}</div>
              <div class="term-line term-out" *ngFor="let line of getOutputLines(lastJob?.output)">{{ line }}</div>
            </ng-container>

            <!-- stderr -->
            <ng-container *ngIf="lastJob?.errorOutput">
              <div class="term-line term-err-head">── stderr ──────────────────────</div>
              <div class="term-line term-err" *ngFor="let line of getOutputLines(lastJob?.errorOutput)">{{ line }}</div>
            </ng-container>

            <!-- exit line -->
            <div class="term-line term-exit" *ngIf="lastJob?.status === 'COMPLETED'">
              ✓ Process exited with code 0
            </div>
            <div class="term-line term-exit-err" *ngIf="lastJob?.status === 'FAILED'">
              ✗ Process exited with error
            </div>
          </div>
        </div>

        <!-- Collaboration Panel -->
        <div class="collab-panel" *ngIf="showCollab">
          <div class="collab-header">
            <span style="font-weight:700;font-size:13px;">👥 Collaboration</span>
            <button class="icon-btn" (click)="showCollab = false">✕</button>
          </div>

          <!-- Not in a session yet -->
          <div *ngIf="!sessionId" style="padding:14px;">
            <p style="color:var(--muted);font-size:12px;margin-bottom:12px;">Start a session and share the link with teammates, or join an existing session.</p>
            <div class="form-group">
              <label class="form-label">Session Password (optional)</label>
              <input type="text" [(ngModel)]="sharePassword" placeholder="leave blank for public" />
            </div>
            <button class="btn btn-primary btn-sm" style="width:100%;" (click)="startSession()" [disabled]="!activeFile">🚀 Start Session</button>
            <hr style="border-color:var(--border);margin:16px 0;">
            <div class="form-group">
              <label class="form-label">Join via Link</label>
              <input type="text" [(ngModel)]="joinLink" placeholder="paste share link here" />
            </div>
            <div class="form-group">
              <label class="form-label">Password (if required)</label>
              <input type="text" [(ngModel)]="joinPassword" placeholder="optional" />
            </div>
            <button class="btn btn-ghost btn-sm" style="width:100%;" (click)="joinByLink()">Join Session</button>
          </div>

          <!-- In a session -->
          <div *ngIf="sessionId" style="padding:14px;">
            <div class="session-badge">
              <span class="live-dot"></span>
              <span style="font-size:12px;font-weight:600;">Live Session Active</span>
            </div>
            <div class="form-group" style="margin-top:12px;">
              <label class="form-label">Share Link</label>
              <div style="display:flex;gap:6px;">
                <input type="text" readonly [value]="shareLink" style="flex:1;font-size:11px;" />
                <button class="btn btn-ghost btn-sm" (click)="copyLink()">Copy</button>
              </div>
            </div>
            <div style="margin-top:12px;">
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:var(--muted);margin-bottom:8px;">Participants</div>
              <div class="participant-item">
                <div class="participant-avatar" style="background:var(--accent);">You</div>
                <span style="font-size:12px;">You</span>
              </div>
              <div class="participant-item" *ngFor="let uid of participants">
                <div class="participant-avatar" [style.background]="getParticipantColor(uid)">{{ uid }}</div>
                <span style="font-size:12px;">User #{{ uid }}</span>
              </div>
              <div *ngIf="participants.length === 0" style="color:var(--muted);font-size:12px;padding:8px 0;">Waiting for others to join…</div>
            </div>
            <button class="btn btn-danger btn-sm" style="width:100%;margin-top:16px;" (click)="endSession()">End Session</button>
          </div>
        </div>

        <!-- Snapshot input modal -->
        <div class="snapshot-modal" *ngIf="snapshotMode">
          <div class="card" style="max-width:360px;width:100%;">
            <div class="form-group">
              <label class="form-label">Snapshot message</label>
              <input type="text" [(ngModel)]="snapshotMessage" placeholder="e.g. Fix auth logic" (keyup.enter)="doSnapshot()" />
            </div>
            <div class="flex gap-2">
              <button class="btn btn-primary btn-sm" (click)="doSnapshot()" [disabled]="snapSaving">Save</button>
              <button class="btn btn-ghost btn-sm" (click)="snapshotMode = false">Cancel</button>
            </div>
          </div>
        </div>

        <!-- History panel -->
        <div class="history-panel" *ngIf="showHistory && activeFile">
          <div class="history-header">
            <span style="font-weight:700;">Version History</span>
            <button class="icon-btn" (click)="showHistory = false">✕</button>
          </div>
          <div class="history-loading" *ngIf="historyLoading">Loading…</div>
          <div class="history-empty" *ngIf="!historyLoading && snapshots.length === 0">No snapshots yet</div>
          <div class="snapshot-item" *ngFor="let s of snapshots">
            <div class="snap-meta">
              <span class="snap-msg">{{ s.message }}</span>
              <span class="text-muted text-mono" style="font-size:10px;">{{ s.timestamp | date:'MMM d, HH:mm' }}</span>
            </div>
            <button class="btn btn-ghost btn-sm" (click)="restoreSnapshot(s)" [disabled]="restoring">Restore</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .editor-shell { display: flex; height: 100vh; overflow: hidden; }

    .file-explorer {
      width: 220px; min-width: 220px; background: var(--surface);
      border-right: 1px solid var(--border); display: flex; flex-direction: column;
      overflow: hidden;
    }
    .explorer-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 12px 14px; border-bottom: 1px solid var(--border); flex-shrink: 0;
    }
    .icon-btn {
      background: none; border: none; color: var(--muted); font-size: 11px;
      font-weight: 700; font-family: var(--mono); padding: 3px 6px; border-radius: 4px;
      &:hover { color: var(--text); background: var(--surface2); }
    }
    .tree-input { padding: 8px 10px; border-bottom: 1px solid var(--border); }
    .tree-input input { font-size: 12px; padding: 6px 10px; }
    .tree { overflow-y: auto; flex: 1; padding: 6px 0; }
    .tree-loading, .tree-empty { padding: 20px 16px; color: var(--muted); font-size: 12px; }
    .tree-item {
      display: flex; align-items: center; gap: 6px; padding: 5px 16px;
      cursor: pointer; font-size: 12px; user-select: none;
      transition: background .1s; position: relative;
      &:hover { background: var(--surface2); }
      &.active { background: var(--surface2); color: var(--accent); }
    }
    .tree-icon { font-size: 10px; color: var(--muted); width: 12px; flex-shrink: 0; }
    .tree-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .tree-delete {
      background: none; border: none; color: var(--muted); font-size: 10px;
      opacity: 0; transition: opacity .1s; padding: 2px;
      .tree-item:hover & { opacity: 1; }
      &:hover { color: var(--red); }
    }

    .editor-area { flex: 1; display: flex; flex-direction: column; overflow: hidden; position: relative; }

    .editor-topbar {
      display: flex; align-items: center; gap: 10px;
      padding: 8px 14px; border-bottom: 1px solid var(--border);
      background: var(--surface); flex-shrink: 0;
    }
    .file-tab { font-size: 12px; font-family: var(--mono); padding: 4px 10px; background: var(--surface2); border-radius: 6px; }
    .lang-select {
      background: var(--surface2); border: 1px solid var(--border);
      color: var(--text); padding: 5px 10px; border-radius: 6px;
      font-size: 12px; font-family: var(--mono); cursor: pointer; width: auto;
    }

    .no-file {
      flex: 1; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 10px;
      color: var(--muted); font-size: 14px;
    }
    .no-file-icon { font-size: 48px; color: var(--border); }

    .code-wrap { flex: 1; overflow: hidden; display: flex; flex-direction: column; position: relative; min-height: 0; }
    
    ::ng-deep .remote-cursor-line {
      border-left: 2px solid #f59e0b !important;
      position: absolute;
      z-index: 10;
    }

    /* Force ngx-monaco-editor to fill the flex container */
    ::ng-deep .fill-editor { flex: 1; min-height: 0; display: flex; flex-direction: column; }
    ::ng-deep .fill-editor .editor-container { flex: 1 !important; height: auto !important; min-height: 0; }

    .save-bar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 8px 16px; background: var(--surface); border-top: 1px solid var(--border);
      flex-shrink: 0;
    }

    /* ── Terminal Panel ───────────────────────────────── */
    .terminal-panel {
      flex-shrink: 0; display: flex; flex-direction: column;
      border-top: 1px solid var(--border); background: #0d0d0d;
      max-height: 280px;
    }
    .terminal-bar {
      display: flex; align-items: center; gap: 10px;
      padding: 6px 12px; background: #1a1a1a;
      border-bottom: 1px solid #2a2a2a; flex-shrink: 0;
    }
    .terminal-dots { display: flex; gap: 5px; align-items: center; }
    .tdot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
    .tdot-red    { background: #ff5f57; }
    .tdot-yellow { background: #ffbd2e; }
    .tdot-green  { background: #28c941; }
    .terminal-title {
      flex: 1; font-family: var(--mono); font-size: 11px;
      color: #888; letter-spacing: .3px;
    }
    .terminal-actions { display: flex; gap: 4px; }
    .terminal-actions .icon-btn { color: #555; font-size: 14px; padding: 2px 6px; }
    .terminal-actions .icon-btn:hover { color: #fff; }

    /* Status badges */
    .tbadge { font-size: 10px; font-weight: 700; padding: 1px 6px; border-radius: 4px; letter-spacing: .5px; }
    .tbadge-COMPLETED { background: rgba(16,185,129,.2); color: #10b981; }
    .tbadge-FAILED    { background: rgba(239,68,68,.2);  color: #ef4444; }
    .tbadge-RUNNING   { background: rgba(251,191,36,.2); color: #fbbf24; }
    .tbadge-QUEUED    { background: rgba(99,102,241,.2); color: #818cf8; }
    .tbadge-idle      { background: rgba(100,116,139,.2); color: #64748b; }

    /* stdin row */
    .terminal-stdin {
      display: flex; align-items: center; gap: 8px;
      padding: 6px 12px; background: #111; border-bottom: 1px solid #1e1e1e;
      flex-shrink: 0;
    }
    .stdin-label {
      font-size: 10px; font-weight: 700; text-transform: uppercase;
      letter-spacing: .5px; color: #10b981; font-family: var(--mono); flex-shrink: 0;
    }
    .stdin-area {
      flex: 1; background: transparent; border: none; outline: none;
      color: #ccc; font-family: var(--mono); font-size: 12px;
      resize: none; line-height: 1.4;
    }
    .stdin-area::placeholder { color: #444; }
    .btn-run {
      background: #10b981; color: #fff; border: none; border-radius: 5px;
      padding: 5px 14px; font-size: 12px; font-weight: 700; cursor: pointer;
      font-family: var(--mono); transition: background .15s; flex-shrink: 0;
    }
    .btn-run:hover  { background: #059669; }
    .btn-run:disabled { background: #1f2937; color: #4b5563; cursor: not-allowed; }
    .btn-cancel {
      background: #ef4444; color: #fff; border: none; border-radius: 5px;
      padding: 5px 14px; font-size: 12px; font-weight: 700; cursor: pointer;
      font-family: var(--mono); transition: background .15s; flex-shrink: 0;
    }
    .btn-cancel:hover { background: #dc2626; }

    /* Terminal output area */
    .terminal-output {
      flex: 1; overflow-y: auto; padding: 10px 14px;
      font-family: var(--mono); font-size: 12.5px; line-height: 1.6;
      min-height: 80px;
    }
    .term-line { margin: 0; white-space: pre-wrap; word-break: break-all; }
    .term-system  { color: #555; margin-bottom: 4px; }
    .term-out     { color: #e2e8f0; }
    .term-err-head { color: #6b7280; margin: 4px 0 2px; font-size: 10px; }
    .term-err     { color: #f87171; }
    .term-exit     { color: #10b981; margin-top: 6px; }
    .term-exit-err { color: #ef4444; margin-top: 6px; }

    @keyframes blink { 0%,100%{opacity:1;} 50%{opacity:0;} }
    .blink { animation: blink 1s step-end infinite; color: #10b981; }

    .snapshot-modal {
      position: absolute; inset: 0; background: rgba(0,0,0,.6);
      display: flex; align-items: center; justify-content: center; z-index: 10;
    }
    .collab-panel {
      position: absolute; right: 0; top: 0; bottom: 0; width: 280px;
      background: var(--surface); border-left: 1px solid var(--border);
      display: flex; flex-direction: column; z-index: 6; overflow-y: auto;
    }
    .collab-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 12px 14px; border-bottom: 1px solid var(--border); flex-shrink: 0;
    }
    .session-badge {
      display: flex; align-items: center; gap: 8px;
      background: rgba(16,185,129,.1); border: 1px solid rgba(16,185,129,.3);
      padding: 8px 12px; border-radius: 8px;
    }
    .live-dot {
      width: 8px; height: 8px; border-radius: 50%; background: var(--green);
      animation: pulse 1.5s ease-in-out infinite;
    }
    @keyframes pulse { 0%,100%{opacity:1;} 50%{opacity:.4;} }
    .participant-item {
      display: flex; align-items: center; gap: 10px; padding: 6px 0;
    }
    .participant-avatar {
      width: 28px; height: 28px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 10px; font-weight: 700; color: #fff; flex-shrink: 0;
    }
    .history-panel {
      position: absolute; right: 0; top: 0; bottom: 0; width: 280px;
      background: var(--surface); border-left: 1px solid var(--border);
      display: flex; flex-direction: column; z-index: 5; overflow: hidden;
    }
    .history-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 12px 14px; border-bottom: 1px solid var(--border);
      font-size: 13px; flex-shrink: 0;
    }
    .history-loading, .history-empty { padding: 20px 14px; color: var(--muted); font-size: 12px; }
    .snapshot-item {
      display: flex; align-items: center; justify-content: space-between;
      gap: 10px; padding: 10px 14px; border-bottom: 1px solid var(--border);
    }
    .snap-meta { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
    .snap-msg { font-size: 12px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  `]
})
export class EditorShellComponent implements OnInit, OnDestroy {
  projectId!: number;
  tree: CodeFile[] = [];
  treeLoading = true;
  activeFile: CodeFile | null = null;
  editorContent = '';
  dirty = false;
  saving = false;
  expanded: Record<number, boolean> = {};
  creating: boolean | null = null;
  createName = '';

  language = 'plaintext';
  languages = ['plaintext', 'javascript', 'typescript', 'python', 'c', 'cpp', 'csharp', 'java', 'go', 'rust', 'html', 'css', 'json', 'markdown'];
  running = false;
  lastJob: ExecutionJob | null = null;
  private pollTimer: any;

  snapshotMode = false;
  snapshotMessage = '';
  snapSaving = false;

  showHistory = false;
  snapshots: Snapshot[] = [];
  historyLoading = false;
  restoring = false;

  // Editor and Collaboration
  editorOptions = { theme: 'vs-dark', language: 'csharp', automaticLayout: true, fontSize: 14, minimap: { enabled: false } };
  editor: any;
  showExecutionPanel = false;
  executionInput = '';
  showCollab = false;
  shareLink = '';
  sharePassword = '';
  joinLink = '';
  joinPassword = '';
  sessionId = '';
  participants: number[] = [];
  remoteCursors: Record<number, {lineNumber: number, column: number}> = {};
  applyingRemoteChange = false;
  lastRemoteContent = '';
  private contentChangeTimeout: any;
  editorHeight = window.innerHeight - 50; // topbar ~50px
  private colSub1: any;
  private colSub2: any;
  private colSub3: any;
  private colSub4: any;
  private resizeListener: any;
  private cursorDecorations: Record<number, string[]> = {};

  constructor(
    private route: ActivatedRoute,
    private fileService: FileService,
    private execService: ExecutionService,
    private versionService: VersionService,
    private collabService: CollaborationService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.projectId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadTree();

    const userStr = localStorage.getItem('cs_user');
    const token = userStr ? JSON.parse(userStr).token : '';
    if (token) {
      this.collabService.connect(token)?.then(() => {
        // Auto-join if URL has ?session= param
        const sessionParam = this.route.snapshot.queryParamMap.get('session');
        if (sessionParam) {
          this.showCollab = true;
          // Directly join the SignalR group for this session
          this.collabService.joinSession(sessionParam)?.then((participants: any) => {
            this.sessionId = sessionParam;
            if (Array.isArray(participants)) {
              this.participants = participants.filter((id: number) => id !== this.getCurrentUserId());
            }
          }).catch(() => {
            this.sessionId = sessionParam; // still set it so UI shows
          });
        }
      }).catch(() => {});
    }

    this.colSub1 = this.collabService.codeChanges$.subscribe(data => {
        if (data.sessionId === this.sessionId && data.changedByUserId !== this.getCurrentUserId()) {
            if (this.editorContent !== data.content) {
                this.applyingRemoteChange = true;
                this.lastRemoteContent = data.content;
                this.editorContent = data.content;
                setTimeout(() => this.applyingRemoteChange = false, 50);
            }
        }
    });

    this.colSub2 = this.collabService.cursorChanges$.subscribe(data => {
        if (data.sessionId === this.sessionId && this.editor && (window as any).monaco) {
            const pos = data.position;
            const oldDecs = this.cursorDecorations[data.userId] || [];
            this.cursorDecorations[data.userId] = this.editor.deltaDecorations(oldDecs, [{
                range: new (window as any).monaco.Range(pos.lineNumber, pos.column, pos.lineNumber, pos.column),
                options: {
                    className: 'remote-cursor-line',
                    hoverMessage: { value: `User ${data.userId}` }
                }
            }]);
        }
    });

    this.colSub3 = this.collabService.userJoined$.subscribe(data => {
        if (data.userId && !this.participants.includes(data.userId) && data.userId !== this.getCurrentUserId()) {
            this.participants = [...this.participants, data.userId];
        }
    });

    this.colSub4 = this.collabService.userLeft$.subscribe(data => {
        this.participants = this.participants.filter(id => id !== data.userId);
        if (this.cursorDecorations[data.userId] && this.editor) {
            this.editor.deltaDecorations(this.cursorDecorations[data.userId], []);
            delete this.cursorDecorations[data.userId];
        }
    });

    this.resizeListener = () => {
      this.editorHeight = window.innerHeight - 50;
      if (this.editor) this.editor.layout();
    };
    window.addEventListener('resize', this.resizeListener);
  }

  getOutputLines(text: string | null | undefined): string[] {
    if (!text) return [];
    return text.split('\n');
  }

  ngOnDestroy() { 
    clearInterval(this.pollTimer);
    if (this.resizeListener) window.removeEventListener('resize', this.resizeListener);
    this.collabService.disconnect();
    [this.colSub1, this.colSub2, this.colSub3, this.colSub4].forEach(s => s?.unsubscribe());
  }

  getCurrentUserId(): number {
    const userStr = localStorage.getItem('cs_user');
    return userStr ? JSON.parse(userStr).id : 0;
  }

  onEditorInit(editor: any) {
    this.editor = editor;
    // Force Monaco to use real dimensions — key fix for black editor bug
    const forceLayout = () => {
      this.editorHeight = window.innerHeight - 50;
      editor.layout({ width: window.innerWidth - 220 - 16, height: this.editorHeight });
    };
    setTimeout(forceLayout, 30);
    setTimeout(forceLayout, 150);
    this.editor.onDidChangeCursorPosition((e: any) => {
        if (this.sessionId) {
            this.collabService.sendCursorChange(this.sessionId, e.position);
        }
    });
  }

  onContentChange() {
    this.dirty = true;
    
    // Ignore updates that are exactly the remote content we just applied
    if (this.editorContent === this.lastRemoteContent) return;

    if (this.sessionId && !this.applyingRemoteChange) {
        if (this.contentChangeTimeout) clearTimeout(this.contentChangeTimeout);
        this.contentChangeTimeout = setTimeout(() => {
            const userStr = localStorage.getItem('cs_user');
            const token = userStr ? JSON.parse(userStr).token : '';
            this.collabService.sendCodeChange(this.sessionId, this.editorContent, token);
        }, 500); // 500ms debounce to prevent backend DB locking/Redis timeout
    }
  }

  startSession() {
    if (!this.activeFile) return;
    this.showCollab = true;
    this.collabService.createSession(this.activeFile.id, this.projectId, this.sharePassword)?.then((res: any) => {
        if (res) {
            this.shareLink = `${window.location.origin}/project/${this.projectId}?session=${res.sessionId}`;
            this.sessionId = res.sessionId;
            this.participants = [];
        }
    }).catch((err: any) => {
        console.error('Failed to create session:', err);
    });
  }

  joinByLink() {
    if (!this.joinLink.trim()) return;
    const match = this.joinLink.match(/session=([^&]+)/);
    const sessionId = match ? match[1] : this.joinLink.trim();
    this.collabService.joinSession(sessionId, this.joinPassword)?.then(() => {
        this.sessionId = sessionId;
        this.shareLink = this.joinLink.trim();
    }).catch((err: any) => {
        console.error('Join failed:', err);
    });
  }

  endSession() {
    if (!this.sessionId) return;
    this.collabService.leaveSession(this.sessionId)?.then(() => {
        this.sessionId = '';
        this.participants = [];
        this.remoteCursors = {};
        this.shareLink = '';
    }).catch(() => {});
  }

  copyLink() {
    navigator.clipboard.writeText(this.shareLink).catch(() => {});
  }

  getParticipantColor(uid: number): string {
    const palette = ['#8b5cf6','#10b981','#f59e0b','#ef4444','#06b6d4'];
    return palette[uid % palette.length];
  }

  loadTree() {
    this.treeLoading = true;
    this.fileService.getTree(this.projectId).subscribe({
      next: res => { this.tree = res.tree; this.treeLoading = false; },
      error: () => { this.treeLoading = false; }
    });
  }

  selectNode(node: CodeFile) {
    if (node.isFolder) {
      this.expanded[node.id] = !this.expanded[node.id];
      return;
    }
    if (this.dirty && !confirm('Discard unsaved changes?')) return;
    this.activeFile = node;
    this.editorContent = node.content ?? '';
    this.dirty = false;
    this.lastJob = null;
    
    // update language
    const ext = node.name.split('.').pop()?.toLowerCase() ?? '';
    const langMap: Record<string, string> = {
      ts: 'typescript', js: 'javascript', cs: 'csharp', py: 'python',
      java: 'java', json: 'json', html: 'html', css: 'css',
      c: 'c', cpp: 'cpp', cc: 'cpp', cxx: 'cpp', h: 'c', hpp: 'cpp',
      go: 'go', rs: 'rust', md: 'markdown', txt: 'plaintext', sh: 'shell'
    };
    this.language = langMap[ext] || 'plaintext';
    this.editorOptions = { ...this.editorOptions, language: this.language };

    if (this.showHistory) this.loadHistory();
  }

  promptCreate(isFolder: boolean) {
    this.creating = isFolder;
    this.createName = '';
  }

  doCreate() {
    if (!this.createName.trim()) { this.creating = null; return; }
    const done = () => { this.creating = null; this.createName = ''; this.loadTree(); };
    const fail = () => { this.creating = null; };
    if (this.creating) {
      this.fileService.createFolder(this.createName.trim(), this.projectId)
        .subscribe({ next: done, error: fail });
    } else {
      this.fileService.createFile(this.createName.trim(), this.projectId, undefined, '')
        .subscribe({ next: done, error: fail });
    }
  }

  deleteNode(e: Event, node: CodeFile) {
    e.stopPropagation();
    if (!confirm(`Delete "${node.name}"?`)) return;
    this.fileService.delete(node.id).subscribe(() => {
      if (this.activeFile?.id === node.id) { this.activeFile = null; this.editorContent = ''; }
      this.loadTree();
    });
  }

  saveFile() {
    if (!this.activeFile) return;
    this.saving = true;
    this.fileService.updateContent(this.activeFile.id, this.editorContent).subscribe({
      next: res => {
        this.activeFile = res.file;
        this.dirty = false; this.saving = false;
      },
      error: () => { this.saving = false; }
    });
  }

  runCode() {
    if (!this.activeFile) return;
    this.running = true;
    this.execService.submit(this.editorContent, this.language, this.projectId, this.executionInput).subscribe({
      next: res => {
        this.lastJob = res.job;
        this.running = false;
        this.pollResult(res.job.id);
      },
      error: () => { this.running = false; }
    });
  }

  cancelExecution() {
    if (this.lastJob) {
      this.execService.cancelJob(this.lastJob.id).subscribe({
        next: res => {
            if (this.lastJob) this.lastJob.status = 'FAILED';
        }
      });
    }
  }

  private pollResult(jobId: number) {
    let attempts = 0;
    this.pollTimer = setInterval(() => {
      attempts++;
      this.execService.getResult(jobId).subscribe(res => {
        this.lastJob = res.job;
        if (res.job.status === 'COMPLETED' || res.job.status === 'FAILED' || attempts > 20) {
          clearInterval(this.pollTimer);
        }
      });
    }, 1500);
  }

  saveSnapshot() {
    if (!this.activeFile) return;
    this.snapshotMode = true;
  }

  doSnapshot() {
    if (!this.snapshotMessage.trim() || !this.activeFile) return;
    this.snapSaving = true;
    this.versionService.createSnapshot(this.activeFile.id, this.editorContent, this.snapshotMessage).subscribe({
      next: () => { this.snapSaving = false; this.snapshotMode = false; this.snapshotMessage = ''; },
      error: () => { this.snapSaving = false; }
    });
  }

  loadHistory() {
    if (!this.activeFile) return;
    this.historyLoading = true;
    this.versionService.getHistory(this.activeFile.id).subscribe({
      next: res => { this.snapshots = res.snapshots; this.historyLoading = false; },
      error: () => { this.historyLoading = false; }
    });
  }

  restoreSnapshot(s: Snapshot) {
    if (!confirm(`Restore to: "${s.message}"?`)) return;
    this.restoring = true;
    this.versionService.restore(s.id).subscribe({
      next: () => {
        this.editorContent = s.content;
        this.dirty = true;
        this.restoring = false;
        this.showHistory = false;
      },
      error: () => { this.restoring = false; }
    });
  }

  fileIcon(name: string): string {
    const ext = name.split('.').pop() ?? '';
    const map: Record<string, string> = {
      ts: '◈', js: '◈', cs: '◈', py: '◈', java: '◈',
      html: '◇', css: '◇', json: '◉', md: '◻', txt: '◻'
    };
    return map[ext] ?? '◻';
  }
}
