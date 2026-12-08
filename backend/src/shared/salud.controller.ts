import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Publico } from './decorators/seguridad.decorators';

@ApiTags('salud')
@Controller('salud')
export class SaludController {
  @Publico()
  @Get()
  @ApiOperation({ summary: 'Comprobación de disponibilidad de la API' })
  estado() {
    return { estado: 'ok', servicio: 'upla-carga-lectiva' };
  }
}
