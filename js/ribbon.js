// ===== RIBBON & HAMBURGER =====
document.addEventListener('DOMContentLoaded', function() {

  // 1. Hamburger toggle
  const hamburger = document.getElementById('hamburgerBtn');
  const navLinks = document.getElementById('navLinks');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function(e) {
      e.stopPropagation();
      navLinks.classList.toggle('open');
    });
  }

  // 2. Close menu when clicking outside (optional)
  document.addEventListener('click', function(event) {
    const isClickInside = navLinks?.contains(event.target) || hamburger?.contains(event.target);
    if (!isClickInside && navLinks?.classList.contains('open')) {
      navLinks.classList.remove('open');
    }
  });

  // 3. Update cart badge
  updateCartBadge();

  // 4. User display (if logged in)
  checkLoginStatus();

  // 5. For mobile dropdown: toggle on click (not hover)
  const dropbtn = document.querySelector('.dropbtn');
  if (dropbtn && window.innerWidth <= 768) {
    dropbtn.addEventListener('click', function(e) {
      e.preventDefault();
      const parent = this.closest('.dropdown');
      parent.classList.toggle('open');
    });
  }
});

// ---- Helper functions ----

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

function checkLoginStatus() {
  const user = firebase.auth().currentUser; // if Firebase Auth is loaded
  const display = document.getElementById('user-display');
  if (!display) return;
  if (user) {
    // Fetch display name from Firestore or use user.displayName
    const name = user.displayName || 'User';
    display.innerHTML = `
      <a href="customer-orders.html"><i class="fas fa-user"></i> ${name}</a>
      <a href="#" onclick="logout()" style="font-size:14px;margin-left:8px;"><i class="fas fa-sign-out-alt"></i></a>
    `;
  } else {
    display.innerHTML = `<a href="login.html"><i class="fas fa-sign-in-alt"></i> <span data-lang="nav.login">Log In</span></a>`;
  }
}

function logout() {
  firebase.auth().signOut().then(() => {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
  }).catch(error => {
    console.error('Logout error:', error);
    // fallback
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
  });
}

// For the dropdown on mobile – called from onclick attribute
function toggleDropdown() {
  const dropdown = document.getElementById('productsDropdown');
  if (dropdown) {
    dropdown.classList.toggle('open');
  }
}

// Call this after any cart changes (e.g., after adding to cart)
function onCartUpdated() {
  updateCartBadge();
}