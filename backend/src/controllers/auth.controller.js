const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { supabase } = require('../config/supabase');
const { sendPasswordResetEmail } = require('../utils/mailer');

const RESET_PASSWORD_MESSAGE = 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.';
const INVALID_RESET_MESSAGE = 'El enlace de recuperación es inválido, ha expirado o ya fue utilizado.';
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,64}$/;
const EMAIL_PATTERN = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validación de campos requeridos
    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({
        success: false,
        message: 'Debe ingresar correo electrónico y contraseña.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Ingrese un correo electrónico válido.'
      });
    }

    // 3. Consulta a la tabla usuario_laboratorio
    const { data: usuario, error } = await supabase
      .from('usuario_laboratorio')
      .select('id_usuario, nombres, apellidos, email, password_hash, rol')
      .eq('email', cleanEmail)
      .single();

    if (error || !usuario) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas.'
      });
    }

    // 4. Comparación de contraseña con hash
    const isValidPassword = await bcrypt.compare(password, usuario.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas.'
      });
    }

    const mustChangePassword = password.startsWith('TMP_');

    // 5. Generación del JWT
    const payload = {
      id_usuario: usuario.id_usuario,
      email: usuario.email,
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      rol: usuario.rol,
      mustChangePassword
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '8h'
    });

    return res.status(200).json({
      success: true,
      message: 'Autenticación exitosa',
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombres: usuario.nombres,
        apellidos: usuario.apellidos,
        email: usuario.email,
        rol: usuario.rol,
        mustChangePassword
      }
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Error interno en el servidor de autenticación.',
      error: err.message
    });
  }
};

// Endpoint para verificar sesión activa y datos de usuario logueado
const getProfile = async (req, res) => {
  return res.status(200).json({
    success: true,
    usuario: req.user
  });
};

const changePassword = async (req, res) => {
  const { id_usuario } = req.user || {};
  const { currentPassword, newPassword } = req.body || {};

  if (!id_usuario) {
    return res.status(401).json({
      success: false,
      message: 'No se pudo identificar al usuario autenticado.'
    });
  }

  if (
    typeof currentPassword !== 'string' ||
    typeof newPassword !== 'string' ||
    !currentPassword ||
    !newPassword
  ) {
    return res.status(400).json({
      success: false,
      message: 'Debe ingresar la contraseña actual y la nueva contraseña.'
    });
  }

  if (!PASSWORD_PATTERN.test(newPassword) || newPassword.startsWith('TMP_')) {
    return res.status(400).json({
      success: false,
      message: 'La nueva contraseña debe tener entre 8 y 64 caracteres, incluir mayúscula, minúscula y número, y no se puede usar la contaseña por defecto.'
    });
  }

  if (currentPassword === newPassword) {
    return res.status(400).json({
      success: false,
      message: 'La nueva contraseña debe ser diferente a la contraseña actual.'
    });
  }

  try {
    const { data: usuario, error: lookupError } = await supabase
      .from('usuario_laboratorio')
      .select('password_hash')
      .eq('id_usuario', id_usuario)
      .maybeSingle();

    if (lookupError) {
      return res.status(500).json({
        success: false,
        message: 'No se pudo verificar la contraseña actual.'
      });
    }

    if (!usuario) {
      return res.status(401).json({
        success: false,
        message: 'No se encontró una cuenta válida para el usuario autenticado.'
      });
    }

    const isValidPassword = await bcrypt.compare(currentPassword, usuario.password_hash);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: 'La contraseña actual es incorrecta.'
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    const { data: updatedUser, error: updateError } = await supabase
      .from('usuario_laboratorio')
      .update({ password_hash: passwordHash })
      .eq('id_usuario', id_usuario)
      .select('id_usuario')
      .maybeSingle();

    if (updateError) {
      return res.status(500).json({
        success: false,
        message: 'No se pudo actualizar la contraseña. Inténtelo nuevamente.'
      });
    }

    if (!updatedUser) {
      return res.status(401).json({
        success: false,
        message: 'No se encontró una cuenta válida para el usuario autenticado.'
      });
    }

    const tokenPayload = { ...req.user, mustChangePassword: false };
    delete tokenPayload.iat;
    delete tokenPayload.exp;
    delete tokenPayload.nbf;

    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '8h'
    });

    return res.status(200).json({
      success: true,
      message: 'Contraseña actualizada correctamente.',
      token
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Ocurrió un error al actualizar la contraseña.'
    });
  }
};

