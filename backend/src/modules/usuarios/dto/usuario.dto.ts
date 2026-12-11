import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ROLES } from '../../seguridad/domain/permisos';

export class CrearUsuarioDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nombres!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  apellidos!: string;

  @IsEmail()
  @MaxLength(150)
  correo!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(200)
  contrasena!: string;

  @IsArray()
  @ArrayMinSize(1)
  @IsIn(ROLES, { each: true })
  roles!: string[];

  @IsOptional()
  @Matches(/^\d+$/)
  idDocente?: string;
}

export class EditarUsuarioDto {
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
  @IsEmail()
  @MaxLength(150)
  correo?: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsIn(ROLES, { each: true })
  roles?: string[];

  @IsOptional()
  @Matches(/^\d+$/)
  idDocente?: string;
}

export class CambiarContrasenaDto {
  @IsString()
  @MinLength(10)
  @MaxLength(200)
  contrasena!: string;
}

export class CambiarContrasenaPropiaDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  actual!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(200)
  nueva!: string;
}

export class CambiarEstadoDto {
  @IsBoolean()
  estado!: boolean;
}
