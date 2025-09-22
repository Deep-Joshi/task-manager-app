import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { LogResponseDTO } from '@secure-task-manager-app/data';
import { environment } from '../../../../config/environment';

@Injectable({ providedIn: 'root' })
export class LogService {
    public constructor(private http: HttpClient) {}

    public retrieveLogs(): Observable<LogResponseDTO[]> {
        return this.http
            .get<LogResponseDTO[]>(`${environment.apiBaseUrl}/audit-log`)
            .pipe(catchError(this.handleError));
    }

    private handleError(error: HttpErrorResponse) {
        let message = 'An unexpected error occurred';

        if (typeof error.error === 'string') {
            message = error.error;
        } else if (error.error?.message) {
            message = error.error.message;
        } else if (error.message) {
            message = error.message;
        }

        return throwError(() => new Error(message));
    }
}
