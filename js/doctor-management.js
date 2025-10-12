// js/doctor-management.js
document.addEventListener('DOMContentLoaded', function() {
    let currentDoctorId = null; // Used for tracking which doctor is being edited
    let doctorsCache = []; // Simple cache to hold fetched doctor data

    const doctorForm = {
        nombre: () => document.getElementById('search-nombre-completo-med'),
        especialidad: () => document.getElementById('search-especialidad-med'),
        clinica: () => document.getElementById('clinica-med'),
    };

    const doctorButtons = {
        register: () => document.getElementById('register-btn-med'),
        update: () => document.getElementById('update-btn-med'),
        cancel: () => document.getElementById('cancel-btn-med'),
        search: () => document.getElementById('search-btn-med'),
    };

    const doctorsTableBody = document.querySelector('#medicos-results-table tbody');
    const doctorsDatalist = document.getElementById('doctors-options');

    async function loadDoctors() {
        if (!window.googleDriveApi || !window.googleDriveApi.appFolderId()) {
            console.log("API de Google Drive no lista, reintentando en 1 segundo...");
            setTimeout(loadDoctors, 1000);
            return;
        }

        try {
            const medicosFolderId = await window.googleDriveApi.getOrCreateFolder('medicos', window.googleDriveApi.appFolderId());
            const query = `'${medicosFolderId}' in parents and mimeType = 'application/json' and trashed = false`;
            const files = await window.googleDriveApi.listFiles(query);

            const doctorPromises = files.map(async (file) => {
                try {
                    const content = await window.googleDriveApi.readFile(file.id);
                    const doctorData = JSON.parse(content);
                    doctorData.driveFileId = file.id; // Keep track of the file ID
                    return doctorData;
                } catch (e) {
                    console.error(`Error procesando archivo de médico ${file.id}:`, e);
                    return null; // Return null for files that fail to parse
                }
            });

            doctorsCache = (await Promise.all(doctorPromises)).filter(Boolean); // Filter out nulls
            renderDoctorsTable(doctorsCache);

        } catch (error) {
            console.error('Error al cargar médicos desde Google Drive:', error);
            alert('No se pudieron cargar los médicos.');
        }
    }

    function renderDoctorsTable(doctors) {
        if (!doctorsTableBody) return;
        doctorsTableBody.innerHTML = '';
        if (doctorsDatalist) doctorsDatalist.innerHTML = '';

        doctors.forEach((doctor, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${doctor.nombreCompleto}</td>
                <td>${doctor.especialidad || '-'}</td>
                <td>${doctor.clinica || '-'}</td>
                <td><button class="modify-btn doctor-modify-btn" data-id="${doctor.driveFileId}"><i class="fas fa-edit"></i></button></td>
                <td><button class="delete-btn doctor-delete-btn" data-id="${doctor.driveFileId}"><i class="fas fa-trash-alt"></i></button></td>
            `;
            doctorsTableBody.appendChild(row);

            if (doctorsDatalist) {
                const option = document.createElement('option');
                option.value = doctor.nombreCompleto;
                doctorsDatalist.appendChild(option);
            }
        });
    }

    function resetDoctorForm() {
        doctorForm.nombre().value = '';
        doctorForm.especialidad().value = '';
        doctorForm.clinica().value = '';
        currentDoctorId = null;
        doctorButtons.register().style.display = 'inline-block';
        doctorButtons.update().style.display = 'none';
        doctorButtons.cancel().style.display = 'none';
    }

    async function handleSaveDoctor() {
        const nombreCompleto = doctorForm.nombre().value.trim();
        if (!nombreCompleto) return alert('El nombre del médico es obligatorio.');

        const doctorData = {
            nombreCompleto,
            especialidad: doctorForm.especialidad().value.trim(),
            clinica: doctorForm.clinica().value.trim(),
            createdAt: new Date().toISOString()
        };

        try {
            const medicosFolderId = await window.googleDriveApi.getOrCreateFolder('medicos', window.googleDriveApi.appFolderId());
            const fileName = `${nombreCompleto.replace(/\s+/g, '_')}_${Date.now()}.json`;

            const metadata = {
                name: fileName,
                mimeType: 'application/json',
                parents: [medicosFolderId]
            };

            await window.googleDriveApi.createFile(metadata, new Blob([JSON.stringify(doctorData)], { type: 'application/json' }));
            
            alert('Médico registrado correctamente en Google Drive.');
            resetDoctorForm();
            loadDoctors(); // Refresh the list

        } catch (error) {
            console.error('Error al registrar médico:', error);
            alert('Error al registrar médico.');
        }
    }

    async function handleUpdateDoctor() {
        if (!currentDoctorId) return;

        const nombreCompleto = doctorForm.nombre().value.trim();
        if (!nombreCompleto) return alert('El nombre del médico es obligatorio.');

        // Find original data to merge
        const originalDoctor = doctorsCache.find(d => d.driveFileId === currentDoctorId);
        const updatedData = { 
            ...originalDoctor, // Preserve original fields like createdAt
            nombreCompleto,
            especialidad: doctorForm.especialidad().value.trim(),
            clinica: doctorForm.clinica().value.trim(),
            updatedAt: new Date().toISOString()
        };

        try {
            await window.googleDriveApi.updateFile(currentDoctorId, new Blob([JSON.stringify(updatedData)], { type: 'application/json' }));
            alert('Médico actualizado correctamente.');
            resetDoctorForm();
            loadDoctors(); // Refresh the list
        } catch (error) {
            console.error('Error al actualizar médico:', error);
            alert('Error al actualizar médico.');
        }
    }

    function handleDeleteDoctor(driveFileId) {
        if (confirm(`¿Estás seguro de eliminar este médico?`)) {
            window.googleDriveApi.deleteFile(driveFileId)
                .then(() => {
                    alert('Médico eliminado correctamente.');
                    loadDoctors(); // Refresh the list
                })
                .catch(err => {
                    console.error('Error al eliminar médico:', err);
                    alert('Error al eliminar médico.');
                });
        }
    }

    function startEditDoctor(driveFileId) {
        const doctor = doctorsCache.find(d => d.driveFileId === driveFileId);
        if (!doctor) return;

        doctorForm.nombre().value = doctor.nombreCompleto;
        doctorForm.especialidad().value = doctor.especialidad || '';
        doctorForm.clinica().value = doctor.clinica || '';
        
        currentDoctorId = driveFileId;
        doctorButtons.register().style.display = 'none';
        doctorButtons.update().style.display = 'inline-block';
        doctorButtons.cancel().style.display = 'inline-block';
    }

    // Event Listeners
    document.querySelector('[data-link="registro-medicos"]')?.addEventListener('click', loadDoctors);
    doctorButtons.register()?.addEventListener('click', handleSaveDoctor);
    doctorButtons.update()?.addEventListener('click', handleUpdateDoctor);
    doctorButtons.cancel()?.addEventListener('click', resetDoctorForm);

    doctorsTableBody?.addEventListener('click', (e) => {
        const modifyBtn = e.target.closest('.doctor-modify-btn');
        if (modifyBtn) {
            startEditDoctor(modifyBtn.dataset.id);
        }
        
        const deleteBtn = e.target.closest('.doctor-delete-btn');
        if (deleteBtn) {
            handleDeleteDoctor(deleteBtn.dataset.id);
        }
    });

    // Initial load if the page is already active
    if (document.querySelector('#registro-medicos')?.classList.contains('active')) {
        loadDoctors();
    }
});
