import { PrismaClient } from '@prisma/client';

const CORREOS = [
  'ada.quispe@fmh.upla.edu.pe',
  'luis.huaman@fmh.upla.edu.pe',
  'maria.cardenas@fmh.upla.edu.pe',
  'jorge.palomino@fmh.upla.edu.pe',
  'elena.rojas@fmh.upla.edu.pe',
  'pedro.salinas@fmh.upla.edu.pe',
];

const CICLOS: [string, string][] = [
  ['Ciclo I', 'Ciencias básicas de la Escuela Profesional de Medicina Humana'],
  ['Ciclo II', 'Morfología y bioquímica'],
  ['Ciclo III', 'Morfofisiología'],
  ['Ciclo IV', 'Mecanismos de enfermedad'],
  ['Ciclo V', 'Semiología y salud pública'],
  ['Ciclo VI', 'Inicio de la clínica'],
  ['Ciclo VII', 'Medicina y cirugía general'],
  ['Ciclo VIII', 'Clínica integrada'],
  ['Ciclo IX', 'Especialidades médicas'],
  ['Ciclo X', 'Especialidades quirúrgicas'],
  ['Ciclo XI', 'Externado y emergencias'],
  ['Ciclo XII', 'Internado médico'],
];

const ASIGNATURAS = [
  'Biología Celular y Molecular',
  'Química Médica',
  'Introducción a la Medicina',
  'Comunicación Científica',
  'Anatomía Humana I',
  'Bioquímica',
  'Embriología Humana',
  'Psicología Médica',
  'Anatomía Humana II',
  'Fisiología I',
  'Histología',
  'Bioestadística',
  'Fisiología II',
  'Microbiología y Parasitología',
  'Patología General',
  'Inmunología',
  'Farmacología I',
  'Semiología',
  'Salud Pública I',
  'Genética Médica',
  'Farmacología II',
  'Medicina Interna I',
  'Cirugía General I',
  'Salud Pública II',
  'Medicina Interna II',
  'Cirugía General II',
  'Pediatría I',
  'Ginecología y Obstetricia I',
  'Medicina Interna III',
  'Cirugía General III',
  'Pediatría II',
  'Ginecología y Obstetricia II',
  'Neurología',
  'Cardiología',
  'Infectología',
  'Psiquiatría',
  'Traumatología y Ortopedia',
  'Urología',
  'Dermatología',
  'Oftalmología y Otorrinolaringología',
  'Medicina Familiar y Comunitaria',
  'Medicina Legal',
  'Emergencias y Desastres',
  'Externado de Medicina',
  'Internado de Cirugía',
  'Internado de Pediatría',
  'Internado de Gineco-Obstetricia',
  'Internado de Medicina Interna',
];

const DOCENTES: [string, string][] = [
  ['Elena', 'Rojas'],
  ['Carlos', 'Quispe'],
  ['Lucía', 'Huamán'],
  ['Andrés', 'Cárdenas'],
  ['Rosa', 'Palomino'],
  ['Miguel', 'Salinas'],
  ['Patricia', 'Mendoza'],
  ['Jorge', 'Torres'],
  ['Carmen', 'Vargas'],
  ['Luis', 'Flores'],
  ['María', 'Castillo'],
  ['Pedro', 'Ramírez'],
  ['Ana', 'Gutiérrez'],
  ['Ricardo', 'Chávez'],
  ['Sofía', 'Delgado'],
  ['Fernando', 'Paredes'],
  ['Gabriela', 'Núñez'],
  ['Hugo', 'Aguilar'],
  ['Isabel', 'Ríos'],
  ['José', 'Vega'],
  ['Teresa', 'Salazar'],
  ['Raúl', 'Campos'],
  ['Beatriz', 'Ortega'],
  ['Diego', 'Miranda'],
  ['Claudia', 'Soto'],
  ['Marco', 'Peña'],
  ['Verónica', 'Cruz'],
  ['Óscar', 'Herrera'],
  ['Natalia', 'León'],
  ['César', 'Mamani'],
  ['Pilar', 'Ccahuana'],
  ['Eduardo', 'Ticona'],
  ['Silvia', 'Apaza'],
  ['Alberto', 'Condori'],
  ['Rocío', 'Espinoza'],
  ['Javier', 'Valdivia'],
  ['Yolanda', 'Benavides'],
  ['Héctor', 'Alvarado'],
  ['Milagros', 'Farfán'],
  ['Augusto', 'Castañeda'],
];

