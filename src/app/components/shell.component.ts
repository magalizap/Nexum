import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavComponent } from './nav.component';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, NavComponent],
  template: `<div class="layout"><app-nav /><main class="page"><router-outlet /></main></div>`,
})
export class ShellComponent {}
