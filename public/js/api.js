const API_URL = ''; // Relative path since frontend is hosted on the same server

// Auth helpers
function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('cart');
  window.location.href = 'index.html';
}

// Cart helpers
function getCart() {
  const cart = localStorage.getItem('cart');
  return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateNavbar();
}

function addToCart(product, qty) {
  let cart = getCart();
  const existingItemIndex = cart.findIndex(item => item.product === product._id);

  if (existingItemIndex > -1) {
    cart[existingItemIndex].qty = Number(qty);
  } else {
    cart.push({
      product: product._id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      qty: Number(qty)
    });
  }

  saveCart(cart);
  showToast('Item added to cart!', 'success');
}

function removeFromCart(productId) {
  let cart = getCart();
  cart = cart.filter(item => item.product !== productId);
  saveCart(cart);
  showToast('Item removed from cart!', 'info');
}

function updateCartQty(productId, qty) {
  let cart = getCart();
  const item = cart.find(item => item.product === productId);
  if (item) {
    item.qty = Number(qty);
    saveCart(cart);
  }
}

function clearCart() {
  localStorage.removeItem('cart');
  updateNavbar();
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

// UI Helpers
function showToast(message, type = 'success') {
  // Remove existing toast if any
  const existingToast = document.getElementById('toast');
  if (existingToast) {
    existingToast.remove();
  }

  const toast = document.createElement('div');
  toast.id = 'toast';
  
  // Base styling using Tailwind
  toast.className = `fixed bottom-5 right-5 px-6 py-3 rounded-lg shadow-lg text-white font-medium z-50 transform transition-all duration-300 translate-y-0`;
  
  if (type === 'success') {
    toast.classList.add('bg-green-600');
  } else if (type === 'danger' || type === 'error') {
    toast.classList.add('bg-red-600');
  } else {
    toast.classList.add('bg-blue-600');
  }

  toast.textContent = message;
  document.body.appendChild(toast);

  // Animate and remove
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function updateNavbar() {
  const user = getUser();
  const cartCount = getCartCount();
  
  const authLinksContainer = document.getElementById('auth-links');
  const cartCountBadge = document.getElementById('cart-count');

  if (cartCountBadge) {
    cartCountBadge.textContent = cartCount;
    if (cartCount === 0) {
      cartCountBadge.classList.add('hidden');
    } else {
      cartCountBadge.classList.remove('hidden');
    }
  }

  if (authLinksContainer) {
    if (user) {
      authLinksContainer.innerHTML = `
        <span class="text-gray-300 mr-4 font-medium hidden md:inline">Welcome, ${user.username}</span>
        <a href="cart.html#orders-section" class="text-gray-300 hover:text-white mr-4 transition"><i class="fas fa-history mr-1"></i>My Orders</a>
        <button onclick="logout()" class="bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded-lg text-sm font-semibold transition">Logout</button>
      `;
    } else {
      authLinksContainer.innerHTML = `
        <a href="login.html" class="text-gray-300 hover:text-white mr-4 transition font-medium">Login</a>
        <a href="register.html" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-lg text-sm font-semibold transition">Register</a>
      `;
    }
  }
}

// Call updateNavbar on page load
document.addEventListener('DOMContentLoaded', () => {
  updateNavbar();
});
