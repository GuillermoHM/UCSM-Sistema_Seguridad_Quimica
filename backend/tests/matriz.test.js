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

// 2. Mock EXACTO de tu middleware.js (evita el 401 y 403 simulando usuario con rol válido)
jest.mock('../src/middlewares/auth.middleware', () => ({
  authenticateToken: (req, res, next) => {
    req.user = { id_usuario: 1, email: 'admin@ucsm.edu.pe', rol: 'Gestion' };
    next();
  },
  authorizeRoles: (...roles) => (req, res, next) => next()
}));

// Importar app DESPUÉS de los mocks
const app = require('../src/app');
const { supabase } = require('../src/config/supabase');

describe('Pruebas de Cobertura - Módulo Matriz de Incompatibilidad', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================
  // 1. MATRIZ POR GRUPOS QUÍMICOS
  // ==========================================
  describe('GET /api/matriz/grupos', () => {
    test('Debe retornar 200 y la estructura de grupos y reglas', async () => {
      supabase.from.mockImplementation((tabla) => {
        if (tabla === 'grupo_quimico') {
          return {
            select: jest.fn().mockReturnThis(),
            order: jest.fn().mockResolvedValue({
              data: [{ id_grupo: 1, nombre_grupo: 'Ácidos' }],
              error: null
            })
          };
        }
        if (tabla === 'incompatibilidad_grupoq') {
          return {
            select: jest.fn().mockResolvedValue({
              data: [{ id_grupo_orig: 1, id_grupo_dest: 2, nivel_riesgo: 'Crítico' }],
              error: null
            })
          };
        }
      });

      const res = await request(app).get('/api/matriz/grupos');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('grupos');
      expect(res.body.data).toHaveProperty('reglas');
    });

    test('Debe retornar 500 si falla la consulta de grupos químicos', async () => {
      supabase.from.mockReturnValueOnce({
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({ data: null, error: { message: 'DB Error' } })
      });

      const res = await request(app).get('/api/matriz/grupos');
      expect(res.status).toBe(500);
      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/matriz/grupos', () => {
    test('Debe retornar 400 si faltan los IDs obligatorios', async () => {
      const res = await request(app)
        .put('/api/matriz/grupos')
        .send({ nivel_riesgo: 'Compatible' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('Debe retornar 400 si los IDs no son numéricos', async () => {
      const res = await request(app)
        .put('/api/matriz/grupos')
        .send({
          id_grupo_orig: 'no-num',
          id_grupo_dest: 2,
          nivel_riesgo: 'Compatible'
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('Caso 1: Compatible SIN notas -> Ejecuta DELETE', async () => {
      supabase.from.mockReturnValueOnce({
        delete: jest.fn().mockReturnThis(),
        or: jest.fn().mockResolvedValue({ error: null })
      });

      const res = await request(app)
        .put('/api/matriz/grupos')
        .send({
          id_grupo_orig: 1,
          id_grupo_dest: 2,
          nivel_riesgo: 'Compatible',
          descripcion: '',
          medidas: ''
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accion).toBe('eliminado');
    });

    test('Caso 2: Compatible CON notas -> Ejecuta UPSERT', async () => {
      supabase.from.mockReturnValueOnce({
        upsert: jest.fn().mockReturnThis(),
        select: jest.fn().mockResolvedValue({
          data: [{ id_grupo_orig: 1, id_grupo_dest: 2, nivel_riesgo: 'Compatible' }],
          error: null
        })
      });

      const res = await request(app)
        .put('/api/matriz/grupos')
        .send({
          id_grupo_orig: 1,
          id_grupo_dest: 2,
          nivel_riesgo: 'Compatible',
          descripcion: 'Buffer compatible bajo control de pH',
          medidas: 'Monitorear'
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accion).toBe('guardado');
    });

    test('Caso 3: Riesgo Crítico sobre mismo grupo (orig === dest)', async () => {
      supabase.from.mockReturnValueOnce({
        upsert: jest.fn().mockReturnThis(),
        select: jest.fn().mockResolvedValue({
          data: [{ id_grupo_orig: 1, id_grupo_dest: 1, nivel_riesgo: 'Crítico' }],
          error: null
        })
      });

      const res = await request(app)
        .put('/api/matriz/grupos')
        .send({
          id_grupo_orig: 1,
          id_grupo_dest: 1,
          nivel_riesgo: 'Crítico',
          descripcion: 'Incompatibilidad interna',
          medidas: 'Aislar'
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accion).toBe('guardado');
    });
  });

  // ==========================================
  // 2. MATRIZ POR PICTOGRAMAS SGA
  // ==========================================
  describe('GET /api/matriz/pictogramas', () => {
    test('Debe retornar 200 y la estructura de pictogramas y reglas', async () => {
      supabase.from.mockImplementation((tabla) => {
        if (tabla === 'pictograma_sga') {
          return {
            select: jest.fn().mockReturnThis(),
            order: jest.fn().mockResolvedValue({
              data: [{ id_pictograma: 1, cod_ghs: 'GHS01' }],
              error: null
            })
          };
        }
        if (tabla === 'incompatibilidad_pictograma') {
          return {
            select: jest.fn().mockResolvedValue({
              data: [{ id_picto_orig: 1, id_picto_dest: 2, restriccion: 'PROHIBIDO' }],
              error: null
            })
          };
        }
      });

      const res = await request(app).get('/api/matriz/pictogramas');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('pictogramas');
      expect(res.body.data).toHaveProperty('reglas');
    });

    test('Debe retornar 500 si falla la consulta de reglas de pictogramas', async () => {
      supabase.from.mockImplementation((tabla) => {
        if (tabla === 'pictograma_sga') {
          return {
            select: jest.fn().mockReturnThis(),
            order: jest.fn().mockResolvedValue({ data: [], error: null })
          };
        }
        if (tabla === 'incompatibilidad_pictograma') {
          return {
            select: jest.fn().mockResolvedValue({ data: null, error: { message: 'Fallo Picto' } })
          };
        }
      });

      const res = await request(app).get('/api/matriz/pictogramas');
      expect(res.status).toBe(500);
      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/matriz/pictogramas', () => {
    test('Debe retornar 400 si faltan los IDs de pictogramas', async () => {
      const res = await request(app)
        .put('/api/matriz/pictogramas')
        .send({ restriccion: 'PROHIBIDO' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('Debe retornar 400 si los IDs no son enteros', async () => {
      const res = await request(app)
        .put('/api/matriz/pictogramas')
        .send({
          id_picto_orig: 'xyz',
          id_picto_dest: 2,
          restriccion: 'PROHIBIDO'
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('Caso 1: Permitido SIN observaciones -> Ejecuta DELETE', async () => {
      supabase.from.mockReturnValueOnce({
        delete: jest.fn().mockReturnThis(),
        or: jest.fn().mockResolvedValue({ error: null })
      });

      const res = await request(app)
        .put('/api/matriz/pictogramas')
        .send({
          id_picto_orig: 1,
          id_picto_dest: 2,
          restriccion: 'Permitido',
          observaciones: ''
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accion).toBe('eliminado');
    });

    test('Caso 2: Permitido CON observaciones -> Ejecuta UPSERT', async () => {
      supabase.from.mockReturnValueOnce({
        upsert: jest.fn().mockReturnThis(),
        select: jest.fn().mockResolvedValue({
          data: [{ id_picto_orig: 1, id_picto_dest: 2, restriccion: 'PERMITIDO' }],
          error: null
        })
      });

      const res = await request(app)
        .put('/api/matriz/pictogramas')
        .send({
          id_picto_orig: 1,
          id_picto_dest: 2,
          restriccion: 'permitido',
          observaciones: 'Ventilación mecánica requerida'
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accion).toBe('guardado');
    });

    test('Caso 3: Restricción PROHIBIDO activa -> Ejecuta UPSERT', async () => {
      supabase.from.mockReturnValueOnce({
        upsert: jest.fn().mockReturnThis(),
        select: jest.fn().mockResolvedValue({
          data: [{ id_picto_orig: 1, id_picto_dest: 2, restriccion: 'PROHIBIDO' }],
          error: null
        })
      });

      const res = await request(app)
        .put('/api/matriz/pictogramas')
        .send({
          id_picto_orig: 1,
          id_picto_dest: 2,
          restriccion: 'PROHIBIDO',
          observaciones: 'Distanciamiento estricto'
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accion).toBe('guardado');
    });
  });
});