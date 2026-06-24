import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, takeUntil, finalize } from 'rxjs';
import { Order, getStatusConfig } from '../../models/order.model';
import { NotificationService } from '../../services/notification.service';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatTooltipModule
  ],
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.scss']
})
export class OrderDetailComponent implements OnInit, OnDestroy {
  order: Order | null = null;
  isLoading = false;
  isProcessing = false;
  displayedColumns: string[] = ['productName', 'quantity', 'price', 'subtotal'];
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private orderService: OrderService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadOrder(+id);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadOrder(id: number): void {
    this.isLoading = true;
    this.orderService.getOrderById(id)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (order) => {
          this.order = order;
          this.order.items = this.order.items.map(item => ({
            ...item,
            subtotal: item.quantity * item.price
          }));
        },
        error: () => {
          // Error handled by interceptor
        }
      });
  }

  getStatusConfig(status: any) {
    return getStatusConfig(status);
  }

  canProcessOrder(): boolean {
    return this.order?.status === 'Pending';
  }

  calculateTotal(items: any[]): number {
    return items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  }

  processOrder(): void {
    if (!this.order || !this.canProcessOrder()) {
      return;
    }

    if (!confirm('Are you sure you want to process this order?')) {
      return;
    }

    this.isProcessing = true;
    this.orderService.processOrder(this.order.id)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.isProcessing = false)
      )
      .subscribe({
        next: () => {
          this.notificationService.showSuccess('Order processed successfully');
          this.loadOrder(this.order!.id);
        },
        error: () => {
          // Error handled by interceptor
        }
      });
  }

  goBack(): void {
    this.router.navigate(['/orders']);
  }
}