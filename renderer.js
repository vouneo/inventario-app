// Estado de la aplicación
let opticas = [];
let tiposCristal = [];
let fechaActual = '';
let registrosDia = [];

// Inicialización
document.addEventListener('DOMContentLoaded', async () => {
  setFechaHoy();
  await cargarDatos();
  setupEventListeners();
  await cargarRegistrosDia();
});

// Establecer fecha de hoy
function setFechaHoy() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('fechaActual').value = today;
  fechaActual = today;
}

// Cargar datos iniciales
async function cargarDatos() {
  try {
    opticas = await window.api.getOpticas();
    tiposCristal = await window.api.getTiposCristal();
    cargarSelectores();
  } catch (error) {
    console.error('Error cargando datos:', error);
    showNotification('Error cargando datos', 'error');
  }
}

// Configurar event listeners
function setupEventListeners() {
  // Fecha
  document.getElementById('fechaActual').addEventListener('change', async (e) => {
    fechaActual = e.target.value;
    await cargarRegistrosDia();
  });

  document.getElementById('btnHoy').addEventListener('click', () => {
    setFechaHoy();
    cargarRegistrosDia();
  });

  // Botones principales
  document.getElementById('btnAgregarRegistro').addEventListener('click', mostrarFormularioRegistro);
  document.getElementById('btnGestionarOpticas').addEventListener('click', abrirModalOpticas);
  document.getElementById('btnGestionarTipos').addEventListener('click', abrirModalTipos);
  document.getElementById('btnGenerarReporte').addEventListener('click', abrirModalReporte);

  // Formulario de registro
  document.getElementById('btnCerrarForm').addEventListener('click', ocultarFormularioRegistro);
  document.getElementById('btnCancelar').addEventListener('click', ocultarFormularioRegistro);
  document.getElementById('formularioRegistro').addEventListener('submit', guardarRegistro);

  // Modales - cerrar
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', cerrarModales);
  });

  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) cerrarModales();
    });
  });

  // Gestión de ópticas
  document.getElementById('btnAddOptica').addEventListener('click', agregarOptica);
  document.getElementById('nuevaOptica').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') agregarOptica();
  });

  // Gestión de tipos de cristal
  document.getElementById('btnAddTipoCristal').addEventListener('click', agregarTipoCristal);
  document.getElementById('nuevoTipoCristal').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') agregarTipoCristal();
  });

  // Reporte
  document.getElementById('btnGenerarReporteModal').addEventListener('click', generarReporte);
  document.getElementById('btnImprimirReporte').addEventListener('click', imprimirReporte);
}

// Cargar registros del día actual
async function cargarRegistrosDia() {
  try {
    registrosDia = await window.api.getRegistrosFecha(fechaActual);
    renderizarTablaRegistros();
  } catch (error) {
    console.error('Error cargando registros:', error);
    showNotification('Error cargando registros', 'error');
  }
}

