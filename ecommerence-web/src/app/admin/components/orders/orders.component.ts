import { Component } from '@angular/core';
import { AdminService } from '../../service/admin.service';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss'],
})
export class OrdersComponent {
  orders: any;
  errorMessage: string = '';
  showSnackBar = false;
  snackBarMessage = '';
  isError = false;

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.getPlacedOrders();
  }

  getPlacedOrders() {
    this.adminService.getPlacedOrders().subscribe((res) => {
      this.orders = res;
    });
  }

  changeOrderStatus(orderId: number, status: string) {
    this.adminService.changeOrderStatus(orderId, status).subscribe({
      next: (res) => {
        this.isError = false;
        this.snackBarMessage = 'Order Status Change Successfully';
        this.showSnackBar = true;

        setTimeout(() => {
          this.showSnackBar = false;
        }, 5000);

        this.getPlacedOrders();
      },
      error: (err) => {
        this.isError = true;
        this.snackBarMessage =
          err?.error?.message || err?.error || 'Failed to status change';
        this.showSnackBar = true;
      },
    });
  }
}
