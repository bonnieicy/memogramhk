// js/upload.js - Photo Upload Functions
let uploadedFiles = {};
let cart = [];
let totalPhotosNeeded = 0;

// Initialize upload page
function initUploadPage() {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
    const container = document.getElementById('upload-container');
    const noItemsMessage = document.getElementById('no-items-message');
    const uploadSummary = document.getElementById('upload-summary');
    const orderSummary = document.getElementById('order-summary');
    
    if (!container || !noItemsMessage) return;
    
    if (cart.length === 0) {
        noItemsMessage.style.display = 'block';
        if (uploadSummary) uploadSummary.style.display = 'none';
        if (orderSummary) orderSummary.style.display = 'none';
        return;
    }
    
    noItemsMessage.style.display = 'none';
    if (uploadSummary) uploadSummary.style.display = 'block';
    if (orderSummary) orderSummary.style.display = 'block';
    
    // Clear container
    container.innerHTML = '';
    
    // Create upload section for each product
    totalPhotosNeeded = 0;
    
    cart.forEach((item, index) => {
        totalPhotosNeeded += item.quantity;
        
        const section = document.createElement('div');
        section.className = 'upload-section';
        section.id = `upload-section-${index}`;
        
        section.innerHTML = `
            <div class="upload-header">
                <h3>${item.name} (${item.quantity} photos needed)</h3>
                <div class="upload-count">
                    <span id="uploaded-${index}">0</span> / ${item.quantity}
                </div>
            </div>
            
            <div class="upload-box" id="dropzone-${index}" 
                 onclick="document.getElementById('file-input-${index}').click()">
                <div class="upload-icon">
                    <i class="fas fa-cloud-upload-alt"></i>
                </div>
                <div class="upload-text">Click to upload photos</div>
                <div class="upload-subtext">Upload ${item.quantity} photos for ${item.name}</div>
                <input type="file" id="file-input-${index}" multiple accept="image/*" 
                       onchange="handleFileSelect(this, ${index})" style="display: none;">
            </div>
            
            <div id="preview-${index}" class="upload-preview"></div>
            
            <div class="upload-progress" id="progress-${index}">
                <span id="progress-text-${index}">Ready to upload</span>
            </div>
        `;
        
        container.appendChild(section);
        
        // Initialize uploadedFiles for this product
        if (!uploadedFiles[index]) {
            uploadedFiles[index] = [];
        }
    });
    
    // Update summary
    updateUploadSummary();
    loadOrderSummary();
    setupDragAndDrop();
}

// Handle file selection
function handleFileSelect(input, productIndex) {
    const files = Array.from(input.files);
    const needed = cart[productIndex].quantity;
    const current = uploadedFiles[productIndex]?.length || 0;
    
    if (current + files.length > needed) {
        alert(`You can only upload ${needed} photos for this product. You've already uploaded ${current}.`);
        input.value = '';
        return;
    }
    
    files.forEach((file, fileIndex) => {
        if (!file.type.match('image.*')) {
            alert(`${file.name} is not an image file. Please upload images only.`);
            return;
        }
        
        // Check file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            alert(`${file.name} is too large. Maximum file size is 10MB.`);
            return;
        }
        
        // Create preview
        const reader = new FileReader();
        reader.onload = function(e) {
            addPreview(file, e.target.result, productIndex, current + fileIndex);
        };
        reader.readAsDataURL(file);
        
        // Store file reference
        if (!uploadedFiles[productIndex]) {
            uploadedFiles[productIndex] = [];
        }
        uploadedFiles[productIndex].push({
            file: file,
            name: file.name,
            size: file.size,
            type: file.type,
            previewId: `preview-${productIndex}-${Date.now()}-${fileIndex}`
        });
        
        // Update progress
        updateUploadProgress(productIndex);
    });
    
    // Clear file input
    input.value = '';
}

// Setup drag and drop (simplified version)
function setupDragAndDrop() {
    // For simplicity, we'll use click-based upload
    // In a full implementation, you would add dragover/dragleave/drop event listeners
}

