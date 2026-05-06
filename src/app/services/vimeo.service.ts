import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environments';

@Injectable({
  providedIn: 'root'
})
export class VimeoService {
  private http = inject(HttpClient);
  readonly baseUrl = signal(`${environment.apiUrl}/admin/vimeo`);

  createVimeoVideo(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.baseUrl()}/createVimeo`, formData);
  }

  createVideoUrl(data: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl()}/create_video_url`, data);
  }

  getVimeoList(page: number | string = 1): Observable<any> {
    return this.http.get<any>(`${this.baseUrl()}/list/${page}`);
  }

  updateVimeoVideo(id: string | number, formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.baseUrl()}/update/${id}`, formData);
  }

  deleteVimeoVideo(id: string | number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl()}/delete/${id}`);
  }
}
