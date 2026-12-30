import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Microscope } from 'lucide-react';
import { forgotPasswordRequest } from '../services/authService';

const EMAIL_PATTERN = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmation, setConfirmation] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setConfirmation('');

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setErrorMessage('Ingrese un correo electrónico válido.');
      return;
    }

    setLoading(true);
    try {
      const response = await forgotPasswordRequest(cleanEmail);
      setConfirmation(response.message);
    } catch (error) {
      setErrorMessage(error.message || 'No se pudo procesar la solicitud.');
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
          <p className="text-sm text-gray-500 mt-1">
            Recuperación de contraseña
          </p>
        </div>

        <div className="mb-5 flex items-start gap-2 text-sm text-gray-600">
          <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
          <p>Ingresa tu correo electrónico. Si está registrado, recibirás un enlace para restablecer tu contraseña.</p>
        </div>

        {errorMessage && (
          <div role="alert" className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {confirmation && (
          <div role="status" className="mb-5 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{confirmation}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="forgot-email" className="mb-1.5 block text-sm font-medium text-gray-700">
              Correo Electrónico
            </label>
            <input
              id="forgot-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="usuario@ucsm.edu.pe"
              className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:bg-blue-400"
          >
            {loading ? 'Enviando...' : 'Enviar enlace de recuperación'}
          </button>

          <Link
            to="/login"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200/80 bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al inicio de sesión
          </Link>
        </form>
      </div>
    </div>
  );
};
