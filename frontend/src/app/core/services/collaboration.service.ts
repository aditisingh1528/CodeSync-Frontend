import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import * as signalR from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CursorChange {
  sessionId: string;
  userId: number;
  position: any;
}

@Injectable({ providedIn: 'root' })
export class CollaborationService {
  private hubConnection: signalR.HubConnection | null = null;
  private readonly baseUrl = environment.apiUrl.replace('/api', '') + '/hubs/collaboration';

  public codeChanges$ = new Subject<{ sessionId: string, content: string, changedByUserId: number }>();
  public cursorChanges$ = new Subject<CursorChange>();
  public userJoined$ = new Subject<any>();
  public userLeft$ = new Subject<any>();

  constructor(private http: HttpClient) {}

  public connect(token: string) {
    if (this.hubConnection?.state === signalR.HubConnectionState.Connected) return;

    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(`${this.baseUrl}?access_token=${token}`)
      .withAutomaticReconnect()
      .build();

    this.hubConnection.on('ReceiveCodeChange', data => this.codeChanges$.next(data));
    this.hubConnection.on('ReceiveCursorChange', data => this.cursorChanges$.next(data));
    this.hubConnection.on('UserJoined', data => this.userJoined$.next(data));
    this.hubConnection.on('UserLeft', data => this.userLeft$.next(data));

    return this.hubConnection.start();
  }

  public createSession(fileId: number, projectId: number, password?: string) {
    return this.hubConnection?.invoke('CreateSession', fileId, projectId, password || '');
  }

  public joinSession(sessionId: string, password?: string) {
    return this.hubConnection?.invoke('JoinSession', sessionId, password || '');
  }

  public joinSessionByLink(shareLink: string, password?: string) {
    return this.hubConnection?.invoke('JoinSessionByLink', shareLink, password || '');
  }

  public leaveSession(sessionId: string) {
    return this.hubConnection?.invoke('LeaveSession', sessionId);
  }

  public sendCodeChange(sessionId: string, content: string, token: string) {
    return this.hubConnection?.invoke('SendCodeChange', sessionId, content, token);
  }

  public sendCursorChange(sessionId: string, position: any) {
    return this.hubConnection?.invoke('SendCursorChange', sessionId, position);
  }

  public getMySessions() {
    return this.http.get<{ sessions: any[] }>(`${environment.apiUrl}/collaboration/my-sessions`);
  }

  public disconnect() {
    if (this.hubConnection) {
      this.hubConnection.stop();
      this.hubConnection = null;
    }
  }
}
