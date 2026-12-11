import { BadRequestException, Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { Autenticado, Permisos } from '../../../shared/decorators/seguridad.decorators';
import { UsuarioActual } from '../../../shared/decorators/usuario-actual.decorator';
import { PaginacionDto } from '../../../shared/http/paginacion';
import { IdentidadAutenticada } from '../../seguridad/domain/identidad';
import { PERMISOS } from '../../seguridad/domain/permisos';
import { UsuariosService } from '../application/usuarios.service';
import {
  CambiarContrasenaDto,
  CambiarContrasenaPropiaDto,
  CambiarEstadoDto,
  CrearUsuarioDto,
  EditarUsuarioDto,
} from '../dto/usuario.dto';

function idParam(valor: string): bigint {
  if (!/^\d+$/.test(valor)) {
    throw new BadRequestException('El identificador no es válido.');
  }
  return BigInt(valor);
}

function paginar(query: Record<string, unknown>): PaginacionDto {
  const dto = plainToInstance(PaginacionDto, query, { enableImplicitConversion: true });
  const errores = validateSync(dto);
  if (errores.length) {
    throw new BadRequestException('Los parámetros de paginación no son válidos.');
  }
  return dto;
}

@ApiTags('usuarios')
@Controller()
export class UsuariosController {
  constructor(private readonly usuarios: UsuariosService) {}

  @Get('usuarios')
  @Permisos(PERMISOS.USUARIOS_LEER)
  @ApiOperation({ summary: 'Listar usuarios sin eliminar el historial' })
  listar(@Query() query: Record<string, unknown>) {
    const pagina = paginar(query);
    return this.usuarios.listar(pagina.page, pagina.pageSize, pagina.q);
  }

  @Post('usuarios')
  @Permisos(PERMISOS.USUARIOS_CREAR)
  @ApiOperation({ summary: 'Crear un usuario y asignar roles' })
  crear(@Body() dto: CrearUsuarioDto, @UsuarioActual() actor: IdentidadAutenticada) {
    return this.usuarios.crear(dto, actor.idUsuario);
  }

  @Get('usuarios/docentes-sin-cuenta')
  @Permisos(PERMISOS.USUARIOS_CREAR)
  @ApiOperation({ summary: 'Listar fichas docentes activas que aún no tienen cuenta de acceso' })
  docentesSinCuenta() {
    return this.usuarios.docentesSinCuenta();
  }

  @Patch('mi-cuenta/contrasena')
  @Autenticado()
  @ApiOperation({ summary: 'Cambiar la contraseña propia y cerrar las demás sesiones' })
  contrasenaPropia(
    @Body() dto: CambiarContrasenaPropiaDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.usuarios.cambiarContrasenaPropia(actor, dto);
  }

  @Patch('usuarios/:id')
  @Permisos(PERMISOS.USUARIOS_EDITAR)
  @ApiOperation({ summary: 'Editar datos y roles de un usuario' })
  editar(
    @Param('id') id: string,
    @Body() dto: EditarUsuarioDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.usuarios.editar(idParam(id), dto, actor.idUsuario);
  }

  @Patch('usuarios/:id/estado')
  @Permisos(PERMISOS.USUARIOS_ESTADO)
  @ApiOperation({ summary: 'Activar o desactivar un usuario conservando su historial' })
  estado(
    @Param('id') id: string,
    @Body() dto: CambiarEstadoDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.usuarios.cambiarEstado(idParam(id), dto, actor.idUsuario);
  }

  @Patch('usuarios/:id/contrasena')
  @Permisos(PERMISOS.USUARIOS_EDITAR)
  @ApiOperation({ summary: 'Cambiar la contraseña y revocar sesiones' })
  contrasena(
    @Param('id') id: string,
    @Body() dto: CambiarContrasenaDto,
    @UsuarioActual() actor: IdentidadAutenticada,
  ) {
    return this.usuarios.cambiarContrasena(idParam(id), dto, actor.idUsuario);
  }

  @Get('roles')
  @Permisos(PERMISOS.ROLES_LEER)
  @ApiOperation({ summary: 'Listar roles institucionales' })
  roles() {
    return this.usuarios.listarRoles();
  }
}
