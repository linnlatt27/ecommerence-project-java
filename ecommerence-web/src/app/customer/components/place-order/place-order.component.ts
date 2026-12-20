import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CustomerService } from '../../services/customer.service';
import { Router } from '@angular/router';

// Declare Stripe as global (loaded from index.html script tag)
declare var Stripe: any;

@Component({
  selector: 'app-place-order',
  templateUrl: './place-order.component.html',
  styleUrls: ['./place-order.component.scss'],
})
export class PlaceOrderComponent implements OnInit, AfterViewInit, OnDestroy {
  orderForm!: FormGroup;
  showSnackBar = false;
  snackBarMessage = '';
  isError = false;

  // Payment method selection
  selectedPaymentMethod: 'CASH_ON_DELIVERY' | 'STRIPE' = 'CASH_ON_DELIVERY';

  // Stripe
  stripe: any;
  elements: any;
  cardElement: any;
  isStripeLoading = false;
  isCardMounted = false;

  // Stripe public key
  private readonly STRIPE_PUBLIC_KEY = 'pk_test_51UeDYLR8RWc1cYDtb8YPfUGxznjM9d9ZZBSndG9T8tgox1tQwWsZcTIjS1fFKetJ9wu9I1OZ53A1S5B3xS1gJs7N000Wj2j7Mp';

  constructor(
    private customerService: CustomerService,
    private fb: FormBuilder,
    private router: Router,
  ) {}

  ngOnInit() {
    this.orderForm = this.fb.group({
      address: [null, [Validators.required]],
      orderDescription: [null],
    });

    // Initialize Stripe
    this.stripe = Stripe(this.STRIPE_PUBLIC_KEY);
    this.elements = this.stripe.elements();
  }

  ngAfterViewInit() {
    // Mount card element if Stripe is selected by default (not needed here since COD is default)
  }

  ngOnDestroy() {
    // Unmount card element to avoid memory leaks
    if (this.cardElement) {
      this.cardElement.destroy();
      this.isCardMounted = false;
    }
  }

  /**
   * Called when user selects payment method radio button.
   * Mounts or unmounts Stripe card element accordingly.
   */
  onPaymentMethodChange(method: 'CASH_ON_DELIVERY' | 'STRIPE') {
    this.selectedPaymentMethod = method;

    if (method === 'STRIPE') {
      // Give Angular a tick to render the #card-element div first
      setTimeout(() => this.mountStripeCard(), 50);
    } else {
      if (this.cardElement) {
        this.cardElement.destroy();
        this.cardElement = null;
        this.isCardMounted = false;
      }
    }
  }

  private mountStripeCard() {
    if (this.isCardMounted) return;

    const cardDiv = document.getElementById('card-element');
    if (!cardDiv) {
      console.error('card-element div not found');
      return;
    }

    this.cardElement = this.elements.create('card', {
      style: {
        base: {
          fontSize: '16px',
          color: '#424770',
          '::placeholder': { color: '#aab7c4' },
        },
        invalid: { color: '#9e2146' },
      },
    });

    this.cardElement.mount('#card-element');
    this.isCardMounted = true;

    // Show card errors in real-time
    this.cardElement.on('change', (event: any) => {
      const displayError = document.getElementById('card-errors');
      if (displayError) {
        displayError.textContent = event.error ? event.error.message : '';
      }
    });
  }

  /**
   * Main submit handler — routes to COD or Stripe flow
   */
  placeOrder() {
    if (this.orderForm.invalid) return;

    if (this.selectedPaymentMethod === 'STRIPE') {
      this.payWithStripe();
    } else {
      this.placeOrderWithCOD();
    }
  }

  /**
   * Cash on Delivery — existing flow, paymentIntentId is null
   */
  private placeOrderWithCOD() {
    const orderDto = {
      ...this.orderForm.value,
      paymentIntentId: null,
    };

    this.customerService.placeOrder(orderDto).subscribe({
      next: (res: any) => {
        if (res && res.id != null) {
          this.showSuccess('Order Placed Successfully (Cash on Delivery)');
          setTimeout(() => this.router.navigateByUrl('/customer/order-place'), 1500);
        } else {
          this.showError(res?.message || 'Something went wrong!');
        }
      },
      error: (err) => {
        this.showError(err?.error?.message || 'Failed to place order');
      },
    });
  }

  /**
   * Stripe payment flow:
   * 1. Get cart amount from backend
   * 2. Create PaymentIntent
   * 3. Confirm card payment with Stripe.js
   * 4. Place order with paymentIntentId
   */
  private async payWithStripe() {
    this.isStripeLoading = true;

    try {
      // Step 1: Get cart to know the amount
      const cart = await this.customerService.getCartByUserId().toPromise();
      const amountInCents = cart.amount * 100; // convert to cents

      // Step 2: Create PaymentIntent on backend
      const intentRes = await this.customerService.createPaymentIntent(amountInCents).toPromise();
      const clientSecret: string = intentRes.clientSecret;

      // Step 3: Confirm card payment using Stripe.js
      const { error, paymentIntent } = await this.stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: this.cardElement,
        },
      });

      if (error) {
        this.isStripeLoading = false;
        this.showError(error.message || 'Payment failed. Please try again.');
        return;
      }

      if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Step 4: Place order with paymentIntentId
        const orderDto = {
          ...this.orderForm.value,
          paymentIntentId: paymentIntent.id,
        };

        this.customerService.placeOrder(orderDto).subscribe({
          next: (res: any) => {
            this.isStripeLoading = false;
            if (res && res.id != null) {
              this.showSuccess('Payment Successful! Order Placed.');
              setTimeout(() => this.router.navigateByUrl('/customer/order-place'), 1500);
            } else {
              this.showError(res?.message || 'Order could not be placed after payment.');
            }
          },
          error: (err) => {
            this.isStripeLoading = false;
            this.showError(err?.error?.message || 'Order placement failed after payment.');
          },
        });
      }
    } catch (err: any) {
      this.isStripeLoading = false;
      this.showError(err?.message || 'An unexpected error occurred.');
    }
  }

  private showSuccess(message: string) {
    this.isError = false;
    this.snackBarMessage = message;
    this.showSnackBar = true;
  }

  private showError(message: string) {
    this.isError = true;
    this.snackBarMessage = message;
    this.showSnackBar = true;
  }
}
