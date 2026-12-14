const request = require('supertest');

// 1. Mock de Supabase
jest.mock('../src/config/supabase', () => {
  const mockFrom = jest.fn();
  return {
    supabase: {
      from: mockFrom
    }
  };
});

// 2. Mock de autenticación (por si las rutas o el app global lo requieren)
jest.mock('../src/middlewares/auth.middleware', () => ({
  authenticateToken: (req, res, next) => {
    req.user = { id_usuario: 1, email: 'admin@ucsm.edu.pe', rol: 'Gestion' };
    next();
  },
  authorizeRoles: (...roles) => (req, res, next) => next()
}));

const app = require('../src/app');
const { supabase } = require('../src/config/supabase');

describe('Pruebas de Cobertura - Módulo Catálogos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================
  // 1. PICTOGRAMAS SGA
  // ==========================================
  describe('GET /api/catalogos/pictogramas', () => {
    test('Debe retornar 200 y la lista de pictogramas SGA', async () => {
      supabase.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [{ id_pictograma: 1, cod_ghs: 'GHS01', peligro: 'Explosivo', url_icon: 'url' }],
          error: null
        })
      });

      const res = await request(app).get('/api/catalogos/pictogramas');
      expect(res.status).toBe(200);
      expect(res.body.exito).toBe(true);
      expect(Array.isArray(res.body.datos)).toBe(true);
    });

    test('Debe retornar 500 si ocurre un error en la base de datos', async () => {
      supabase.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Error DB al consultar pictogramas' }
        })
      });

      const res = await request(app).get('/api/catalogos/pictogramas');
      expect(res.status).toBe(500);
      expect(res.body.exito).toBe(false);
      expect(res.body.mensaje).toContain('Error DB');
    });
  });

  // ==========================================
  // 2. GRUPOS QUÍMICOS
  // ==========================================
  describe('GET /api/catalogos/grupos-quimicos', () => {
    test('Debe retornar 200 y la lista de grupos químicos', async () => {
      supabase.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [{ id_grupo: 1, nombre_grupo: 'Ácidos inorgánicos', descripcion: 'Ácidos fuertes' }],
          error: null
        })
      });

      const res = await request(app).get('/api/catalogos/grupos-quimicos');
      expect(res.status).toBe(200);
      expect(res.body.exito).toBe(true);
      expect(Array.isArray(res.body.datos)).toBe(true);
    });

    test('Debe retornar 500 si ocurre un error en grupos químicos', async () => {
      supabase.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Error DB al consultar grupos químicos' }
        })
      });

      const res = await request(app).get('/api/catalogos/grupos-quimicos');
      expect(res.status).toBe(500);
      expect(res.body.exito).toBe(false);
      expect(res.body.mensaje).toContain('Error DB');
    });
  });

  // ==========================================
  // 3. EPP
  // ==========================================
  describe('GET /api/catalogos/epp', () => {
    test('Debe retornar 200 y la lista de EPP', async () => {
      supabase.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [{ id_epp: 1, nombre: 'Guantes de nitrilo', propiedades: 'Resistencia a solventes' }],
          error: null
        })
      });

      const res = await request(app).get('/api/catalogos/epp');
      expect(res.status).toBe(200);
      expect(res.body.exito).toBe(true);
      expect(Array.isArray(res.body.datos)).toBe(true);
    });

    test('Debe retornar 500 si ocurre un error en EPP', async () => {
      supabase.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Error DB al consultar EPP' }
        })
      });

      const res = await request(app).get('/api/catalogos/epp');
      expect(res.status).toBe(500);
      expect(res.body.exito).toBe(false);
      expect(res.body.mensaje).toContain('Error DB');
    });
  });

  // ==========================================
  // 4. MATERIALES DE ENVASE
  // ==========================================
  describe('GET /api/catalogos/materiales', () => {
    test('Debe retornar 200 y la lista de materiales de envase', async () => {
      supabase.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [{ id_material: 1, nombre_material: 'Vidrio borosilicato', descripcion: 'Inerte' }],
          error: null
        })
      });

      const res = await request(app).get('/api/catalogos/materiales');
      expect(res.status).toBe(200);
      expect(res.body.exito).toBe(true);
      expect(Array.isArray(res.body.datos)).toBe(true);
    });

    test('Debe retornar 500 si ocurre un error en materiales de envase', async () => {
      supabase.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Error DB al consultar materiales' }
        })
      });

      const res = await request(app).get('/api/catalogos/materiales');
      expect(res.status).toBe(500);
      expect(res.body.exito).toBe(false);
      expect(res.body.mensaje).toContain('Error DB');
    });
  });
});