// Renderizar tabla de registros
function renderizarTablaRegistros() {
  const tbody = document.getElementById('tablaRegistros');

  if (registrosDia.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center">No hay registros para esta fecha</td></tr>';
    return;
  }

  tbody.innerHTML = registrosDia.map(reg => `
    <tr>
      <td>${formatDate(reg.fecha)}</td>
      <td><strong>${reg.optica_nombre}</strong></td>
      <td>${reg.tipo_cristal_nombre}</td>
      <td><span style="font-family: monospace; color: var(--accent-primary);">${reg.esfera}</span></td>
      <td><span style="font-family: monospace; color: var(--accent-primary);">${reg.cilindro}</span></td>
      <td>${reg.valor || '-'}</td>
      <td>
        <button class="btn btn-danger" onclick="eliminarRegistro(${reg.id})">
          <i class="fa-solid fa-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

// Mostrar formulario de nuevo registro
function mostrarFormularioRegistro() {
  document.getElementById('formNuevoRegistro').style.display = 'block';
  document.getElementById('registroFecha').value = fechaActual;
  cargarSelectores();
  document.getElementById('registroOptica').focus();
}

// Ocultar formulario de registro
function ocultarFormularioRegistro() {
  document.getElementById('formNuevoRegistro').style.display = 'none';
  document.getElementById('formularioRegistro').reset();
}

// Cargar selectores con datos
function cargarSelectores() {
  // Selector de ópticas
  const selectOptica = document.getElementById('registroOptica');
  selectOptica.innerHTML = '<option value="">Seleccionar...</option>' +
    opticas.map(o => `<option value="${o.id}">${o.nombre}</option>`).join('');

  // Selector de tipos de cristal
  const selectTipo = document.getElementById('registroTipoCristal');
  selectTipo.innerHTML = '<option value="">Seleccionar...</option>' +
    tiposCristal.map(t => `<option value="${t.id}">${t.nombre}</option>`).join('');
}

// Guardar nuevo registro
async function guardarRegistro(e) {
  e.preventDefault();

  const esferaInput = document.getElementById('registroEsfera').value.trim();
  const cilindroInput = document.getElementById('registroCilindro').value.trim();

  const data = {
    fecha: document.getElementById('registroFecha').value,
    optica_id: parseInt(document.getElementById('registroOptica').value),
    tipo_cristal_id: parseInt(document.getElementById('registroTipoCristal').value),
    esfera: esferaInput || '0.00',
    cilindro: cilindroInput || '0.00',
    valor: document.getElementById('registroValor').value.trim()
  };

  try {
    await window.api.addRegistro(data);
    showNotification('Registro guardado correctamente', 'success');
    ocultarFormularioRegistro();
    await cargarRegistrosDia();
  } catch (error) {
    console.error('Error guardando registro:', error);
    showNotification('Error al guardar registro', 'error');
  }
}

// Eliminar registro
window.eliminarRegistro = async function(id) {
  if (!confirm('¿Eliminar este registro?')) return;

  try {
    await window.api.deleteRegistro(id);
    showNotification('Registro eliminado', 'success');
    await cargarRegistrosDia();
  } catch (error) {
    console.error('Error eliminando registro:', error);
    showNotification('Error al eliminar', 'error');
  }
};

// === GESTIÓN DE ÓPTICAS ===

function abrirModalOpticas() {
  document.getElementById('modalOpticas').classList.add('active');
  renderizarListaOpticas();
}

function renderizarListaOpticas() {
  const lista = document.getElementById('listaOpticas');
  
  if (opticas.length === 0) {
    lista.innerHTML = '<li>No hay ópticas registradas</li>';
    return;
  }

  lista.innerHTML = opticas.map(o => `
    <li>
      <span class="item-name">${o.nombre}</span>
      <button class="btn btn-danger" onclick="eliminarOptica(${o.id})">
        <i class="fa-solid fa-trash"></i>
      </button>
    </li>
  `).join('');
}

async function agregarOptica() {
  const input = document.getElementById('nuevaOptica');
  const nombre = input.value.trim();

  if (!nombre) {
    showNotification('Ingresa un nombre', 'error');
    return;
  }

  try {
    const result = await window.api.addOptica(nombre);
    if (result.success) {
      showNotification('Óptica agregada', 'success');
      input.value = '';
      await cargarDatos();
      renderizarListaOpticas();
    } else {
      showNotification(result.error, 'error');
    }
  } catch (error) {
    console.error('Error agregando óptica:', error);
    showNotification('Error al agregar', 'error');
  }
}

window.eliminarOptica = async function(id) {
  if (!confirm('¿Eliminar esta óptica?')) return;

  try {
    await window.api.deleteOptica(id);
    showNotification('Óptica eliminada', 'success');
    await cargarDatos();
    renderizarListaOpticas();
  } catch (error) {
    console.error('Error eliminando óptica:', error);
    showNotification('Error al eliminar', 'error');
  }
};

// === GESTIÓN DE TIPOS DE CRISTAL ===

function abrirModalTipos() {
  document.getElementById('modalTiposCristal').classList.add('active');
  renderizarListaTipos();
}

function renderizarListaTipos() {
  const lista = document.getElementById('listaTiposCristal');
  
  if (tiposCristal.length === 0) {
    lista.innerHTML = '<li>No hay tipos registrados</li>';
    return;
  }

  lista.innerHTML = tiposCristal.map(t => `
    <li>
      <span class="item-name">${t.nombre}</span>
      <button class="btn btn-danger" onclick="eliminarTipoCristal(${t.id})">
        <i class="fa-solid fa-trash"></i>
      </button>
    </li>
  `).join('');
}

async function agregarTipoCristal() {
  const input = document.getElementById('nuevoTipoCristal');
  const nombre = input.value.trim();

  if (!nombre) {
    showNotification('Ingresa un nombre', 'error');
    return;
  }

  try {
    const result = await window.api.addTipoCristal(nombre);
    if (result.success) {
      showNotification('Tipo agregado', 'success');
      input.value = '';
      await cargarDatos();
      renderizarListaTipos();
    } else {
      showNotification(result.error, 'error');
    }
  } catch (error) {
    console.error('Error agregando tipo:', error);
    showNotification('Error al agregar', 'error');
  }
}

window.eliminarTipoCristal = async function(id) {
  if (!confirm('¿Eliminar este tipo de cristal?')) return;

  try {
    await window.api.deleteTipoCristal(id);
    showNotification('Tipo eliminado', 'success');
    await cargarDatos();
    renderizarListaTipos();
  } catch (error) {
    console.error('Error eliminando tipo:', error);
    showNotification('Error al eliminar', 'error');
  }
};

// === REPORTES ===

function abrirModalReporte() {
  document.getElementById('modalReporte').classList.add('active');
  document.getElementById('reporteResultado').style.display = 'none';
  
  // Establecer fechas por defecto (últimos 30 días)
  const hoy = new Date();
  const hace30Dias = new Date(hoy);
  hace30Dias.setDate(hoy.getDate() - 30);
  
  document.getElementById('reporteFechaFin').value = hoy.toISOString().split('T')[0];
  document.getElementById('reporteFechaInicio').value = hace30Dias.toISOString().split('T')[0];
}

async function generarReporte() {
  const fechaInicio = document.getElementById('reporteFechaInicio').value;
  const fechaFin = document.getElementById('reporteFechaFin').value;

  if (!fechaInicio || !fechaFin) {
    showNotification('Selecciona ambas fechas', 'error');
    return;
  }

  try {
    const registros = await window.api.getRegistrosRango(fechaInicio, fechaFin);
    const estadisticas = await window.api.getEstadisticas(fechaInicio, fechaFin);

    document.getElementById('reporteResultado').style.display = 'block';
    renderizarEstadisticas(estadisticas);
    renderizarTablaReporte(registros);
  } catch (error) {
    console.error('Error generando reporte:', error);
    showNotification('Error al generar reporte', 'error');
  }
}

function renderizarEstadisticas(stats) {
  const container = document.getElementById('reporteEstadisticas');
  
  let html = `
    <div class="stat-card">
      <h4>Total de Cristales</h4>
      <div class="stat-value">${stats.total}</div>
    </div>
  `;

  // Por tipo de cristal
  if (stats.porTipo.length > 0) {
    html += '<div class="stat-card"><h4>Por Tipo de Cristal</h4>';
    stats.porTipo.forEach(item => {
      html += `<div style="margin-bottom: 0.5rem;">
        <strong>${item.tipo}:</strong> ${item.cantidad}
      </div>`;
    });
    html += '</div>';
  }

  // Por óptica
  if (stats.porOptica.length > 0) {
    html += '<div class="stat-card"><h4>Por Óptica</h4>';
    stats.porOptica.forEach(item => {
      html += `<div style="margin-bottom: 0.5rem;">
        <strong>${item.optica}:</strong> ${item.cantidad}
      </div>`;
    });
    html += '</div>';
  }

  container.innerHTML = html;
}

function renderizarTablaReporte(registros) {
  const tbody = document.getElementById('tablaReporte');

  if (registros.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay registros en este período</td></tr>';
    return;
  }

  tbody.innerHTML = registros.map(reg => `
    <tr>
      <td>${formatDate(reg.fecha)}</td>
      <td>${reg.optica_nombre}</td>
      <td>${reg.tipo_cristal_nombre}</td>
      <td><span style="font-family: monospace;">${reg.esfera}</span></td>
      <td><span style="font-family: monospace;">${reg.cilindro}</span></td>
      <td>${reg.valor || '-'}</td>
    </tr>
  `).join('');
}

function imprimirReporte() {
  window.print();
}

// Cerrar todos los modales
function cerrarModales() {
  document.querySelectorAll('.modal').forEach(modal => {
    modal.classList.remove('active');
  });
}

// Utilidades
function formatDate(dateString) {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('es-CL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}

function showNotification(message, type = 'info') {
  console.log(`[${type.toUpperCase()}] ${message}`);
  
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 9999;
    min-width: 300px;
    padding: 1rem 1.5rem;
    background-color: ${type === 'success' ? 'var(--success)' : type === 'error' ? 'var(--danger)' : 'var(--accent-primary)'};
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    animation: slideIn 0.3s ease;
    font-weight: 500;
  `;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Agregar animaciones al CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
`;
document.head.appendChild(style);