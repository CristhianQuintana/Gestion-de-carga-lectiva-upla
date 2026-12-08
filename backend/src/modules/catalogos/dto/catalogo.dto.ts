import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { ESTADOS_PERIODO, ESTADOS_SECCION, TIPOS_COMPONENTE } from '../domain/reglas-catalogo';

export class CrearPeriodoDto {
  @IsString()
  @MinLength(2)
  @MaxLength(20)
  codigo!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nombre!: string;

  @IsString()
  fechaInicio!: string;

  @IsString()
  fechaFin!: string;

  @IsIn(ESTADOS_PERIODO)
  estado!: string;
}

export class EditarPeriodoDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nombre?: string;

  @IsOptional()
  @IsString()
  fechaInicio?: string;

  @IsOptional()
  @IsString()
  fechaFin?: string;

  @IsOptional()
  @IsIn(ESTADOS_PERIODO)
  estado?: string;
}

export class CrearCicloDto {
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  nombre!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion?: string;
}

export class EditarCicloDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  nombre?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion?: string;

  @IsOptional()
  @IsBoolean()
  estado?: boolean;
}

export class CrearAsignaturaDto {
  @IsString()
  idCiclo!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(30)
  codigo!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(150)
  nombre!: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  descripcion?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(99999)
  horasTeoricas?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(99999)
  horasPracticas?: number;

  /** Si es false, la asignatura queda solo teórica (horasPracticas = null). */
  @IsOptional()
  @IsBoolean()
  incluyePractica?: boolean;
}

export class EditarAsignaturaDto {
  @IsOptional()
  @IsString()
  idCiclo?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  nombre?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  descripcion?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  horasTeoricas?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  horasPracticas?: number;

  @IsOptional()
  @IsBoolean()
  estado?: boolean;
}

export class CrearDocenteDto {
  @IsString()
  idTipoDedicacion!: string;

  @IsOptional()
  @IsString()
  idUsuario?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(30)
  codigoDocente!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nombres!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  apellidos!: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  correoInstitucional?: string;
}

export class EditarDocenteDto {
  @IsOptional()
  @IsString()
  idTipoDedicacion?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nombres?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  apellidos?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  correoInstitucional?: string;

  @IsOptional()
  @IsBoolean()
  estado?: boolean;
}

export class CrearSeccionDto {
  @IsString()
  idAsignatura!: string;

  @IsString()
  idPeriodo!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(30)
  codigo!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  numeroVacantes?: number;

  @IsIn(ESTADOS_SECCION)
  estado!: string;
}

export class EditarSeccionDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  numeroVacantes?: number;

  @IsOptional()
  @IsIn(ESTADOS_SECCION)
  estado?: string;
}

export class CrearComponenteDto {
  @IsString()
  idSeccion!: string;

  @IsIn(TIPOS_COMPONENTE)
  tipoComponente!: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  horasRequeridas!: number;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  grupo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion?: string;
}

export class EditarComponenteDto {
  @IsOptional()
  @IsIn(TIPOS_COMPONENTE)
  tipoComponente?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  horasRequeridas?: number;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  grupo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion?: string;

  @IsOptional()
  @IsBoolean()
  estado?: boolean;
}
