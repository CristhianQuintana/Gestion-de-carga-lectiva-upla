import { FilaCobertura, Instantanea, LineaInstantanea } from './instantanea';

function celda(valor: string): string {
  return `"${valor.replace(/"/g, '""')}"`;
}

export function csvCobertura(instantanea: Instantanea): string {
  const filas = [
    ['Periodo', 'Versión congelada', instantanea.periodo, instantanea.capturadaEn],
    ['Asignatura', 'Código', 'Sección', 'Componente', 'Horas requeridas', 'Horas cubiertas', 'Docentes'],
    ...instantanea.cobertura.map((fila) => [
      fila.asignatura,
      fila.codigoAsignatura,
      fila.seccion,
      fila.tipo,
      String(fila.horasRequeridas),
      String(fila.horasCubiertas),
      fila.docentes.join('; '),
    ]),
  ];
  return `\uFEFF${filas.map((fila) => fila.map(celda).join(',')).join('\r\n')}`;
}

export function csvCarga(instantanea: Instantanea): string {
  const filas = [
    ['Docente', 'Código', 'Dedicación', 'Asignatura', 'Sección', 'Componente', 'Horas asignadas', 'Alertas'],
    ...instantanea.asignaciones.map((fila: LineaInstantanea) => [
      fila.docente,
      fila.codigoDocente,
      fila.dedicacion,
      fila.asignatura,
      fila.seccion,
      fila.tipo,
      String(fila.horasAsignadas),
      fila.alertas.map((alerta) => alerta.nivel).join(' ') || 'Sin alertas',
    ]),
  ];
  return `\uFEFF${filas.map((fila) => fila.map(celda).join(',')).join('\r\n')}`;
}

const WINANSI: Record<string, number> = {
  'á': 0xe1, 'é': 0xe9, 'í': 0xed, 'ó': 0xf3, 'ú': 0xfa, 'ñ': 0xf1, 'ü': 0xfc,
  'Á': 0xc1, 'É': 0xc9, 'Í': 0xcd, 'Ó': 0xd3, 'Ú': 0xda, 'Ñ': 0xd1, 'Ü': 0xdc,
  '¿': 0xbf, '¡': 0xa1,
};

function literal(texto: string): Buffer {
  const bytes: number[] = [0x28];
  for (const caracter of texto.slice(0, 110)) {
    const especial = WINANSI[caracter];
    if (caracter === '(' || caracter === ')' || caracter === '\\') {
      bytes.push(0x5c, caracter.charCodeAt(0));
    } else if (especial != null) {
      bytes.push(especial);
    } else if (caracter.charCodeAt(0) >= 32 && caracter.charCodeAt(0) < 127) {
      bytes.push(caracter.charCodeAt(0));
    } else {
      bytes.push(0x3f);
    }
  }
  bytes.push(0x29);
  return Buffer.from(bytes);
}

export function pdfTexto(lineas: string[]): Buffer {
  const grupos: string[][] = [];
  const fuente = lineas.length ? lineas : ['Sin filas en la versión seleccionada.'];
  for (let indice = 0; indice < fuente.length; indice += 42) {
    grupos.push(fuente.slice(indice, indice + 42));
  }
  const contenidos = grupos.map((grupo) => {
    const comandos: Uint8Array[] = [Buffer.from('BT\n/F1 10 Tf\n40 800 Td\n16 TL\n')];
    for (const linea of grupo) {
      comandos.push(literal(linea), Buffer.from(' Tj T*\n'));
    }
    comandos.push(Buffer.from('ET'));
    return Buffer.concat(comandos);
  });
  const objetos: Buffer[] = [];
  const kids = contenidos.map((_, indice) => `${3 + indice * 2} 0 R`).join(' ');
  objetos.push(Buffer.from('1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n'));
  objetos.push(Buffer.from(`2 0 obj << /Type /Pages /Count ${contenidos.length} /Kids [${kids}] >> endobj\n`));
  contenidos.forEach((contenido, indice) => {
    const pagina = 3 + indice * 2;
    const flujo = pagina + 1;
    objetos.push(
      Buffer.from(
        `${pagina} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ${flujo} 0 R /Resources << /Font << /F1 ${3 + contenidos.length * 2} 0 R >> >> >> endobj\n`,
      ),
    );
    objetos.push(
      Buffer.concat([
        Buffer.from(`${flujo} 0 obj << /Length ${contenido.length} >> stream\n`),
        contenido,
        Buffer.from('\nendstream endobj\n'),
      ]),
    );
  });
  const fuenteId = 3 + contenidos.length * 2;
  objetos.push(Buffer.from(`${fuenteId} 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n`));
  const encabezado = Buffer.from('%PDF-1.4\n');
  let cursor = encabezado.length;
  const offsets = [0];
  const cuerpo: Buffer[] = [encabezado];
  for (const objeto of objetos) {
    offsets.push(cursor);
    cuerpo.push(objeto);
    cursor += objeto.length;
  }
  const cantidad = fuenteId;
  let xref = `xref\n0 ${cantidad + 1}\n0000000000 65535 f \n`;
  for (let indice = 1; indice <= cantidad; indice += 1) {
    xref += `${String(offsets[indice]).padStart(10, '0')} 00000 n \n`;
  }
  const trailer = Buffer.from(`${xref}trailer << /Size ${cantidad + 1} /Root 1 0 R >>\nstartxref\n${cursor}\n%%EOF`);
  return Buffer.concat([...cuerpo, trailer]);
}

export function lineasReporte(codigo: string, instantanea: Instantanea): string[] {
  const lineas = [
    `Propuesta ${codigo} · versión congelada ${instantanea.capturadaEn}`,
    `Periodo ${instantanea.periodo}`,
    `Horas requeridas ${instantanea.resumen.horasRequeridas} · cubiertas ${instantanea.resumen.horasCubiertas} · asignadas ${instantanea.resumen.horasAsignadas}`,
    `Secciones cubiertas ${instantanea.resumen.seccionesCubiertas} · sin cobertura ${instantanea.resumen.seccionesSinCobertura}`,
    '',
    'Cobertura por componente',
  ];
  for (const fila of instantanea.cobertura.filter((item) => item.horasCubiertas > 0 || item.horasRequeridas > 0).slice(0, 80)) {
    lineas.push(`${fila.codigoAsignatura} ${fila.seccion} ${fila.tipo}: ${fila.horasCubiertas}/${fila.horasRequeridas} h`);
  }
  lineas.push('', 'Carga docente de la versión');
  for (const fila of instantanea.asignaciones) {
    lineas.push(`${fila.codigoDocente} ${fila.docente} · ${fila.codigoAsignatura} ${fila.seccion} ${fila.tipo} · ${fila.horasAsignadas} h`);
  }
  return lineas;
}

export type { FilaCobertura };
