import { Module } from '@nestjs/common';
import { PanelController } from './presentation/panel.controller';

@Module({
  controllers: [PanelController],
})
export class PanelModule {}
