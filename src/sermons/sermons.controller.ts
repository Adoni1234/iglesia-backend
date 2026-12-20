import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { SermonsService } from './sermons.service';
import { CreateSermonDto } from './dto/create-sermon.dto';
import { UpdateSermonDto } from './dto/update-sermon.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('sermons')
export class SermonsController {
  constructor(private sermonsService: SermonsService) {}

  // Público — la web consume este endpoint para la sección de Predicaciones.
  @Get()
  findAll() {
    return this.sermonsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.sermonsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PASTOR, Role.SECRETARIA)
  create(@Body() dto: CreateSermonDto) {
    return this.sermonsService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PASTOR, Role.SECRETARIA)
  update(@Param('id') id: string, @Body() dto: UpdateSermonDto) {
    return this.sermonsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PASTOR, Role.SECRETARIA)
  remove(@Param('id') id: string) {
    return this.sermonsService.remove(id);
  }
}
