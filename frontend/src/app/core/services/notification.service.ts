import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Notification } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  unreadCount = signal<number>(0);

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<{ data: Notification[] }>(`${environment.apiUrl}/notifications/my`);
  }

  markRead(id: number) {
    return this.http.put<{ message: string }>(`${environment.apiUrl}/notifications/read/${id}`, {});
  }

  refreshCount() {
    this.getAll().subscribe(res => {
      this.unreadCount.set(res.data.filter(n => !n.isRead).length);
    });
  }
}
