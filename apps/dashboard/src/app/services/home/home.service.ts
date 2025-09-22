import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../config/environment';

@Injectable({ providedIn: 'root' })
export class HomeService {
    public constructor(private http: HttpClient) {}

    login(
        email: string,
        password: string
    ): Observable<{ accessToken: string; organizationInfo: any }> {
        return this.http.post<{ accessToken: string; organizationInfo: any }>(
            `${environment.apiBaseUrl}/auth/login`,
            {
                email,
                password,
            }
        );
    }

    register(email: string, password: string) {
        return this.http.post(`${environment.apiBaseUrl}/auth/register`, { email, password });
    }

    testConnection(): Observable<string> {
        return this.http.get(`http://localhost:3000/api/connection`, { responseType: 'text' });
    }
}
