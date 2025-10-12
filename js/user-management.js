// js/user-management.js
document.addEventListener('DOMContentLoaded', function() {
    // This functionality is currently disabled as it depended on the old database.
    // The code is preserved here for a future refactoring with Google Drive if needed.

    /*
    const userRegisterForm = document.getElementById('user-register-form');
    const registerFeedback = document.getElementById('register-feedback');

    async function loadUsers() {
        // Original code called dbGetAllUsers()
        console.warn("La carga de usuarios está deshabilitada.");
        const userListTbody = document.getElementById('user-list-tbody');
        if(userListTbody) userListTbody.innerHTML = '<tr><td colspan="4">Funcionalidad deshabilitada.</td></tr>';
    }

    if (userRegisterForm) {
        userRegisterForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            registerFeedback.textContent = 'Funcionalidad deshabilitada.';
        });
    }

    document.querySelector('[data-link="gestion-usuarios"]')?.addEventListener('click', loadUsers);
    */
   console.log("User management script loaded, but functionality is disabled.");
});