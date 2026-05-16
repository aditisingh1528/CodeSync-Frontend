import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Snapshot } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class VersionService {
  constructor(private http: HttpClient) {}

  createSnapshot(fileId: number, content: string, message: string) {
    return this.http.post<{ snapshot: Snapshot }>(`${environment.apiUrl}/versions/snapshot`, { fileId, content, message });
  }

  getHistory(fileId: number) {
    return this.http.get<{ snapshots: Snapshot[] }>(`${environment.apiUrl}/versions/history/${fileId}`);
  }

  restore(snapshotId: number) {
    return this.http.post<{ snapshot: Snapshot }>(`${environment.apiUrl}/versions/restore/${snapshotId}`, {});
  }
}
