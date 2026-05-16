import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { CodeFile } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class FileService {
  constructor(private http: HttpClient) {}

  getTree(projectId: number) {
    return this.http.get<{ tree: CodeFile[] }>(`${environment.apiUrl}/files/tree/${projectId}`);
  }

  getById(id: number) {
    return this.http.get<{ file: CodeFile }>(`${environment.apiUrl}/files/${id}`);
  }

  createFile(name: string, projectId: number, parentFolderId?: number, content?: string) {
    return this.http.post<{ file: CodeFile }>(`${environment.apiUrl}/files/file`, {
      name, projectId, parentFolderId: parentFolderId ?? null, content: content ?? ''
    });
  }

  createFolder(name: string, projectId: number, parentFolderId?: number) {
    return this.http.post<{ folder: CodeFile }>(`${environment.apiUrl}/files/folder`, {
      name, projectId, parentFolderId: parentFolderId ?? null
    });
  }

  updateContent(id: number, content: string) {
    return this.http.put<{ file: CodeFile }>(`${environment.apiUrl}/files/${id}/content`, { content });
  }

  delete(id: number) {
    return this.http.delete<{ message: string }>(`${environment.apiUrl}/files/${id}`);
  }
}
