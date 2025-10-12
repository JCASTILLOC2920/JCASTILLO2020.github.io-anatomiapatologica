// js/patient-form.js
document.addEventListener('DOMContentLoaded', function() {
    // This function will be called after the DOM of pagina2_standalone.html is loaded.

    // --- Existing setup logic from the original file ---
    const registrationDateEl = document.getElementById('registration-date');
    const deliveryDateEl = document.getElementById('delivery-date');
    const serviceTypeEl = document.getElementById('service-type');
    const attentionCodeEl = document.getElementById('attention-code');

    function setDates() {
        const today = new Date();
        const deliveryDate = new Date();
        deliveryDate.setDate(today.getDate() + 3);
        
        const formatDate = (date) => {
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            return `${day}-${month}-${year}`;
        }
        
        if(registrationDateEl) registrationDateEl.textContent = formatDate(today);
        if(deliveryDateEl) deliveryDateEl.textContent = formatDate(deliveryDate);
    }

    if (serviceTypeEl && attentionCodeEl) {
        serviceTypeEl.addEventListener('change', () => {
            const selectedValue = serviceTypeEl.value;
            if (selectedValue === 'muestras-quirurgicas') {
                attentionCodeEl.value = '25Q-';
            } else if (selectedValue === 'muestras-citologicas') {
                attentionCodeEl.value = '25C-';
            } else {
                attentionCodeEl.value = '';
            }
            attentionCodeEl.focus();
        });
    }

    function showConfirmation(message, isError = false) {
        const el = document.getElementById(isError ? 'duplicate-message' : 'confirmation-message');
        if (el) {
            el.textContent = message;
            el.style.display = 'block';
            setTimeout(() => {
                el.style.display = 'none';
            }, 3000);
        }
    }

    function resetPatientForm() {
        const fields = [
            'service-type', 'attention-code', 'dni', 'age', 
            'last-name', 'first-name', 'phone', 'contact-date', 
            'contact-phone', 'requesting-doctor', 'study-reason', 'clinic'
        ];
        fields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                if (fieldId === 'gender') {
                    field.value = 'Masculino';
                } else {
                    field.value = '';
                }
            }
        });
        setDates();
    }

    // --- REFACTORED Google Drive Save Logic ---
    async function saveNewPatient() {
        const patientData = {
            service_type: document.getElementById('service-type')?.value || '',
            attention_code: document.getElementById('attention-code')?.value || '',
            dni: document.getElementById('dni')?.value || '',
            age: document.getElementById('age')?.value || '',
            last_name: document.getElementById('last-name')?.value || '',
            first_name: document.getElementById('first-name')?.value || '',
            phone: document.getElementById('phone')?.value || '',
            gender: document.getElementById('gender')?.value || 'Masculino',
            contact_family: document.getElementById('contact-date')?.value || '',
            contact_phone: document.getElementById('contact-phone')?.value || '',
            requesting_doctor: document.getElementById('requesting-doctor')?.value || '',
            study_reason: document.getElementById('study-reason')?.value || '',
            clinic: document.getElementById('clinic')?.value || '',
            registration_date: document.getElementById('registration-date')?.textContent || '',
            delivery_date: document.getElementById('delivery-date')?.textContent || ''
        };

        if (!patientData.attention_code || !patientData.last_name || !patientData.first_name) {
            return alert('Por favor, complete los campos obligatorios: Cod. Atención, Apellidos y Nombres.');
        }

        // --- Google Drive API Integration ---
        try {
            console.log("Iniciando guardado en Google Drive...");
            const pacienteId = patientData.attention_code; // Use attention_code as the unique ID

            // 1. Get the 'pacientes' folder ID
            const appFolderId = window.googleDriveApi.appFolderId();
            if (!appFolderId) {
                throw new Error("La carpeta principal de la aplicación no está inicializada. Refresque la página.");
            }
            const pacientesFolderId = await window.googleDriveApi.getOrCreateFolder('pacientes', appFolderId);

            // 2. Check for duplicates in Google Drive
            const duplicateQuery = `name = '${pacienteId}.json' and '${pacientesFolderId}' in parents and trashed = false`;
            const duplicates = await window.googleDriveApi.listFiles(duplicateQuery);
            if (duplicates && duplicates.length > 0) {
                showConfirmation('Código de atención duplicado en Google Drive.', true);
                return;
            }

            // 3. Prepare and create the main data file
            const mainContent = JSON.stringify(patientData, null, 2);
            const mainMetadata = {
                name: `${pacienteId}.json`,
                mimeType: 'application/json',
                parents: [pacientesFolderId]
            };
            const createdMainFile = await window.googleDriveApi.createFile(mainMetadata, new Blob([mainContent], { type: 'application/json' }));
            console.log('Archivo de paciente creado:', createdMainFile);

            // 4. Prepare and create the metadata file
            const metadataContent = JSON.stringify({
                pacienteId: pacienteId,
                mainJsonFileId: createdMainFile.id,
                createdAt: new Date().toISOString(),
                version: '1.0'
            }, null, 2);
            const metadataMetadata = {
                name: `${pacienteId}_metadata.json`,
                mimeType: 'application/json',
                parents: [pacientesFolderId]
            };
            await window.googleDriveApi.createFile(metadataMetadata, new Blob([metadataContent], { type: 'application/json' }));

            showConfirmation('Paciente guardado correctamente en Google Drive.');
            resetPatientForm();

        } catch (error) {
            console.error('Error al guardar el paciente en Google Drive:', error);
            showConfirmation(error.message || 'Error desconocido al guardar.', true);
        }
    }

    // --- Event Listeners ---
    const saveBtn = document.getElementById('save-btn');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveNewPatient);
    }

    const logoutBtn = document.getElementById('logout-btn');
    if(logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (window.googleAuth) {
                window.googleAuth.handleSignOut();
            }
        });
    }

    // Initialize dates on page load
    setDates();
});