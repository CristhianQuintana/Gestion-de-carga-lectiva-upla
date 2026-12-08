import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { IdentidadAutenticada } from '../../modules/seguridad/domain/identidad';

export const UsuarioActual = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): IdentidadAutenticada => {
    const request = ctx.switchToHttp().getRequest<{ user: IdentidadAutenticada }>();
    return request.user;
  },
);
