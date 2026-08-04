// js/products.js - Product and Cart Functions
const products = {
    '2R': { 
        name: '2R Photo Print', 
        price: 2.5, 
        size: '2.5" x 3.5" (63mm x 89mm)',
        description: 'Perfect for wallet photos and small frames'
    },
    '3R': { 
        name: '3R Photo Print', 
        price: 3.5, 
        size: '3.5" x 5" (89mm x 127mm)',
        description: 'Ideal for standard photo albums and displays'
    },
    '4R': { 
        name: '4R Photo Print', 
        price: 4.5, 
        size: '4" x 6" (102mm x 152mm)',
        description: 'Great for framing and wall displays'
    }
};

// Update quantity with buttons
function updateQuantity(productId, change) {
    const input = document.getElementById(`quantity-${productId}`);
    if (!input) return;
    
    let value = parseInt(input.value) || 0;
    value = Math.max(0, value + change);
    input.value = value;
}

// Add item to cart
function addToCart(productId) {
    const input = document.getElementById(`quantity-${productId}`);
    if (!input) return;
    
    const quantity = parseInt(input.value) || 0;
    
    if (quantity === 0) {
        showNotification('Please select quantity first', 'warning');
        return;
    }
    
    // Get existing cart
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if product already exists
    const existingIndex = cart.findIndex(item => item.id === productId);
    
    if (existingIndex > -1) {
        // Update existing item
        cart[existingIndex].quantity += quantity;
        cart[existingIndex].total = cart[existingIndex].quantity * cart[existingIndex].price;
    } else {
        // Add new item
        cart.push({
            id: productId,
            name: products[productId].name,
            price: products[productId].price,
            size: products[productId].size,
            quantity: quantity,
            total: quantity * products[productId].price,
            uploadedPhotos: []
        });
    }
    
    // Save cart
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Reset quantity
    input.value = 0;
    
    // Update cart count
    updateCartCount();
    
    // Show success notification
    showNotification(`Added ${quantity} ${productId} photo prints to cart!`, 'success');
}

// Update cart count display
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Update all cart count elements
    document.querySelectorAll('.cart-count, #cart-count').forEach(element => {
        if (element) element.textContent = totalItems;
    });
    
    // Update cart link text
    const cartLinks = document.querySelectorAll('a[href="cart.html"]');
    cartLinks.forEach(link => {
        if (link.querySelector('i')) {
            link.innerHTML = `<i class="fas fa-shopping-cart"></i> Cart (${totalItems})`;
        }
    });
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    
    let bgColor, icon;
    switch(type) {
        case 'success':
            bgColor = '#48bb78';
            icon = 'check-circle';
            break;
        case 'warning':
            bgColor = '#ed8936';
            icon = 'exclamation-triangle';
            break;
        case 'error':
            bgColor = '#e53e3e';
            icon = 'times-circle';
            break;
        default:
            bgColor = '#667eea';
            icon = 'info-circle';
    }
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${bgColor};
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 9999;
        animation: slideIn 0.3s ease;
        display: flex;
        align-items: center;
        gap: 10px;
    `;
    
    notification.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Add animation styles if not already present
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Initialize cart count on page load
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    
    // Make functions available globally
    window.updateQuantity = updateQuantity;
    window.addToCart = addToCart;
    window.updateCartCount = updateCartCount;
});