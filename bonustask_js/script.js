// --- STATE MANAGEMENT ---
let products = [];
let cart = []; // Structure: { product: {}, quantity: 1 }
let activeCategory = 'all';
let searchQuery = '';

// --- DOM ELEMENTS ---
const productGrid = document.getElementById('productGrid');
const loadingEl = document.getElementById('loading');
const searchInput = document.getElementById('searchInput');
const categoryNav = document.getElementById('categoryNav');
const cartBadge = document.getElementById('cartBadge');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartItemsContainer = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const cartToggleBtn = document.getElementById('cartToggleBtn');
const closeCartBtn = document.getElementById('closeCartBtn');
const toastContainer = document.getElementById('toastContainer');

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', fetchProducts);

// --- API FETCH ---
function fetchProducts() {
    fetch('https://fakestoreapi.com/products')
        .then(res => res.json())
        .then(data => {
            products = data;
            loadingEl.style.display = 'none';
            setupCategories();
            renderProducts(products);
        })
        .catch(err => {
            loadingEl.innerHTML = 'Failed to load products. Please try again.';
            loadingEl.style.color = 'red';
            console.error('API Error:', err);
        });
}

// --- RENDER PRODUCTS ---
function renderProducts(productsToRender) {
    productGrid.innerHTML = '';
    
    if (productsToRender.length === 0) {
        productGrid.innerHTML = '<h2>No products found matching your criteria.</h2>';
        return;
    }

    productsToRender.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.image}" alt="${product.title}">
            <h3>${product.title}</h3>
            <p class="price">$${product.price.toFixed(2)}</p>
            <button class="add-to-cart-btn" onclick="addToCart(${product.id})">Add to Cart</button>
        `;
        productGrid.appendChild(card);
    });
}

// --- CATEGORY & SEARCH FILTERING ---
function setupCategories() {
    const categories = ['all', ...new Set(products.map(p => p.category))];
    
    categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = `cat-btn ${cat === 'all' ? 'active' : ''}`;
        btn.innerText = cat.charAt(0).toUpperCase() + cat.slice(1);
        
        btn.addEventListener('click', () => {
            // Update active styling
            document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            activeCategory = cat;
            applyFilters();
        });
        
        categoryNav.appendChild(btn);
    });
}

searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase();
    applyFilters();
});

function applyFilters() {
    let filtered = products;

    if (activeCategory !== 'all') {
        filtered = filtered.filter(p => p.category === activeCategory);
    }
    
    if (searchQuery !== '') {
        filtered = filtered.filter(p => p.title.toLowerCase().includes(searchQuery));
    }

    renderProducts(filtered);
}

// --- ADVANCED CART FUNCTIONALITY ---
window.addToCart = (id) => {
    const product = products.find(p => p.id === id);
    
    // Check if item already exists in cart
    const existingCartItem = cart.find(item => item.product.id === id);
    
    if (existingCartItem) {
        existingCartItem.quantity += 1;
    } else {
        cart.push({ product: product, quantity: 1 });
    }
    
    updateCartUI();
    showToast(`Added ${product.title.substring(0, 20)}... to cart!`);
};

window.changeQuantity = (id, delta) => {
    const cartItem = cart.find(item => item.product.id === id);
    if (!cartItem) return;

    cartItem.quantity += delta;

    // Remove if quantity hits 0
    if (cartItem.quantity <= 0) {
        cart = cart.filter(item => item.product.id !== id);
    }
    
    updateCartUI();
};

function updateCartUI() {
    // Update Badge
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBadge.innerText = totalItems;

    // Update Cart Sidebar Items
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-cart">Your cart is empty.</div>';
    } else {
        cart.forEach(item => {
            const el = document.createElement('div');
            el.className = 'cart-item';
            el.innerHTML = `
                <img src="${item.product.image}" alt="product">
                <div class="item-details">
                    <h4>${item.product.title}</h4>
                    <span class="item-price">$${item.product.price.toFixed(2)}</span>
                    <div class="qty-controls">
                        <button class="qty-btn" onclick="changeQuantity(${item.product.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="changeQuantity(${item.product.id}, 1)">+</button>
                    </div>
                </div>
            `;
            cartItemsContainer.appendChild(el);
        });
    }

    // Update Total Price
    const totalPrice = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    cartTotalEl.innerText = `$${totalPrice.toFixed(2)}`;
}

// --- SIDEBAR TOGGLE LOGIC ---
function toggleCart() {
    cartSidebar.classList.toggle('open');
    cartOverlay.classList.toggle('active');
}

cartToggleBtn.addEventListener('click', toggleCart);
closeCartBtn.addEventListener('click', toggleCart);
cartOverlay.addEventListener('click', toggleCart);

// --- TOAST NOTIFICATIONS ---
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = message;
    
    toastContainer.appendChild(toast);

    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.remove();
    }, 3000);
}