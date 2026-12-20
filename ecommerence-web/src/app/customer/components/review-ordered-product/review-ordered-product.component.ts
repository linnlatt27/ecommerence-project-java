import { Component } from '@angular/core';
import { CustomerService } from '../../services/customer.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { UserStorageService } from 'src/app/services/storage/user-storage.service';

@Component({
  selector: 'app-review-ordered-product',
  templateUrl: './review-ordered-product.component.html',
  styleUrls: ['./review-ordered-product.component.scss']
})
export class ReviewOrderedProductComponent {

  productId:number = this.activatedRoute.snapshot.params["productId"];
  reviewForm!:FormGroup;
  selectedFile: File | null;
  imagePreview: string | ArrayBuffer | null;
  showSnackBar = false;
  snackBarMessage = '';
  isError = false;

  constructor(
       private fb:FormBuilder,
       private router:Router,
       private customerService:CustomerService,
       private activatedRoute:ActivatedRoute
     ){}

  ngOnInit(){
    this.reviewForm = this.fb.group({
      rating:[null,[Validators.required]],
      description:[null,[Validators.required]]
    })
  }

  onFileSelected(event:any){
    this.selectedFile = event.target.files[0];
    this.previewImage();
  }

  previewImage(){
    const reader = new FileReader();
    reader.onload = ()=>{
      this.imagePreview = reader.result;
    }
    reader.readAsDataURL(this.selectedFile);
  }


   submitForm():void{
      const formData : FormData = new FormData();
      formData.append('img',this.selectedFile);
      formData.append('productId',this.productId.toString());
      formData.append('userId',UserStorageService.getUserId().toString());
      formData.append('rating',this.reviewForm.get('rating').value);
      formData.append('description',this.reviewForm.get('description').value);

      this.customerService.giveReview(formData).subscribe({
        next: (res: any) => {
          if (res && res.id != null) {
            this.isError = false;
            this.snackBarMessage = 'Review Posted Successfully!';
            this.showSnackBar = true;
            
            setTimeout(() => {
              this.router.navigateByUrl('/customer/my-orders');
            }, 1500);
          } else {
            this.isError = true;
            this.snackBarMessage = res?.message || 'Something went wrong!';
            this.showSnackBar = true;
          }
        },
        error: (err) => {
          this.isError = true;
          this.snackBarMessage = err?.error?.message || 'Failed to add Product';
          this.showSnackBar = true;
        }
      });
    }



}
