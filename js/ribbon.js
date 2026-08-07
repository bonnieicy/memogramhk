// ===== js/ribbon.js – Shared Ribbon Functions =====

// ============================
// UPDATE USER DISPLAY
// ============================
function updateUserDisplay(user) {
    const display = document.getElementById('user-display');
    if (!display) return;

    if (user) {
        // User is signed in
        const email = user.email || 'User';
        let displayName = user.displayName || email.split('@')[0] || 'User';

        // Set initial display (placeholder)
        display.innerHTML = `
            <a href="customer-orders.html" style="display:inline-flex;align-items:center;gap:6px;">
                <i class="fas fa-user-circle"></i> ${displayName}
            </a>
            <a href="#" onclick="logoutUser()" style="font-size:14px;margin-left:8px;">
                <i class="fas fa-sign-out-alt"></i>
            </a>
        `;

        // Optionally fetch from Firestore to get a nicer name – but handle errors gracefully
        if (firebase && firebase.firestore) {
            const db = firebase.firestore();
            db.collection('users').doc(user.uid).get()
                .then(doc => {
                    if (doc.exists) {
                        const data = doc.data();
                        const name = data.name || data.displayName || displayName;
                        const link = display.querySelector('a[href="customer-orders.html"]');
                        if (link) {
                            link.innerHTML = `<i class="fas fa-user-circle"></i> ${name}`;
                        }
                    }
                })
                .catch(err => {
                    // Silently ignore permission errors – the user is still logged in
                    // We already have a fallback name from Auth.
                    console.warn('Could not fetch user name from Firestore (permission denied). Using auth display name.');
                });
        }
    } else {
        // User is signed out
        display.innerHTML = `<a href="login.html"><i class="fas fa-sign-in-alt"></i> <span data-lang="nav.login">Log In</span></a>`;
    }
}

// ============================
// LOGOUT FUNCTION
// ============================
async function logoutUser() {
    try {
        await firebase.auth().signOut();
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout error:', error);
        // Fallback
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}

// ============================
// CART BADGE UPDATE
// ============================
function updateCartBadge() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const total = cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
    const badge = document.getElementById('cart-count-badge');
    if (badge) {
        if (total > 0) {
            badge.textContent = total;
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    }
}

// ============================
// DROPDOWN TOGGLE (for mobile)
// ============================
function toggleDropdown() {
    const dropdown = document.getElementById('productsDropdown');
    if (dropdown) {
        dropdown.classList.toggle('open');
    }
}

// ============================
// HAMBURGER TOGGLE
// ============================
function initHamburger() {
    const hamburger = document.getElementById('hamburgerBtn');
    const navLinks = document.getElementById('navLinks');
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', function(e) {
            e.stopPropagation();
            navLinks.classList.toggle('open');
        });
        // Close when clicking outside
        document.addEventListener('click', function(event) {
            const isClickInside = navLinks.contains(event.target) || hamburger.contains(event.target);
            if (!isClickInside && navLinks.classList.contains('open')) {
                navLinks.classList.remove('open');
            }
        });
    }
    // Mobile dropdown: click instead of hover
    if (window.innerWidth <= 768) {
        const dropbtn = document.querySelector('.dropbtn');
        if (dropbtn) {
            dropbtn.addEventListener('click', function(e) {
                e.preventDefault();
                const parent = this.closest('.dropdown');
                if (parent) parent.classList.toggle('open');
            });
        }
    }
}

// ============================
// INIT – called on every page
// ============================
document.addEventListener('DOMContentLoaded', function() {
    // Init hamburger
    initHamburger();

    // Update cart badge
    updateCartBadge();

    // Listen to auth state changes
    if (typeof firebase !== 'undefined' && firebase.auth) {
        firebase.auth().onAuthStateChanged(function(user) {
            updateUserDisplay(user);
        });
    } else {
        // Fallback: use localStorage (if Firebase not loaded)
        const userData = localStorage.getItem('currentUser');
        if (userData) {
            try {
                const user = JSON.parse(userData);
                // Create a fake user object
                const fakeUser = { email: user.email, displayName: user.name, uid: user.uid };
                updateUserDisplay(fakeUser);
            } catch (e) {
                updateUserDisplay(null);
            }
        } else {
            updateUserDisplay(null);
        }
    }

    // Also handle cart updates from other pages
    // (We'll rely on the cart badge being updated by cart functions)
});

// ============================
// Expose functions to global scope (for inline onclick)
// ============================
window.logoutUser = logoutUser;
window.toggleDropdown = toggleDropdown;
window.updateCartBadge = updateCartBadge;