// Integration script to connect all JavaScript components
// This script should be included in all HTML pages

// Global app instance
let app = null;

// Initialize application
function initializeApp() {
    // Create global app instance
    if (typeof RealEstateApp !== 'undefined') {
        app = new RealEstateApp();
    }
    
    // Setup page-specific functionality
    setupPageSpecificFeatures();
}

// Page-specific setup
function setupPageSpecificFeatures() {
    const currentPage = window.location.pathname.split('/').pop();
    
    switch(currentPage) {
        
        case 'register.html':
            setupRegisterPage();
            break;
        
        case 'dashboard.html':
            setupOriginalDashboard();
            break;
        case 'realestate.html':
            setupHomePage();
            break;
    }
}

// Login page setup


// Register page setup
function setupRegisterPage() {
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

// Dashboard page setup
function setupDashboardPage() {
    if (!app || !app.currentUser) {
        window.location.href = 'realestate (1).html';
        return;
    }
    
    // Update user info
    updateUserInfo();
    
    // Load initial data
    loadDashboardData();
    
    // Setup event listeners
    setupDashboardListeners();
}

// Original dashboard setup
function setupOriginalDashboard() {
    if (app && app.currentUser) {
        // Update profile.js to use app.js
        if (typeof ProfileManager !== 'undefined') {
            // ProfileManager is already set up in profile.js
        }
    }
}

// Home page setup
function setupHomePage() {
    // Setup any home page specific features
}

// Login handler
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail')?.value;
    const password = document.getElementById('loginPassword')?.value;
    
    if (app.login(email, password)) {
        window.location.href = 'dashboard (1).html';
    } else {
        showError('Invalid email or password');
    }
}

// Register handler
function handleRegister(e) {
    e.preventDefault();
    
    const userData = {
        name: document.getElementById('name')?.value,
        email: document.getElementById('email')?.value,
        password: document.getElementById('password')?.value,
        role: document.getElementById('role')?.value
    };
    
    if (app.register(userData)) {
        alert('Registration successful! Please login.');
        window.location.href = 'realestate (1).html';
    } else {
        showError('Email already exists');
    }
}

// Utility functions
function updateUserInfo() {
    const userName = document.getElementById('userName');
    const userAvatar = document.getElementById('userAvatar');
    
    if (userName && app.currentUser) {
        userName.textContent = app.currentUser.name;
    }
    
    if (userAvatar && app.currentUser) {
        userAvatar.textContent = app.currentUser.name.charAt(0).toUpperCase();
    }
}

function loadDashboardData() {
    if (!app) return;
    
    // Load properties
    const properties = app.properties;
    
    // Update statistics
    updateStatistics();
    
    // Display properties
    displayProperties(properties);
}

function updateStatistics() {
    const userProperties = app.getUserProperties();
    const wishlist = app.loadWishlist();
    
    const totalProps = document.getElementById('totalProperties');
    const userProps = document.getElementById('userProperties');
    const wishlistCount = document.getElementById('wishlistCount');
    const totalValue = document.getElementById('totalValue');
    
    if (totalProps) totalProps.textContent = app.properties.length;
    if (userProps) userProps.textContent = userProperties.length;
    if (wishlistCount) wishlistCount.textContent = wishlist.length;
    
    if (totalValue) {
        const value = userProperties.reduce((sum, prop) => {
            return sum + app.parsePrice(prop.price);
        }, 0);
        totalValue.textContent = app.formatCurrency(value);
    }
}

function displayProperties(properties) {
    const grid = document.getElementById('propertyGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    properties.forEach(property => {
        const card = createPropertyCard(property);
        grid.appendChild(card);
    });
}

function createPropertyCard(property, isOwner = false) {
    const card = document.createElement('div');
    card.className = 'property-card';
    
    const actions = isOwner 
        ? `<div class="owner-actions">
            <button class="btn-edit" onclick="editProperty('${property.id}')">✏️ Edit</button>
            <button class="btn-delete" onclick="deleteProperty('${property.id}')">🗑️ Delete</button>
           </div>`
        : `<div class="buyer-actions">
            <button class="btn-wishlist" onclick="addToWishlist('${property.id}')">❤️ Add to Wishlist</button>
            <button class="btn-contact" onclick="showContactDetails('${property.id}')">📞 Contact Seller</button>
           </div>`;
    
    card.innerHTML = `
        <div class="property-image">
            <img src="${property.image}" alt="${property.title}">
            <span class="property-badge">${property.category.toUpperCase()}</span>
        </div>
        <div class="property-details">
            <h3 class="property-title">${property.title}</h3>
            <p class="property-price">💰 ${property.price}</p>
            <p class="property-location">📍 ${property.location}</p>
            <p class="property-area">🏠 ${property.area || 'N/A'}</p>
            <p class="property-description">${property.description.substring(0, 100)}...</p>
        </div>
        <div class="property-actions">${actions}</div>
    `;
    
    return card;
}

