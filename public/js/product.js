document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('product-container');
  const loader = document.getElementById('product-loading');
  const errorState = document.getElementById('product-error');

  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');

  if (!productId) {
    loader.classList.add('hidden');
    errorState.classList.remove('hidden');
    return;
  }

  async function fetchProductDetails() {
    loader.classList.remove('hidden');
    container.classList.add('hidden');
    errorState.classList.add('hidden');

    try {
      const response = await fetch(`/api/products/${productId}`);
      
      if (!response.ok) {
        throw new Error('Product not found');
      }

      const product = await response.json();
      renderProduct(product);
    } catch (error) {
      console.error(error);
      loader.classList.add('hidden');
      errorState.classList.remove('hidden');
    }
  }

  function renderProduct(product) {
    loader.classList.add('hidden');
    container.classList.remove('hidden');

    const isOutOfStock = product.countInStock <= 0;
    
    // Set document title
    document.title = `${product.name} - ShopMini`;

    // Quantity selector options
    let qtyOptionsHTML = '';
    const maxQty = Math.min(product.countInStock, 10);
    for (let i = 1; i <= maxQty; i++) {
      qtyOptionsHTML += `<option value="${i}">${i}</option>`;
    }

    container.innerHTML = `
      <!-- Product Image -->
      <div class="flex items-center justify-center bg-gray-50 rounded-xl p-4 border border-gray-100">
        <img src="${product.imageUrl}" alt="${product.name}" class="max-h-[450px] w-full object-contain rounded-lg shadow-sm hover:scale-[1.02] transition duration-300" onerror="this.onerror=null;this.src='https://placehold.co/600x400/e2e8f0/4f46e5?text=ShopMini';">
      </div>

      <!-- Product Meta/Details -->
      <div class="flex flex-col justify-between">
        <div>
          <span class="bg-indigo-100 text-indigo-800 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">${product.category}</span>
          <h2 class="text-3xl font-extrabold text-gray-900 mt-4 mb-2">${product.name}</h2>
          
          <div class="flex items-center gap-4 mb-6">
            <span class="text-2xl font-black text-indigo-600">$${product.price.toFixed(2)}</span>
            <span class="px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wider ${isOutOfStock ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}">
              ${isOutOfStock ? 'Out of Stock' : 'In Stock'}
            </span>
          </div>

          <div class="border-t border-b border-gray-150 py-6 mb-6">
            <h4 class="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-2">Description</h4>
            <p class="text-gray-600 leading-relaxed text-sm">${product.description}</p>
          </div>
        </div>

        <div>
          ${!isOutOfStock ? `
            <!-- Quantity Selector -->
            <div class="flex items-center gap-4 mb-6">
              <label for="qty-select" class="font-bold text-gray-700 text-sm">Qty:</label>
              <select id="qty-select" class="bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition w-20">
                ${qtyOptionsHTML}
              </select>
              <span class="text-xs text-gray-400 font-medium">Only ${product.countInStock} items available in stock</span>
            </div>

            <!-- Add To Cart Button -->
            <button id="add-to-cart-btn" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2">
              <i class="fas fa-shopping-cart"></i> Add to Cart
            </button>
          ` : `
            <div class="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-center">
              <span class="text-red-700 font-bold text-sm"><i class="fas fa-info-circle mr-2"></i>This item is currently out of stock.</span>
            </div>
            <button disabled class="w-full bg-gray-300 text-gray-500 font-bold py-3.5 px-6 rounded-xl cursor-not-allowed flex items-center justify-center gap-2">
              Out of Stock
            </button>
          `}
          <a href="index.html" class="mt-4 block text-center text-sm font-semibold text-indigo-600 hover:text-indigo-500 transition">
            <i class="fas fa-arrow-left mr-2"></i>Back to Products
          </a>
        </div>
      </div>
    `;

    // Bind Add to Cart Event
    const addToCartBtn = document.getElementById('add-to-cart-btn');
    if (addToCartBtn) {
      addToCartBtn.addEventListener('click', () => {
        const qtySelect = document.getElementById('qty-select');
        const qty = qtySelect ? qtySelect.value : 1;
        addToCart(product, qty);
      });
    }
  }

  // Fetch data
  fetchProductDetails();
});
