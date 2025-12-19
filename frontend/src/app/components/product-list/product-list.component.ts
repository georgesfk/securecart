import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
}

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="products-container">
      <header class="header">
        <h1>SecureCart Products</h1>
        <div class="user-info">
          <span>Welcome, {{ username }}!</span>
          <button (click)="logout()" class="btn btn-secondary">Logout</button>
        </div>
      </header>

      <div class="search-section">
        <div class="search-bar">
          <input
            type="text"
            [(ngModel)]="searchTerm"
            (input)="onSearchInput()"
            placeholder="Search products..."
            class="search-input">
          <button (click)="searchProducts()" class="btn btn-primary">Search</button>
          <button (click)="loadProducts()" class="btn btn-outline">Refresh</button>
        </div>
      </div>

      <div class="products-section">
        <div *ngIf="isLoading" class="loading-spinner">
          <div class="spinner"></div>
          <p>Loading products...</p>
        </div>

        <div *ngIf="!isLoading && products.length === 0" class="no-products">
          <p>No products found.</p>
        </div>

        <div *ngIf="!isLoading && products.length > 0" class="products-grid">
          <div *ngFor="let product of products" class="product-card">
            <div class="product-header">
              <h3>{{ product.name }}</h3>
              <span class="product-id">#{{ product.id }}</span>
            </div>
            <p class="product-description">{{ product.description || 'No description available' }}</p>
            <div class="product-details">
              <div class="product-price">\${{ product.price | number:'1.2-2' }}</div>
              <div class="product-stock" [class.low-stock]="product.stock < 10">
                Stock: {{ product.stock }} units
              </div>
            </div>
          </div>
        </div>

        <div *ngIf="errorMessage" class="alert alert-error">
          {{ errorMessage }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .products-container {
      min-height: 100vh;
      background: #f8f9fa;
    }

    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 1rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }

    .header h1 {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 600;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .user-info span {
      font-weight: 500;
    }

    .search-section {
      padding: 2rem;
      background: white;
      border-bottom: 1px solid #e1e5e9;
    }

    .search-bar {
      display: flex;
      gap: 1rem;
      max-width: 600px;
    }

    .search-input {
      flex: 1;
      padding: 0.75rem;
      border: 2px solid #e1e5e9;
      border-radius: 5px;
      font-size: 1rem;
      transition: border-color 0.3s ease;
    }

    .search-input:focus {
      outline: none;
      border-color: #667eea;
    }

    .btn {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 5px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      white-space: nowrap;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .btn-outline {
      background: transparent;
      color: #667eea;
      border: 2px solid #667eea;
    }

    .btn-outline:hover {
      background: #667eea;
      color: white;
    }

    .btn-secondary {
      background: rgba(255,255,255,0.2);
      color: white;
      border: 1px solid rgba(255,255,255,0.3);
    }

    .btn-secondary:hover {
      background: rgba(255,255,255,0.3);
    }

    .products-section {
      padding: 2rem;
    }

    .loading-spinner {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem;
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: 1rem;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .no-products {
      text-align: center;
      padding: 3rem;
      color: #6c757d;
      font-size: 1.1rem;
    }

    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .product-card {
      background: white;
      border-radius: 10px;
      padding: 1.5rem;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      border: 1px solid #e1e5e9;
    }

    .product-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 20px rgba(0,0,0,0.15);
    }

    .product-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }

    .product-header h3 {
      margin: 0;
      color: #333;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .product-id {
      color: #6c757d;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .product-description {
      color: #666;
      margin-bottom: 1rem;
      line-height: 1.5;
    }

    .product-details {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .product-price {
      font-size: 1.25rem;
      font-weight: 700;
      color: #28a745;
    }

    .product-stock {
      font-size: 0.875rem;
      font-weight: 500;
      color: #6c757d;
      padding: 0.25rem 0.5rem;
      border-radius: 3px;
      background: #f8f9fa;
    }

    .product-stock.low-stock {
      color: #dc3545;
      background: #f8d7da;
    }

    .alert {
      margin-top: 1rem;
      padding: 1rem;
      border-radius: 5px;
      text-align: center;
    }

    .alert-error {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    @media (max-width: 768px) {
      .header {
        flex-direction: column;
        gap: 1rem;
        text-align: center;
      }

      .search-bar {
        flex-direction: column;
      }

      .products-grid {
        grid-template-columns: 1fr;
      }

      .product-details {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }
    }
  `]
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  searchTerm: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';
  username: string = '';

  private searchTimeout: any;

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit() {
    const token = localStorage.getItem('authToken');
    const storedUsername = localStorage.getItem('username');

    if (!token) {
      this.router.navigate(['/login']);
      return;
    }

    this.username = storedUsername || 'User';
    this.loadProducts();
  }

  loadProducts() {
    this.isLoading = true;
    this.errorMessage = '';

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${localStorage.getItem('authToken')}`
    });

    this.http.get<Product[]>('/api/products', { headers }).subscribe({
      next: (products) => {
        this.products = products;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        if (error.status === 401) {
          this.logout();
        } else {
          this.errorMessage = 'Failed to load products. Please try again.';
        }
      }
    });
  }

  searchProducts() {
    if (!this.searchTerm.trim()) {
      this.loadProducts();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${localStorage.getItem('authToken')}`
    });

    const url = `/api/products/search?name=${encodeURIComponent(this.searchTerm.trim())}`;

    this.http.get<Product[]>(url, { headers }).subscribe({
      next: (products) => {
        this.products = products;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        if (error.status === 401) {
          this.logout();
        } else {
          this.errorMessage = 'Search failed. Please try again.';
        }
      }
    });
  }

  onSearchInput() {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      if (this.searchTerm.trim()) {
        this.searchProducts();
      } else {
        this.loadProducts();
      }
    }, 300);
  }

  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('username');
    this.router.navigate(['/login']);
  }
}
