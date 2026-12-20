import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateFcmTokenDto } from './dto/update-fcm-token.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  getMe(@CurrentUser() currentUser: { id: string }) {
    return this.usersService.findOne(currentUser.id);
  }

  @Patch('me/fcm-token')
  updateMyFcmToken(@CurrentUser() currentUser: { id: string }, @Body() dto: UpdateFcmTokenDto) {
    return this.usersService.updateFcmToken(currentUser.id, dto.token);
  }

  @Post()
  @Roles(Role.PASTOR, Role.SECRETARIA)
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get()
  @Roles(Role.PASTOR, Role.SECRETARIA)
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @Roles(Role.PASTOR, Role.SECRETARIA)
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.PASTOR, Role.SECRETARIA)
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.PASTOR)
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
