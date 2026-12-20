import { Component } from '@angular/core';
import { AdminService } from '../../service/admin.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {

  products:any[] = [];
  searchProductForm!: FormGroup;
   errorMessage: string = '';
  showSnackBar = false;
  snackBarMessage = '';
  isError = false;

  constructor(private adminService:AdminService,
    private fb:FormBuilder
  ){}

  ngOnInit(){
    this.getAllProducts();
    this.searchProductForm = this.fb.group({
      title:[null,[Validators.required]]
    })

    this.searchProductForm.get('title')?.valueChanges.subscribe(value => {
    if (!value || value.trim() === '') {
      this.getAllProducts();
    }
  });
  }

  getAllProducts(){
    this.products = [];
    this.adminService.getAllProducts().subscribe(res=>{
       console.log('API Response:', res);
      res.forEach(element => {
       element.processedImg = 'data:image/jpeg;base64,' + element.byteImg; 
      this.products.push(element);
      });
    })
  }

  

  submitForm(){
    this.products = [];
    const title = this.searchProductForm.get('title')!.value;
    this.adminService.getAllProductsByName(title).subscribe(res=>{
       console.log('API Response:', res);
      res.forEach(element => {
       element.processedImg = 'data:image/jpeg;base64,' + element.byteImg; 
      this.products.push(element);
      });
    })
  }

  deleteProduct(productId:any){
     this.adminService.deleteProduct(productId).subscribe({
        next: (res: any) => {
          if (res && res.id != null) {
            this.isError = false;
            this.snackBarMessage = 'Product Deleted Successfully!';
            this.showSnackBar = true;
          } else {
            this.isError = true;
            this.snackBarMessage = res?.message || 'Something went wrong!';
            this.showSnackBar = true;
          }
          this.getAllProducts();
        },
        error: (err) => {
          this.isError = true;
          this.snackBarMessage = err?.error?.message || 'Failed to delete Product';
          this.showSnackBar = true;
        }
      });
  }

}
