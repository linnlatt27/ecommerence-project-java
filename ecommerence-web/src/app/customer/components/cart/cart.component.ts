import { Component } from '@angular/core';
import { CustomerService } from '../../services/customer.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PlaceOrderComponent } from '../place-order/place-order.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss'],
})
export class CartComponent {
  cartItems: any[] = [];
  order: any;

  couponForm!: FormGroup;
  showSnackBar = false;
  snackBarMessage = '';
  isError = false;
  isPlaceOrderOpen = false;

  constructor(
    private customerService: CustomerService,
    private fb: FormBuilder,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.couponForm = this.fb.group({
      code: [null, [Validators.required]],
    });
    this.getCart();
  }

  applyCoupon() {
    this.customerService
      .applyCoupon(this.couponForm.get(['code'])!.value)
      .subscribe({
        next: (res) => {
          console.log('Apply Coupon Response:', res);
          this.isError = false;
          this.snackBarMessage = 'Coupon Applied Successfully';
          this.showSnackBar = true;

          setTimeout(() => {
            this.showSnackBar = false;
          }, 5000);

          this.getCart();
        },
        error: (err) => {
          this.isError = true;
          this.snackBarMessage =
            err?.error?.message || err?.error || 'Failed to apply coupon';
          this.showSnackBar = true;
        },
      });
  }

  getCart() {
    this.cartItems = [];
    this.customerService.getCartByUserId().subscribe((res) => {
      this.order = res;
      res.cartItems.forEach((element) => {
        element.processedImg = 'data:image/jpeg;base64,' + element.returnedImg;
        this.cartItems.push(element);
      });
    });
  }

  // increaseQuantity(productId:any){
  //    this.customerService.increaseProductQuantity(productId).subscribe({
  //   next: (res: any) => {
  //     this.isError = false;
  //     this.snackBarMessage = 'Product Quantity increased';
  //     this.showSnackBar = true;

  //     setTimeout(() => {
  //       this.showSnackBar = false;
  //     }, 5000);

  //   }
  // });
  // }

  increaseQuantity(productId: number) {
    this.customerService.increaseProductQuantity(productId).subscribe({
      next: (res: any) => {
        this.showSnackBar = true;
        this.isError = false;
        this.snackBarMessage = 'Product Quantity increased';

        // Reload cart and order details
        this.getCart();
      },

      error: (err) => {
        console.log(err);
      },
    });
  }

  decreaseQuantity(productId: number) {
    this.customerService.decreaseProductQuantity(productId).subscribe({
      next: (res: any) => {
        this.showSnackBar = true;
        this.isError = false;
        this.snackBarMessage = 'Product Quantity decreased';

        // Reload cart and order details
        this.getCart();
      },

      error: (err) => {
        console.log(err);
      },
    });
  }

  removeFromCart(productId: number) {
    this.customerService.removeFromCart(productId).subscribe({
      next: () => {
        this.isError = false;
        this.snackBarMessage = 'Product removed from cart';
        this.showSnackBar = true;

        setTimeout(() => {
          this.showSnackBar = false;
        }, 5000);

        this.getCart();
      },
      error: (err) => {
        this.isError = true;
        this.snackBarMessage =
          err?.error?.message || err?.error || 'Failed to remove product';
        this.showSnackBar = true;

        setTimeout(() => {
          this.showSnackBar = false;
        }, 5000);
      },
    });
  }

  placeOrder() {
    this.router.navigateByUrl('/customer/place-order');
  }
}
