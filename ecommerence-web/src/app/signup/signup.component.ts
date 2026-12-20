import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth/auth.service';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss'],
})
export class SignupComponent {
  signupForm!: FormGroup;
  hidePassword = true;
  hideConfirmPassword = true;
  errorMessage: string = '';
  showSnackBar = false;
  snackBarMessage = '';
  isError = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.signupForm = this.fb.group({
      name: [null, [Validators.required]],
      email: [null, [Validators.required, Validators.email]],
      password: [null, [Validators.required]],
      confirmPassword: [null, Validators.required],
    });
  }

  togglePasswordVisibility() {
    this.hidePassword = !this.hidePassword;
  }

  toggleConfirmPasswordVisibility() {
    this.hideConfirmPassword = !this.hideConfirmPassword; 
  }

  onSubmit(): void {
    const password = this.signupForm.get('password')?.value;
    const confirmPassword = this.signupForm.get('confirmPassword')?.value;

    if (password !== confirmPassword) {
      this.snackBarMessage = 'Passwords do not match.';
      this.isError = true;
      this.showSnackBar = true;

      setTimeout(() => {
        this.showSnackBar = false;
      }, 5000);

      return;
    }

   this.authService.register(this.signupForm.value).subscribe(
      (response) => {
        this.snackBarMessage = 'Sign up successful!';
        this.isError = false;
        this.showSnackBar = true;

        setTimeout(() => {
          this.showSnackBar = false;
        }, 5000);

        this.router.navigateByUrl('/login');
      },
      (error) => {
        this.snackBarMessage = 'Sign up failed. Please try again.';
        this.isError = true;
        this.showSnackBar = true;

        setTimeout(() => {
          this.showSnackBar = false;
        }, 5000);
      }
    );
  }
}
