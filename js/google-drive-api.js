// js/google-drive-api.js
// Módulo para encapsular las operaciones CRUD con la API de Google Drive V3

// --- Folder Structure Management ---

const APP_FOLDER_NAME = 'App_Anatomia_Patologica';
let appFolderId = null;

/**
 * Busca un archivo o carpeta por nombre dentro de una carpeta padre.
 * @param {string} name - El nombre del archivo o carpeta a buscar.
 * @param {string} parentId - El ID de la carpeta donde buscar (e.g., 'root').
 * @returns {Promise<string|null>} El ID del archivo/carpeta si se encuentra, si no null.
 */
async function findItemByName(name, parentId) {
    const query = `name = '${name}' and '${parentId}' in parents and trashed = false`;
    try {
        const response = await gapi.client.drive.files.list({
            q: query,
            fields: 'files(id, name)',
            pageSize: 1
        });
        if (response.result.files && response.result.files.length > 0) {
            return response.result.files[0].id;
        }
    } catch (err) {
        console.error(`Error buscando item '${name}':`, err);
    }
    return null;
}

/**
 * Crea una carpeta si no existe y devuelve su ID.
 * @param {string} name - El nombre de la carpeta a crear.
 * @param {string} parentId - El ID de la carpeta padre.
 * @returns {Promise<string>} El ID de la carpeta (nueva o existente).
 */
async function getOrCreateFolder(name, parentId) {
    let folderId = await findItemByName(name, parentId);
    if (folderId) {
        console.log(`Carpeta encontrada '${name}': ${folderId}`);
        return folderId;
    }

    console.log(`Carpeta '${name}' no encontrada. Creando...`);
    const fileMetadata = {
        'name': name,
        'mimeType': 'application/vnd.google-apps.folder',
        'parents': [parentId]
    };
    try {
        const response = await gapi.client.drive.files.create({
            resource: fileMetadata,
            fields: 'id'
        });
        console.log(`Carpeta '${name}' creada con ID: ${response.result.id}`);
        return response.result.id;
    } catch (err) {
        console.error(`Error creando carpeta '${name}':`, err);
        throw err;
    }
}

/**
 * Inicializa la estructura de carpetas requerida por la aplicación.
 * Busca la carpeta principal 'App_Anatomia_Patologica' o la crea.
 */
async function initializeDriveStructure() {
    if (appFolderId) return appFolderId;

    let rootFolderId = await getOrCreateFolder(APP_FOLDER_NAME, 'root');
    appFolderId = rootFolderId;
    
    // Asegurar que las subcarpetas esenciales existan
    await getOrCreateFolder('pacientes', appFolderId);
    await getOrCreateFolder('imagenes', appFolderId);
    await getOrCreateFolder('informes', appFolderId);
    await getOrCreateFolder('medicos', appFolderId);
    await getOrCreateFolder('plantillas', appFolderId);

    return appFolderId;
}


// --- CRUD Functions ---

/**
 * Lista archivos en Google Drive según una consulta.
 * @param {string} query - La consulta para filtrar archivos (e.g., "'<folderId>' in parents").
 * @returns {Promise<Array>} Una promesa que se resuelve con la lista de archivos.
 */
async function listFiles(query) {
    try {
        const response = await gapi.client.drive.files.list({
            q: query,
            fields: 'files(id, name, mimeType, modifiedTime)',
        });
        console.log('Archivos encontrados:', response.result.files);
        return response.result.files;
    } catch (err) {
        console.error("Error listando archivos: ", err);
        document.getElementById('error-message').innerText = 'Error al listar archivos de Drive.';
        return [];
    }
}

/**
 * Lee el contenido de un archivo de Google Drive.
 * @param {string} fileId - El ID del archivo a leer.
 * @returns {Promise<string>} Una promesa que se resuelve con el contenido del archivo.
 */
async function readFile(fileId) {
    try {
        const response = await gapi.client.drive.files.get({
            fileId: fileId,
            alt: 'media'
        });
        return response.body;
    } catch (err) {
        console.error(`Error leyendo archivo ${fileId}: `, err);
        document.getElementById('error-message').innerText = 'Error al leer el archivo de Drive.';
        throw err;
    }
}

/**
 * Crea un nuevo archivo en Google Drive.
 * @param {object} metadata - Metadatos del archivo (e.g., name, parents, mimeType).
 * @param {string|Blob} content - El contenido del archivo.
 * @returns {Promise<object>} Una promesa que se resuelve con el objeto del archivo creado.
 */
async function createFile(metadata, content) {
    try {
        const form = new FormData();
        form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
        form.append('file', content);

        const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
            method: 'POST',
            headers: new Headers({ 'Authorization': 'Bearer ' + gapi.client.getToken().access_token }),
            body: form,
        });
        const createdFile = await response.json();
        console.log('Archivo creado:', createdFile);
        return createdFile;
    } catch (err) {
        console.error("Error creando archivo: ", err);
        document.getElementById('error-message').innerText = 'Error al crear el archivo en Drive.';
        throw err;
    }
}

/**
 * Actualiza el contenido de un archivo existente en Google Drive.
 * @param {string} fileId - El ID del archivo a actualizar.
 * @param {string|Blob} newContent - El nuevo contenido para el archivo.
 * @returns {Promise<object>} Una promesa que se resuelve con el objeto del archivo actualizado.
 */
async function updateFile(fileId, newContent) {
    try {
        const response = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
            method: 'PATCH',
            headers: new Headers({ 'Authorization': 'Bearer ' + gapi.client.getToken().access_token }),
            body: newContent,
        });
        const updatedFile = await response.json();
        console.log('Archivo actualizado:', updatedFile);
        return updatedFile;
    } catch (err) {
        console.error(`Error actualizando archivo ${fileId}: `, err);
        document.getElementById('error-message').innerText = 'Error al actualizar el archivo en Drive.';
        throw err;
    }
}

/**
 * Elimina un archivo de Google Drive.
 * @param {string} fileId - El ID del archivo a eliminar.
 * @returns {Promise<void>} Una promesa que se resuelve cuando el archivo es eliminado.
 */
async function deleteFile(fileId) {
    try {
        await gapi.client.drive.files.delete({
            fileId: fileId
        });
        console.log(`Archivo ${fileId} eliminado.`);
    } catch (err) {
        console.error(`Error eliminando archivo ${fileId}: `, err);
        document.getElementById('error-message').innerText = 'Error al eliminar el archivo de Drive.';
        throw err;
    }
}

// Exponer funciones
window.googleDriveApi = {
    initializeDriveStructure,
    getOrCreateFolder,
    APP_FOLDER_NAME,
    appFolderId: () => appFolderId,
    listFiles,
    readFile,
    createFile,
    updateFile,
    deleteFile
};