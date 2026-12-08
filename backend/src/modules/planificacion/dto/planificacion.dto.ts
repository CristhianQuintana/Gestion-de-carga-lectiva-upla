import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ESTADOS_REGLA, TIPOS_FUENTE } from '../domain/reglas-planificacion';

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CrearFuenteDto {
  @IsIn(TIPOS_FUENTE)
  tipo!: (typeof TIPOS_FUENTE)[number];

  @IsOptional()
  @IsString()
  @MaxLength(100)
  codigo?: string;

  @IsString()
  @MaxLength(1000)
  descripcion!: string;
}

export class CrearDemandaDto {
  @IsString()
  idSeccion!: string;

  @IsOptional()
  @IsString()
  idFuente?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(500)
  cantidadEstimada?: number;

  @Matches(FECHA)
  fechaRegistro!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  observacion?: string;
}

export class EditarDemandaDto {
  @IsOptional()
  @IsString()
  idFuente?: string;

  @IsOptional()
  @IsBoolean()
  sinFuente?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(500)
  cantidadEstimada?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  observacion?: string;

  @IsOptional()
  @IsIn(['INACTIVA'])
  estado?: 'INACTIVA';
}

export class CrearDisponibilidadDto {
  @IsString()
  idDocente!: string;

  @IsString()
  idPeriodo!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(7)
  diaSemana!: number;

  @Matches(HORA)
  horaInicio!: string;

  @Matches(HORA)
  horaFin!: string;

  @Matches(FECHA)
  fechaInicioVigencia!: string;

  @IsOptional()
  @Matches(FECHA)
  fechaFinVigencia?: string;

  @IsOptional()
  @IsString()
  idFuente?: string;
}

export class EditarDisponibilidadDto {
  @IsOptional()
  @IsBoolean()
  estado?: boolean;
}

export class CrearRequisitoDto {
  @IsString()
  idAsignatura!: string;

  @IsString()
  @MaxLength(120)
  nombre!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion?: string;

  @IsBoolean()
  esObligatorio!: boolean;
}

export class CrearPerfilDto {
  @IsString()
  idDocente!: string;

  @IsString()
  idRequisito!: string;

  @IsBoolean()
  cumple!: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  observacion?: string;

  @IsOptional()
  @IsString()
  idFuente?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  evidenciaRuta?: string;

  @IsOptional()
  @Matches(FECHA)
  vigenteHasta?: string;
}

export class EditarPerfilDto {
  @IsOptional()
  @IsBoolean()
  cumple?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  observacion?: string;

  @IsOptional()
  @Matches(FECHA)
  vigenteHasta?: string;
}

export class CrearReglaDto {
  @IsString()
  idPeriodo!: string;

  @IsString()
  idTipoDedicacion!: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  horasMinimas?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  horasMaximas?: number;

  @Matches(FECHA)
  fechaInicioVigencia!: string;

  @IsOptional()
  @Matches(FECHA)
  fechaFinVigencia?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  fuenteNormativa?: string;

  @IsIn(ESTADOS_REGLA)
  estado!: (typeof ESTADOS_REGLA)[number];
}

export class EditarReglaDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  horasMinimas?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  horasMaximas?: number;

  @IsOptional()
  @Matches(FECHA)
  fechaInicioVigencia?: string;

  @IsOptional()
  @Matches(FECHA)
  fechaFinVigencia?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  fuenteNormativa?: string;

  @IsOptional()
  @IsIn(ESTADOS_REGLA)
  estado?: (typeof ESTADOS_REGLA)[number];
}
