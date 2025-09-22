import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from './components';

@Component({
    imports: [RouterModule, NavbarComponent],
    selector: 'app-root',
    templateUrl: './app.html',
})
export class App {}
