// --- GLOBAL VARIABLES ---
let allProducts = []; 
let cart = [];

// --- DOM SELECTIONS ---
const loadingText = document.getElementById("loading-state");
const productContainer = document.getElementById("productContainer");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const cartCount = document.getElementById("cartCount");
const cartList = document.getElementById("cartList");

// --- API INTEGRATION ---
fetch("https://fakestoreapi.com/products")
    .then(response => response.json()) 
    .then(data => {
        allProducts = data; 
        loadingText.innerText = "✅ Products Loaded Successfully";
        loadingText.style.color = "#27ae60";
        
        setTimeout(() => loadingText.style.display = "none", 2000);

        setupCategories();
        displayProducts(allProducts);
        updateStatistics(allProducts);
    })
    .catch(error => {
        loadingText.innerText = "❌ Error fetching products.";
        loadingText.style.color = "red";
        console.error(error);
    })
    .finally(() => {
        console.log("Fetch operation complete.");
    });

// --- PRODUCT CARD UI ---
const displayProducts = (productsToDisplay) => {
    productContainer.innerHTML = ""; 

    if(productsToDisplay.length === 0) {
        productContainer.innerHTML = "<h3>No products found.</h3>";
        return;
    }

    productsToDisplay.forEach(product => {
        const card = document.createElement("div");
        card.classList.add("card");

        card.innerHTML = `
            <img src="${product.image}" alt="${product.title}">
            <h3>${product.title}</h3>
            <p>Category: ${product.category}</p>
            <p>Rating: ⭐ ${product.rating.rate} (${product.rating.count} reviews)</p>
            <p class="price">$${product.price.toFixed(2)}</p>
            <button class="add-btn" onclick="addToCart(${product.id})">Add To Cart</button>
        `;

        productContainer.appendChild(card);
    });
};

// --- SEARCH FEATURE ---
searchInput.addEventListener("input", (e) => {
    const searchTerm = e.target.value.toLowerCase();
    applyFilters(searchTerm, categoryFilter.value);
});

// --- CATEGORY FILTER ---
const setupCategories = () => {
    const categories = [...new Set(allProducts.map(p => p.category))];
    
    categories.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat;
        option.innerText = cat.charAt(0).toUpperCase() + cat.slice(1);
        categoryFilter.appendChild(option);
    });
};

categoryFilter.addEventListener("change", (e) => {
    applyFilters(searchInput.value.toLowerCase(), e.target.value);
});

// Helper to combine Search and Category filters
const applyFilters = (searchItem, categoryItem) => {
    let result = allProducts;

    if (categoryItem !== "all") {
        result = result.filter(product => product.category === categoryItem);
    }
    if (searchItem !== "") {
        result = result.filter(product => product.title.toLowerCase().includes(searchItem));
    }

    displayProducts(result);
    updateStatistics(result); 
};

// --- CART FUNCTIONALITY ---
window.addToCart = (productId) => {
    const productToAdd = allProducts.find(product => product.id === productId);
    cart.push(productToAdd);
    updateCartUI();
};

window.removeFromCart = (productId) => {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
};

const updateCartUI = () => {
    cartCount.innerText = cart.length;
    cartList.innerHTML = "";

    if (cart.length === 0) {
        cartList.innerHTML = "No items in cart yet.";
        return;
    }

    cart.forEach(item => {
        const cartRow = document.createElement("div");
        cartRow.classList.add("cart-item");
        cartRow.innerHTML = `
            <span>${item.title} <b>($${item.price})</b></span>
            <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
        `;
        cartList.appendChild(cartRow);
    });
};

// --- STATISTICS DASHBOARD ---
const updateStatistics = (productsData) => {
    if(productsData.length === 0) {
        document.getElementById("stat-total").innerText = 0;
        document.getElementById("stat-avg").innerText = "$0";
        document.getElementById("stat-high").innerText = "-";
        document.getElementById("stat-low").innerText = "-";
        return;
    }

    document.getElementById("stat-total").innerText = productsData.length;

    const sumPrice = productsData.reduce((total, product) => total + product.price, 0);
    const avgPrice = (sumPrice / productsData.length).toFixed(2);
    document.getElementById("stat-avg").innerText = `$${avgPrice}`;

    const sortedByPrice = [...productsData].sort((a, b) => a.price - b.price);
    const lowestProduct = sortedByPrice[0];
    const highestProduct = sortedByPrice[sortedByPrice.length - 1];

    document.getElementById("stat-low").innerText = `$${lowestProduct.price.toFixed(2)}`;
    document.getElementById("stat-high").innerText = `$${highestProduct.price.toFixed(2)}`;
};