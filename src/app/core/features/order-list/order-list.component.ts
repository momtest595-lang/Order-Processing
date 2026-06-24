import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, takeUntil, finalize } from 'rxjs';
import { Order, getStatusConfig } from '../../models/order.model';
import { NotificationService } from '../../services/notification.service';
import { OrderService } from '../../services/order.service';


@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.scss']
})
export class OrderListComponent implements OnInit, OnDestroy {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  displayedColumns: string[] = ['id', 'customerName', 'totalAmount', 'status', 'createdDate', 'actions'];
  isLoading = false;
  filterValue: string = '';
  private destroy$ = new Subject<void>();

  constructor(
    private orderService: OrderService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadOrders(): void {
    this.isLoading = true;
    this.orderService.getAllOrders()
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (orders) => {
          this.orders = orders;
          this.filteredOrders = orders;
        },
        error: () => {
          // Error handled by interceptor
        }
      });
  }

  getStatusConfig(status: any) {
    return getStatusConfig(status);
  }

  canProcessOrder(status: string): boolean {
    return status === 'Pending';
  }

  getOrdersByStatus(status: string): number {
    return this.orders.filter(o => o.status === status).length;
  }

  applyFilter(event: any): void {
    this.filterValue = event.target.value.toLowerCase().trim();
    if (!this.filterValue) {
      this.filteredOrders = this.orders;
      return;
    }
    this.filteredOrders = this.orders.filter(order => 
      order.customerName.toLowerCase().includes(this.filterValue) ||
      order.id.toString().includes(this.filterValue) ||
      order.status.toLowerCase().includes(this.filterValue)
    );
  }

  clearFilter(): void {
    this.filterValue = '';
    this.filteredOrders = this.orders;
    const searchInput = document.querySelector('.search-box input') as HTMLInputElement;
    if (searchInput) {
      searchInput.value = '';
    }
  }

  processOrder(id: number): void {
    if (!confirm('Are you sure you want to process this order?')) {
      return;
    }

    this.orderService.processOrder(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.notificationService.showSuccess('Order processed successfully');
          this.loadOrders();
        },
        error: () => {
          // Error handled by interceptor
        }
      });
  }
}