// js/auth-google.js
// Módulo para gestionar la autenticación con Google Identity Services (OAuth 2.0)

const CLIENT_ID = '96917344895-ng437b7p7q1ov940r0icl02sb615ne8e.apps.googleusercontent.com';
const SCOPES = 'https://www.googleapis.com/auth/drive';

let tokenClient;
let gapiInited = false;
let gisInited = false;

// --- UI Update Functions ---

function updateUi(isLoggedIn) {
    const authContainer = document.getElementById('auth-container');
    const appContent = document.getElementById('app-content');
    const signInButton = document.getElementById('sign-in-button');
    const signOutButton = document.getElementById('sign-out-button');
    const errorMessage = document.getElementById('error-message');

    if (!authContainer || !appContent || !signInButton || !signOutButton || !errorMessage) {
        console.error("Error: No se encontraron algunos elementos de la UI. Asegúrese de que los IDs son correctos en su HTML.");
        return;
    }

    errorMessage.innerText = ''; // Clear any previous errors

    if (isLoggedIn) {
        authContainer.style.display = 'none';
        appContent.style.display = 'block';
        signOutButton.style.display = 'block';
        
        // Mover el botón de logout dentro del contenido de la app para una mejor UX
        if (appContent.firstChild !== signOutButton) {
            appContent.prepend(signOutButton);
        }

    } else {
        authContainer.style.display = 'block';
        appContent.style.display = 'none';
        signInButton.style.display = 'block';
        signOutButton.style.display = 'none';
    }
}


// --- Google API Initialization ---

/**
 * Se llama cuando el script de la API de Google (gapi) ha cargado.
 */
function gapiLoaded() {
    gapi.load('client', initializeGapiClient);
}

/**
 * Inicializa el cliente de la API de Google para la API de Drive.
 */
async function initializeGapiClient() {
    try {
        await gapi.client.init({
            clientId: CLIENT_ID,
            discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
        });
        gapiInited = true;
        maybeEnableButtons();
    } catch (error) {
        console.error("Error inicializando GAPI client: ", error);
        document.getElementById('error-message').innerText = 'Error al inicializar la conexión con Google (GAPI).';
    }
}

/**
 * Se llama cuando el script de Google Identity Services (gis) ha cargado.
 */
function gisLoaded() {
    try {
        tokenClient = google.accounts.oauth2.initTokenClient({
            client_id: CLIENT_ID,
            scope: SCOPES,
            callback: tokenCallback, // Función que se ejecuta al recibir el token
        });
        gisInited = true;
        maybeEnableButtons();
    } catch (error) {
        console.error("Error inicializando GIS client: ", error);
        document.getElementById('error-message').innerText = 'Error al inicializar la conexión con Google (GIS).';
    }
}

/**
 * Callback que se ejecuta después de que el usuario da su consentimiento y se recibe un token.
 */
function tokenCallback(tokenResponse) {
    if (tokenResponse && tokenResponse.access_token) {
        localStorage.setItem('google_access_token', tokenResponse.access_token);
        gapi.client.setToken({ access_token: tokenResponse.access_token });
        updateUi(true);
        // Inicializar la estructura de carpetas en Drive
        window.googleDriveApi.initializeDriveStructure().then(folderId => {
            console.log('Estructura de carpetas de Drive lista. ID de la carpeta principal:', folderId);
            // Ahora la aplicación puede empezar a operar con los archivos.
        });
    } else {
        console.error("La respuesta del token no es válida: ", tokenResponse);
        document.getElementById('error-message').innerText = 'Error al obtener el token de acceso.';
        updateUi(false);
    }
}


// --- Public Authentication Functions ---

/**
 * Inicializa todo el flujo. Carga los scripts de Google y verifica si hay un token guardado.
 */
function initGoogleAuth() {
    const gapiScript = document.createElement('script');
    gapiScript.src = 'https://apis.google.com/js/api.js';
    gapiScript.async = true;
    gapiScript.defer = true;
    gapiScript.onload = gapiLoaded;
    document.head.appendChild(gapiScript);

    const gisScript = document.createElement('script');
    gisScript.src = 'https://accounts.google.com/gsi/client';
    gisScript.async = true;
    gisScript.defer = true;
    gisScript.onload = gisLoaded;
    document.head.appendChild(gisScript);
}

/**
 * Muestra el diálogo de consentimiento de Google para que el usuario inicie sesión.
 */
function handleSignIn() {
    if (gapiInited && gisInited) {
        tokenClient.requestAccessToken({ prompt: 'consent' });
    } else {
        document.getElementById('error-message').innerText = 'Las APIs de Google no se han cargado completamente. Intente de nuevo en un momento.';
    }
}

/**
 * Cierra la sesión del usuario, revoca el token y limpia el almacenamiento local.
 */
function handleSignOut() {
    const token = localStorage.getItem('google_access_token');
    if (token) {
        // It's not critical to wait for revoke to finish
        google.accounts.oauth2.revoke(token, () => {
            console.log('Token revocado.');
        });
        localStorage.removeItem('google_access_token');
        gapi.client.setToken(null);
    }
    // On sign out, always redirect to the login page
    window.location.href = 'index.html';
}

/**
 * Comprueba si hay un token de acceso válido en localStorage.
 * @returns {string|null} El token de acceso o null si no existe.
 */
function getAccessToken() {
    return localStorage.getItem('google_access_token');
}

/**
 * Habilita los botones y verifica el token cuando ambas APIs (GAPI y GIS) están listas.
 */
function maybeEnableButtons() {
    if (gapiInited && gisInited) {
        const storedToken = localStorage.getItem('google_access_token');
        if (!storedToken) {
            updateUi(false); // This is correct for the login page
        } else {
            gapi.client.setToken({ access_token: storedToken });
            gapi.client.drive.about.get({ fields: 'user' }).then(function(response) {
                console.log('Token válido para el usuario: ', response.result.user.displayName);
                // If we are on the login page and have a valid token, redirect to the app
                if (window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/')) {
                     window.location.href = 'pagina2_standalone.html';
                }
                // If we are already in the app, we don't need to do anything here.
                // The protector script on the app page will handle invalid tokens.
            }).catch(function(err) {
                console.error("El token guardado ha expirado o es inválido.", err);
                handleSignOut(); // This will clear the token and redirect to index.html
            });
        }
    }
}


// Exponer funciones al scope global
window.googleAuth = {
    initGoogleAuth,
    handleSignIn,
    handleSignOut,
    getAccessToken
};