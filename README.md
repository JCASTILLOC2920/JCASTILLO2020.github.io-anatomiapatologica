# JC PATH LAB - Sistema de Gestión de Diagnósticos

Sistema web para la gestión de diagnósticos de anatomía patológica.

## Instalación y Configuración Local

### Requisitos

**Para Docker (Recomendado):**
- Docker
- Docker Compose

**Para Node.js directo:**
- Node.js (versión 14 o superior)
- npm

### Pasos para ejecutar localmente

**Opción 1: Usando Docker (Recomendado)**

1. **Ejecutar con Docker Compose:**
   ```bash
   docker-compose up --build
   ```

2. **Acceder a la aplicación:**
   - Abrir el navegador en: `http://localhost:3000`
   - O abrir directamente: `index.html` en el navegador

**Opción 2: Usando Node.js directamente**

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Ejecutar migraciones de base de datos:**
   ```bash
   npm run migrate
   ```

3. **Iniciar el servidor:**
   ```bash
   node app.js
   ```

4. **Acceder a la aplicación:**
   - Abrir el navegador en: `http://localhost:3000`
   - O abrir directamente: `index.html` en el navegador

### Estructura del Proyecto

- `app.js` - Servidor principal de Express
- `index.html` - Página de login
- `pagina2.html` - Panel principal de administración
- `resultados.html` - Portal de resultados para usuarios
- `plantillas.html` - Gestión de plantillas
- `database.js` - Configuración de base de datos SQLite
- `authMiddleware.js` - Middleware de autenticación
- `lab.db` - Base de datos SQLite

### Funcionalidades

- Sistema de autenticación con roles (admin/viewer)
- Gestión de pacientes
- Gestión de médicos
- Plantillas de diagnósticos
- Generación de informes PDF
- Portal de resultados

### Notas Importantes

- El sistema está configurado para funcionar completamente en localhost
- La base de datos SQLite se crea automáticamente
- Los archivos PDF se generan en la carpeta `reports/`
- No se requiere configuración externa adicional
