import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { CODIGOS_EXCEPCION } from '../domain/reglas-asignacion';

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

export class BloqueAsignacionDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(7)
  diaSemana!: number;

  @Matches(HORA)
  horaInicio!: string;

  @Matches(HORA)
  horaFin!: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  aula?: string;
}

export class ExcepcionAsignacionDto {
  @IsIn(CODIGOS_EXCEPCION)
  tipo!: (typeof CODIGOS_EXCEPCION)[number];

  @IsString()
  @MinLength(10)
  @MaxLength(500)
  motivo!: string;
}

export class CrearAsignacionDto {
  @IsString()
  idSeccion!: string;

  @IsString()
  idComponente!: string;

  @IsString()
  idDocente!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  observacion?: string;

  @ValidateNested({ each: true })
  @Type(() => BloqueAsignacionDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(8)
  bloques!: BloqueAsignacionDto[];

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => ExcepcionAsignacionDto)
  @ArrayMaxSize(5)
  excepciones?: ExcepcionAsignacionDto[];
}

export class DesactivarAsignacionDto {
  @IsIn(['INACTIVA'])
  estado!: 'INACTIVA';
}
