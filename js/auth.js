
document.addEventListener('DOMContentLoaded', function() {
    // Use the new session management function from database.js
    const session = getSession();
    
    if (!session.isLoggedIn) {
        window.location.href = 'index.html';
        return;
    }

    const currentUser = session.user;

    // --- GENERAL UI SETUP ---
    const userNameDisplay = document.querySelector('.user-name');
    if (userNameDisplay && currentUser && currentUser.username) {
        userNameDisplay.textContent = currentUser.username;
        const userAvatar = document.querySelector('.user-avatar');
        if (userAvatar) {
            userAvatar.textContent = currentUser.username.substring(0, 2).toUpperCase();
        }
    }

    // Show admin-only elements if the user is an admin
    if (currentUser && currentUser.role === 'admin') {
        document.querySelectorAll('.admin-only').forEach(el => {
            // Make them visible and part of the layout
            el.style.display = el.tagName === 'LI' || el.tagName === 'DIV' ? 'block' : 'initial';
        });
    }

    // Setup logout button
    const logoutButton = document.getElementById('logout-btn');
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            dbLogout(); // Use the new logout function
            window.location.href = 'index.html';
        });
    }
});
