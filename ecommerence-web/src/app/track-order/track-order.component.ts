import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../services/auth/auth.service';

import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

@Component({
  selector: 'app-track-order',
  templateUrl: './track-order.component.html',
  styleUrls: ['./track-order.component.scss']
})
export class TrackOrderComponent {

  searchOrderForm!: FormGroup;
  order: any;

  @ViewChild('receiptCard')
  receiptCard!: ElementRef<HTMLDivElement>;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {}

  ngOnInit() {

    this.searchOrderForm = this.fb.group({
      trackingId: [null, [Validators.required]]
    });

  }

  submitForm() {

    this.authService
      .getOrderByTrackingId(
        this.searchOrderForm.get('trackingId')?.value
      )
      .subscribe({

        next: (res: any) => {
          console.log(res);
          this.order = res;
        },

        error: (err) => {
          console.error('Order not found:', err);
          this.order = null;
        }

      });

  }

  // Download Receipt as PDF
  async downloadReceipt() {

    if (!this.order || !this.receiptCard) {
      return;
    }

    try {

      const element = this.receiptCard.nativeElement;

      // Convert Receipt HTML to Canvas
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });

      // Convert Canvas to Image
      const imageData = canvas.toDataURL('image/png');

      // Create PDF
      const pdf = new jsPDF('p', 'mm', 'a4');

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      // Calculate Image Size
      const maxWidth = 180;
      const maxHeight = 260;

      let imgWidth = maxWidth;
      let imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Fit Receipt inside A4 page
      if (imgHeight > maxHeight) {
        imgHeight = maxHeight;
        imgWidth = (canvas.width * imgHeight) / canvas.height;
      }

      // Center Receipt
      const x = (pageWidth - imgWidth) / 2;
      const y = (pageHeight - imgHeight) / 2;

      // Add Receipt Image to PDF
      pdf.addImage(
        imageData,
        'PNG',
        x,
        y,
        imgWidth,
        imgHeight
      );

      // Download PDF
      pdf.save(`Receipt-${this.order.trackingId}.pdf`);

    } catch (error) {

      console.error('Receipt Download Failed:', error);

    }

  }

}