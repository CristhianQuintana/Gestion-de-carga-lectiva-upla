import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { DICTAMENES, RESULTADOS_DECISION } from '../domain/reglas-propuesta';

export class CrearPropuestaDto {
  @IsString()
  idPeriodo!: string;

  @IsString()
  @MinLength(5)
  @MaxLength(160)
  titulo!: string;
}

export class RevisarVersionDto {
  @IsIn(DICTAMENES)
  dictamen!: (typeof DICTAMENES)[number];

  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  comentario!: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8)
  @IsString({ each: true })
  @MinLength(5, { each: true })
  @MaxLength(300, { each: true })
  observaciones?: string[];
}

export class DecidirVersionDto {
  @IsIn(RESULTADOS_DECISION)
  resultado!: (typeof RESULTADOS_DECISION)[number];

  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  motivo!: string;
}

export class IndicadorSiExternoDto {
  @IsIn(['SI-2', 'SI-3', 'SI-4', 'SI-5', 'SI-6'])
  codigo!: 'SI-2' | 'SI-3' | 'SI-4' | 'SI-5' | 'SI-6';

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  numerador!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  denominador!: number;

  @IsString()
  @MinLength(5)
  @MaxLength(200)
  protocoloRef!: string;
}

export class CapturarEvaluacionDto {
  @IsIn(['PRETEST', 'POSTEST'])
  fase!: 'PRETEST' | 'POSTEST';

  @IsString()
  idPeriodo!: string;

  /** Código estable del expediente para comparar pretest y postest (RN-12). */
  @IsString()
  @MinLength(3)
  @MaxLength(60)
  codigoExpediente!: string;

  /**
   * SI-2..SI-6 no se inventan desde el sistema: deben venir de protocolo/ficha externa.
   * SI-1 y GL-1..GL-8 sí se calculan y congelan al capturar.
   */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  @ValidateNested({ each: true })
  @Type(() => IndicadorSiExternoDto)
  indicadoresSi?: IndicadorSiExternoDto[];
}

export class FiltroReporteDto {
  @IsOptional()
  @Type(() => String)
  @IsString()
  idVersion?: string;

  @IsOptional()
  @IsIn(['csv', 'pdf'])
  formato?: 'csv' | 'pdf';

  @IsOptional()
  @IsIn(['PRETEST', 'POSTEST'])
  fase?: 'PRETEST' | 'POSTEST';
}
