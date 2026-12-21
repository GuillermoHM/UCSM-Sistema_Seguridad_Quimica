import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FlaskConical, Lock, Menu, X, ShieldCheck, LogOut, KeyRound } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { ChangePasswordModal } from './ChangePasswordModal';

export const Navbar = () => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated, esGestion, logout } = useAuth();

  const cerrarMenu = () => setMenuAbierto(false);

  // Control de rutas activas evitando colisión entre catálogo y nuevo reactivo
  const enNuevo = location.pathname === '/reactivos/nuevo';
  const enCatalogo = location.pathname.startsWith('/reactivos') && !enNuevo;
  const enMatriz = location.pathname.startsWith('/matriz');

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Identidad Institucional */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMenuAbierto(!menuAbierto)}
            className="md:hidden p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors"
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          >
            {menuAbierto ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          
          <Link to="/" onClick={cerrarMenu} className="flex items-center gap-2">
            <div className="border border-gray-300 rounded p-1.5 flex items-center justify-center">
              <FlaskConical className="w-5 h-5 text-gray-800" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-bold text-gray-900 tracking-tight text-base">UCSM</span>
              <span className="hidden sm:inline text-gray-500 text-sm">Sistema de Seguridad Química</span>
            </div>
          </Link>
        </div>

        {/* Enlaces de Navegación (Desktop) */}
        <nav className="hidden md:flex items-center gap-2">
          <Link
            to="/"
            className={`px-3 py-1.5 text-sm font-medium transition-colors ${
              location.pathname === '/'
                ? 'text-gray-900 font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Inicio
          </Link>

          <Link
            to="/reactivos"
            className={`px-3.5 py-1.5 text-sm rounded-lg transition-all ${
              enCatalogo
                ? 'font-semibold text-gray-900 border border-gray-400/80 bg-gray-50/50 shadow-xs'
                : 'font-medium text-gray-600 hover:text-gray-900'
            }`}
          >
            Catálogo de Reactivos
          </Link>
          
          <Link
            to="/mezclas"
            className={`px-3.5 py-1.5 text-sm rounded-lg transition-all flex items-center gap-1.5 ${
              location.pathname === '/mezclas'
                ? 'font-semibold text-gray-900 border border-gray-400/80 bg-gray-50/50 shadow-xs'
                : 'font-medium text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>Verificador de Mezclas</span>
            {!isAuthenticated && (
              <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            )}
          </Link>

          {/* Enlaces administrativos condicionales: Solo para rol GESTION */}
          {esGestion && (
            <>
              <Link
                to="/reactivos/nuevo"
                className={`px-3.5 py-1.5 text-sm rounded-lg transition-all ${
                  enNuevo
                    ? 'font-semibold text-gray-900 border border-gray-400/80 bg-gray-50/50 shadow-xs'
                    : 'font-medium text-gray-600 hover:text-gray-900'
                }`}
              >
                Nuevo Reactivo
              </Link>

              <Link
                to="/matriz"
                className={`px-3.5 py-1.5 text-sm rounded-lg transition-all flex items-center gap-1.5 ${
                  enMatriz
                    ? 'font-semibold text-gray-900 border border-gray-400/80 bg-gray-50/50 shadow-xs'
                    : 'font-medium text-gray-600 hover:text-gray-900'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-gray-700" />
                <span>Matriz SGA</span>
              </Link>
            </>
          )}
        </nav>

        {/* Control de Acceso y Sesión */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-xs font-semibold text-gray-900 leading-tight">
                  {user?.nombres || user?.email?.split('@')[0]}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                  {user?.rol}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setChangePasswordOpen(true)}
                title="Cambiar contraseña"
                aria-label="Cambiar contraseña"
                className="hidden p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-blue-700 md:inline-flex cursor-pointer rounded-lg"
              >
                <KeyRound className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={logout}
                title="Cerrar Sesión"
                aria-label="Cerrar Sesión"
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="px-3.5 py-1.5 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Iniciar Sesión
            </Link>
          )}
        </div>

      </div>

      {/* Menú Desplegable en Móvil */}
      {menuAbierto && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 pt-3 pb-5 space-y-1 shadow-lg animate-in slide-in-from-top-2 duration-150">
          <Link
            to="/"
            onClick={cerrarMenu}
            className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === '/'
                ? 'bg-gray-100 text-gray-900 font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            Inicio
          </Link>

          <Link
            to="/reactivos"
            onClick={cerrarMenu}
            className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
              enCatalogo
                ? 'bg-gray-100 text-gray-900 font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            Catálogo de Reactivos
          </Link>

          <Link
            to="/mezclas"
            onClick={cerrarMenu}
            className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
              location.pathname === '/mezclas'
                ? 'bg-gray-100 text-gray-900 font-semibold'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <span>Verificador de Mezclas</span>
            {!isAuthenticated && (
              <Lock className="w-4 h-4 text-amber-500 shrink-0" />
            )}
          </Link>

          {/* Rutas administrativas en móvil */}
          {esGestion && (
            <div className="pt-2 border-t border-gray-100 space-y-1">
              <span className="block px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                Administración
              </span>
              <Link
                to="/reactivos/nuevo"
                onClick={cerrarMenu}
                className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                  enNuevo
                    ? 'bg-gray-100 text-gray-900 font-semibold'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                Nuevo Reactivo
              </Link>
              <Link
                to="/matriz"
                onClick={cerrarMenu}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  enMatriz
                    ? 'bg-gray-100 text-gray-900 font-semibold'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-gray-700" />
                <span>Matriz SGA</span>
              </Link>
            </div>
          )}

          {/* Datos del usuario en móvil */}
          {isAuthenticated && (
            <div className="pt-3 border-t border-gray-200 mt-2 flex items-center justify-between px-3">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-gray-900">
                  {user?.nombres || user?.email?.split('@')[0]}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                  Rol: {user?.rol}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setChangePasswordOpen(true);
                  cerrarMenu();
                }}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
              >
                <KeyRound className="h-4 w-4" />
                <span>Cambiar contraseña</span>
              </button>
            </div>
          )}
        </div>
      )}

      <ChangePasswordModal
        isOpen={changePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
      />
    </header>
  );
};