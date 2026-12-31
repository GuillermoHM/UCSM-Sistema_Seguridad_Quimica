const nodemailer = require('nodemailer');

const sendPasswordResetEmail = async (email, resetLink) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM } = process.env;
  const smtpConfigured = SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS && EMAIL_FROM;

  if (!smtpConfigured) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Falta configurar el servicio SMTP para enviar correos.');
    }

    console.info(`[Recuperación de contraseña] Enlace para ${email}: ${resetLink}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS
    }
  });

  await transporter.sendMail({
    from: EMAIL_FROM,
    to: email,
    subject: 'Restablecimiento de contraseña - Sistema de Seguridad Química UCSM',
    text: `Usa este enlace para restablecer tu contraseña. El enlace vence en 15 minutos: ${resetLink}`,
    html: `<p>Solicitaste restablecer tu contraseña.</p><p><a href="${resetLink}">Restablecer contraseña</a></p><p>El enlace vence en 15 minutos. Si no solicitaste este cambio, ignora este correo.</p>`
  });
};

module.exports = { sendPasswordResetEmail };
