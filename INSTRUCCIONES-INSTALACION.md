# 🚀 JC PATH LAB - Instalación Independiente

## 📋 Opciones de Instalación

### **Opción 1: Instalación Simple (Recomendado para usuarios básicos)**

1. **Ejecutar una sola vez:**
   - Haz doble clic en `start-app.bat`
   - La aplicación se abrirá automáticamente en tu navegador
   - Mantén la ventana abierta mientras uses la aplicación

2. **Crear acceso directo en el escritorio:**
   - Haz doble clic en `create-desktop-shortcut.bat`
   - Aparecerá un icono "JC PATH LAB" en tu escritorio
   - Haz doble clic en el icono para iniciar la aplicación

### **Opción 2: Servicio de Windows (Recomendado para uso profesional)**

1. **Instalar como servicio:**
   - Haz clic derecho en `install-service.bat`
   - Selecciona "Ejecutar como administrador"
   - La aplicación se instalará como servicio de Windows
   - Se iniciará automáticamente al encender el PC

2. **Ventajas:**
   - ✅ Inicio automático con Windows
   - ✅ Funciona en segundo plano
   - ✅ No necesitas mantener ventanas abiertas
   - ✅ Reinicio automático si hay errores

3. **Para desinstalar:**
   - Ejecuta `uninstall-service.bat` como administrador

### **Opción 3: Docker (Para usuarios avanzados)**

1. **Requisitos:**
   - Instalar Docker Desktop desde https://www.docker.com/products/docker-desktop

2. **Ejecutar:**
   - Haz doble clic en `start-docker.bat`
   - La aplicación se ejecutará en un contenedor Docker

### **Opción 4: Inicio Automático Simple**

1. **Configurar:**
   - Haz doble clic en `setup-autostart.bat`
   - La aplicación se iniciará automáticamente con Windows

## 🌐 Acceso a la Aplicación

Una vez iniciada, accede desde cualquier navegador en:
- **URL:** http://localhost:3000
- **Usuario por defecto:** admin
- **Contraseña por defecto:** admin123

## 📁 Ubicación de Datos

- **Base de datos:** `lab.db` (en la misma carpeta)
- **Reportes PDF:** Carpeta `reports/`
- **Fotos:** Se almacenan en la base de datos

## 🔧 Comandos Útiles (Solo para Opción 2 - Servicio)

```bash
pm2 status              # Ver estado del servicio
pm2 restart JC-PATH-LAB # Reiniciar la aplicación
pm2 stop JC-PATH-LAB    # Detener la aplicación
pm2 logs JC-PATH-LAB    # Ver logs de la aplicación
```

## 🆘 Solución de Problemas

### **Error: Node.js no encontrado**
- Instala Node.js desde: https://nodejs.org/
- Reinicia tu computadora después de la instalación

### **Error: Puerto 3000 ocupado**
- Cierra otras aplicaciones que usen el puerto 3000
- O reinicia tu computadora

### **No se puede acceder desde otros dispositivos**
- La aplicación está configurada solo para localhost por seguridad
- Para acceso desde otros PCs, contacta al administrador del sistema

## 📞 Soporte

Para soporte técnico, contacta al Dr. Joseph Christopher Castillo Cuenca.

---

**Nota:** Se recomienda la **Opción 2 (Servicio de Windows)** para uso en clínicas y consultorios, ya que proporciona la máxima estabilidad y conveniencia.
