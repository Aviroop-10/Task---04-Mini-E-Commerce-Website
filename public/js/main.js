document.addEventListener('DOMContentLoaded', () => {
  const productsContainer = document.getElementById('products-container');
  const loader = document.getElementById('products-loading');
  const emptyState = document.getElementById('products-empty');
  
  // Filter elements
  const searchInput = document.getElementById('search-input');
  const categoryFilter = document.getElementById('category-filter');
  const minPriceInput = document.getElementById('min-price-input');
  const maxPriceInput = document.getElementById('max-price-input');
  const sortSelect = document.getElementById('sort-select');
  const stockCheckbox = document.getElementById('stock-checkbox');

  let productsList = [];

  // Fetch products from backend API (runs once on load)
  async function fetchProducts() {
    loader.classList.remove('hidden');
    productsContainer.classList.add('hidden');
    emptyState.classList.add('hidden');

    try {
      const response = await fetch('/api/products');
      
      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }

      productsList = await response.json();
      filterAndRenderProducts();
    } catch (error) {
      console.error(error);
      showToast('Error loading products. Please try again.', 'error');
      loader.classList.add('hidden');
      emptyState.classList.remove('hidden');
    }
  }

  // Filter and sort local products array, then render
  function filterAndRenderProducts() {
    let filtered = [...productsList];

    // 1. Text Search Filter
    const searchQuery = searchInput ? searchInput.value.toLowerCase().trim() : '';
    if (searchQuery) {
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(searchQuery) || 
        product.description.toLowerCase().includes(searchQuery)
      );
    }

    // 2. Category Filter
    const category = categoryFilter ? categoryFilter.value : '';
    if (category) {
      filtered = filtered.filter(product => product.category === category);
    }

    // 3. Min Price Filter
    const minPrice = minPriceInput && minPriceInput.value ? parseFloat(minPriceInput.value) : 0;
    if (minPrice > 0) {
      filtered = filtered.filter(product => product.price >= minPrice);
    }

    // 4. Max Price Filter
    const maxPrice = maxPriceInput && maxPriceInput.value ? parseFloat(maxPriceInput.value) : Infinity;
    if (maxPrice < Infinity) {
      filtered = filtered.filter(product => product.price <= maxPrice);
    }

    // 5. Stock Status Filter
    const inStockOnly = stockCheckbox ? stockCheckbox.checked : false;
    if (inStockOnly) {
      filtered = filtered.filter(product => product.countInStock > 0);
    }

    // 6. Sorting
    const sortBy = sortSelect ? sortSelect.value : 'default';
    if (sortBy === 'price-asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name-asc') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    // Render results
    renderProducts(filtered);
  }

  // Render product cards to UI
  function renderProducts(products) {
    loader.classList.add('hidden');

    if (products.length === 0) {
      emptyState.classList.remove('hidden');
      productsContainer.classList.add('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    productsContainer.innerHTML = '';
    productsContainer.classList.remove('hidden');

    products.forEach(product => {
      const card = document.createElement('div');
      card.className = 'bg-white rounded-2xl overflow-hidden shadow-md border border-gray-150 product-card flex flex-col justify-between';

      const isOutOfStock = product.countInStock <= 0;

      card.innerHTML = `
        <div>
          <a href="product.html?id=${product._id}" class="block group relative overflow-hidden bg-gray-100">
            <img src="${product.imageUrl}" alt="${product.name}" class="w-full h-56 object-cover object-center group-hover:scale-105 transition duration-300" onerror="this.onerror=null;this.src='https://placehold.co/600x400/e2e8f0/4f46e5?text=ShopMini';">
            ${isOutOfStock ? `
              <div class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <span class="bg-red-600 text-white font-bold text-xs uppercase px-3 py-1 rounded">Out of Stock</span>
              </div>
            ` : ''}
          </a>
          <div class="p-6">
            <div class="flex items-center justify-between mb-2">
              <span class="bg-indigo-50 text-indigo-700 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">${product.category}</span>
              <span class="text-sm font-medium ${isOutOfStock ? 'text-red-500' : 'text-green-600'}">
                ${isOutOfStock ? 'Out of Stock' : `${product.countInStock} In Stock`}
              </span>
            </div>
            <h3 class="text-lg font-bold text-gray-900 mb-1 hover:text-indigo-600 transition">
              <a href="product.html?id=${product._id}">${product.name}</a>
            </h3>
            <p class="text-sm text-gray-500 line-clamp-2 mb-4">${product.description}</p>
          </div>
        </div>
        <div class="px-6 pb-6 pt-0 flex items-center justify-between mt-auto">
          <span class="text-xl font-extrabold text-gray-900">$${product.price.toFixed(2)}</span>
          <button 
            data-id="${product._id}" 
            class="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-4 py-2 rounded-lg shadow-sm hover:shadow transition flex items-center gap-1.5 ${isOutOfStock ? 'opacity-50 cursor-not-allowed bg-gray-400 hover:bg-gray-400' : ''}"
            ${isOutOfStock ? 'disabled' : ''}
          >
            <i class="fas fa-cart-plus"></i> Add to Cart
          </button>
        </div>
      `;

      // Event listener for Add to Cart
      const cartBtn = card.querySelector('button');
      if (cartBtn && !isOutOfStock) {
        cartBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          addToCart(product, 1);
        });
      }

      productsContainer.appendChild(card);
    });
  }

  // Bind change/input listeners to all filter controls
  const controls = [
    { el: searchInput, type: 'input' },
    { el: categoryFilter, type: 'change' },
    { el: minPriceInput, type: 'input' },
    { el: maxPriceInput, type: 'input' },
    { el: sortSelect, type: 'change' },
    { el: stockCheckbox, type: 'change' }
  ];

  controls.forEach(control => {
    if (control.el) {
      control.el.addEventListener(control.type, filterAndRenderProducts);
    }
  });

  // Toggle Advanced Filters Panel
  const toggleFiltersBtn = document.getElementById('toggle-filters-btn');
  const filtersPanel = document.getElementById('filters-panel');

  if (toggleFiltersBtn && filtersPanel) {
    toggleFiltersBtn.addEventListener('click', () => {
      filtersPanel.classList.toggle('hidden');
      
      // Highlight button when filters are shown
      const isActive = !filtersPanel.classList.contains('hidden');
      if (isActive) {
        toggleFiltersBtn.classList.add('border-indigo-500', 'text-indigo-600', 'bg-indigo-50');
      } else {
        toggleFiltersBtn.classList.remove('border-indigo-500', 'text-indigo-600', 'bg-indigo-50');
      }
    });
  }

  // Initial Fetch
  fetchProducts();
});
