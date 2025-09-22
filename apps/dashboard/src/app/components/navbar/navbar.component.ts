import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';

@Component({
    selector: 'app-navbar',
    templateUrl: './navbar.component.html',
    styleUrls: ['./navbar.component.scss'],
    imports: [CommonModule],
})
export class NavbarComponent {
    public constructor(private router: Router) {}

    @Input() isDarkMode = false;
    @Input() isLoggedIn = false;
    @Input() username: string | null = null;

    public toggleDarkMode(): void {
        this.isDarkMode = !this.isDarkMode;
        document.documentElement.classList.toggle('dark', this.isDarkMode);
    }

    public showMonitoringAndLogoutButton(): boolean {
        const isOnDashboard = this.router.url.startsWith('/dashboard');
        return isOnDashboard;
    }

    public viewLogDashboard(): void {
        this.router.navigate(['/dashboard/logs']);
    }

    public logout(): void {
        localStorage.removeItem('token');
        localStorage.removeItem('organizations');
        this.router.navigate(['']);
    }
}
