import {
  bloqueosSinExcepcion,
  destinoDecision,
  destinoRevision,
  indicador,
  puedeAbrirVersion,
  versionEditable,
} from './reglas-propuesta';

describe('flujo de propuesta', () => {
  it('solo revisa una versión enviada y solo decide una versión revisada conforme', () => {
    expect(destinoRevision('BORRADOR', 'CONFORME')).toBeNull();
    expect(destinoRevision('EN_REVISION', 'CONFORME')).toBe('REVISADA');
    expect(destinoRevision('EN_REVISION', 'OBSERVADA')).toBe('OBSERVADA');
    expect(destinoDecision('EN_REVISION', 'APROBADA')).toBeNull();
    expect(destinoDecision('REVISADA', 'APROBADA')).toBe('APROBADA');
    expect(destinoDecision('REVISADA', 'RECHAZADA')).toBe('RECHAZADA');
    expect(destinoDecision('APROBADA', 'RECHAZADA')).toBeNull();
  });

  it('conserva la versión anterior y solo abre otra si fue observada o rechazada', () => {
    expect(puedeAbrirVersion('OBSERVADA')).toBe(true);
    expect(puedeAbrirVersion('RECHAZADA')).toBe(true);
    expect(puedeAbrirVersion('EN_REVISION')).toBe(false);
    expect(puedeAbrirVersion('APROBADA')).toBe(false);
    expect(versionEditable('BORRADOR')).toBe(true);
    expect(versionEditable('EN_REVISION')).toBe(false);
    expect(versionEditable('APROBADA')).toBe(false);
  });

  it('un bloqueo sin excepción autorizada impide el envío', () => {
    const pendientes = bloqueosSinExcepcion(
      [
        { nivel: 'BLOQUEO', codigo: 'SOLAPAMIENTO' },
        { nivel: 'BLOQUEO', codigo: 'PERFIL' },
        { nivel: 'PENDIENTE', codigo: 'RANGO_PENDIENTE' },
      ],
      [{ tipo: 'SOLAPAMIENTO', estado: 'AUTORIZADA' }],
    );
    expect(pendientes.map((alerta) => alerta.codigo)).toEqual(['PERFIL']);
  });

  it('un denominador cero se informa como N/A y no como cero medido', () => {
    const vacio = indicador('decisiones_aprobadas', 0, 0, 'No hay decisiones.');
    expect(vacio.etiqueta).toBe('N/A');
    expect(vacio.valor).toBeNull();
    expect(vacio.motivo).toBe('No hay decisiones.');
    expect(indicador('cobertura_horas', 17, 331, 'sin horas').valor).toBe(0.051);
  });
});