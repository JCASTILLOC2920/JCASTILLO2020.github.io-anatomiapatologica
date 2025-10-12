// js/results.js
document.addEventListener('DOMContentLoaded', function() {
    let patientsCache = []; // Cache for patient data from Google Drive

    const surgicalTableBody = document.querySelector('#surgical-results-table tbody');
    const cytologicalTableBody = document.querySelector('#cytological-results-table tbody');

    async function loadPatients() {
        if (!window.googleDriveApi || !window.googleDriveApi.appFolderId || !window.googleDriveApi.appFolderId()) {
            console.log("API de Google Drive no lista, reintentando en 1 segundo...");
            setTimeout(loadPatients, 1000);
            return;
        }
        
        console.log("Cargando pacientes desde Google Drive...");

        try {
            const pacientesFolderId = await window.googleDriveApi.getOrCreateFolder('pacientes', window.googleDriveApi.appFolderId());
            const query = `'${pacientesFolderId}' in parents and name contains '.json' and not name contains '_metadata.json' and trashed = false`;
            const files = await window.googleDriveApi.listFiles(query);

            const patientPromises = files.map(async (file) => {
                try {
                    const content = await window.googleDriveApi.readFile(file.id);
                    const patientData = JSON.parse(content);
                    patientData.driveFileId = file.id;
                    return patientData;
                } catch (e) {
                    console.error(`Error procesando archivo de paciente ${file.id}:`, e);
                    return null;
                }
            });

            patientsCache = (await Promise.all(patientPromises)).filter(Boolean);
            console.log(`${patientsCache.length} pacientes cargados.`);
            renderTables(patientsCache);

        } catch (error) {
            console.error('Error al cargar pacientes desde Google Drive:', error);
            alert('No se pudieron cargar los pacientes.');
        }
    }

    function renderTables(patients) {
        if (!surgicalTableBody || !cytologicalTableBody) return;

        surgicalTableBody.innerHTML = '';
        cytologicalTableBody.innerHTML = '';

        patients.forEach((patient, index) => {
            const rowHTML = `
                <td>${index + 1}</td>
                <td>${patient.attention_code || ''}</td>
                <td>${patient.dni || ''}</td>
                <td>${patient.age || ''}</td>
                <td>${patient.last_name || ''}</td>
                <td>${patient.first_name || ''}</td>
                <td>${patient.gender || ''}</td>
                <td>${patient.requesting_doctor || ''}</td>
                <td>${patient.clinic || ''}</td>
                <td>${patient.registration_date || ''}</td>
                <td></td> <!-- Fecha de Informe placeholder -->
                <td><button class="btn-primary generate-pdf-btn" data-id="${patient.driveFileId}">Generar PDF</button></td>
                <td><button class="delete-btn patient-delete-btn" data-id="${patient.driveFileId}"><i class="fas fa-trash-alt"></i></button></td>
                <td></td> <!-- PDF placeholder -->
            `;
            
            if (patient.service_type === 'muestras-quirurgicas') {
                surgicalTableBody.innerHTML += `<tr data-patient-id="${patient.driveFileId}">${rowHTML}</tr>`;
            } else if (patient.service_type === 'muestras-citologicas') {
                cytologicalTableBody.innerHTML += `<tr data-patient-id="${patient.driveFileId}">${rowHTML}</tr>`;
            }
        });
    }
    
    function handleSearch() {
        const cod = document.getElementById('search-cod').value.toLowerCase();
        const dni = document.getElementById('search-dni').value.toLowerCase();
        const paciente = document.getElementById('search-paciente').value.toLowerCase();

        const filteredPatients = patientsCache.filter(p => {
            const fullName = `${p.first_name || ''} ${p.last_name || ''}`.toLowerCase();
            return (p.attention_code?.toLowerCase().includes(cod)) &&
                   (p.dni?.toLowerCase().includes(dni)) &&
                   (fullName.includes(paciente));
        });
        
        renderTables(filteredPatients);
    }

    // Event Listeners
    document.querySelector('[data-link="resultados-quirurgicos"]')?.addEventListener('click', loadPatients);
    document.querySelector('[data-link="resultados-citologicos"]')?.addEventListener('click', loadPatients);
    document.getElementById('search-btn')?.addEventListener('click', handleSearch);
    // TODO: Add listeners for cito search button as well

    document.addEventListener('click', async (e) => {
        const generateBtn = e.target.closest('.generate-pdf-btn');
        if (generateBtn) {
            const driveFileId = generateBtn.dataset.id;
            const patient = patientsCache.find(p => p.driveFileId === driveFileId);
            if (patient && window.reportGenerator) {
                await window.reportGenerator.generateAndSavePdf(patient);
            } else {
                alert('No se encontraron datos del paciente o el generador de informes no está listo.');
            }
        }

        const deleteBtn = e.target.closest('.patient-delete-btn');
        if (deleteBtn) {
            const driveFileId = deleteBtn.dataset.id;
            const patient = patientsCache.find(p => p.driveFileId === driveFileId);
            if (!patient) return;

            if (confirm(`¿Estás seguro de eliminar al paciente ${patient.first_name} ${patient.last_name}? Esta acción no se puede deshacer.`)) {
                try {
                    const pacientesFolderId = await window.googleDriveApi.getOrCreateFolder('pacientes', window.googleDriveApi.appFolderId());
                    const metaFileQuery = `name = '${patient.attention_code}_metadata.json' and '${pacientesFolderId}' in parents and trashed = false`;
                    const metaFiles = await window.googleDriveApi.listFiles(metaFileQuery);

                    const deletePromises = [window.googleDriveApi.deleteFile(driveFileId)];
                    if (metaFiles && metaFiles.length > 0) {
                        deletePromises.push(window.googleDriveApi.deleteFile(metaFiles[0].id));
                    }

                    await Promise.all(deletePromises);
                    alert('Paciente eliminado.');
                    loadPatients(); // Refresh list
                } catch(err) {
                    console.error("Error al eliminar:", err);
                    alert("Error al eliminar el paciente y sus metadatos.");
                }
            }
        }
    });

});