import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminService } from '../../service/admin.service';

@Component({
  selector: 'app-update-product',
  templateUrl: './update-product.component.html',
  styleUrls: ['./update-product.component.scss']
})
export class UpdateProductComponent {

  productId = this.activatedRoute.snapshot.params['productId'];

  productForm : FormGroup;
  listOfCategories:any = [];
  selectedFile: File | null;
  existingImage: string | null = null;
  imgChanged = false;
  imagePreview: string | ArrayBuffer | null;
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

  onFileSelected(event:any){
    this.selectedFile = event.target.files[0];
    this.previewImage();

    this.imgChanged = true;
    this.existingImage = null;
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
    this.getProductById();
  }

  getAllCategories(){
    this.adminService.getAllCategories().subscribe(res=>{
      this.listOfCategories = res;
    })
  }

  getProductById(){
    this.adminService.getProductById(this.productId).subscribe(res=>{
      this.productForm.patchValue(res);
      this.existingImage = 'data:image/jpeg;base64,' + res.byteImg;
    })
  }

  updateProduct():void{
    if(this.productForm.valid){
      const formData : FormData = new FormData();
      if(this.imgChanged && this.selectedFile){
        formData.append('img',this.selectedFile);
      }
      
      formData.append('categoryId',this.productForm.get('categoryId').value);
      formData.append('name',this.productForm.get('name').value);
      formData.append('description',this.productForm.get('description').value);
      formData.append('price',this.productForm.get('price').value);

      this.adminService.updateProduct(this.productId,formData).subscribe({
        next: (res: any) => {
          if (res && res.id != null) {
            this.isError = false;
            this.snackBarMessage = 'Product Updated Successfully!';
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
