import { FormEvent, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ApiError } from '../../shared/api/client';
import { useAuth } from '../../shared/auth/AuthProvider';
import { Icon } from '../../shared/components/Icon';

const LOGO =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDA9fa_KdZ2JiNaGvGQ0cGyzx8WmnsFdYJNwrSW9y-uu31LHXBY48OM6EvjScHvAUfJ4SfdUOYeMZi7yAgMWk2FuQydYBWrWcV56z2dIMestbQxjp9AJV8AdKC726bbulGbK5QpJfCSs4sSJUPek5Ti9Smj6M9T-3hugl3K6oYH1SIFzpjx0DN_h_n_mbbTWm0QyFDPEAE7VNJh2jXMCjfkHfFhCWFzU-kY5seqmSTndGbt8c2KZHIJ';

const FONDO = '/login-fondo-medicina.png';

export function LoginPage() {
  const { sesion, ingresar } = useAuth();
  const navegar = useNavigate();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [visible, setVisible] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (sesion) {
    return <Navigate to="/panel" replace />;
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      await ingresar(correo, contrasena);
      navegar('/panel');
    } catch (causa) {
      setError(causa instanceof ApiError ? causa.message : 'No se pudo completar el acceso.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="flex min-h-full flex-col bg-surface">
      <header className="flex w-full shrink-0 items-center border-b border-outline-variant bg-white px-6 py-3 shadow-sm">
        <img alt="Universidad Peruana Los Andes" className="h-9 w-auto object-contain" src={LOGO} />
      </header>
      <main className="mx-auto flex w-full max-w-[1920px] flex-1 flex-col overflow-hidden lg:flex-row">
        <section className="relative flex flex-col justify-center overflow-hidden p-8 text-white sm:p-12 lg:w-[48%] lg:p-16 xl:w-[45%]">
          <img
            src={FONDO}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-[#041B3C]/78" />
          <div className="absolute inset-0 bg-gradient-to-br from-[#041B3C]/95 via-[#12345A]/80 to-[#041B3C]/70" />
          <div className="pointer-events-none absolute -bottom-20 -right-20 h-96 w-96 rounded-full border-[1.5px] border-white/10" />
          <div className="relative z-10 max-w-xl space-y-4">
            <div className="mb-2 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-md">
              <img
                alt="Universidad Peruana Los Andes"
                className="h-10 w-auto max-w-[180px] object-contain"
                src={LOGO}
              />
            </div>
            <h1 className="text-[28px] font-bold leading-tight tracking-tight drop-shadow">
              Gestión de Carga Lectiva Docente
            </h1>
            <p className="text-[15px] leading-relaxed text-white/95 drop-shadow-sm">
              Desde este espacio podrás consultar y gestionar la información académica relacionada con la carga lectiva,
              los horarios y la disponibilidad docente de la Facultad de Medicina Humana.
            </p>
            <p className="text-[13px] text-white/80">
              Organiza la información académica de cada periodo desde una plataforma centralizada.
            </p>
          </div>
        </section>
        <section className="flex items-center justify-center bg-[#F5F7FA] p-6 sm:p-10 lg:w-[52%] lg:p-14 xl:w-[55%]">
          <div className="w-full max-w-[480px] space-y-6 rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-card sm:p-8">
            <div className="space-y-1.5 border-b border-outline-variant/40 pb-2">
              <h2 className="text-[22px] font-bold text-[#041B3C]">Iniciar Sesión Institucional</h2>
              <p className="text-[13px] text-on-surface-variant">
                Ingrese sus credenciales institucionales para acceder a la plataforma.
              </p>
            </div>
            <form className="space-y-4" onSubmit={(evento) => void enviar(evento)}>
              <label className="block space-y-1 text-[12px] font-medium" htmlFor="username">
                Correo institucional
                <span className="relative mt-1 block">
                  <Icon name="account_circle" className="pointer-events-none absolute left-3 top-2 text-outline" />
                  <input
                    id="username"
                    required
                    autoComplete="username"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    placeholder="ej. luis.huaman@fmh.upla.edu.pe"
                    className="h-9 w-full rounded-lg border border-[#CBD5E1] pl-9 pr-3 text-[13px] outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container"
                  />
                </span>
              </label>
              <label className="block space-y-1 text-[12px] font-medium" htmlFor="password">
                Contraseña
                <span className="relative mt-1 block">
                  <Icon name="lock" className="pointer-events-none absolute left-3 top-2 text-outline" />
                  <input
                    id="password"
                    required
                    autoComplete="current-password"
                    type={visible ? 'text' : 'password'}
                    value={contrasena}
                    onChange={(e) => setContrasena(e.target.value)}
                    placeholder="••••••••••••"
                    className="h-9 w-full rounded-lg border border-[#CBD5E1] pl-9 pr-10 text-[13px] outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-outline"
                    onClick={() => setVisible((valor) => !valor)}
                    title="Ver contraseña"
                  >
                    <Icon name={visible ? 'visibility_off' : 'visibility'} />
                  </button>
                </span>
              </label>
              {error ? (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-800">{error}</p>
              ) : null}
              <button
                disabled={enviando}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary-container text-[13px] font-semibold text-white shadow-sm hover:bg-[#1e40af] disabled:cursor-wait disabled:opacity-80"
                type="submit"
              >
                <span>{enviando ? 'Validando credenciales...' : 'Ingresar al Sistema'}</span>
                <Icon name={enviando ? 'progress_activity' : 'login'} />
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
