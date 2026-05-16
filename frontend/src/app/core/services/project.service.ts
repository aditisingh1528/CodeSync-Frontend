import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Project, ProjectMetrics } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<{ projects: Project[] }>(`${environment.apiUrl}/projects`);
  }

  getById(id: number) {
    return this.http.get<{ project: Project }>(`${environment.apiUrl}/projects/${id}`);
  }

  create(name: string, description: string, language: string = 'Plain Text', visibility: string = 'Private') {
    return this.http.post<{ project: Project }>(`${environment.apiUrl}/projects`, { name, description, language, visibility });
  }

  update(id: number, name: string, description: string, language: string = 'Plain Text', visibility: string = 'Private') {
    return this.http.put<{ project: Project }>(`${environment.apiUrl}/projects/${id}`, { name, description, language, visibility });
  }

  delete(id: number) {
    return this.http.delete<{ message: string }>(`${environment.apiUrl}/projects/${id}`);
  }

  getPublic(search?: string, language?: string, sort?: string) {
    let params = new URLSearchParams();
    if (search) params.append('search', search);
    if (language) params.append('language', language);
    if (sort) params.append('sort', sort);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return this.http.get<{ projects: Project[] }>(`${environment.apiUrl}/projects/public${queryString}`);
  }

  toggleStar(id: number) {
    return this.http.post<{ message: string }>(`${environment.apiUrl}/projects/${id}/star`, {});
  }

  fork(id: number) {
    return this.http.post<{ project: Project }>(`${environment.apiUrl}/projects/${id}/fork`, {});
  }

  getMetrics() {
    return this.http.get<{ metrics: ProjectMetrics }>(`${environment.apiUrl}/projects/metrics`);
  }
}
