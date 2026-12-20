import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminService } from '../../service/admin.service';

@Component({
  selector: 'app-post-product-faq',
  templateUrl: './post-product-faq.component.html',
  styleUrls: ['./post-product-faq.component.scss']
})
export class PostProductFaqComponent {

  productId: number = this.activatedRoute.snapshot.params["productId"];
  FAQForm! : FormGroup;

  errorMessage: string = '';
  showSnackBar = false;
  snackBarMessage = '';
  isError = false;


 constructor(
     private fb:FormBuilder,
     private router:Router,
     private adminService:AdminService,
     private activatedRoute:ActivatedRoute
   ){}

  ngOnInit(){
    this.FAQForm = this.fb.group({
      question: [null,[Validators.required]],
      answer: [null,[Validators.required]]
    })
  }

  postFAQ(){
    this.adminService.postFAQ(this.productId,this.FAQForm.value).subscribe({
        next: (res: any) => {
          if (res && res.id != null) {
            this.isError = false;
            this.snackBarMessage = 'FAQ Posted Successfully!';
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
          this.snackBarMessage = err?.error?.message || 'Failed to add FAQ';
          this.showSnackBar = true;
        }
      });
  }

}
