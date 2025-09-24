// Add JS here


class UserManager {
    constructor() {
        this.users = this.loadUsers();
        this.editingId = null;
        this.initializeEventListeners();
        this.renderUsers();
    }

    // Load users from localStorage
    loadUsers() {
        try {
            const users = localStorage.getItem('users');
            return users ? JSON.parse(users) : [];
        } catch (error) {
            console.error('Error loading users:', error);
            return [];
        }
    }

    // Save users to localStorage
    saveUsers() {
        try {
            localStorage.setItem('users', JSON.stringify(this.users));
        } catch (error) {
            console.error('Error saving users:', error);
            alert('Error saving data. Please try again.');
        }
    }

    // Generate unique ID
    generateId() {
        return Date.now().toString() + Math.random().toString(36).substr(2, 9);
    }

    // Initialize event listeners
    initializeEventListeners() {
        const form = document.getElementById('userForm');
        const cancelBtn = document.getElementById('cancelBtn');
        const clearAllBtn = document.getElementById('clearAllBtn');

        form.addEventListener('submit', (e) => this.handleSubmit(e));
        cancelBtn.addEventListener('click', () => this.cancelEdit());
        clearAllBtn.addEventListener('click', () => this.clearAll());
    }

    // Handle form submission
    handleSubmit(e) {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim()
        };

        // Validate form data
        if (!formData.name || !formData.email || !formData.phone) {
            alert('Please fill in all fields');
            return;
        }

        if (this.editingId) {
            this.updateUser(this.editingId, formData);
        } else {
            this.createUser(formData);
        }

        this.resetForm();
        this.renderUsers();
    }

    // Create new user (CREATE)
    createUser(userData) {
        const newUser = {
            id: this.generateId(),
            ...userData,
            createdAt: new Date().toLocaleString()
        };

        this.users.push(newUser);
        this.saveUsers();
        
        this.showNotification('User added successfully!', 'success');
    }

    // Update existing user (UPDATE)
    updateUser(id, userData) {
        const userIndex = this.users.findIndex(user => user.id === id);
        if (userIndex !== -1) {
            this.users[userIndex] = {
                ...this.users[userIndex],
                ...userData,
                updatedAt: new Date().toLocaleString()
            };
            this.saveUsers();
            this.showNotification('User updated successfully!', 'success');
        }
    }

    // Delete user (DELETE)
    deleteUser(id) {
        if (confirm('Are you sure you want to delete this user?')) {
            this.users = this.users.filter(user => user.id !== id);
            this.saveUsers();
            this.renderUsers();
            this.showNotification('User deleted successfully!', 'success');
        }
    }

    // Start editing user
    editUser(id) {
        const user = this.users.find(user => user.id === id);
        if (user) {
            document.getElementById('name').value = user.name;
            document.getElementById('email').value = user.email;
            document.getElementById('phone').value = user.phone;
            
            this.editingId = id;
            document.getElementById('submitBtn').textContent = 'Update User';
            document.getElementById('cancelBtn').style.display = 'block';
            
            // Scroll to form
            document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
        }
    }

    // Cancel edit mode
    cancelEdit() {
        this.editingId = null;
        this.resetForm();
    }

    // Reset form
    resetForm() {
        document.getElementById('userForm').reset();
        document.getElementById('submitBtn').textContent = 'Add User';
        document.getElementById('cancelBtn').style.display = 'none';
        this.editingId = null;
    }

    // Clear all users
    clearAll() {
        if (confirm('Are you sure you want to delete all users? This action cannot be undone.')) {
            this.users = [];
            this.saveUsers();
            this.renderUsers();
            this.showNotification('All users cleared!', 'success');
        }
    }

    // Render users list (READ)
    renderUsers() {
        const usersList = document.getElementById('usersList');
        
        if (this.users.length === 0) {
            usersList.innerHTML = `
                <div class="empty-state">
                    <h3>No users found</h3>
                    <p>Add your first user using the form above</p>
                </div>
            `;
            return;
        }

        usersList.innerHTML = this.users.map(user => `
            <div class="item-card ${this.editingId === user.id ? 'edit-mode' : ''}">
                <div class="item-header">
                    <h3>${this.escapeHtml(user.name)}</h3>
                    <div class="item-actions">
                        <button class="btn-small btn-edit" onclick="userManager.editUser('${user.id}')">
                            ✏️ Edit
                        </button>
                        <button class="btn-small btn-delete" onclick="userManager.deleteUser('${user.id}')">
                            🗑️ Delete
                        </button>
                    </div>
                </div>
                <div class="item-details">
                    <p><strong>Email:</strong> ${this.escapeHtml(user.email)}</p>
                    <p><strong>Phone:</strong> ${this.escapeHtml(user.phone)}</p>
                    <p><strong>Created:</strong> ${user.createdAt}</p>
                    ${user.updatedAt ? `<p><strong>Updated:</strong> ${user.updatedAt}</p>` : ''}
                </div>
            </div>
        `).join('');
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Simple alert for now - in a real app you'd want a toast notification
        console.log(`${type.toUpperCase()}: ${message}`);
    }

    // Get all users (for external access)
    getAllUsers() {
        return [...this.users];
    }

    // Get user by ID
    getUserById(id) {
        return this.users.find(user => user.id === id);
    }
}

// Initialize the application
const userManager = new UserManager();

// Make it globally accessible for demonstration
window.userManager = userManager;