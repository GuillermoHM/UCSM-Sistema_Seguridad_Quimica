import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Microscope
} from 'lucide-react';
import { resetPasswordRequest } from '../services/authService';

const passwordRequirements = [
  { label: 'Entre 8 y 64 caracteres', test: (password) => password.length >= 8 && password.length <= 64 },
  { label: 'Al menos una mayúscula', test: (password) => /[A-Z]/.test(password) },
  { label: 'Al menos una minúscula', test: (password) => /[a-z]/.test(password) },
  { label: 'Al menos un número', test: (password) => /\d/.test(password) }
];

export const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!token) {
      setErrorMessage('El enlace de recuperación no contiene un token válido.');
      return;
    }

    if (!passwordRequirements.every(({ test }) => test(newPassword)) || newPassword.startsWith('TMP_')) {
      setErrorMessage('La nueva contraseña debe cumplir todos los requisitos y no iniciar con TMP_.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Las nuevas contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      await resetPasswordRequest(token, newPassword);
      navigate('/login?reset=1', { replace: true });
    } catch (error) {
      setErrorMessage(error.message || 'No se pudo restablecer la contraseña.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-gray-50/50">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-sm p-8">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 border border-gray-300 rounded-2xl flex items-center justify-center mb-4 shadow-2xs">
            <Microscope className="w-7 h-7 text-gray-800" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            Sistema de Seguridad Química UCSM
          </h1>
          <p className="text-sm text-gray-500 mt-1">Establece una nueva contraseña</p>
        </div>

        {!token ? (
          <>
            <div role="alert" className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>El enlace no es válido o no contiene el token de recuperación.</span>
            </div>
            <Link
              to="/forgot-password"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200/80 bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
            >
              <ArrowLeft className="h-4 w-4" />
              Solicitar otro enlace
            </Link>
          </>
        ) : (
          <>
            <div className="mb-5 flex items-start gap-2 text-sm text-gray-600">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
              <p>Define una contraseña segura para recuperar el acceso a tu cuenta.</p>
            </div>

            {errorMessage && (
              <div role="alert" className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="reset-new-password" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Nueva contraseña
                </label>
                <div className="relative">
                  <input
                    id="reset-new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? 'Ocultar nueva contraseña' : 'Mostrar nueva contraseña'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                <ul className="mt-2 grid grid-cols-1 gap-1 text-xs sm:grid-cols-2">
                  {passwordRequirements.map(({ label, test }) => {
                    const isMet = test(newPassword);
                    return (
                      <li key={label} className={`flex items-center gap-1.5 ${isMet ? 'text-green-700' : 'text-gray-500'}`}>
                        <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${isMet ? '' : 'text-gray-300'}`} />
                        <span>{label}</span>
                      </li>
                    );
                  })}
                  <li className={`flex items-center gap-1.5 ${newPassword && !newPassword.startsWith('TMP_') ? 'text-green-700' : 'text-gray-500'}`}>
                    <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${newPassword && !newPassword.startsWith('TMP_') ? '' : 'text-gray-300'}`} />
                    <span>No iniciar con TMP_</span>
                  </li>
                </ul>
              </div>

              <div>
                <label htmlFor="reset-confirm-password" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Confirmar nueva contraseña
                </label>
                <div className="relative">
                  <input
                    id="reset-confirm-password"
                    type={showConfirmation ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmation((visible) => !visible)}
                    aria-label={showConfirmation ? 'Ocultar confirmación' : 'Mostrar confirmación'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmation ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:bg-blue-400"
              >
                {loading ? 'Restableciendo...' : 'Restablecer contraseña'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
