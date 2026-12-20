import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth/auth.service';
import { UserStorageService } from '../services/storage/user-storage.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
 loginForm!: FormGroup;
  hidePassword = true;
  hideConfirmPassword = true;
  errorMessage: string = '';
  showSnackBar = false;
  snackBarMessage = '';
  isError = false;

   constructor(
      private formBuilder: FormBuilder,
      private authService: AuthService,
      private router: Router,
    ) {}

     ngOnInit(): void {
        this.loginForm = this.formBuilder.group({
          email: [null, [Validators.required, Validators.email]],
          password: [null, [Validators.required]],
        });
    }

    togglePasswordVisibility() {
    this.hidePassword = !this.hidePassword;
  }

  onSubmit():void{
    const username = this.loginForm.get('email')!.value;
    const password = this.loginForm.get('password')!.value;

    this.authService.login(username,password).subscribe(
      (res)=>{
       if(UserStorageService.isAdminLoggedIn()){
        this.router.navigateByUrl('admin/dashboard');
       }else if(UserStorageService.isCustomerLoggedIn()){
        this.router.navigateByUrl('customer/dashboard');
       }
      },
        (error) => {
        this.snackBarMessage = 'LogIn failed. Please try again.';
        this.isError = true;
        this.showSnackBar = true;

        setTimeout(() => {
          this.showSnackBar = false;
        }, 5000);
      }
    )
  }

    
}
