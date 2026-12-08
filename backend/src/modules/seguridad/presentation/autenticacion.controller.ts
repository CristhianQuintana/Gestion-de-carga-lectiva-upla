import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request, Response } from 'express';
import {
  Autenticado,
  OmitirCsrf,
  Publico,
} from '../../../shared/decorators/seguridad.decorators';
import { UsuarioActual } from '../../../shared/decorators/usuario-actual.decorator';
import { COOKIE_CSRF, IdentidadAutenticada } from '../domain/identidad';
import { LoginDto } from '../dto/login.dto';
import { AutenticacionService } from '../application/autenticacion.service';

@ApiTags('autenticacion')
@Controller('autenticacion')
export class AutenticacionController {
  constructor(private readonly autenticacion: AutenticacionService) {}

  @Publico()
  @OmitirCsrf()
  @HttpCode(HttpStatus.OK)
  @Post('login')
  @ApiOperation({ summary: 'Iniciar sesión con una cuenta activa' })
  login(
    @Body() dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) respuesta: Response,
  ) {
    return this.autenticacion.login(
      dto.correo,
      dto.contrasena,
      request.ip ?? 'desconocida',
      request.header('user-agent'),
      respuesta,
    );
  }

  @Autenticado()
  @HttpCode(HttpStatus.OK)
  @Post('logout')
  @ApiOperation({ summary: 'Cerrar la sesión actual' })
  async logout(
    @UsuarioActual() identidad: IdentidadAutenticada,
    @Res({ passthrough: true }) respuesta: Response,
  ) {
    await this.autenticacion.logout(identidad, respuesta);
    return { ok: true };
  }

  @Autenticado()
  @Get('sesion')
  @ApiOperation({ summary: 'Obtener la identidad autenticada en el servidor' })
  sesion(@UsuarioActual() identidad: IdentidadAutenticada, @Req() request: Request) {
    const csrfToken = request.cookies?.[COOKIE_CSRF] as string | undefined;
    return this.autenticacion.perfilDesdeIdentidad(identidad, csrfToken);
  }
}
