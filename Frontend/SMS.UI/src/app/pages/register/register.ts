import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  username = '';
  password = '';
  confirmPassword = '';
  loading = false;
  error = '';
  success = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onRegister() {

    this.error = '';
    this.success = '';

    // Validation
    if (!this.username.trim()) {
      this.error = 'Username is required';
      return;
    }

    if (!this.password) {
      this.error = 'Password is required';
      return;
    }

    if (!this.confirmPassword) {
      this.error = 'Please confirm your password';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error = 'Passwords do not match';
      return;
    }

    if (this.password.length < 3) {
      this.error = 'Password must be at least 3 characters';
      return;
    }

    this.loading = true;

    // Call backend register API
    this.authService.register(this.username, this.password)
      .subscribe({

        next: () => {
          this.loading = false;
          this.success = 'Registration successful! Redirecting to login...';
          
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        },

        error: (error) => {
          this.loading = false;
          
          if (error.status === 400) {
            this.error = 'Username already exists';
          } else {
            this.error = 'Registration failed. Please try again.';
          }
        }

      });
  }
}