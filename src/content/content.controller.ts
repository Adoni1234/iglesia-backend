import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ContentService } from './content.service';
import { UpdateSiteContentDto } from './dto/update-site-content.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('content')
export class ContentController {
  constructor(private contentService: ContentService) {}

  // Público — la web lee el versículo y el estado "en vivo" desde aquí.
  @Get()
  get() {
    return this.contentService.get();
  }

  @Patch()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PASTOR, Role.SECRETARIA)
  update(@Body() dto: UpdateSiteContentDto) {
    return this.contentService.update(dto);
  }
}
