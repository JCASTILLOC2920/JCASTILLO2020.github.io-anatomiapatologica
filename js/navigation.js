
document.addEventListener('DOMContentLoaded', function() {
    // --- PAGE NAVIGATION ---
    const menuItems = document.querySelectorAll('.menu-item');
    const pages = document.querySelectorAll('.page-content');
    const pageTitle = document.getElementById('page-title');

    function showPage(pageId) {
        // Remove active class from all menu items and pages
        menuItems.forEach(i => i.classList.remove('active'));
        pages.forEach(p => p.classList.remove('active'));

        // Add active class to target page
        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.classList.add('active');
            
            // Find corresponding menu item and activate it
            const correspondingMenuItem = document.querySelector(`[data-link="${pageId}"]`);
            if (correspondingMenuItem) {
                correspondingMenuItem.classList.add('active');
                pageTitle.textContent = correspondingMenuItem.querySelector('.menu-text').textContent;
            } else {
                // For pages without menu items (like informe-anatomopatologico)
                pageTitle.textContent = 'INFORME ANATOMOPATOLÓGICO';
            }
        }
    }

    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const link = item.getAttribute('data-link');
            if (!link) return;
            showPage(link);
        });
    });

    // Expose showPage function to be accessible from other scripts
    window.showPage = showPage;
});
