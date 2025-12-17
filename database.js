const Database = require('better-sqlite3');

class InventarioDB {
  constructor(dbPath) {
    this.db = new Database(dbPath);
    this.initTables();
    this.insertSampleData();
  }

  initTables() {
    // Tabla de ópticas (clientes)
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS opticas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL UNIQUE,
        creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Tabla de tipos de cristal
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tipos_cristal (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL UNIQUE,
        creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Tabla de registros de cristales
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS registros (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fecha DATE NOT NULL,
        optica_id INTEGER NOT NULL,
        tipo_cristal_id INTEGER NOT NULL,
        esfera TEXT NOT NULL,
        cilindro TEXT NOT NULL,
        valor TEXT,
        creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (optica_id) REFERENCES opticas(id),
        FOREIGN KEY (tipo_cristal_id) REFERENCES tipos_cristal(id)
      )
    `);
  }

  insertSampleData() {
    const countOpticas = this.db.prepare('SELECT COUNT(*) as count FROM opticas').get();
    const countTipos = this.db.prepare('SELECT COUNT(*) as count FROM tipos_cristal').get();
    
    if (countOpticas.count === 0) {
      const insertOptica = this.db.prepare('INSERT INTO opticas (nombre) VALUES (?)');
      ['Óptica Iris', 'Óptica Visión', 'Óptica Central'].forEach(nombre => {
        insertOptica.run(nombre);
      });
    }

    if (countTipos.count === 0) {
      const insertTipo = this.db.prepare('INSERT INTO tipos_cristal (nombre) VALUES (?)');
      ['Filtro Azul', 'CR Capa', 'Antirreflejo', 'Policarbonato'].forEach(nombre => {
        insertTipo.run(nombre);
      });
    }
  }

  // ÓPTICAS
  getOpticas() {
    return this.db.prepare('SELECT * FROM opticas ORDER BY nombre').all();
  }

  addOptica(nombre) {
    try {
      const insert = this.db.prepare('INSERT INTO opticas (nombre) VALUES (?)');
      return insert.run(nombre);
    } catch (error) {
      if (error.message.includes('UNIQUE constraint failed')) {
        throw new Error('Esta óptica ya existe');
      }
      throw error;
    }
  }

  deleteOptica(id) {
    const del = this.db.prepare('DELETE FROM opticas WHERE id = ?');
    return del.run(id);
  }

  // TIPOS DE CRISTAL
  getTiposCristal() {
    return this.db.prepare('SELECT * FROM tipos_cristal ORDER BY nombre').all();
  }

  addTipoCristal(nombre) {
    try {
      const insert = this.db.prepare('INSERT INTO tipos_cristal (nombre) VALUES (?)');
      return insert.run(nombre);
    } catch (error) {
      if (error.message.includes('UNIQUE constraint failed')) {
        throw new Error('Este tipo de cristal ya existe');
      }
      throw error;
    }
  }

  deleteTipoCristal(id) {
    const del = this.db.prepare('DELETE FROM tipos_cristal WHERE id = ?');
    return del.run(id);
  }

  // REGISTROS
  addRegistro(data) {
    const insert = this.db.prepare(`
      INSERT INTO registros (fecha, optica_id, tipo_cristal_id, esfera, cilindro, valor)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    return insert.run(
      data.fecha,
      data.optica_id,
      data.tipo_cristal_id,
      data.esfera,
      data.cilindro,
      data.valor || ''
    );
  }

  getRegistrosPorFecha(fecha) {
    return this.db.prepare(`
      SELECT 
        r.*,
        o.nombre as optica_nombre,
        t.nombre as tipo_cristal_nombre
      FROM registros r
      JOIN opticas o ON r.optica_id = o.id
      JOIN tipos_cristal t ON r.tipo_cristal_id = t.id
      WHERE r.fecha = ?
      ORDER BY r.creado_en DESC
    `).all(fecha);
  }

  getRegistrosPorRango(fechaInicio, fechaFin) {
    return this.db.prepare(`
      SELECT 
        r.*,
        o.nombre as optica_nombre,
        t.nombre as tipo_cristal_nombre
      FROM registros r
      JOIN opticas o ON r.optica_id = o.id
      JOIN tipos_cristal t ON r.tipo_cristal_id = t.id
      WHERE r.fecha BETWEEN ? AND ?
      ORDER BY r.fecha DESC, r.creado_en DESC
    `).all(fechaInicio, fechaFin);
  }

  deleteRegistro(id) {
    const del = this.db.prepare('DELETE FROM registros WHERE id = ?');
    return del.run(id);
  }

  // Estadísticas para reportes
  getEstadisticasPorRango(fechaInicio, fechaFin) {
    // Cristales más usados
    const porTipo = this.db.prepare(`
      SELECT 
        t.nombre as tipo,
        COUNT(*) as cantidad
      FROM registros r
      JOIN tipos_cristal t ON r.tipo_cristal_id = t.id
      WHERE r.fecha BETWEEN ? AND ?
      GROUP BY t.nombre
      ORDER BY cantidad DESC
    `).all(fechaInicio, fechaFin);

    // Por óptica
    const porOptica = this.db.prepare(`
      SELECT 
        o.nombre as optica,
        COUNT(*) as cantidad
      FROM registros r
      JOIN opticas o ON r.optica_id = o.id
      WHERE r.fecha BETWEEN ? AND ?
      GROUP BY o.nombre
      ORDER BY cantidad DESC
    `).all(fechaInicio, fechaFin);

    // Total
    const total = this.db.prepare(`
      SELECT COUNT(*) as total
      FROM registros
      WHERE fecha BETWEEN ? AND ?
    `).get(fechaInicio, fechaFin);

    return {
      porTipo,
      porOptica,
      total: total.total
    };
  }
}

module.exports = InventarioDB;