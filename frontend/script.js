// SecureCart Frontend JavaScript
class SecureCart {
    constructor() {
        this.baseUrl = 'http://localhost:8080/api';
        this.token = localStorage.getItem('authToken');
        this.init();
    }

    init() {
        this.bindEvents();
        this.checkAuthStatus();
    }

    bindEvents() {
        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Logout button
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.handleLogout();
        });

        // Search functionality
        document.getElementById('searchBtn').addEventListener('click', () => {
            this.searchProducts();
        });

        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchProducts();
            }
        });

        // Refresh button
        document.getElementById('refreshBtn').addEventListener('click', () => {
            this.loadProducts();
        });
    }

    checkAuthStatus() {
        if (this.token) {
            this.showProductsSection();
            this.loadProducts();
        } else {
            this.showLoginSection();
        }
    }

    async handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('loginError');

        try {
            errorDiv.style.display = 'none';
            
            const response = await fetch(`${this.baseUrl}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok) {
                this.token = data.token;
                localStorage.setItem('authToken', this.token);
                localStorage.setItem('username', username);
                this.showProductsSection();
                this.loadProducts();
            } else {
                this.showError(errorDiv, data.message || 'Login failed');
            }
        } catch (error) {
            this.showError(errorDiv, 'Network error. Please try again.');
        }
    }

    handleLogout() {
        this.token = null;
        localStorage.removeItem('authToken');
        localStorage.removeItem('username');
        this.showLoginSection();
    }

    showLoginSection() {
        document.getElementById('loginSection').style.display = 'block';
        document.getElementById('productsSection').style.display = 'none';
        document.getElementById('userInfo').style.display = 'none';
    }

    showProductsSection() {
        document.getElementById('loginSection').style.display = 'none';
        document.getElementById('productsSection').style.display = 'block';
        document.getElementById('userInfo').style.display = 'flex';
        document.getElementById('usernameDisplay').textContent = localStorage.getItem('username');
    }

    async loadProducts() {
        const loadingSpinner = document.getElementById('loadingSpinner');
        const productsList = document.getElementById('productsList');

        try {
            loadingSpinner.style.display = 'block';
            productsList.innerHTML = '';

            const response = await fetch(`${this.baseUrl}/products`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const products = await response.json();
                this.displayProducts(products);
            } else if (response.status === 401) {
                this.handleLogout();
            } else {
                throw new Error('Failed to load products');
            }
        } catch (error) {
            productsList.innerHTML = '<p class="error-message">Failed to load products. Please try again.</p>';
        } finally {
            loadingSpinner.style.display = 'none';
        }
    }

    async searchProducts() {
        const searchTerm = document.getElementById('searchInput').value.trim();
        const loadingSpinner = document.getElementById('loadingSpinner');
        const productsList = document.getElementById('productsList');

        try {
            loadingSpinner.style.display = 'block';
            productsList.innerHTML = '';

            const url = searchTerm 
                ? `${this.baseUrl}/products/search?name=${encodeURIComponent(searchTerm)}`
                : `${this.baseUrl}/products`;

            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const products = await response.json();
                this.displayProducts(products);
            } else if (response.status === 401) {
                this.handleLogout();
            } else {
                throw new Error('Search failed');
            }
        } catch (error) {
            productsList.innerHTML = '<p class="error-message">Search failed. Please try again.</p>';
        } finally {
            loadingSpinner.style.display = 'none';
        }
    }

    displayProducts(products) {
        const productsList = document.getElementById('productsList');

        if (products.length === 0) {
            productsList.innerHTML = '<p class="success-message">No products found.</p>';
            return;
        }

        productsList.innerHTML = products.map(product => `
            <div class="product-card">
                <h3>${this.escapeHtml(product.name)}</h3>
                <p>${this.escapeHtml(product.description || 'No description available')}</p>
                <div class="product-price">$${product.price ? product.price.toFixed(2) : '0.00'}</div>
                <div class="product-stock">Stock: ${product.stock || 0} units</div>
            </div>
        `).join('');
    }

    showError(element, message) {
        element.textContent = message;
        element.style.display = 'block';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SecureCart();
});
