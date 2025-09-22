import { Route } from '@angular/router';
import { HomeComponent, LogComponent, TaskComponent } from './components';

export const appRoutes: Route[] = [
    { path: '', component: HomeComponent },
    { path: 'dashboard/tasks', component: TaskComponent },
    { path: 'dashboard/logs', component: LogComponent },
    { path: '**', redirectTo: '' },
];
