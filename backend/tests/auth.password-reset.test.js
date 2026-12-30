jest.mock('../src/config/supabase', () => ({
  supabase: { from: jest.fn() }
}));

jest.mock('../src/utils/mailer', () => ({
  sendPasswordResetEmail: jest.fn()
}));

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { supabase } = require('../src/config/supabase');
const { sendPasswordResetEmail } = require('../src/utils/mailer');
const { forgotPassword, resetPassword } = require('../src/controllers/auth.controller');

const usuario = {
  id_usuario: 42,
  nombres: 'Usuario',
  email: 'usuario@ucsm.edu.pe',
  password_hash: ''
};

const createResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  }
});

describe('Recuperación de contraseña', () => {
  beforeEach(async () => {
    process.env.JWT_SECRET = 'jwt-test-secret';
    usuario.password_hash = await bcrypt.hash('OldPass1!', 10);
    sendPasswordResetEmail.mockReset();
    supabase.from.mockImplementation(() => {
      let updateFields;
      return {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        update: jest.fn(function (fields) {
          updateFields = fields;
          return this;
        }),
        maybeSingle: jest.fn(async () => {
          if (updateFields) {
            Object.assign(usuario, updateFields);
            return { data: { id_usuario: usuario.id_usuario }, error: null };
          }
          return { data: usuario, error: null };
        })
      };
    });
  });

  it('invalida el enlace de recuperación después de usarlo una vez', async () => {
    const forgotResponse = createResponse();
    await forgotPassword(
      { body: { email: ' USUARIO@UCSM.EDU.PE ' } },
      forgotResponse
    );

    expect(forgotResponse.statusCode).toBe(200);
    expect(sendPasswordResetEmail).toHaveBeenCalledTimes(1);

    const [, resetLink] = sendPasswordResetEmail.mock.calls[0];
    const resetToken = new URL(resetLink).searchParams.get('token');
    expect(jwt.decode(resetToken).purpose).toBe('password_reset');

    const resetResponse = createResponse();
    await resetPassword(
      { body: { token: resetToken, newPassword: 'NewSecure1!' } },
      resetResponse
    );

    expect(resetResponse.statusCode).toBe(200);
    expect(await bcrypt.compare('NewSecure1!', usuario.password_hash)).toBe(true);

    const reusedResponse = createResponse();
    await resetPassword(
      { body: { token: resetToken, newPassword: 'AnotherSecure2!' } },
      reusedResponse
    );

    expect(reusedResponse.statusCode).toBe(400);
    expect(reusedResponse.body.message).toMatch(/ya fue utilizado/);
  });

  it('responde igual cuando un correo válido no está registrado', async () => {
    supabase.from.mockImplementation(() => ({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null })
    }));

    const response = createResponse();
    await forgotPassword({ body: { email: 'noexiste@gmail.com' } }, response);

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.'
    });
    expect(sendPasswordResetEmail).not.toHaveBeenCalled();
  });
});
