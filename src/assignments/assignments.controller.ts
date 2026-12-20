import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AssignmentsService } from './assignments.service';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { UpdateAssignmentDto } from './dto/update-assignment.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('assignments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AssignmentsController {
  constructor(private assignmentsService: AssignmentsService) {}

  /** Un miembro ve solo sus propias asignaciones (qué le toca servir y cuándo). */
  @Get('me')
  findMine(@CurrentUser() currentUser: { id: string }) {
    return this.assignmentsService.findAll({ memberId: currentUser.id });
  }

  /** Pastor/secretaria ven todas, opcionalmente filtradas por miembro o fecha. */
  @Get()
  @Roles(Role.PASTOR, Role.SECRETARIA)
  findAll(@Query('memberId') memberId?: string, @Query('date') date?: string) {
    return this.assignmentsService.findAll({ memberId, date });
  }

  @Get(':id')
  @Roles(Role.PASTOR, Role.SECRETARIA)
  findOne(@Param('id') id: string) {
    return this.assignmentsService.findOne(id);
  }

  @Post()
  @Roles(Role.PASTOR, Role.SECRETARIA)
  create(@Body() dto: CreateAssignmentDto, @CurrentUser() currentUser: { id: string }) {
    return this.assignmentsService.create(dto, currentUser.id);
  }

  @Post(':id/notify')
  @Roles(Role.PASTOR, Role.SECRETARIA)
  notify(@Param('id') id: string) {
    return this.assignmentsService.notify(id);
  }

  @Patch(':id')
  @Roles(Role.PASTOR, Role.SECRETARIA)
  update(@Param('id') id: string, @Body() dto: UpdateAssignmentDto) {
    return this.assignmentsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.PASTOR, Role.SECRETARIA)
  remove(@Param('id') id: string) {
    return this.assignmentsService.remove(id);
  }
}
