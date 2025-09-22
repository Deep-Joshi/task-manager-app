import { Component, inject, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HomeService } from '../../services/home';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    styleUrls: ['./home.component.scss'],
    templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit {
    private fb = inject(FormBuilder);
    private router = inject(Router);

    public message = 'Loading...';
    public showPassword = false;
    public loginForm: FormGroup;
    public isLoading = false;
    public isRegisterMode = false;
    public isDarkMode = false;
    public errorMessage = '';

    public constructor(private homeService: HomeService) {
        this.loginForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required]],
        });
    }

    public ngOnInit(): void {
        const savedTheme = localStorage.getItem('theme');
        this.isDarkMode = savedTheme === 'dark';

        if (this.isDarkMode) document.documentElement.classList.add('dark');
        this.homeService.testConnection().subscribe({
            next: (res) => (this.message = res),
            error: () => (this.message = 'Something went wrong. Please try again later!'),
        });
    }

    public toggleDarkMode(): void {
        this.isDarkMode = !this.isDarkMode;
        const html = document.documentElement;

        if (this.isDarkMode) {
            html.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            html.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }

    public toggleMode(): void {
        this.isRegisterMode = !this.isRegisterMode;
    }

    public togglePasswordVisibility(): void {
        this.showPassword = !this.showPassword;
    }
    public onSubmit(): void {
        if (this.loginForm.valid) {
            this.isLoading = true;
            this.errorMessage = '';
            const { email, password } = this.loginForm.value;

            const action$ = this.isRegisterMode
                ? this.homeService.register(email, password)
                : this.homeService.login(email, password);

            action$.subscribe({
                next: (res: any) => {
                    this.isLoading = false;
                    if (!this.isRegisterMode && res?.accessToken) {
                        localStorage.setItem('organizations', JSON.stringify(res.organizationInfo));
                        localStorage.setItem('token', res.accessToken);
                        this.router.navigate(['/dashboard/tasks']);
                    } else {
                        this.isRegisterMode = false;
                    }
                },
                error: (err) => {
                    this.isLoading = false;
                    this.errorMessage = err.error?.message || 'Operation failed';
                },
            });
        }
    }
}
