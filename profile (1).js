// Enhanced Profile Management System
class ProfileManager {
    constructor() {
        this.currentUser = this.getCurrentUser();
        this.init();
    }

    getCurrentUser() {
        const userData = localStorage.getItem('loggedInUser');
        return userData ? JSON.parse(userData) : null;
    }

    init() {
        if (this.currentUser) {
            this.loadProfile();
            this.setupEventListeners();
        }
    }

    loadProfile() {
        this.displayUserInfo();
        this.loadUserProperties();
        this.loadActivityLog();
    }

    displayUserInfo() {
        const profileContainer = document.getElementById('profile-container');
        if (!profileContainer) return;

        profileContainer.innerHTML = `
            <div class="profile-header">
                <div class="profile-avatar">
                    <img id="profile-avatar-img" src="${this.currentUser.avatar || 'https://via.placeholder.com/100'}" alt="Profile Picture">
                    <input type="file" id="avatar-upload" accept="image/*" style="display: none;">
                    <button onclick="document.getElementById('avatar-upload').click()" class="upload-btn">Change Photo</button>
                </div>
                <div class="profile-info">
                    <h2>${this.currentUser.name}</h2>
                    <p><strong>Email:</strong> ${this.currentUser.email}</p>
                    <p><strong>Role:</strong> ${this.currentUser.role}</p>
                    <p><strong>Member since:</strong> ${this.formatDate(this.currentUser.joinDate || new Date())}</p>
                </div>
            </div>
            
            <div class="profile-stats">
                <div class="stat-card">
                    <h3>${this.getUserProperties().length}</h3>
                    <p>Properties Listed</p>
                </div>
                <div class="stat-card">
                    <h3>${this.getWishlistCount()}</h3>
                    <p>Wishlist Items</p>
                </div>
                <div class="stat-card">
                    <h3>${this.getActivityCount()}</h3>
                    <p>Recent Activities</p>
                </div>
            </div>

            <div class="profile-edit-form" style="display: none;">
                <h3>Edit Profile</h3>
                <form id="edit-profile-form">
                    <input type="text" id="edit-name" value="${this.currentUser.name}" required>
                    <input type="email" id="edit-email" value="${this.currentUser.email}" required>
                    <input type="tel" id="edit-phone" value="${this.currentUser.phone || ''}" placeholder="Phone Number">
                    <textarea id="edit-bio" placeholder="Bio">${this.currentUser.bio || ''}</textarea>
                    <button type="submit">Save Changes</button>
                    <button type="button" onclick="profileManager.cancelEdit()">Cancel</button>
                </form>
            </div>

            <button id="edit-profile-btn" class="edit-btn">Edit Profile</button>
        `;
    }

