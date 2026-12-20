import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminService } from '../../service/admin.service';

@Component({
  selector: 'app-post-product',
  templateUrl: './post-product.component.html',
  styleUrls: ['./post-product.component.scss']
})
export class PostProductComponent {

  productForm : FormGroup;
  listOfCategories:any = [];
  selectedFile: File | null;
  imagePreview: string | ArrayBuffer | null;
  errorMessage: string = '';
  showSnackBar = false;
  snackBarMessage = '';
  isError = false;

  constructor(
    private fb:FormBuilder,
    private router:Router,
    private adminService:AdminService
  ){}

  onFileSelected(event:any){
    this.selectedFile = event.target.files[0];
    this.previewImage();
  }

  previewImage(){
    const reader = new FileReader();
    reader.onload =()=>{
      this.imagePreview = reader.result;
    }
    reader.readAsDataURL(this.selectedFile);
  }

  ngOnInit():void{
    this.productForm = this.fb.group({
      categoryId :[null,[Validators.required]],
      name :[null,[Validators.required]],
      price:[null,[Validators.required]],
      description:[null,[Validators.required]]
    })
    this.getAllCategories();
  }

  getAllCategories(){
    this.adminService.getAllCategories().subscribe(res=>{
      this.listOfCategories = res;
    })
  }

  addProduct():void{
    if(this.productForm.valid){
      const formData : FormData = new FormData();
      formData.append('img',this.selectedFile);
      formData.append('categoryId',this.productForm.get('categoryId').value);
      formData.append('name',this.productForm.get('name').value);
      formData.append('description',this.productForm.get('description').value);
      formData.append('price',this.productForm.get('price').value);

      this.adminService.addProduct(formData).subscribe({
        next: (res: any) => {
          if (res && res.id != null) {
            this.isError = false;
            this.snackBarMessage = 'Product Posted Successfully!';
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
          this.snackBarMessage = err?.error?.message || 'Failed to add Product';
          this.showSnackBar = true;
        }
      });
    }else{
      for(const i in this.productForm.controls){
        this.productForm.controls[i].markAsDirty();
        this.productForm.controls[i].updateValueAndValidity();
      }
    }
  }

}
