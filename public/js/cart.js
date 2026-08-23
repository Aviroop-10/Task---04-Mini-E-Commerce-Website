document.addEventListener('DOMContentLoaded', () => {
  const cartItemsContainer = document.getElementById('cart-items-container');
  const cartEmpty = document.getElementById('cart-empty');
  const itemsTotalQty = document.getElementById('items-total-qty');
  const cartTotalPrice = document.getElementById('cart-total-price');

  const checkoutAuthCta = document.getElementById('checkout-auth-cta');
  const checkoutForm = document.getElementById('checkout-form');

  const ordersSection = document.getElementById('orders-section');
  const ordersContainer = document.getElementById('orders-container');
  const ordersLoading = document.getElementById('orders-loading');
  const ordersEmpty = document.getElementById('orders-empty');

  // Render Cart Page contents
  function renderCart() {
    const cart = getCart();

    if (cart.length === 0) {
      cartEmpty.classList.remove('hidden');
      cartItemsContainer.classList.add('hidden');
      itemsTotalQty.textContent = '0 items';
      cartTotalPrice.textContent = '$0.00';
      
      // Hide checkout form if cart is empty, even if logged in
      checkoutForm.classList.add('hidden');
      if (getUser()) {
        checkoutAuthCta.classList.add('hidden');
      } else {
        checkoutAuthCta.classList.remove('hidden');
      }
      return;
    }

    cartEmpty.classList.add('hidden');
    cartItemsContainer.classList.remove('hidden');
    cartItemsContainer.innerHTML = '';

    let totalPrice = 0;
    let totalQty = 0;

    cart.forEach(item => {
      const itemSubtotal = item.price * item.qty;
      totalPrice += itemSubtotal;
      totalQty += item.qty;

      const row = document.createElement('div');
      row.className = 'py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4';

      // Dropdown options
      let qtyOptions = '';
      for (let i = 1; i <= 10; i++) {
        qtyOptions += `<option value="${i}" ${item.qty === i ? 'selected' : ''}>${i}</option>`;
      }

      row.innerHTML = `
        <div class="flex items-center gap-4">
          <img src="${item.imageUrl}" alt="${item.name}" class="w-20 h-20 object-cover rounded-lg border" onerror="this.onerror=null;this.src='https://placehold.co/100x100/e2e8f0/4f46e5?text=ShopMini';">
          <div>
            <h4 class="font-bold text-gray-900 text-base hover:text-indigo-600 transition">
              <a href="product.html?id=${item.product}">${item.name}</a>
            </h4>
            <span class="text-sm font-semibold text-gray-500">$${item.price.toFixed(2)} each</span>
          </div>
        </div>

        <div class="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold text-gray-600">Qty:</span>
            <select data-id="${item.product}" class="qty-selector bg-white border border-gray-300 rounded px-2 py-1 text-sm font-semibold text-gray-700 focus:outline-none">
              ${qtyOptions}
            </select>
          </div>
          <span class="font-bold text-gray-900 min-w-[70px] text-right">$${itemSubtotal.toFixed(2)}</span>
          <button data-id="${item.product}" class="remove-btn text-red-500 hover:text-red-700 text-lg transition p-1">
            <i class="fas fa-trash-can"></i>
          </button>
        </div>
      `;

      // Qty Change Listener
      const select = row.querySelector('.qty-selector');
      select.addEventListener('change', (e) => {
        const newQty = Number(e.target.value);
        updateCartQty(item.product, newQty);
        renderCart();
      });

      // Remove Click Listener
      const removeBtn = row.querySelector('.remove-btn');
      removeBtn.addEventListener('click', () => {
        removeFromCart(item.product);
        renderCart();
      });

      cartItemsContainer.appendChild(row);
    });

    itemsTotalQty.textContent = `${totalQty} item${totalQty > 1 ? 's' : ''}`;
    cartTotalPrice.textContent = `$${totalPrice.toFixed(2)}`;

    // Set checkout form visibility
    if (getUser()) {
      checkoutForm.classList.remove('hidden');
      checkoutAuthCta.classList.add('hidden');
    } else {
      checkoutForm.classList.add('hidden');
      checkoutAuthCta.classList.remove('hidden');
    }
  }

  // Handle Checkout Form submit
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const token = getToken();
      if (!token) {
        showToast('Please login to place an order', 'error');
        return;
      }

      const cart = getCart();
      if (cart.length === 0) {
        showToast('Your cart is empty', 'error');
        return;
      }

      const shippingAddress = document.getElementById('shipping-address').value.trim();
      const phone = document.getElementById('phone-number').value.trim();

      const orderItems = cart.map(item => ({
        product: item.product,
        qty: item.qty
      }));

      try {
        const response = await fetch('/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ orderItems, shippingAddress, phone })
        });

        const data = await response.json();

        if (response.ok) {
          showToast('Order placed successfully! Thank you!', 'success');
          clearCart();
          document.getElementById('shipping-address').value = '';
          document.getElementById('phone-number').value = '';
          renderCart();
          fetchOrders(); // Reload orders history
        } else {
          showToast(data.message || 'Failed to place order', 'error');
        }
      } catch (error) {
        console.error('Error placing order:', error);
        showToast('Server connection error. Please try again.', 'error');
      }
    });
  }

  // Fetch past orders
  async function fetchOrders() {
    const token = getToken();
    if (!token || !ordersSection) return;

    ordersSection.classList.remove('hidden');
    ordersLoading.classList.remove('hidden');
    ordersContainer.classList.add('hidden');
    ordersEmpty.classList.add('hidden');

    try {
      const response = await fetch('/api/orders/myorders', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }

      const orders = await response.json();
      renderOrders(orders);
    } catch (error) {
      console.error(error);
      ordersLoading.classList.add('hidden');
      ordersEmpty.classList.remove('hidden');
      ordersEmpty.querySelector('p').textContent = 'Error loading order history.';
    }
  }

  // Render past orders list
  function renderOrders(orders) {
    ordersLoading.classList.add('hidden');

    if (orders.length === 0) {
      ordersEmpty.classList.remove('hidden');
      return;
    }

    ordersContainer.innerHTML = '';
    ordersContainer.classList.remove('hidden');

    orders.forEach(order => {
      const date = new Date(order.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      const orderCard = document.createElement('div');
      orderCard.className = 'bg-gray-50 border rounded-xl p-4 md:p-6 space-y-4';

      let itemsHTML = '';
      order.orderItems.forEach(item => {
        itemsHTML += `
          <div class="flex justify-between text-sm py-1.5 border-b border-dashed border-gray-200 last:border-0">
            <span class="text-gray-600 font-medium">${item.name} <span class="text-xs text-gray-400 font-bold ml-1">x${item.qty}</span></span>
            <span class="text-gray-900 font-semibold">$${(item.price * item.qty).toFixed(2)}</span>
          </div>
        `;
      });

      orderCard.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b pb-3 gap-2">
          <div>
            <span class="text-xs text-gray-400 font-bold uppercase">Order ID: ${order._id}</span>
            <div class="text-sm font-semibold text-gray-700 mt-0.5">${date}</div>
          </div>
          <span class="bg-indigo-100 text-indigo-800 text-xs font-bold px-3 py-1 rounded-full w-max">Success</span>
        </div>
        <div>
          <h5 class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Items Ordered</h5>
          <div class="space-y-1 bg-white border rounded-lg p-3">
            ${itemsHTML}
          </div>
        </div>
        <div class="flex flex-col sm:flex-row sm:justify-between gap-2 text-sm pt-2">
          <div>
            <div class="text-gray-500 font-medium"><i class="fas fa-map-marker-alt text-gray-400 mr-1.5"></i>Shipping: ${order.shippingAddress}</div>
            <div class="text-gray-500 font-medium mt-0.5"><i class="fas fa-phone text-gray-400 mr-1.5"></i>Phone: ${order.phone}</div>
          </div>
          <div class="text-right sm:mt-auto">
            <span class="text-xs text-gray-400 font-bold">Total Paid:</span>
            <div class="text-lg font-black text-gray-900">$${order.totalPrice.toFixed(2)}</div>
          </div>
        </div>
      `;

      ordersContainer.appendChild(orderCard);
    });
  }

  // Initial Run
  renderCart();
  if (getUser()) {
    fetchOrders();
  }
});
