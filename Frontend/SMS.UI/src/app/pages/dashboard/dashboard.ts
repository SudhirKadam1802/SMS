import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-dashboard',
  imports: [],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {

  username = localStorage.getItem('username') || 'User';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  goToStudents(): void {
    this.router.navigate(['/students']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}