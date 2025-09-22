import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LogService } from '../../services';
import { HttpErrorResponse } from '@angular/common/http';
import { LogResponseDTO } from '@secure-task-manager-app/data';
import { DateUtil } from '../../utilities';

@Component({
    selector: 'app-log-dashboard',
    templateUrl: './log.component.html',
    styleUrls: ['./log.component.scss'],
    imports: [CommonModule, FormsModule],
})
export class LogComponent implements OnInit {
    public start = '';
    public end = '';
    public logs: LogResponseDTO[] = [];
    public allLogs: LogResponseDTO[] = [];

    public errorMessage: string;

    public constructor(private logService: LogService) {}

    public ngOnInit(): void {
        const now = new Date();
        const fifteenMinutesAgo = new Date(now.getTime() - 15 * 60 * 1000);
        this.start = DateUtil.toLocalISOString(fifteenMinutesAgo);
        this.end = DateUtil.toLocalISOString(now);
        this.loadLogs();
    }

    public loadLogs(): void {
        this.logService.retrieveLogs().subscribe({
            next: (logs) => {
                this.allLogs = logs;
                this.logs = logs;
                this.errorMessage = '';
            },
            error: (err) => this.showError(err),
        });
    }

    public formatLocalDate(date: string | Date): string {
        return DateUtil.formatLocalDate(date);
    }

    public formatLocalTime(date: string | Date): string {
        return DateUtil.formatLocalTime(date);
    }

    public applyFilter(): void {
        if (!this.start || !this.end) {
            this.logs = this.allLogs;
            return;
        }
        const startDate = new Date(this.start);
        const endDate = new Date(this.end);

        this.logs = this.allLogs.filter((log) => {
            const logDate = new Date(log.timestamp);
            return logDate >= startDate && logDate <= endDate;
        });
    }

    public clearFilter() {
        this.start = '';
        this.end = '';
        this.logs = this.allLogs;
    }

    private showError(err: HttpErrorResponse): void {
        this.errorMessage = err.message || 'Something went wrong';

        setTimeout(() => {
            this.errorMessage = '';
        }, 5000);
    }
}
