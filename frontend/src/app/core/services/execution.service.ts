import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ExecutionJob } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class ExecutionService {
  constructor(private http: HttpClient) {}

  submit(code: string, language: string, projectId: number, input?: string) {
    return this.http.post<{ job: ExecutionJob }>(`${environment.apiUrl}/executions`, { code, language, projectId, input });
  }

  getResult(id: number) {
    return this.http.get<{ job: ExecutionJob }>(`${environment.apiUrl}/executions/${id}`);
  }

  getHistory() {
    return this.http.get<{ jobs: ExecutionJob[] }>(`${environment.apiUrl}/executions/history`);
  }

  cancelJob(id: number) {
    return this.http.post<{ message: string }>(`${environment.apiUrl}/executions/${id}/cancel`, {});
  }
}
