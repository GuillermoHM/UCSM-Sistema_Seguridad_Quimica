import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  X
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { changePasswordRequest } from '../services/authService';

const passwordRequirements = [
  { label: 'Entre 8 y 64 caracteres', test: (password) => password.length >= 8 && password.length <= 64 },
  { label: 'Al menos una mayúscula', test: (password) => /[A-Z]/.test(password) },
  { label: 'Al menos una minúscula', test: (password) => /[a-z]/.test(password) },
  { label: 'Al menos un número', test: (password) => /\d/.test(password) }
];

const passwordFields = [
  { name: 'currentPassword', label: 'Contraseña actual', autoComplete: 'current-password' },
  { name: 'newPassword', label: 'Nueva contraseña', autoComplete: 'new-password' },
  { name: 'confirmPassword', label: 'Confirmar nueva contraseña', autoComplete: 'new-password' }
];

export const ChangePasswordModal = ({ isOpen, onClose, forced = false, onSuccess }) => {
  const { token } = useAuth();
  const closeTimer = useRef(null);
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [visibleFields, setVisibleFields] = useState({});
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!isOpen || forced) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        window.clearTimeout(closeTimer.current);
        setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setVisibleFields({});
        setErrorMessage('');
        setSuccessMessage('');
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, forced, onClose]);

  if (!isOpen) return null;

  const closeModal = () => {
    window.clearTimeout(closeTimer.current);
    setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setVisibleFields({});
    setErrorMessage('');
    setSuccessMessage('');
    onClose();
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrorMessage('');
  };

  const toggleVisibility = (fieldName) => {
    setVisibleFields((current) => ({ ...current, [fieldName]: !current[fieldName] }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      setErrorMessage('Completa los tres campos para continuar.');
      return;
    }

    if (!passwordRequirements.every(({ test }) => test(form.newPassword))) {
      setErrorMessage('La nueva contraseña no cumple todos los requisitos.');
      return;
    }

    if (form.newPassword.startsWith('TMP_')) {
      setErrorMessage('La nueva contraseña no puede iniciar con TMP_.');
      return;
    }

    if (form.currentPassword === form.newPassword) {
      setErrorMessage('La nueva contraseña debe ser diferente a la actual.');
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setErrorMessage('Las nuevas contraseñas no coinciden.');
      return;
    }

    if (!token) {
      setErrorMessage('Tu sesión no es válida. Inicia sesión nuevamente.');
      return;
    }

    setLoading(true);
    try {
      const response = await changePasswordRequest(token, form.currentPassword, form.newPassword);
      if (forced && !response.token) {
        throw new Error('No se recibió el token actualizado. Inténtalo nuevamente.');
      }

      setSuccessMessage(response.message || 'Contraseña actualizada correctamente.');

      if (forced) {
        closeTimer.current = window.setTimeout(() => onSuccess?.(response), 900);
        return;
      }

      onSuccess?.(response);
      closeTimer.current = window.setTimeout(closeModal, 1000);
    } catch (error) {
      setErrorMessage(error.message || 'No se pudo actualizar la contraseña.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/50 p-4"
      onClick={(event) => {
        if (!forced && event.target === event.currentTarget) closeModal();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-password-title"
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-gray-200 bg-white p-5 shadow-xl sm:p-7"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 id="change-password-title" className="text-lg font-semibold text-gray-900">
                Cambiar contraseña
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Elige una contraseña segura para tu cuenta.
              </p>
            </div>
          </div>
          {!forced && (
            <button
              type="button"
              onClick={closeModal}
              aria-label="Cerrar"
              className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {forced && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            Por seguridad, al ser tu primer ingreso con una contraseña temporal, debes establecer una contraseña personal para continuar.
          </div>
        )}

        {errorMessage && (
          <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div role="status" className="mb-4 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {passwordFields.map(({ name, label, autoComplete }) => (
            <div key={name}>
              <label htmlFor={`change-password-${name}`} className="mb-1.5 block text-sm font-medium text-gray-700">
                {label}
              </label>
              <div className="relative">
                <input
                  id={`change-password-${name}`}
                  name={name}
                  type={visibleFields[name] ? 'text' : 'password'}
                  autoComplete={autoComplete}
                  value={form[name]}
                  onChange={handleChange}
                  disabled={loading || Boolean(successMessage)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-gray-900 transition-colors placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-gray-50"
                />
                <button
                  type="button"
                  onClick={() => toggleVisibility(name)}
                  aria-label={`${visibleFields[name] ? 'Ocultar' : 'Mostrar'} ${label.toLowerCase()}`}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 hover:text-gray-700"
                >
                  {visibleFields[name]
                    ? <EyeOff className="h-4 w-4" />
                    : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {name === 'newPassword' && (
                <ul className="mt-2 grid grid-cols-1 gap-1 text-xs sm:grid-cols-2">
                  {passwordRequirements.map(({ label: requirement, test }) => {
                    const isMet = test(form.newPassword);
                    return (
                      <li
                        key={requirement}
                        className={`flex items-center gap-1.5 ${isMet ? 'text-green-700' : 'text-gray-500'}`}
                      >
                        <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${isMet ? '' : 'text-gray-300'}`} />
                        <span>{requirement}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={loading || Boolean(successMessage)}
            className="mt-2 w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
          >
            {loading ? 'Actualizando...' : 'Guardar nueva contraseña'}
          </button>
        </form>
      </section>
    </div>
  );
};