const FRANJAS: [number, string, string][][] = [
  [
    [1, '07:00', '11:00'],
    [3, '07:00', '11:00'],
    [5, '14:00', '18:00'],
  ],
  [
    [1, '14:00', '18:00'],
    [2, '08:00', '12:00'],
    [4, '08:00', '12:00'],
  ],
  [
    [2, '14:00', '18:00'],
    [3, '14:00', '18:00'],
    [4, '16:00', '20:00'],
  ],
  [
    [1, '08:00', '12:00'],
    [3, '10:00', '13:00'],
    [5, '08:00', '12:00'],
  ],
];

const REQUISITOS = [
  ['Especialidad en Medicina Interna', 'Título de especialista registrado en el Colegio Médico del Perú', true],
  ['Especialidad quirúrgica', 'Título de especialista en cirugía o subespecialidad afín', true],
  ['Especialidad en Pediatría', 'Título de especialista en pediatría', true],
  ['Especialidad en Ginecología y Obstetricia', 'Título de especialista en ginecología y obstetricia', true],
  ['Colegiatura vigente', 'Habilitación vigente ante el Colegio Médico del Perú', true],
  ['Experiencia hospitalaria', 'Al menos dos años de práctica en establecimiento de salud', false],
] as const;

function horasDe(indice: number): [number, number] {
  if (indice >= 44) {
    return [4, 16];
  }
  const tabla: [number, number][] = [
    [2, 2],
    [3, 2],
    [4, 4],
    [2, 4],
    [3, 3],
    [4, 2],
    [3, 4],
    [2, 3],
  ];
  return tabla[indice % tabla.length];
}

function correoDocente(nombres: string, apellidos: string): string {
  const limpio = (valor: string) =>
    valor
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z]/g, '');
  return `${limpio(nombres)}.${limpio(apellidos)}@fmh.upla.edu.pe`;
}

function hora(valor: string): Date {
  return new Date(`1970-01-01T${valor}:00.000Z`);
}

