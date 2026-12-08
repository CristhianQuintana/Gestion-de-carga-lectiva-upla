import { FormEvent, ReactNode, useState } from 'react';
import { ApiError, Pagina } from '../api/client';

export function PageHeader({
  modulo,
  titulo,
  descripcion,
  accion,
}: {
  modulo: string;
  titulo: string;
  descripcion: string;
  accion?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-outline-variant bg-surface-container-lowest px-6 py-5 md:flex-row md:items-start md:justify-between">
      <div>
        <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-outline">
          <span>Facultad de Medicina Humana</span>
          <IconMini />
          <span className="font-semibold text-primary">{modulo}</span>
        </div>
        <h1 className="text-[22px] font-bold leading-7 tracking-tight text-on-surface">{titulo}</h1>
        <p className="mt-0.5 max-w-3xl text-[13px] leading-[18px] text-on-surface-variant">{descripcion}</p>
      </div>
      {accion}
    </div>
  );
}

function IconMini() {
  return <span className="material-symbols-outlined text-[12px]">chevron_right</span>;
}

export function Boton({
  children,
  onClick,
  tipo = 'button',
  variante = 'primario',
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  tipo?: 'button' | 'submit';
  variante?: 'primario' | 'secundario';
  disabled?: boolean;
}) {
  const clase =
    variante === 'primario'
      ? 'bg-primary-container text-white hover:bg-[#1e40af]'
      : 'border border-outline-variant bg-white text-on-surface hover:bg-surface-container-low';
  return (
    <button
      type={tipo}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold shadow-sm transition disabled:opacity-60 ${clase}`}
    >
      {children}
    </button>
  );
}

export function Modal({
  titulo,
  abierto,
  onCerrar,
  children,
}: {
  titulo: string;
  abierto: boolean;
  onCerrar: () => void;
  children: ReactNode;
}) {
  if (!abierto) {
    return null;
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#041b3c]/40 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-card">
        <div className="mb-4 flex items-center justify-between border-b border-outline-variant/40 pb-3">
          <h2 className="text-lg font-bold text-[#041B3C]">{titulo}</h2>
          <button type="button" onClick={onCerrar} className="text-outline hover:text-primary" aria-label="Cerrar">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Campo({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <label className="block space-y-1 text-[12px] font-medium text-on-surface">
      <span>{etiqueta}</span>
      {children}
    </label>
  );
}

export const inputClase =
  'h-9 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px] text-on-surface outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container';

export function Aviso({ texto }: { texto: string | null }) {
  if (!texto) {
    return null;
  }
  return (
    <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[12px] text-[#92400E]">{texto}</div>
  );
}

export function mensajeError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  return 'No se pudo completar la operación.';
}

export function Tabla({
  columnas,
  children,
}: {
  columnas: string[];
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-outline-variant bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-outline-variant bg-surface-container-low text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
              {columnas.map((columna) => (
                <th key={columna} className="px-3 py-2.5">
                  {columna}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-[13px]">{children}</tbody>
        </table>
      </div>
    </div>
  );
}

export function FilaVacia({ columnas, texto }: { columnas: number; texto: string }) {
  return (
    <tr>
      <td colSpan={columnas} className="px-3 py-8 text-center text-on-surface-variant">
        {texto}
      </td>
    </tr>
  );
}

export function Buscador({ valor, onChange, placeholder }: { valor: string; onChange: (valor: string) => void; placeholder: string }) {
  return (
    <form
      className="relative"
      onSubmit={(evento: FormEvent) => {
        evento.preventDefault();
      }}
    >
      <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-outline">search</span>
      <input
        className={`${inputClase} pl-9`}
        value={valor}
        placeholder={placeholder}
        onChange={(evento) => onChange(evento.target.value)}
      />
    </form>
  );
}

export function EstadoPill({ activo, texto }: { activo: boolean; texto?: string }) {
  return (
    <span
      className={`inline-flex rounded px-2 py-0.5 text-[11px] font-semibold ${
        activo ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'
      }`}
    >
      {texto ?? (activo ? 'Activo' : 'Inactivo')}
    </span>
  );
}

export function useBusqueda() {
  const [q, setQ] = useState('');
  return { q, setQ };
}

export function totalDe<T>(pagina?: Pagina<T>): number {
  return pagina?.meta.total ?? 0;
}

export function Paginacion({
  page,
  pageSize,
  total,
  totalPages,
  onPage,
  onPageSize,
}: {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPage: (page: number) => void;
  onPageSize?: (size: number) => void;
}) {
  if (total === 0) {
    return null;
  }
  const desde = (page - 1) * pageSize + 1;
  const hasta = Math.min(page * pageSize, total);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-white px-3 py-2 text-[12px]">
      <div className="flex items-center gap-2 text-on-surface-variant">
        <span>
          Mostrando {desde}–{hasta} de {total}
        </span>
        {onPageSize ? (
          <select
            className="h-8 rounded border border-[#CBD5E1] bg-white px-2"
            value={pageSize}
            onChange={(evento) => onPageSize(Number(evento.target.value))}
          >
            {[10, 20, 50].map((n) => (
              <option key={n} value={n}>
                {n} por página
              </option>
            ))}
          </select>
        ) : null}
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className="rounded border border-outline-variant px-2 py-1 disabled:opacity-40"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          Anterior
        </button>
        <span className="px-2 font-semibold">
          {page} / {Math.max(totalPages, 1)}
        </span>
        <button
          type="button"
          className="rounded border border-outline-variant px-2 py-1 disabled:opacity-40"
          disabled={page >= totalPages}
          onClick={() => onPage(page + 1)}
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}