const forgotPassword = async (req, res) => {
  const { email } = req.body || {};
  if (typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Ingrese un correo electrónico válido.'
    });
  }

  const cleanEmail = email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(cleanEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Ingrese un correo electrónico válido.'
    });
  }

  try {
    const { data: usuario, error } = await supabase
      .from('usuario_laboratorio')
      .select('id_usuario, nombres, email, password_hash')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (error) {
      console.error('[Recuperación de contraseña] Error al consultar usuario:', error.message);
      return res.status(500).json({
        success: false,
        message: 'No se pudo procesar la solicitud. Inténtelo nuevamente.'
      });
    }

    if (usuario) {
      const resetToken = jwt.sign(
        { id_usuario: usuario.id_usuario, purpose: 'password_reset' },
        `${process.env.JWT_SECRET}${usuario.password_hash}`,
        { expiresIn: '15m' }
      );
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      const resetLink = `${frontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;

      try {
        await sendPasswordResetEmail(usuario.email, resetLink);
      } catch (mailError) {
        console.error('[Recuperación de contraseña] No se pudo enviar el correo:', mailError.message);
      }
    }

    return res.status(200).json({ success: true, message: RESET_PASSWORD_MESSAGE });
  } catch (error) {
    console.error('[Recuperación de contraseña] Error inesperado:', error.message);
    return res.status(500).json({
      success: false,
      message: 'No se pudo procesar la solicitud. Inténtelo nuevamente.'
    });
  }
};

const resetPassword = async (req, res) => {
  const { token, newPassword } = req.body || {};

  if (typeof token !== 'string' || !token || typeof newPassword !== 'string' || !newPassword) {
    return res.status(400).json({
      success: false,
      message: 'Debe proporcionar el enlace y la nueva contraseña.'
    });
  }

  if (!PASSWORD_PATTERN.test(newPassword) || newPassword.startsWith('TMP_')) {
    return res.status(400).json({
      success: false,
      message: 'La nueva contraseña debe tener entre 8 y 64 caracteres, incluir mayúscula, minúscula y número, y no iniciar con TMP_.'
    });
  }

  try {
    const decodedToken = jwt.decode(token);
    if (
      !decodedToken ||
      typeof decodedToken !== 'object' ||
      !decodedToken.id_usuario ||
      decodedToken.purpose !== 'password_reset'
    ) {
      return res.status(400).json({ success: false, message: INVALID_RESET_MESSAGE });
    }

    const { data: usuario, error: lookupError } = await supabase
      .from('usuario_laboratorio')
      .select('password_hash')
      .eq('id_usuario', decodedToken.id_usuario)
      .maybeSingle();

    if (lookupError) {
      console.error('[Restablecimiento de contraseña] Error al consultar usuario:', lookupError.message);
      return res.status(500).json({
        success: false,
        message: 'No se pudo restablecer la contraseña. Inténtelo nuevamente.'
      });
    }

    if (!usuario) {
      return res.status(400).json({ success: false, message: INVALID_RESET_MESSAGE });
    }

    try {
      jwt.verify(token, `${process.env.JWT_SECRET}${usuario.password_hash}`);
    } catch {
      return res.status(400).json({ success: false, message: INVALID_RESET_MESSAGE });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    const { data: updatedUser, error: updateError } = await supabase
      .from('usuario_laboratorio')
      .update({ password_hash: passwordHash })
      .eq('id_usuario', decodedToken.id_usuario)
      .select('id_usuario')
      .maybeSingle();

    if (updateError) {
      console.error('[Restablecimiento de contraseña] Error al actualizar hash:', updateError.message);
      return res.status(500).json({
        success: false,
        message: 'No se pudo restablecer la contraseña. Inténtelo nuevamente.'
      });
    }

    if (!updatedUser) {
      return res.status(400).json({ success: false, message: INVALID_RESET_MESSAGE });
    }

    return res.status(200).json({
      success: true,
      message: 'Contraseña restablecida correctamente.'
    });
  } catch (error) {
    console.error('[Restablecimiento de contraseña] Error inesperado:', error.message);
    return res.status(500).json({
      success: false,
      message: 'No se pudo restablecer la contraseña. Inténtelo nuevamente.'
    });
  }
};

module.exports = { login, getProfile, changePassword, forgotPassword, resetPassword };