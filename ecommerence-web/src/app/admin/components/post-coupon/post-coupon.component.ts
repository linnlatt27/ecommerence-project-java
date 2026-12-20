import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminService } from '../../service/admin.service';

@Component({
  selector: 'app-post-coupon',
  templateUrl: './post-coupon.component.html',
  styleUrls: ['./post-coupon.component.scss'],
})
export class PostCouponComponent {
  couponForm!: FormGroup;
  errorMessage: string = '';
  showSnackBar = false;
  snackBarMessage = '';
  isError = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private adminService: AdminService,
  ) {}

  ngOnInit(): void {
    this.couponForm = this.fb.group({
      name: [null, [Validators.required]],
      code: [null, [Validators.required]],
      discount: [null, [Validators.required]],
      expirationDate: [null, [Validators.required]],
    });
  }

  addCoupon(): void {
    if (this.couponForm.valid) {
      this.adminService.addCoupon(this.couponForm.value).subscribe({
        next: (res: any) => {
          if (res && res.id != null) {
            this.isError = false;
            this.snackBarMessage = 'Coupon Posted Successfully!';
            this.showSnackBar = true;

            setTimeout(() => {
              this.router.navigateByUrl('/admin/dashboard');
            }, 1500);
          } else {
            this.isError = true;
            this.snackBarMessage = res?.message || 'Something went wrong!';
            this.showSnackBar = true;
          }
        },
        error: (err) => {
          this.isError = true;
          this.snackBarMessage = err?.error?.message || 'Failed to add coupon';
          this.showSnackBar = true;
        },
      });
    } else {
      this.couponForm.markAllAsTouched();
    }
  }
}
