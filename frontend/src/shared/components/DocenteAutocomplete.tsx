import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, Pagina } from '../api/client';
import { Campo, inputClase } from './ui';

export interface DocenteOpcion {
  idDocente: string;
  codigoDocente: string;
  nombres: string;
  apellidos: string;
  correoInstitucional?: string | null;
}

export function DocenteAutocomplete({
  valor,
  onChange,
  etiqueta = 'Docente',
  requerido = false,
  deshabilitado = false,
}: {
  valor: string;
  onChange: (idDocente: string, seleccionado: DocenteOpcion | null) => void;
  etiqueta?: string;
  requerido?: boolean;
  deshabilitado?: boolean;
}) {
  const [texto, setTexto] = useState('');
  const [debounced, setDebounced] = useState('');
  const [abierto, setAbierto] = useState(false);
  const [elegido, setElegido] = useState<DocenteOpcion | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(texto.trim()), 300);
    return () => window.clearTimeout(id);
  }, [texto]);

  useEffect(() => {
    if (!valor) {
      setElegido(null);
    }
  }, [valor]);

  const busqueda = useQuery({
    queryKey: ['docentes-autocomplete', debounced],
    queryFn: () =>
      api<Pagina<DocenteOpcion>>(
        `/api/v1/docentes?page=1&pageSize=8&q=${encodeURIComponent(debounced)}`,
      ),
    enabled: abierto && debounced.length >= 2 && !deshabilitado,
  });

  function seleccionar(fila: DocenteOpcion) {
    setElegido(fila);
    setTexto('');
    setAbierto(false);
    onChange(fila.idDocente, fila);
  }

  function limpiar() {
    setElegido(null);
    setTexto('');
    onChange('', null);
  }

  return (
    <Campo etiqueta={etiqueta}>
      {elegido ? (
        <div className="flex h-9 items-center justify-between gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3 text-[13px]">
          <span>
            {elegido.apellidos}, {elegido.nombres}{' '}
            <span className="font-mono text-primary">({elegido.codigoDocente})</span>
          </span>
          {!deshabilitado ? (
            <button type="button" className="text-[12px] font-semibold text-primary" onClick={limpiar}>
              Cambiar
            </button>
          ) : null}
        </div>
      ) : (
        <div className="relative">
          <input
            className={inputClase}
            value={texto}
            disabled={deshabilitado}
            required={requerido && !valor}
            placeholder="Buscar por nombre, apellido o código..."
            onChange={(evento) => {
              setTexto(evento.target.value);
              setAbierto(true);
            }}
            onFocus={() => setAbierto(true)}
            onBlur={() => window.setTimeout(() => setAbierto(false), 150)}
            autoComplete="off"
          />
          {abierto && debounced.length >= 2 ? (
            <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-outline-variant bg-white shadow-md">
              {busqueda.isFetching ? (
                <li className="px-3 py-2 text-[12px] text-on-surface-variant">Buscando...</li>
              ) : null}
              {(busqueda.data?.data ?? []).map((fila) => (
                <li key={fila.idDocente}>
                  <button
                    type="button"
                    className="flex w-full flex-col items-start px-3 py-2 text-left text-[13px] hover:bg-surface-container-low"
                    onMouseDown={(evento) => evento.preventDefault()}
                    onClick={() => seleccionar(fila)}
                  >
                    <span className="font-medium">
                      {fila.apellidos}, {fila.nombres}
                    </span>
                    <span className="text-[11px] text-on-surface-variant">
                      {fila.codigoDocente}
                      {fila.correoInstitucional ? ` · ${fila.correoInstitucional}` : ''}
                    </span>
                  </button>
                </li>
              ))}
              {!busqueda.isFetching && debounced.length >= 2 && (busqueda.data?.data.length ?? 0) === 0 ? (
                <li className="px-3 py-2 text-[12px] text-on-surface-variant">Sin coincidencias</li>
              ) : null}
            </ul>
          ) : null}
        </div>
      )}
      <input type="hidden" value={valor} required={requerido} readOnly />
    </Campo>
  );
}
