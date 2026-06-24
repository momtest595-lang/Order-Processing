import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, takeUntil } from 'rxjs';
import { animate, style, transition, trigger } from '@angular/animations';
import { NotificationService } from '../../services/notification.service';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-create-order',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './create-order.component.html',
  styleUrls: ['./create-order.component.scss'],
  animations: [
    trigger('slideIn', [
      transition(':enter', [
        style({ transform: 'translateY(-10px)', opacity: 0 }),
        animate('300ms ease-out', style({ transform: 'translateY(0)', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translateY(-10px)', opacity: 0 }))
      ])
    ])
  ]
})
export class CreateOrderComponent implements OnInit, OnDestroy {
  orderForm!: FormGroup;
  isSubmitting = false;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private orderService: OrderService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initForm(): void {
    this.orderForm = this.fb.group({
      customerName: ['', [Validators.required, Validators.minLength(3)]],
      items: this.fb.array([this.createItemFormGroup()])
    });
  }

  createItemFormGroup(): FormGroup {
    return this.fb.group({
      productName: ['', [Validators.required, Validators.minLength(2)]],
      quantity: [1, [Validators.required, Validators.min(1)]],
      price: [0, [Validators.required, Validators.min(0.01)]]
    });
  }

  get itemsFormArray(): FormArray {
    return this.orderForm.get('items') as FormArray;
  }

  addItem(): void {
    this.itemsFormArray.push(this.createItemFormGroup());
    this.notificationService.showInfo('Item added');
  }

  removeItem(index: number): void {
    if (this.itemsFormArray.length > 1) {
      this.itemsFormArray.removeAt(index);
      this.notificationService.showInfo('Item removed');
    } else {
      this.notificationService.showInfo('You need at least one item');
    }
  }

  calculateTotal(): number {
    let total = 0;
    this.itemsFormArray.controls.forEach(item => {
      const quantity = item.get('quantity')?.value || 0;
      const price = item.get('price')?.value || 0;
      total += quantity * price;
    });
    return total;
  }

  onSubmit(): void {
    if (this.orderForm.invalid) {
      this.orderForm.markAllAsTouched();
      this.notificationService.showError('Please fill all required fields correctly');
      return;
    }

    this.isSubmitting = true;
    const formValue = this.orderForm.value;

    const orderData = {
      customerName: formValue.customerName,
      items: formValue.items.map((item: any) => ({
        productName: item.productName,
        quantity: item.quantity,
        price: item.price
      }))
    };

    this.orderService.createOrder(orderData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (order) => {
          this.notificationService.showSuccess('Order created successfully! 🎉');
          this.router.navigate(['/orders', order.id]);
        },
        error: () => {
          this.isSubmitting = false;
        },
        complete: () => {
          this.isSubmitting = false;
        }
      });
  }

  onCancel(): void {
    if (this.orderForm.dirty) {
      if (confirm('You have unsaved changes. Are you sure you want to leave?')) {
        this.router.navigate(['/orders']);
      }
    } else {
      this.router.navigate(['/orders']);
    }
  }

  getErrorMessage(controlName: string): string {
    const control = this.orderForm.get(controlName);
    if (control?.hasError('required')) {
      return 'Customer name is required';
    }
    if (control?.hasError('minlength')) {
      return 'Minimum length is 3 characters';
    }
    return '';
  }

  getItemErrorMessage(itemIndex: number, controlName: string): string {
    const itemGroup = this.itemsFormArray.at(itemIndex) as FormGroup;
    const control = itemGroup.get(controlName);
    if (control?.hasError('required')) {
      if (controlName === 'productName') return 'Product name is required';
      if (controlName === 'quantity') return 'Quantity is required';
      if (controlName === 'price') return 'Price is required';
    }
    if (control?.hasError('minlength')) {
      return 'Minimum length is 2 characters';
    }
    if (control?.hasError('min')) {
      if (controlName === 'quantity') return 'Quantity must be at least 1';
      if (controlName === 'price') return 'Price must be greater than 0';
    }
    return '';
  }
}