    loadUserProperties() {
        const propertiesContainer = document.getElementById('user-properties');
        if (!propertiesContainer) return;

        const userProperties = this.getUserProperties();
        
        if (userProperties.length === 0) {
            propertiesContainer.innerHTML = '<p>No properties listed yet.</p>';
            return;
        }

        propertiesContainer.innerHTML = userProperties.map(property => `
            <div class="property-card" data-id="${property.id}">
                <img src="${property.image}" alt="${property.title}">
                <div class="property-info">
                    <h4>${property.title}</h4>
                    <p>${property.location}</p>
                    <p><strong>Price:</strong> ${property.price}</p>
                    <div class="property-actions">
                        <button onclick="profileManager.editProperty('${property.id}')">Edit</button>
                        <button onclick="profileManager.deleteProperty('${property.id}')">Delete</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    loadActivityLog() {
        const activityContainer = document.getElementById('activity-log');
        if (!activityContainer) return;

        const activities = this.getActivityLog();
        
        if (activities.length === 0) {
            activityContainer.innerHTML = '<p>No recent activities.</p>';
            return;
        }

        activityContainer.innerHTML = activities.slice(0, 10).map(activity => `
            <div class="activity-item">
                <span class="activity-time">${this.formatDate(activity.timestamp)}</span>
                <span class="activity-text">${activity.description}</span>
            </div>
        `).join('');
    }

    getUserProperties() {
        const allProperties = JSON.parse(localStorage.getItem('properties') || '[]');
        return allProperties.filter(property => property.sellerEmail === this.currentUser.email);
    }

    getWishlistCount() {
        const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        return wishlist.length;
    }

    getActivityCount() {
        const activities = this.getActivityLog();
        return activities.length;
    }

    getActivityLog() {
        const allActivities = JSON.parse(localStorage.getItem('activityLog') || '[]');
        return allActivities.filter(activity => activity.userEmail === this.currentUser.email);
    }

    setupEventListeners() {
        // Avatar upload
        document.addEventListener('change', (e) => {
            if (e.target.id === 'avatar-upload') {
                this.handleAvatarUpload(e.target.files[0]);
            }
        });

        // Profile edit form
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'edit-profile-form') {
                e.preventDefault();
                this.saveProfileChanges();
            }
        });

        // Edit profile button
        document.addEventListener('click', (e) => {
            if (e.target.id === 'edit-profile-btn') {
                this.toggleEditForm();
            }
        });
    }

    handleAvatarUpload(file) {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const avatarData = e.target.result;
            document.getElementById('profile-avatar-img').src = avatarData;
            
            // Update user data
            this.currentUser.avatar = avatarData;
            this.updateUserData();
            this.addActivity('Updated profile picture');
        };
        reader.readAsDataURL(file);
    }

    saveProfileChanges() {
        const newName = document.getElementById('edit-name').value;
        const newEmail = document.getElementById('edit-email').value;
        const newPhone = document.getElementById('edit-phone').value;
        const newBio = document.getElementById('edit-bio').value;

        // Check if email is already taken by another user
        if (newEmail !== this.currentUser.email && localStorage.getItem(newEmail)) {
            alert('Email already taken!');
            return;
        }

        // Update user data
        this.currentUser.name = newName;
        this.currentUser.email = newEmail;
        this.currentUser.phone = newPhone;
        this.currentUser.bio = newBio;

        // Update localStorage
        localStorage.removeItem(this.currentUser.email); // Remove old key
        localStorage.setItem(newEmail, JSON.stringify(this.currentUser));
        localStorage.setItem('loggedInUser', JSON.stringify(this.currentUser));

        this.updateUserData();
        this.toggleEditForm();
        this.displayUserInfo();
        this.addActivity('Updated profile information');
        
        alert('Profile updated successfully!');
    }

    updateUserData() {
        localStorage.setItem(this.currentUser.email, JSON.stringify(this.currentUser));
        localStorage.setItem('loggedInUser', JSON.stringify(this.currentUser));
    }

    toggleEditForm() {
        const form = document.querySelector('.profile-edit-form');
        const btn = document.getElementById('edit-profile-btn');
        
        if (form.style.display === 'none') {
            form.style.display = 'block';
            btn.style.display = 'none';
        } else {
            form.style.display = 'none';
            btn.style.display = 'block';
        }
    }

    cancelEdit() {
        this.toggleEditForm();
    }

    editProperty(propertyId) {
        // This will be implemented in Phase 2
        alert('Property editing will be available in the next update!');
    }

    deleteProperty(propertyId) {
        if (confirm('Are you sure you want to delete this property?')) {
            const properties = JSON.parse(localStorage.getItem('properties') || '[]');
            const updatedProperties = properties.filter(p => p.id !== propertyId);
            localStorage.setItem('properties', JSON.stringify(updatedProperties));
            
            this.loadUserProperties();
            this.addActivity('Deleted a property listing');
            alert('Property deleted successfully!');
        }
    }

    addProperty(property) {
        const properties = JSON.parse(localStorage.getItem('properties') || '[]');
        property.id = Date.now().toString();
        property.sellerEmail = this.currentUser.email;
        property.createdAt = new Date().toISOString();
        
        properties.push(property);
        localStorage.setItem('properties', JSON.stringify(properties));
        
        this.loadUserProperties();
        this.addActivity(`Listed new property: ${property.title}`);
    }

    addActivity(description) {
        const activities = JSON.parse(localStorage.getItem('activityLog') || '[]');
        activities.push({
            userEmail: this.currentUser.email,
            description: description,
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('activityLog', JSON.stringify(activities));
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    }

    logout() {
        localStorage.removeItem('loggedInUser');
        window.location.href = 'realestate (1).html';
    }
}

// Initialize profile manager when DOM is loaded
let profileManager;
document.addEventListener('DOMContentLoaded', () => {
    profileManager = new ProfileManager();
});
