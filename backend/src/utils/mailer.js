const sendPasswordResetEmail = async (to, resetLink) => {
  const apiKey = process.env.BREVO_API_KEY;

  if (!apiKey) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Falta configurar BREVO_API_KEY para enviar correos de recuperación.');
    }

    console.info(`[Recuperación de contraseña] Enlace para ${to}: ${resetLink}`);
    return;
  }

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify({
      sender: {
        name: 'Sistema Seguridad Química UCSM',
        email: process.env.SMTP_USER || 'seguridadquimica.labsucsm@gmail.com'
      },
      to: [{ email: to }],
      subject: 'Restablecimiento de contraseña - Sistema de Seguridad Química UCSM',
      htmlContent: `<p>Solicitaste restablecer tu contraseña.</p>
        <p><a href="${resetLink}">Restablecer contraseña</a></p>
        <p>El enlace vence en 15 minutos. Si no solicitaste este cambio, ignora este correo.</p>`
    })
  });

  if (!response.ok) {
    let detail;
    try {
      detail = await response.json();
    } catch {
      detail = null;
    }

    const description = detail?.message || detail?.code || response.statusText || 'Error desconocido';
    throw new Error(`Brevo rechazó el envío (${response.status}): ${description}`);
  }
};

module.exports = { sendPasswordResetEmail };
