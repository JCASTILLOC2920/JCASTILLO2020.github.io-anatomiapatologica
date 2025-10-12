// js/plantillas.js
document.addEventListener('DOMContentLoaded', function() {
    let templatesCache = [];
    let currentTemplateId = null;

    // UI Elements
    const form = document.getElementById('template-form');
    const macroTable = document.querySelector('#plantillas-macro-results-table tbody');
    const microTable = document.querySelector('#plantillas-micro-results-table tbody');
    const searchInput = document.getElementById('search-nombre-plantilla');

    async function loadTemplates() {
        if (!window.googleDriveApi || !window.googleDriveApi.appFolderId || !window.googleDriveApi.appFolderId()) {
            setTimeout(loadTemplates, 1000);
            return;
        }

        try {
            const folderId = await window.googleDriveApi.getOrCreateFolder('plantillas', window.googleDriveApi.appFolderId());
            const query = `'${folderId}' in parents and mimeType = 'application/json' and trashed = false`;
            const files = await window.googleDriveApi.listFiles(query);

            const templatePromises = files.map(async (file) => {
                try {
                    const content = await window.googleDriveApi.readFile(file.id);
                    const data = JSON.parse(content);
                    data.driveFileId = file.id;
                    return data;
                } catch { return null; }
            });

            templatesCache = (await Promise.all(templatePromises)).filter(Boolean);
            renderTables(templatesCache);

        } catch (error) {
            console.error('Error al cargar plantillas:', error);
            alert('No se pudieron cargar las plantillas.');
        }
    }

    function renderTables(templates) {
        if (!macroTable || !microTable) return;
        macroTable.innerHTML = '';
        microTable.innerHTML = '';

        templates.forEach((template, index) => {
            const rowHTML = `
                <td>${index + 1}</td>
                <td>${template.especialidad}</td>
                <td>${template.nombre}</td>
                <td><button class="btn btn-secondary editar-plantilla-btn" data-id="${template.driveFileId}"><i class="fas fa-edit"></i> Editar</button></td>
                <td><button class="delete-btn eliminar-plantilla-btn" data-id="${template.driveFileId}"><i class="fas fa-trash-alt"></i></button></td>
            `;
            if (template.tipo === 'macroscopia') {
                macroTable.innerHTML += `<tr>${rowHTML}</tr>`;
            } else {
                microTable.innerHTML += `<tr>${rowHTML}</tr>`;
            }
        });
    }

    function handleSearch() {
        const searchTerm = searchInput.value.toLowerCase();
        const filtered = templatesCache.filter(t => 
            t.nombre.toLowerCase().includes(searchTerm) || 
            t.especialidad.toLowerCase().includes(searchTerm)
        );
        renderTables(filtered);
    }

    async function handleSaveTemplate() {
        const templateData = {
            tipo: document.getElementById('plantilla-tipo').value,
            especialidad: document.getElementById('plantilla-especialidad').value,
            nombre: document.getElementById('plantilla-nombre').value,
            contenido: document.getElementById('plantilla-editor').innerHTML,
            diagnostico: document.getElementById('plantilla-diagnostico').innerHTML
        };

        if (!templateData.especialidad || !templateData.nombre || !templateData.contenido) {
            return alert('Por favor, complete todos los campos obligatorios.');
        }

        try {
            const folderId = await window.googleDriveApi.getOrCreateFolder('plantillas', window.googleDriveApi.appFolderId());
            if (currentTemplateId) { // Update existing
                await window.googleDriveApi.updateFile(currentTemplateId, new Blob([JSON.stringify(templateData)], { type: 'application/json' }));
                alert('Plantilla actualizada.');
            } else { // Create new
                const fileName = `${templateData.nombre.replace(/\s+/g, '_')}_${Date.now()}.json`;
                const metadata = { name: fileName, mimeType: 'application/json', parents: [folderId] };
                await window.googleDriveApi.createFile(metadata, new Blob([JSON.stringify(templateData)], { type: 'application/json' }));
                alert('Plantilla guardada.');
            }
            toggleForm(false);
            loadTemplates();
        } catch (error) {
            console.error('Error guardando plantilla:', error);
            alert('Error al guardar la plantilla.');
        }
    }

    function handleDeleteTemplate(driveFileId) {
        if (!confirm('¿Está seguro de eliminar esta plantilla?')) return;
        window.googleDriveApi.deleteFile(driveFileId)
            .then(() => { alert('Plantilla eliminada.'); loadTemplates(); })
            .catch(err => { console.error(err); alert('Error al eliminar.'); });
    }

    function startEditTemplate(driveFileId) {
        const template = templatesCache.find(t => t.driveFileId === driveFileId);
        if (!template) return;

        currentTemplateId = driveFileId;
        document.getElementById('plantilla-tipo').value = template.tipo;
        document.getElementById('plantilla-especialidad').value = template.especialidad;
        document.getElementById('plantilla-nombre').value = template.nombre;
        document.getElementById('plantilla-editor').innerHTML = template.contenido;
        document.getElementById('plantilla-diagnostico').innerHTML = template.diagnostico || '';
        toggleForm(true, true);
    }

    function toggleForm(show, isEdit = false) {
        form.style.display = show ? 'block' : 'none';
        document.getElementById('macro-results-container').style.display = show ? 'none' : 'block';
        document.getElementById('micro-results-container').style.display = 'none';
        if (!show) currentTemplateId = null;
    }

    // Event Listeners
    document.querySelector('[data-link="plantillas"]')?.addEventListener('click', loadTemplates);
    document.getElementById('search-btn-plant')?.addEventListener('click', handleSearch);
    document.getElementById('add-template-btn')?.addEventListener('click', () => toggleForm(true));
    document.getElementById('cancelar-plantilla-btn')?.addEventListener('click', () => toggleForm(false));
    document.getElementById('guardar-plantilla-btn')?.addEventListener('click', handleSaveTemplate);

    document.querySelector('#plantillas-macro-results-table tbody')?.addEventListener('click', (e) => {
        const editBtn = e.target.closest('.editar-plantilla-btn');
        if (editBtn) startEditTemplate(editBtn.dataset.id);
        const deleteBtn = e.target.closest('.eliminar-plantilla-btn');
        if (deleteBtn) handleDeleteTemplate(deleteBtn.dataset.id);
    });
    document.querySelector('#plantillas-micro-results-table tbody')?.addEventListener('click', (e) => {
        const editBtn = e.target.closest('.editar-plantilla-btn');
        if (editBtn) startEditTemplate(editBtn.dataset.id);
        const deleteBtn = e.target.closest('.eliminar-plantilla-btn');
        if (deleteBtn) handleDeleteTemplate(deleteBtn.dataset.id);
    });

    // Initial Load
    loadTemplates();
});
