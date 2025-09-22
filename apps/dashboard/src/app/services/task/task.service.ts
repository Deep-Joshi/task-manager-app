import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import {
    CreateTaskDTO,
    TaskResponseDTO,
    TaskStatus,
    UpdateTaskDTO,
} from '@secure-task-manager-app/data';
import { environment } from '../../../../config/environment';

@Injectable({ providedIn: 'root' })
export class TaskService {
    public constructor(private http: HttpClient) {}

    public getTaskList(): Observable<TaskResponseDTO[]> {
        return this.http
            .get<TaskResponseDTO[]>(`${environment.apiBaseUrl}/tasks`)
            .pipe(catchError(this.handleError));
    }

    public createTask(newTask: CreateTaskDTO): Observable<TaskResponseDTO> {
        return this.http
            .post<TaskResponseDTO>(`${environment.apiBaseUrl}/tasks`, newTask)
            .pipe(catchError(this.handleError));
    }

    public updateTask(updatedTask: UpdateTaskDTO): Observable<TaskResponseDTO> {
        return this.http
            .put<TaskResponseDTO>(`${environment.apiBaseUrl}/tasks/${updatedTask.id}`, updatedTask)
            .pipe(catchError(this.handleError));
    }

    public updateTaskStatus(taskId: number, targetStatus: TaskStatus): Observable<TaskResponseDTO> {
        return this.http
            .put<TaskResponseDTO>(`${environment.apiBaseUrl}/tasks/${taskId}`, {
                status: targetStatus,
            })
            .pipe(catchError(this.handleError));
    }

    public deleteTask(taskId: number): Observable<void> {
        return this.http
            .delete<void>(`${environment.apiBaseUrl}/tasks/${taskId}`)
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
