import { Component } from '@angular/core';
import { CustomerService } from '../../services/customer.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { UserStorageService } from 'src/app/services/storage/user-storage.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent {
  productId: number = this.activatedRoute.snapshot.params['productId'];
  products: any[] = [];
  searchProductForm!: FormGroup;
  errorMessage: string = '';
  showSnackBar = false;
  snackBarMessage = '';
  isError = false;

  constructor(
    private customerService: CustomerService,
    private activatedRoute: ActivatedRoute,
    private router:Router,
    private fb: FormBuilder,
  ) {}

  ngOnInit() {
    this.getAllProducts();
    this.getWishlistProducts();
    this.searchProductForm = this.fb.group({
      title: [null, [Validators.required]],
    });

    this.searchProductForm.get('title')?.valueChanges.subscribe((value) => {
      if (!value || value.trim() === '') {
        this.getAllProducts();
      }
    });
  }

  getAllProducts() {
    this.products = [];
    this.customerService.getAllProducts().subscribe((res) => {
      console.log('API Response:', res);
      res.forEach((element) => {
        element.processedImg = 'data:image/jpeg;base64,' + element.byteImg;
        this.products.push(element);
      });
    });
  }

  getWishlistProducts() {
    const userId = UserStorageService.getUserId();
    if (!userId) return;

    this.customerService.getWishlistByUserId().subscribe({
      next: (res: any) => {
        console.log('Wishlist Response:', res);
        this.wishlistIds.clear();

        if (Array.isArray(res)) {
          res.forEach((item) => {
            const pid = item.productId ?? item.product?.id ?? item.id;
            if (pid != null) {
              this.wishlistIds.add(Number(pid));
            }
          });
        }
      },
      error: (err) => {
        console.error('Failed to load wishlist:', err);
      },
    });
  }

  submitForm() {
    this.products = [];
    const title = this.searchProductForm.get('title')!.value;
    this.customerService.getAllProductsByName(title).subscribe((res) => {
      console.log('API Response:', res);
      res.forEach((element) => {
        element.processedImg = 'data:image/jpeg;base64,' + element.byteImg;
        this.products.push(element);
      });
    });
  }

  // addToCart(id: any) {
  //   console.log(id);
  //   this.customerService.addToCart(id).subscribe({
  //     next: (res: any) => {
  //       if (res && res.id != null) {
  //         this.isError = false;
  //         this.snackBarMessage = 'Product added to Cart successfully';
  //         this.showSnackBar = true;

  //         setTimeout(() => {
  //           this.showSnackBar = false;
  //         }, 5000);
  //       }
  //     },
  //   });

  // }

  addToCart(id: any) {
    console.log('Product ID:', id);

    this.customerService.addToCart(id).subscribe({
      next: (res: any) => {
        console.log('Add to Cart Response:', res);

        // HTTP request successful ဖြစ်ရင် notification ပြမယ်
        this.isError = false;
        this.snackBarMessage = 'Product added to Cart successfully';
        this.showSnackBar = true;

        setTimeout(() => {
          this.showSnackBar = false;
        }, 5000);
      },

      error: (err) => {
        console.error('Add to Cart Error:', err);

        this.snackBarMessage =
          typeof err.error === 'string'
            ? err.error
            : err.error?.message || 'Failed to add product to Cart';

        this.showSnackBar = true;

        setTimeout(() => {
          this.showSnackBar = false;
        }, 5000);
      },
    });
  }

  wishlistIds: Set<number> = new Set<number>();


   isWishlisted(productId: number): boolean {
  return this.wishlistIds.has(productId);
   }

  addToWishlist(productId: number) {
  if (this.isWishlisted(productId)) {
    this.isError = true; // လိုအပ်ရင် info/warning style သီးသန့် ခွဲသုံးနိုင်ပါတယ်
    this.snackBarMessage = 'This product is already in your wishlist!';
    this.showSnackBar = true;

    setTimeout(() => {
      this.showSnackBar = false;
    }, 3000);
    return;
  }

  const wishlistDto = {
    productId: productId,
    userId: UserStorageService.getUserId(),
  };

  this.customerService.addProductToWishlist(wishlistDto).subscribe({
    next: (res: any) => {
      if (res && res.id != null) {
        this.wishlistIds.add(productId);
        this.isError = false;
        this.snackBarMessage = 'Product Added to Wishlist Successfully!';
        this.showSnackBar = true;
      } else {
        this.isError = true;
        this.snackBarMessage = res?.message || 'This product is already in your wishlist!';
        this.showSnackBar = true;
      }

      setTimeout(() => {
        this.showSnackBar = false;
      }, 3000);
    },
    error: (err) => {
      console.error('Wishlist Error:', err);
      this.isError = true;
      this.snackBarMessage =
        typeof err.error === 'string'
          ? err.error
          : err.error?.message || 'Failed to add product to Wishlist!';
      this.showSnackBar = true;

      setTimeout(() => {
        this.showSnackBar = false;
      }, 3000);
    },
  });
}
}
