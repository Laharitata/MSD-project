// Real Estate Hub - Complete JavaScript Application
class RealEstateApp {
    constructor() {
        this.currentUser = null;
        this.properties = [];
        this.wishlist = [];
        this.init();
    }

    init() {
        this.loadUserData();
        this.loadProperties();
        this.setupEventListeners();
        this.checkAuthState();
    }

    // Authentication System
    loadUserData() {
        const userData = localStorage.getItem('loggedInUser');
        this.currentUser = userData ? JSON.parse(userData) : null;
    }

    login(email, password) {
        const userData = localStorage.getItem(email);
        if (userData) {
            const user = JSON.parse(userData);
            if (user.password === password) {
                this.currentUser = user;
                localStorage.setItem('loggedInUser', JSON.stringify(user));
                this.updateUIForLoggedInUser();
                return true;
            }
        }
        return false;
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('loggedInUser');
        window.location.href = 'realestate.html';
    }

    register(userData) {
        if (localStorage.getItem(userData.email)) {
            return false; // User already exists
        }
        
        const newUser = {
            ...userData,
            id: Date.now().toString(),
            joinDate: new Date().toISOString(),
            avatar: null,
            phone: '',
            bio: ''
        };
        
        localStorage.setItem(userData.email, JSON.stringify(newUser));
        return true;
    }

    // Property Management System
    loadProperties() {
        const storedProperties = localStorage.getItem('properties');
        this.properties = storedProperties ? JSON.parse(storedProperties) : this.getDefaultProperties();
    }

    getDefaultProperties() {
        return [
            {
                id: '1',
                title: '2BHK Apartment',
                category: 'flat',
                price: '₹85 Lakhs',
                location: 'Gurugram, Haryana',
                image: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1000&q=80',
                description: 'A modern 2BHK apartment in Gurugram with modular kitchen, clubhouse, swimming pool, and proximity to Cyber Hub. Ideal for working professionals.',
                seller: 'DLF Homes',
                contact: '+91 9876543210 | sales@dlfhomes.in',
                sellerEmail: 'sales@dlfhomes.in',
                createdAt: new Date().toISOString(),
                area: '1200 sq.ft',
                bedrooms: 2,
                bathrooms: 2
            },
            {
                id: '2',
                title: 'Luxury Villa',
                category: 'villa',
                price: '₹3.5 Crore',
                location: 'Whitefield, Bangalore',
                image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
                description: 'A luxury 4BHK villa in Bangalore with Italian interiors, private garden, home theatre, and gated community facilities.',
                seller: 'Prestige Constructions',
                contact: '+91 9123456789 | villas@prestige.in',
                sellerEmail: 'villas@prestige.in',
                createdAt: new Date().toISOString(),
                area: '3500 sq.ft',
                bedrooms: 4,
                bathrooms: 4
            },
            {
                id: '3',
                title: 'Residential Plot',
                category: 'plot',
                price: '₹65 Lakhs',
                location: 'Gachibowli, Hyderabad',
                image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=80',
                description: '1200 sq.ft residential plot in Hyderabad near Gachibowli IT hub. Well-connected roads, ready for construction, and RERA approved.',
                seller: 'Godrej Properties',
                contact: '+91 9988776655 | plots@godrej.in',
                sellerEmail: 'plots@godrej.in',
                createdAt: new Date().toISOString(),
                area: '1200 sq.ft',
                bedrooms: 0,
                bathrooms: 0
            }
        ];
    }

    addProperty(propertyData) {
        const newProperty = {
            ...propertyData,
            id: Date.now().toString(),
            seller: this.currentUser.name,
            sellerEmail: this.currentUser.email,
            contact: this.currentUser.phone || this.currentUser.email,
            createdAt: new Date().toISOString()
        };
        
        this.properties.unshift(newProperty);
        this.saveProperties();
        this.addActivity('Listed new property: ' + propertyData.title);
        return newProperty;
    }

    updateProperty(id, propertyData) {
        const index = this.properties.findIndex(p => p.id === id);
        if (index !== -1 && this.properties[index].sellerEmail === this.currentUser.email) {
            this.properties[index] = { ...this.properties[index], ...propertyData };
            this.saveProperties();
            this.addActivity('Updated property: ' + propertyData.title);
            return true;
        }
        return false;
    }

    deleteProperty(id) {
        const index = this.properties.findIndex(p => p.id === id);
        if (index !== -1 && this.properties[index].sellerEmail === this.currentUser.email) {
            const property = this.properties[index];
            this.properties.splice(index, 1);
            this.saveProperties();
            this.removeFromWishlist(id);
            this.addActivity('Deleted property: ' + property.title);
            return true;
        }
        return false;
    }

