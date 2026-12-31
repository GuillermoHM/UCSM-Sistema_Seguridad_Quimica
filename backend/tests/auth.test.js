const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');

describe('POST /api/auth/login - Autenticación Institucional', () => {

  it('debe rechazar solicitudes sin correo o contraseña con 400 Bad Request', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: '', password: '' });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('debe rechazar un correo con formato inválido con 400 Bad Request', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'usuario@gmail', password: '123' });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Ingrese un correo electrónico válido.');
  });

  it('debe aceptar formato de correo externo y devolver credenciales inválidas si no existe', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'usuario@gmail.com', password: '123' });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe('Credenciales inválidas.');
  });

  it('debe rechazar credenciales incorrectas con 401 Unauthorized', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'gestion@ucsm.edu.pe', password: 'password_erroneo' });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('debe autenticar exitosamente y retornar un JWT con 200 OK', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'gestion@ucsm.edu.pe', password: 'Ucsm2027' });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body).toHaveProperty('token');
    expect(res.body.usuario.rol).toBe('GESTION');
    expect(res.body.usuario.mustChangePassword).toBe(false);
    expect(jwt.decode(res.body.token).mustChangePassword).toBe(false);
  });

});