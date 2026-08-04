// js/db-service.js
// Helper functions for Firestore operations

// ---------- USERS ----------
async function createUserProfile(uid, userData) {
    await db.collection('users').doc(uid).set({
        ...userData,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
}

async function getUserProfile(uid) {
    const doc = await db.collection('users').doc(uid).get();
    if (doc.exists) return doc.data();
    return null;
}

async function getUserByPhone(phone) {
    const snapshot = await db.collection('users').where('phone', '==', phone).get();
    if (!snapshot.empty) {
        const doc = snapshot.docs[0];
        return { id: doc.id, ...doc.data() };
    }
    return null;
}

// ---------- CUSTOMER NUMBER GENERATOR ----------
async function generateCustomerNumber() {
    const counterRef = db.collection('counters').doc('customers');
    const result = await counterRef.get();
    let count = 10001;
    if (result.exists) {
        count = result.data().count + 1;
    }
    await counterRef.set({ count }, { merge: true });
    return String(count).padStart(5, '0');
}

// ---------- ORDERS ----------
async function createOrder(orderData) {
    const docRef = await db.collection('orders').add({
        ...orderData,
        status: 'processing',
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    return docRef.id;
}

async function getOrdersForUser(uid) {
    const snapshot = await db.collection('orders')
        .where('userId', '==', uid)
        .orderBy('createdAt', 'desc')
        .get();
    const orders = [];
    snapshot.forEach(doc => orders.push({ id: doc.id, ...doc.data() }));
    return orders;
}

async function getAllOrders() {
    const snapshot = await db.collection('orders')
        .orderBy('createdAt', 'desc')
        .get();
    const orders = [];
    snapshot.forEach(doc => orders.push({ id: doc.id, ...doc.data() }));
    return orders;
}

async function updateOrderStatus(orderId, status) {
    await db.collection('orders').doc(orderId).update({
        status: status,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
}

// ---------- PRODUCTS ----------
async function getProducts() {
    const snapshot = await db.collection('products').get();
    const products = {};
    snapshot.forEach(doc => {
        products[doc.id] = doc.data();
    });
    return products;
}

async function addProduct(productData, productId) {
    // If productId is provided, use it as the document ID
    if (productId) {
        await db.collection('products').doc(productId).set({
            ...productData,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        return productId;
    } else {
        const docRef = await db.collection('products').add({
            ...productData,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        return docRef.id;
    }
}

async function updateProduct(productId, updates) {
    await db.collection('products').doc(productId).update({
        ...updates,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
}

async function deleteProduct(productId) {
    await db.collection('products').doc(productId).delete();
}

// ---------- SETTINGS (Legacy - kept for compatibility) ----------
async function getSettings() {
    const doc = await db.collection('settings').doc('site-settings').get();
    if (doc.exists) return doc.data();
    return null;
}

async function updateSettings(settingsData) {
    await db.collection('settings').doc('site-settings').set({
        ...settingsData,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
}

// ---------- SITE CONFIG (Public Settings - NEW) ----------
async function getSiteConfig() {
    const doc = await db.collection('siteConfig').doc('public').get();
    if (doc.exists) {
        return doc.data();
    }
    return null;
}

async function updateSiteConfig(data) {
    await db.collection('siteConfig').doc('public').set(data, { merge: true });
}

// ============================
// EXPORT ALL FUNCTIONS
// ============================
window.dbService = {
    // Users
    createUserProfile,
    getUserProfile,
    getUserByPhone,
    generateCustomerNumber,
    // Orders
    createOrder,
    getOrdersForUser,
    getAllOrders,
    updateOrderStatus,
    // Products
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    // Settings
    getSettings,
    updateSettings,
    // Site Config (NEW)
    getSiteConfig,
    updateSiteConfig
};

console.log('✅ dbService loaded successfully with Site Config functions!');