    saveProperties() {
        localStorage.setItem('properties', JSON.stringify(this.properties));
    }

    // Wishlist Management
    addToWishlist(propertyId) {
        const property = this.properties.find(p => p.id === propertyId);
        if (property && !this.wishlist.find(item => item.id === propertyId)) {
            this.wishlist.push(property);
            this.saveWishlist();
            this.addActivity('Added to wishlist: ' + property.title);
            return true;
        }
        return false;
    }

    removeFromWishlist(propertyId) {
        const index = this.wishlist.findIndex(item => item.id === propertyId);
        if (index !== -1) {
            const property = this.wishlist[index];
            this.wishlist.splice(index, 1);
            this.saveWishlist();
            this.addActivity('Removed from wishlist: ' + property.title);
            return true;
        }
        return false;
    }

    saveWishlist() {
        if (this.currentUser) {
            localStorage.setItem(`wishlist_${this.currentUser.email}`, JSON.stringify(this.wishlist));
        }
    }

    loadWishlist() {
        if (this.currentUser) {
            const stored = localStorage.getItem(`wishlist_${this.currentUser.email}`);
            this.wishlist = stored ? JSON.parse(stored) : [];
        }
    }

    // Activity Logging
    addActivity(description) {
        if (!this.currentUser) return;
        
        const activities = this.getActivities();
        activities.unshift({
            id: Date.now().toString(),
            userEmail: this.currentUser.email,
            description,
            timestamp: new Date().toISOString()
        });
        
        // Keep only last 50 activities
        activities.splice(50);
        localStorage.setItem(`activities_${this.currentUser.email}`, JSON.stringify(activities));
    }

    getActivities() {
        if (!this.currentUser) return [];
        const stored = localStorage.getItem(`activities_${this.currentUser.email}`);
        return stored ? JSON.parse(stored) : [];
    }

    // Search and Filter
    searchProperties(query) {
        query = query.toLowerCase();
        return this.properties.filter(property => 
            property.title.toLowerCase().includes(query) ||
            property.location.toLowerCase().includes(query) ||
            property.description.toLowerCase().includes(query)
        );
    }

    filterByCategory(category) {
        if (category === 'all') return this.properties;
        return this.properties.filter(property => property.category === category);
    }

    sortProperties(sortBy) {
        const sorted = [...this.properties];
        switch(sortBy) {
            case 'price-asc':
                return sorted.sort((a, b) => this.parsePrice(a.price) - this.parsePrice(b.price));
            case 'price-desc':
                return sorted.sort((a, b) => this.parsePrice(b.price) - this.parsePrice(a.price));
            case 'area-asc':
                return sorted.sort((a, b) => this.parseArea(a.area) - this.parseArea(b.area));
            case 'area-desc':
                return sorted.sort((a, b) => this.parseArea(b.area) - this.parseArea(a.area));
            case 'location':
                return sorted.sort((a, b) => a.location.localeCompare(b.location));
            case 'newest':
                return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            default:
                return sorted;
        }
    }

    parsePrice(priceStr) {
        const num = parseFloat(priceStr.replace(/[₹,]/g, '').split(' ')[0]);
        const unit = priceStr.split(' ')[1];
        const multipliers = { 'Lakhs': 100000, 'Crore': 10000000, 'K': 1000 };
        return num * (multipliers[unit] || 1);
    }

    parseArea(areaStr) {
        const match = areaStr.match(/(\d+)/);
        return match ? parseInt(match[1]) : 0;
    }

    // User Properties
    getUserProperties() {
        if (!this.currentUser) return [];
        return this.properties.filter(property => property.sellerEmail === this.currentUser.email);
    }

    // UI Updates
    updateUIForLoggedInUser() {
        if (this.currentUser) {
            document.body.classList.add('logged-in');
            this.loadWishlist();
        }
    }

    setupEventListeners() {
        // This will be set up by individual page scripts
    }

    // Utility Methods
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    formatCurrency(amount) {
        if (amount >= 10000000) {
            return '₹' + (amount / 10000000).toFixed(1) + ' Crore';
        } else if (amount >= 100000) {
            return '₹' + (amount / 100000).toFixed(1) + ' Lakhs';
        } else {
            return '₹' + amount.toLocaleString('en-IN');
        }
    }
}

// Initialize the application
const app = new RealEstateApp();