export async function poblarFacultad(
  prisma: PrismaClient,
  actores: { operador: bigint; revisor: bigint; docente: bigint },
): Promise<number> {
  await prisma.registroEvaluacion.deleteMany();
  await prisma.observacionPropuesta.deleteMany();
  await prisma.decisionPropuesta.deleteMany();
  await prisma.revisionPropuesta.deleteMany();
  await prisma.versionPropuesta.deleteMany();
  await prisma.propuestaCarga.deleteMany();
  await prisma.validacionAsignacion.deleteMany();
  await prisma.excepcionAsignacion.deleteMany();
  await prisma.bloqueHorario.deleteMany();
  await prisma.asignacionCarga.deleteMany();
  await prisma.perfilDocente.deleteMany();
  await prisma.requisitoPerfil.deleteMany();
  await prisma.disponibilidadDocente.deleteMany();
  await prisma.demandaAcademica.deleteMany();
  await prisma.fuenteEvidencia.deleteMany();
  await prisma.reglaCargaLectiva.deleteMany();
  await prisma.componenteSeccion.deleteMany();
  await prisma.seccion.deleteMany();
  await prisma.asignatura.deleteMany();
  await prisma.cicloAcademico.deleteMany();
  await prisma.docente.deleteMany();
  await prisma.periodoAcademico.deleteMany();
  await prisma.auditoria.deleteMany();
  await prisma.usuario.deleteMany({ where: { correo: { notIn: CORREOS } } });

  const dedicacion = ['Tiempo completo', 'Tiempo parcial', 'Por horas'] as const;
  for (const nombre of dedicacion) {
    await prisma.tipoDedicacion.upsert({
      where: { nombre },
      update: {
        descripcion: 'Clasificación de la plaza. El rango de horas solo aplica cuando una regla está vigente y cita su fuente.',
        estado: true,
      },
      create: {
        nombre,
        descripcion: 'Clasificación de la plaza. El rango de horas solo aplica cuando una regla está vigente y cita su fuente.',
      },
    });
  }
  const dedicaciones = await prisma.tipoDedicacion.findMany({ orderBy: { nombre: 'asc' } });

  const periodos = [
    ['2025-II', 'Periodo académico 2025-II', '2025-08-04', '2025-12-19', 'CERRADO'],
    ['2026-I', 'Periodo académico 2026-I', '2026-03-02', '2026-07-17', 'CERRADO'],
    ['2026-II', 'Periodo académico 2026-II', '2026-08-03', '2026-12-18', 'ACTIVO'],
    ['2027-I', 'Periodo académico 2027-I', '2027-03-01', '2027-07-16', 'PLANIFICACION'],
  ] as const;
  const periodoId = new Map<string, bigint>();
  for (const [codigo, nombre, inicio, fin, estado] of periodos) {
    const creado = await prisma.periodoAcademico.create({
      data: {
        codigo,
        nombre,
        fechaInicio: new Date(`${inicio}T00:00:00.000Z`),
        fechaFin: new Date(`${fin}T00:00:00.000Z`),
        estado,
      },
    });
    periodoId.set(codigo, creado.idPeriodo);
  }

  const cicloId: bigint[] = [];
  for (const [nombre, descripcion] of CICLOS) {
    const creado = await prisma.cicloAcademico.create({ data: { nombre, descripcion } });
    cicloId.push(creado.idCiclo);
  }

  const asignaturaId: bigint[] = [];
  for (let indice = 0; indice < ASIGNATURAS.length; indice += 1) {
    const ciclo = Math.floor(indice / 4) + 1;
    const orden = (indice % 4) + 1;
    const [teoricas, practicas] = horasDe(indice);
    const creada = await prisma.asignatura.create({
      data: {
        idCiclo: cicloId[ciclo - 1],
        codigo: `MED-${ciclo}${String(orden).padStart(2, '0')}`,
        nombre: ASIGNATURAS[indice],
        descripcion: `${CICLOS[ciclo - 1][0]} de la malla de Medicina Humana.`,
        horasTeoricas: teoricas,
        horasPracticas: practicas,
      },
    });
    asignaturaId.push(creada.idAsignatura);
  }

  type Plan = {
    idSeccion: bigint;
    curso: number;
    codigo: string;
    periodo: string;
    teoricas: number;
    practicas: number;
    sinComponentes: boolean;
    soloTeoria: boolean;
  };
  const planes: Plan[] = [];
  const abrir = async (
    curso: number,
    periodo: string,
    codigo: string,
    estado: string,
    vacantes: number,
    marcas: { sinComponentes?: boolean; soloTeoria?: boolean },
  ) => {
    const [teoricas, practicas] = horasDe(curso);
    const creada = await prisma.seccion.create({
      data: {
        idAsignatura: asignaturaId[curso],
        idPeriodo: periodoId.get(periodo)!,
        codigo,
        numeroVacantes: vacantes,
        estado,
      },
    });
    planes.push({
      idSeccion: creada.idSeccion,
      curso,
      codigo,
      periodo,
      teoricas,
      practicas,
      sinComponentes: Boolean(marcas.sinComponentes),
      soloTeoria: Boolean(marcas.soloTeoria),
    });
  };

  for (let curso = 0; curso < ASIGNATURAS.length; curso += 1) {
    await abrir(curso, '2026-II', 'A', 'ACTIVA', 28 + (curso % 18), {
      sinComponentes: curso >= 42,
      soloTeoria: curso >= 36 && curso < 42,
    });
    if (curso < 18) {
      await abrir(curso, '2026-II', 'B', 'ACTIVA', 24 + (curso % 10), {});
    }
    if (curso < 30) {
      await abrir(curso, '2026-I', 'A', 'CERRADA', 32, {});
    }
    if (curso < 16) {
      await abrir(curso, '2025-II', 'A', 'CERRADA', 30, {});
    }
  }

  await prisma.componenteSeccion.createMany({
    data: planes.flatMap((plan) => {
      if (plan.sinComponentes) {
        return [];
      }
      const filas = [];
      if (plan.teoricas > 0) {
        filas.push({
          idSeccion: plan.idSeccion,
          tipoComponente: 'TEORIA',
          horasRequeridas: plan.teoricas,
          descripcion: `Horas teóricas de ${ASIGNATURAS[plan.curso]}`,
        });
      }
      if (plan.practicas > 0 && !plan.soloTeoria) {
        filas.push({
          idSeccion: plan.idSeccion,
          tipoComponente: 'PRACTICA',
          horasRequeridas: plan.practicas,
          descripcion: `Horas prácticas de ${ASIGNATURAS[plan.curso]}`,
        });
      }
      return filas;
    }),
  });

  const textosFuente = [
    ['DEMANDA', 'OFICIO-084-2026-EPMH', 'Oficio de proyección de matrícula 2026-II, Escuela Profesional de Medicina Humana'],
    ['DEMANDA', 'OFICIO-091-2026-EPMH', 'Cuadro de vacantes por sección remitido por Dirección de Escuela'],
    ['DEMANDA', 'MEMO-112-2026-DEMH', 'Memorando de distribución de grupos de práctica hospitalaria'],
    ['DEMANDA', 'OFICIO-103-2026-EPMH', 'Proyección de ingresantes y repitentes del ciclo clínico'],
    ['DISPONIBILIDAD', 'DJ-DISP-2026-II', 'Declaraciones de disponibilidad horaria recepcionadas para el periodo 2026-II'],
    ['PERFIL', 'ACTA-EXP-2026-03', 'Acta de revisión de expedientes docentes, marzo 2026'],
    ['NORMATIVA', 'EXP-CF-2026-014', 'Expediente de rangos de dedicación, pendiente de ratificación del Consejo de Facultad'],
    ['DEMANDA', 'OFICIO-077-2026-EPMH', 'Oficio de demanda histórica del periodo 2026-I'],
  ] as const;
  const fuentes = [];
  for (const [tipo, codigo, descripcion] of textosFuente) {
    fuentes.push(
      await prisma.fuenteEvidencia.create({
        data: { tipo, codigo, descripcion, registradoPor: actores.operador },
      }),
    );
  }
  const fuenteDemanda = fuentes.filter((fuente) => fuente.tipo === 'DEMANDA');
  const fuenteDisponibilidad = fuentes.find((fuente) => fuente.tipo === 'DISPONIBILIDAD')!;

  const demandas = [];
  const activas = planes.filter((plan) => plan.periodo === '2026-II');
  let omitidas = 0;
  let sinFuente = 0;
  for (const plan of activas) {
    if (plan.codigo === 'A' && plan.curso % 6 === 0 && omitidas < 8) {
      omitidas += 1;
      continue;
    }
    const usaFuente = sinFuente >= 8;
    if (!usaFuente) {
      sinFuente += 1;
    }
    const fuente = usaFuente ? fuenteDemanda[plan.curso % fuenteDemanda.length] : null;
    demandas.push({
      idSeccion: plan.idSeccion,
      idFuente: fuente?.idFuente ?? null,
      cantidadEstimada: 22 + (plan.curso % 19),
      fechaRegistro: new Date('2026-07-15T00:00:00.000Z'),
      observacion: fuente
        ? `Proyección de estudiantes para ${ASIGNATURAS[plan.curso]}, sección ${plan.codigo}.`
        : 'Cifra preliminar. Falta el oficio de sustento.',
      estado: fuente ? 'DOCUMENTADA' : 'NO_SUSTENTADA',
      registradoPor: actores.operador,
    });
  }
  for (const plan of planes.filter((item) => item.periodo === '2026-I').slice(0, 20)) {
    demandas.push({
      idSeccion: plan.idSeccion,
      idFuente: fuentes[7].idFuente,
      cantidadEstimada: 30,
      fechaRegistro: new Date('2026-02-10T00:00:00.000Z'),
      observacion: `Demanda atendida en ${ASIGNATURAS[plan.curso]} durante 2026-I.`,
      estado: 'DOCUMENTADA',
      registradoPor: actores.operador,
    });
  }
  await prisma.demandaAcademica.createMany({ data: demandas });

  const docenteId: bigint[] = [];
  for (let indice = 0; indice < DOCENTES.length; indice += 1) {
    const [nombres, apellidos] = DOCENTES[indice];
    const creado = await prisma.docente.create({
      data: {
        idUsuario: indice === 0 ? actores.docente : null,
        idTipoDedicacion: dedicaciones[indice % dedicaciones.length].idTipoDedicacion,
        codigoDocente: `DOC-${2401 + indice}`,
        nombres,
        apellidos,
        correoInstitucional: correoDocente(nombres, apellidos),
      },
    });
    docenteId.push(creado.idDocente);
  }

  const franjas = [];
  for (let indice = 0; indice < 32; indice += 1) {
    const juego = FRANJAS[indice % FRANJAS.length];
    for (const [dia, inicio, fin] of juego) {
      franjas.push({
        idDocente: docenteId[indice],
        idPeriodo: periodoId.get('2026-II')!,
        diaSemana: dia,
        horaInicio: hora(inicio),
        horaFin: hora(fin),
        fechaInicioVigencia: new Date('2026-08-03T00:00:00.000Z'),
        fechaFinVigencia: new Date('2026-12-18T00:00:00.000Z'),
        idFuente: indice >= 28 ? null : fuenteDisponibilidad.idFuente,
      });
    }
  }
  await prisma.disponibilidadDocente.createMany({ data: franjas });

  const requisitoId: bigint[] = [];
  for (let curso = 24; curso < 44; curso += 1) {
    const plantilla = REQUISITOS[(curso - 24) % REQUISITOS.length];
    const creado = await prisma.requisitoPerfil.create({
      data: {
        idAsignatura: asignaturaId[curso],
        nombre: plantilla[0],
        descripcion: plantilla[1],
        esObligatorio: plantilla[2],
      },
    });
    requisitoId.push(creado.idRequisito);
  }

  const perfiles = [];
  for (let indice = 0; indice < 28; indice += 1) {
    perfiles.push({
      idDocente: docenteId[indice],
      idRequisito: requisitoId[indice % requisitoId.length],
      cumple: indice % 5 !== 0,
      observacion:
        indice % 5 === 0
          ? 'El expediente no adjunta el título de especialista.'
          : 'Expediente revisado con la documentación presentada.',
      fechaVerificacion: new Date('2026-03-18T15:00:00.000Z'),
      verificadoPor: actores.revisor,
      vigenteHasta: new Date('2026-12-18T00:00:00.000Z'),
    });
  }
  const usados = new Set(perfiles.map((fila) => `${fila.idDocente}-${fila.idRequisito}`));
  for (let indice = 0; indice < 16; indice += 1) {
    const idDocente = docenteId[indice + 4];
    const idRequisito = requisitoId[(indice + 3) % requisitoId.length];
    const clave = `${idDocente}-${idRequisito}`;
    if (usados.has(clave)) {
      continue;
    }
    usados.add(clave);
    perfiles.push({
      idDocente,
      idRequisito,
      cumple: true,
      observacion: 'Segunda verificación del mismo expediente, requisito adicional.',
      fechaVerificacion: new Date('2026-04-02T15:00:00.000Z'),
      verificadoPor: actores.revisor,
      vigenteHasta: new Date('2026-12-18T00:00:00.000Z'),
    });
  }
  await prisma.perfilDocente.createMany({ data: perfiles });

  for (const tipo of dedicaciones) {
    await prisma.reglaCargaLectiva.create({
      data: {
        idPeriodo: periodoId.get('2026-II')!,
        idTipoDedicacion: tipo.idTipoDedicacion,
        fechaInicioVigencia: new Date('2026-08-03T00:00:00.000Z'),
        fechaFinVigencia: new Date('2026-12-18T00:00:00.000Z'),
        fuenteNormativa:
          'Expediente pendiente ante el Consejo de Facultad. Hasta su ratificación, este registro no fija un tope de horas.',
        estado: 'PENDIENTE',
        registradaPor: actores.operador,
      },
    });
  }

  const planesAsignacion = [
    { curso: 5, codigo: 'A', tipo: 'TEORIA', docente: 1, dia: 2, inicio: '08:00', fin: '12:00', aula: 'Aula 301' },
    { curso: 5, codigo: 'A', tipo: 'PRACTICA', docente: 2, dia: 2, inicio: '14:00', fin: '18:00', aula: 'Lab. Bioquímica' },
    { curso: 7, codigo: 'A', tipo: 'TEORIA', docente: 3, dia: 1, inicio: '08:00', fin: '12:00', aula: 'Aula 204' },
    { curso: 8, codigo: 'A', tipo: 'TEORIA', docente: 4, dia: 5, inicio: '14:00', fin: '18:00', aula: 'Aula Magna 104' },
    { curso: 9, codigo: 'A', tipo: 'TEORIA', docente: 0, dia: 3, inicio: '08:00', fin: '10:00', aula: 'Aula 108' },
    { curso: 10, codigo: 'A', tipo: 'TEORIA', docente: 6, dia: 2, inicio: '14:00', fin: '18:00', aula: 'Lab. Histología' },
  ] as const;
  for (const plan of planesAsignacion) {
    const seccion = await prisma.seccion.findFirstOrThrow({
      where: {
        codigo: plan.codigo,
        idAsignatura: asignaturaId[plan.curso],
        idPeriodo: periodoId.get('2026-II')!,
      },
    });
    const componente = await prisma.componenteSeccion.findFirstOrThrow({
      where: { idSeccion: seccion.idSeccion, tipoComponente: plan.tipo, estado: true },
    });
    await prisma.asignacionCarga.create({
      data: {
        idPeriodo: periodoId.get('2026-II')!,
        idSeccion: seccion.idSeccion,
        idComponente: componente.idComponente,
        idDocente: docenteId[plan.docente],
        horasAsignadas: componente.horasRequeridas,
        observacion: `Asignación de ${ASIGNATURAS[plan.curso]}, sección ${plan.codigo}.`,
        estado: 'ACTIVA',
        creadaPor: actores.operador,
        bloques: {
          create: {
            diaSemana: plan.dia,
            horaInicio: hora(plan.inicio),
            horaFin: hora(plan.fin),
            aula: plan.aula,
          },
        },
      },
    });
  }

  await prisma.auditoria.createMany({
    data: [
      {
        idUsuario: actores.operador,
        entidad: 'periodo',
        referenciaId: periodoId.get('2026-II')!,
        accion: 'CREAR',
        detalle: { codigo: '2026-II' },
      },
      {
        idUsuario: actores.operador,
        entidad: 'demanda',
        referenciaId: 1n,
        accion: 'CREAR',
        detalle: { periodo: '2026-II', nota: 'Carga inicial de proyección de matrícula' },
      },
      {
        idUsuario: actores.revisor,
        entidad: 'perfil_docente',
        referenciaId: 1n,
        accion: 'CREAR',
        detalle: { nota: 'Revisión de expedientes de marzo 2026' },
      },
    ],
  });

  const conteos = await Promise.all([
    prisma.usuario.count(),
    prisma.periodoAcademico.count(),
    prisma.cicloAcademico.count(),
    prisma.asignatura.count(),
    prisma.docente.count(),
    prisma.seccion.count(),
    prisma.componenteSeccion.count(),
    prisma.fuenteEvidencia.count(),
    prisma.demandaAcademica.count(),
    prisma.disponibilidadDocente.count(),
    prisma.requisitoPerfil.count(),
    prisma.perfilDocente.count(),
    prisma.reglaCargaLectiva.count(),
    prisma.asignacionCarga.count(),
    prisma.bloqueHorario.count(),
  ]);
  const total = conteos.reduce((suma, valor) => suma + valor, 0);
  console.log('Registros institucionales cargados:', total);
  return total;
}

export { CORREOS };