// Add preview thumbnail
function addPreview(file, dataUrl, productIndex, index) {
    const preview = document.getElementById(`preview-${productIndex}`);
    if (!preview) return;
    
    const previewId = `preview-${productIndex}-${Date.now()}-${index}`;
    
    const previewItem = document.createElement('div');
    previewItem.className = 'preview-item';
    previewItem.id = previewId;
    previewItem.innerHTML = `
        <img src="${dataUrl}" alt="${file.name}" class="preview-img">
        <div class="preview-overlay">${file.name.substring(0, 15)}${file.name.length > 15 ? '...' : ''}</div>
        <button class="remove-preview" onclick="removePreview('${previewId}', ${productIndex})">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    preview.appendChild(previewItem);
}

// Remove preview
function removePreview(previewId, productIndex) {
    // Remove from DOM
    const previewElement = document.getElementById(previewId);
    if (previewElement) {
        previewElement.remove();
    }
    
    // Remove from uploadedFiles
    const fileIndex = uploadedFiles[productIndex]?.findIndex(f => f.previewId === previewId);
    if (fileIndex > -1) {
        uploadedFiles[productIndex].splice(fileIndex, 1);
        updateUploadProgress(productIndex);
    }
}

// Update upload progress for a product
function updateUploadProgress(productIndex) {
    const uploaded = uploadedFiles[productIndex]?.length || 0;
    const needed = cart[productIndex]?.quantity || 0;
    
    // Update count display
    const uploadedElement = document.getElementById(`uploaded-${productIndex}`);
    if (uploadedElement) {
        uploadedElement.textContent = uploaded;
    }
    
    // Update progress text
    const progressText = document.getElementById(`progress-text-${productIndex}`);
    if (progressText) {
        if (uploaded === needed) {
            progressText.textContent = `✓ All ${needed} photos uploaded`;
            progressText.style.color = '#48bb78';
        } else {
            progressText.textContent = `${uploaded} of ${needed} photos uploaded`;
            progressText.style.color = '#4a5568';
        }
    }
    
    // Update overall summary
    updateUploadSummary();
}

// Update overall upload summary
function updateUploadSummary() {
    let totalUploaded = 0;
    let allComplete = true;
    
    cart.forEach((item, index) => {
        const uploaded = uploadedFiles[index]?.length || 0;
        totalUploaded += uploaded;
        
        if (uploaded < item.quantity) {
            allComplete = false;
        }
    });
    
    // Update counts
    const uploadedCountEl = document.getElementById('uploaded-count');
    const totalPhotosEl = document.getElementById('total-photos');
    const progressBarEl = document.getElementById('upload-progress-bar');
    
    if (uploadedCountEl) uploadedCountEl.textContent = totalUploaded;
    if (totalPhotosEl) totalPhotosEl.textContent = totalPhotosNeeded;
    
    // Update progress bar
    if (progressBarEl) {
        const progressPercent = totalPhotosNeeded > 0 ? (totalUploaded / totalPhotosNeeded) * 100 : 0;
        progressBarEl.style.width = `${progressPercent}%`;
    }
    
    // Enable/disable complete button
    const completeButton = document.getElementById('complete-button');
    if (completeButton) {
        if (allComplete && totalPhotosNeeded > 0) {
            completeButton.disabled = false;
            completeButton.innerHTML = '<i class="fas fa-check-circle"></i> Complete Order';
        } else {
            completeButton.disabled = true;
            completeButton.innerHTML = `<i class="fas fa-clock"></i> Upload ${totalPhotosNeeded - totalUploaded} more photos`;
        }
    }
}

// Load order summary
function loadOrderSummary() {
    const orderDetails = document.getElementById('order-details');
    if (!orderDetails) return;
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const shippingMethod = localStorage.getItem('selectedShipping');
    const address = localStorage.getItem('deliveryAddress') || 'Not specified (Pickup)';
    
    let html = `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 30px;">
            <div>
                <h3 style="margin-bottom: 15px;">Order Items</h3>
    `;
    
    cart.forEach(item => {
        html += `
            <div style="padding: 10px 0; border-bottom: 1px solid #eee;">
                <div style="display: flex; justify-content: space-between;">
                    <span>${item.name} × ${item.quantity}</span>
                    <span>HK$ ${(item.price * item.quantity).toFixed(2)}</span>
                </div>
            </div>
        `;
    });
    
    html += `
            </div>
            
            <div>
                <h3 style="margin-bottom: 15px;">Shipping Details</h3>
                <div style="padding: 10px 0; border-bottom: 1px solid #eee;">
                    <div style="display: flex; justify-content: space-between;">
                        <span>Shipping Method:</span>
                        <span>${shippingMethod ? shippingMethod.replace('-', ' ').toUpperCase() : 'Not selected'}</span>
                    </div>
                </div>
                <div style="padding: 10px 0;">
                    <div><strong>Delivery Address:</strong></div>
                    <div style="color: #666; margin-top: 5px;">${address}</div>
                </div>
            </div>
        </div>
        
        <div style="border-top: 2px solid #667eea; margin-top: 30px; padding-top: 20px;">
            <div style="display: flex; justify-content: space-between; font-size: 20px;">
                <strong>Total Amount:</strong>
                <strong>HK$ ${localStorage.getItem('orderGrandTotal') || '0.00'}</strong>
            </div>
        </div>
    `;
    
    orderDetails.innerHTML = html;
}

// Complete order
function completeOrder() {
    // Validate all photos uploaded
    let allComplete = true;
    cart.forEach((item, index) => {
        const uploaded = uploadedFiles[index]?.length || 0;
        if (uploaded < item.quantity) {
            allComplete = false;
        }
    });
    
    if (!allComplete) {
        alert('Please upload all required photos before completing the order.');
        return;
    }
    
    // Generate order number
    let orderNumber = localStorage.getItem('lastOrderNumber') || '00000';
    orderNumber = String(parseInt(orderNumber) + 1).padStart(5, '0');
    localStorage.setItem('lastOrderNumber', orderNumber);
    
    // Get current user info
    const currentUser = JSON.parse(localStorage.getItem('currentUser')) || {
        name: 'Walk-in Customer',
        phone: 'N/A',
        customerNumber: '00000'
    };
    
    // Save order to localStorage
    const order = {
        orderNumber: orderNumber,
        date: new Date().toLocaleString('en-HK'),
        items: cart,
        shipping: localStorage.getItem('selectedShipping'),
        address: localStorage.getItem('deliveryAddress'),
        total: localStorage.getItem('orderGrandTotal'),
        status: 'processing',
        photos: uploadedFiles,
        customerName: currentUser.name,
        customerPhone: currentUser.phone,
        customerNumber: currentUser.customerNumber
    };
    
    // Save order to orders list
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Clear cart and uploaded files
    localStorage.removeItem('cart');
    localStorage.removeItem('selectedShipping');
    localStorage.removeItem('deliveryAddress');
    localStorage.removeItem('orderItemsTotal');
    localStorage.removeItem('orderShippingCost');
    localStorage.removeItem('orderGrandTotal');
    localStorage.removeItem('totalPhotos');
    
    // Clear uploaded files
    uploadedFiles = {};
    
    // Redirect to success page with order number
    window.location.href = `order-success.html?order=${orderNumber}`;
}

// Make functions available globally
window.handleFileSelect = handleFileSelect;
window.removePreview = removePreview;
window.completeOrder = completeOrder;

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUploadPage);
} else {
    initUploadPage();
}