// Contact details modal
function showContactDetails(propertyId) {
    const property = app.properties.find(p => p.id === propertyId);
    if (!property) return;
    
    const modal = document.createElement('div');
    modal.className = 'contact-modal';
    modal.innerHTML = `
        <div class="contact-modal-content">
            <span class="close-modal" onclick="closeContactModal()">&times;</span>
            <h2>Contact Seller</h2>
            <div class="property-info">
                <img src="${property.image}" alt="${property.title}" class="modal-image">
                <div>
                    <h3>${property.title}</h3>
                    <p class="modal-price">${property.price}</p>
                    <p class="modal-location">${property.location}</p>
                </div>
            </div>
            <div class="contact-info">
                <h4>Seller Information</h4>
                <div class="contact-item">
                    <span class="contact-icon">👤</span>
                    <span class="contact-label">Name:</span>
                    <span class="contact-value">${property.seller}</span>
                </div>
                <div class="contact-item">
                    <span class="contact-icon">📧</span>
                    <span class="contact-label">Email:</span>
                    <span class="contact-value">${property.sellerEmail}</span>
                </div>
                <div class="contact-item">
                    <span class="contact-icon">📱</span>
                    <span class="contact-label">Phone:</span>
                    <span class="contact-value">${property.contact}</span>
                </div>
            </div>
            <div class="contact-actions">
                <button class="btn-call" onclick="callSeller('${property.contact}')">📞 Call Now</button>
                <button class="btn-email" onclick="emailSeller('${property.sellerEmail}')">📧 Send Email</button>
                <button class="btn-whatsapp" onclick="whatsappSeller('${property.contact}')">💬 WhatsApp</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

function closeContactModal() {
    const modal = document.querySelector('.contact-modal');
    if (modal) modal.remove();
}

function callSeller(phone) {
    window.location.href = `tel:${phone}`;
}

function emailSeller(email) {
    window.location.href = `mailto:${email}?subject=Inquiry about property listing`;
}

function whatsappSeller(phone) {
    const cleanPhone = phone.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanPhone}?text=Hi, I'm interested in your property listing.`, '_blank');
}

// Property management functions
function editProperty(id) {
    const property = app.properties.find(p => p.id === id);
    if (property && property.sellerEmail === app.currentUser.email) {
        // Implement edit modal or redirect to edit page
        alert('Edit functionality will be implemented');
    }
}

function deleteProperty(id) {
    if (confirm('Are you sure you want to delete this property?')) {
        if (app.deleteProperty(id)) {
            loadDashboardData();
            alert('Property deleted successfully');
        }
    }
}

function addToWishlist(id) {
    if (app.addToWishlist(id)) {
        alert('Added to wishlist');
        updateStatistics();
    }
}

// Search and filter functions
function handleSearch() {
    const query = document.getElementById('searchInput')?.value || '';
    const results = app.searchProperties(query);
    displayProperties(results);
}

function handleSort() {
    const sortBy = document.getElementById('sortBy')?.value || '';
    const sorted = app.sortProperties(sortBy);
    displayProperties(sorted);
}

function handleFilter(category) {
    const filtered = app.filterByCategory(category);
    displayProperties(filtered);
}

// Error handling
function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
    } else {
        alert(message);
    }
}

// Navigation functions
function navigateTo(page) {
    window.location.href = page;
}

// Auto-initialize on page load
document.addEventListener('DOMContentLoaded', initializeApp);

// Export for use in other scripts
window.RealEstateApp = {
    app,
    initializeApp,
    setupPageSpecificFeatures,
    handleLogin,
    handleRegister,
    updateUserInfo,
    loadDashboardData,
    displayProperties,
    createPropertyCard
};
