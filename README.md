# 📋 Sistema de Inventario de Cristales para Ópticas

Sistema de escritorio para el registro y control de cristales ópticos en talleres.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-Proprietary-red)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Linux-lightgrey)

## 🎯 Características

- ✅ Registro diario de cristales por óptica cliente
- ✅ Gestión de ópticas y tipos de cristales
- ✅ Campos personalizados: Esfera y Cilindro
- ✅ Reportes por rango de fechas
- ✅ Estadísticas de uso por óptica y tipo
- ✅ Base de datos local SQLite
- ✅ Interfaz oscura y moderna
- ✅ Sin necesidad de internet

## 🖥️ Requisitos

### Para Desarrollo:
- Node.js 18 o superior
- npm 9 o superior
- Sistema operativo: Windows, Linux o macOS

### Para Usuario Final (Windows):
- Windows 10/11
- 50 MB de espacio en disco
- 4 GB RAM (mínimo)

## 📦 Instalación para Desarrollo
```bash
# 1. Clonar repositorio
git clone https://github.com/vouneo/inventario-app.git
cd inventario-app

# 2. Instalar dependencias
npm install

# 3. Ejecutar en modo desarrollo
npm start
```

## 🔨 Compilar para Windows
```bash
# Desde Linux/Mac
npm run build:win

# El instalador estará en: dist/Inventario Óptica Setup 1.0.0.exe
```

## 🚀 Uso

### Primera Vez:

1. **Configurar Ópticas:**
   - Click en "Gestionar Ópticas"
   - Agregar tus clientes habituales

2. **Configurar Tipos de Cristales:**
   - Click en "Tipos de Cristal"
   - Agregar: Filtro Azul, CR Capa, Antirreflejo, etc.

3. **Registrar Cristales:**
   - Seleccionar fecha
   - Click en "+ Agregar Cristal"
   - Llenar formulario
   - Guardar

### Día a Día:

1. Abrir aplicación
2. Registrar cristales que salen del taller
3. Al final del período, generar reporte
4. Usar el reporte para hacer pedidos

## 📊 Reportes

El sistema genera reportes con:
- Total de cristales por tipo
- Total de cristales por óptica
- Lista detallada de todos los registros
- Opción de impresión

## 💾 Backup de Datos

**Ubicación de la base de datos:**

- **Windows:** `C:\Users\Usuario\AppData\Roaming\inventario-optica\inventario.db`
- **Linux:** `~/.config/inventario-optica/inventario.db`

**Hacer backup:**

Simplemente copia el archivo `inventario.db` a un lugar seguro (USB, nube, etc.)

## 🔧 Configuración

### Cambiar Puerto (si es necesario):

No aplica - Es una aplicación de escritorio, no usa puerto.

### Cambiar Ubicación de Datos:

Edita `main.js` línea:
```javascript
db = new Database(path.join(app.getPath('userData'), 'inventario.db'));
```

## 🐛 Solución de Problemas

### La aplicación no inicia:
```bash
# Verificar logs
# Windows: %APPDATA%\inventario-optica\logs\
# Linux: ~/.config/inventario-optica/logs/
```

### Perdí mis datos:
1. Busca el archivo `inventario.db` en la ubicación mencionada
2. Si existe, copia a lugar seguro
3. Reinstala la app
4. Restaura el archivo

### Error de permisos:
- Windows: Ejecutar como administrador
- Linux: Verificar permisos en ~/.config/

## 📱 Soporte

- **Issues:** [GitHub Issues](https://github.com/vouneo/inventario-app/issues)

## 🛣️ Roadmap

### Versión 1.1 (Próximamente):
- [ ] Exportar reportes a Excel
- [ ] Backup automático a la nube
- [ ] Búsqueda avanzada de registros
- [ ] Modo multi-usuario

### Versión 2.0 (Futuro):
- [ ] Versión web
- [ ] App móvil
- [ ] Integración con sistemas de facturación

## 📄 Licencia

Este software es de código visible con fines educativos.

**Uso comercial requiere licencia:** 

Para adquirir licencia comercial, contactar:
- Email: tu@email.com
- WhatsApp: +56 9 XXXX XXXX

© 2024 [vouneo] - Todos los derechos reservados

## 🤝 Contribuciones

Este es un proyecto de código visible pero NO acepta contribuciones externas.

Si encuentras un bug, repórtalo en Issues.

## 👤 Autor

**[vouneo]**
- GitHub: [@vouneo](https://github.com/vouneo)
- Portfolio: [vouneo.com](https://vouneo.com)

