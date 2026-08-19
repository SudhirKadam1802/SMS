import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  username = '';
  password = '';
  loading = false;
  error = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onLogin() {

    if (!this.username || !this.password) {
      this.error = 'Please enter username and password';
      return;
    }

    this.error = '';
    this.loading = true;

    this.authService.login(this.username, this.password)
      .subscribe({

        next: () => {
          this.loading = false;
          this.router.navigate(['/dashboard']);
        },

        error: () => {
          this.loading = false;
          this.error = 'Invalid username or password';
        }

      });
  }
}