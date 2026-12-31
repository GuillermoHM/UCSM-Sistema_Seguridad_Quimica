const { sendPasswordResetEmail } = require('../src/utils/mailer');

describe('sendPasswordResetEmail', () => {
  const originalEnv = {
    BREVO_API_KEY: process.env.BREVO_API_KEY,
    NODE_ENV: process.env.NODE_ENV,
    SMTP_USER: process.env.SMTP_USER
  };
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env.BREVO_API_KEY = 'test-api-key';
    process.env.NODE_ENV = 'test';
    delete process.env.SMTP_USER;
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 201 });
  });

  afterAll(() => {
    Object.entries(originalEnv).forEach(([key, value]) => {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    });
    global.fetch = originalFetch;
  });

  it('envía el correo a Brevo usando la API HTTP', async () => {
    await sendPasswordResetEmail('usuario@example.com', 'https://frontend.test/reset?token=abc');

    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.brevo.com/v3/smtp/email',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'api-key': 'test-api-key',
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }
      })
    );

    const body = JSON.parse(global.fetch.mock.calls[0][1].body);
    expect(body.sender).toEqual({
      name: 'Sistema Seguridad Química UCSM',
      email: 'seguridadquimica.labsucsm@gmail.com'
    });
    expect(body.to).toEqual([{ email: 'usuario@example.com' }]);
    expect(body.htmlContent).toContain('https://frontend.test/reset?token=abc');
  });

  it('lanza un error descriptivo cuando Brevo rechaza el envío', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      json: async () => ({ message: 'API key inválida' })
    });

    await expect(
      sendPasswordResetEmail('usuario@example.com', 'https://frontend.test/reset?token=abc')
    ).rejects.toThrow('Brevo rechazó el envío (401): API key inválida');
  });

  it('imprime el enlace en consola en desarrollo si falta la API key', async () => {
    delete process.env.BREVO_API_KEY;
    const consoleInfo = jest.spyOn(console, 'info').mockImplementation(() => {});

    await sendPasswordResetEmail('usuario@example.com', 'https://frontend.test/reset?token=abc');

    expect(consoleInfo).toHaveBeenCalledWith(
      '[Recuperación de contraseña] Enlace para usuario@example.com: https://frontend.test/reset?token=abc'
    );
    expect(global.fetch).not.toHaveBeenCalled();
    consoleInfo.mockRestore();
  });

  it('reporta la falta de API key en producción', async () => {
    delete process.env.BREVO_API_KEY;
    process.env.NODE_ENV = 'production';

    await expect(
      sendPasswordResetEmail('usuario@example.com', 'https://frontend.test/reset?token=abc')
    ).rejects.toThrow('Falta configurar BREVO_API_KEY');
  });
});
