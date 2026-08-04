// js/cart.js - Cart Page Functions
const shippingMethods = {
    'sf-express': { name: 'SF Express', cost: 15.00, days: '2-3 business days' },
    'hk-post': { name: 'Hong Kong Post Office', cost: 8.00, days: '3-5 business days' },
    'pickup': { name: 'Pick up at Tsuen Wan Station', cost: 0.00, days: 'Self pick-up' }
};

let selectedShipping = null;

// Load cart items
function loadCartItems() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const container = document.getElementById('cart-items-list');
  const itemsTotalEl = document.getElementById('items-total');
  const shippingCostEl = document.getElementById('shipping-cost');
  const grandTotalEl = document.getElementById('grand-total');
  const proceedBtn = document.getElementById('proceed-btn');
  
  if (!container || !itemsTotalEl || !shippingCostEl || !grandTotalEl || !proceedBtn) {
      return;
  }
  
  if (cart.length === 0) {
      container.innerHTML = `
          <div class="text-center" style="padding: 40px; color: #666;">
              <i class="fas fa-shopping-cart" style="font-size: 60px; margin-bottom: 20px; color: #ddd;"></i>
              <h3>Your cart is empty</h3>
              <p>Add some photo prints from the products page</p>
              <button class="action-button primary mt-20" onclick="window.location.href='products.html'">
                  <i class="fas fa-shopping-bag"></i> Browse Products
              </button>
          </div>
      `;
      
      itemsTotalEl.textContent = 'HK$ 0.00';
      shippingCostEl.textContent = 'HK$ 0.00';
      grandTotalEl.textContent = 'HK$ 0.00';
      
      if (proceedBtn) {
          proceedBtn.disabled = true;
          proceedBtn.innerHTML = '<i class="fas fa-shopping-cart"></i> Cart is Empty';
      }
      
      return;
  }
  
  // Display cart items
  let html = '';
  let itemsTotal = 0;
  
  cart.forEach((item, index) => {
      const itemTotal = item.price * item.quantity;
      itemsTotal += itemTotal;
      
      html += `
          <div class="cart-item">
              <div class="cart-item-info">
                  <h3>${item.name}</h3>
                  <p>Size: ${item.size} | HK$ ${item.price.toFixed(2)} per piece</p>
              </div>
              
              <div class="cart-item-quantity">
                  <button class="quantity-btn" onclick="updateCartQuantity(${index}, -1)">
                      <i class="fas fa-minus"></i>
                  </button>
                  <input type="number" class="quantity-input" value="${item.quantity}" min="1" 
                         onchange="updateCartQuantity(${index}, 0, this.value)">
                  <button class="quantity-btn" onclick="updateCartQuantity(${index}, 1)">
                      <i class="fas fa-plus"></i>
                  </button>
              </div>
              
              <div class="cart-item-price">HK$ ${itemTotal.toFixed(2)}</div>
              
              <button class="remove-item" onclick="removeFromCart(${index})">
                  <i class="fas fa-trash"></i> Remove
              </button>
          </div>
      `;
  });
  
  container.innerHTML = html;
  
  // Calculate totals
  const shippingCost = selectedShipping ? shippingMethods[selectedShipping].cost : 0;
  const grandTotal = itemsTotal + shippingCost;
  
  // Update totals display
  itemsTotalEl.textContent = `HK$ ${itemsTotal.toFixed(2)}`;
  shippingCostEl.textContent = `HK$ ${shippingCost.toFixed(2)}`;
  grandTotalEl.textContent = `HK$ ${grandTotal.toFixed(2)}`;
  
  // Enable/disable proceed button
  proceedBtn.disabled = cart.length === 0;
  proceedBtn.innerHTML = cart.length === 0 
      ? '<i class="fas fa-shopping-cart"></i> Cart is Empty'
      : '<i class="fas fa-arrow-right"></i> Proceed to Photo Upload';
  
  // Save totals for later use
  localStorage.setItem('orderItemsTotal', itemsTotal.toFixed(2));
  localStorage.setItem('orderShippingCost', shippingCost.toFixed(2));
  localStorage.setItem('orderGrandTotal', grandTotal.toFixed(2));
}

// Update cart quantity
function updateCartQuantity(index, change, newValue = null) {
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  
  if (cart.length <= index) return;
  
  if (newValue !== null) {
      cart[index].quantity = parseInt(newValue) || 1;
  } else {
      cart[index].quantity = Math.max(1, cart[index].quantity + change);
  }
  
  // Recalculate total
  cart[index].total = cart[index].quantity * cart[index].price;
  
  localStorage.setItem('cart', JSON.stringify(cart));
  loadCartItems();
  updateCartCount();
}

// Remove item from cart
function removeFromCart(index) {
  if (!confirm('Remove this item from cart?')) return;
  
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  cart.splice(index, 1);
  localStorage.setItem('cart', JSON.stringify(cart));
  loadCartItems();
  updateCartCount();
}

// Select shipping method
function selectShipping(methodId) {
  // Remove selected class from all
  document.querySelectorAll('.shipping-method').forEach(el => {
      el.classList.remove('selected');
  });
  
  // Add selected class to clicked element
  const selectedElement = document.getElementById(methodId);
  if (selectedElement) {
      selectedElement.classList.add('selected');
  }
  
  // Save selection
  selectedShipping = methodId;
  localStorage.setItem('selectedShipping', methodId);
  
  // Reload cart to update totals
  loadCartItems();
}

// Proceed to upload page
function proceedToUpload() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  
  if (cart.length === 0) {
      alert('Your cart is empty. Add some products first.');
      return;
  }
  
  if (!selectedShipping) {
      alert('Please select a shipping method.');
      return;
  }
  
  // Save shipping info
  const addressInput = document.getElementById('delivery-address');
  const address = addressInput ? addressInput.value : '';
  
  if (!address && selectedShipping !== 'pickup') {
      alert('Please enter delivery address for shipping.');
      return;
  }
  
  localStorage.setItem('deliveryAddress', address);
  
  // Calculate total photos needed
  const totalPhotos = cart.reduce((sum, item) => sum + item.quantity, 0);
  localStorage.setItem('totalPhotos', totalPhotos);
  
  // Redirect to upload page
  window.location.href = 'upload.html';
}

// Update cart count on all pages
function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  // Update all cart count elements
  document.querySelectorAll('.cart-count, #cart-count').forEach(element => {
      if (element) element.textContent = totalItems;
  });
}

// Initialize cart page
function initCartPage() {
  // Load saved shipping selection
  selectedShipping = localStorage.getItem('selectedShipping');
  if (selectedShipping) {
      const shippingElement = document.getElementById(selectedShipping);
      if (shippingElement) {
          shippingElement.classList.add('selected');
      }
  }
  
  // Load saved address
  const savedAddress = localStorage.getItem('deliveryAddress');
  const addressInput = document.getElementById('delivery-address');
  if (savedAddress && addressInput) {
      addressInput.value = savedAddress;
  }
  
  loadCartItems();
  updateCartCount();
}

// Make functions available globally
window.selectShipping = selectShipping;
window.proceedToUpload = proceedToUpload;
window.updateCartQuantity = updateCartQuantity;
window.removeFromCart = removeFromCart;

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCartPage);
} else {
  initCartPage();
}