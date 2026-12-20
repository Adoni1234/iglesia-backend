import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { randomUUID } from 'crypto';
import { put } from '@vercel/blob';
import { PastorsService } from './pastors.service';
import { CreatePastorDto } from './dto/create-pastor.dto';
import { UpdatePastorDto } from './dto/update-pastor.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

/** Tipos de imagen aceptados y la extensión con la que se guardan. */
const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

@Controller('pastors')
export class PastorsController {
  constructor(private pastorsService: PastorsService) {}

  // Público — la web muestra los pastores sin login.
  @Get()
  findAll() {
    return this.pastorsService.findAll();
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PASTOR, Role.SECRETARIA)
  create(@Body() dto: CreatePastorDto) {
    return this.pastorsService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PASTOR, Role.SECRETARIA)
  update(@Param('id') id: string, @Body() dto: UpdatePastorDto) {
    return this.pastorsService.update(id, dto);
  }

  /** Sube la foto del pastor a Vercel Blob (multipart/form-data, campo "file"). */
  @Post(':id/photo')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PASTOR, Role.SECRETARIA)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!IMAGE_EXTENSIONS[file.mimetype]) {
          return cb(new BadRequestException('Solo se permiten imágenes JPG, PNG o WEBP.'), false);
        }
        cb(null, true);
      },
    }),
  )
  async uploadPhoto(
    @Param('id') id: string,
    @UploadedFile() file: { buffer: Buffer; mimetype: string },
  ) {
    if (!file) {
      throw new BadRequestException('Falta la imagen (campo "file").');
    }
    const ext = IMAGE_EXTENSIONS[file.mimetype];
    const blob = await put(`pastors/${randomUUID()}${ext}`, file.buffer, {
      access: 'public',
      contentType: file.mimetype,
    });
    return this.pastorsService.setPhoto(id, blob.url);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PASTOR)
  remove(@Param('id') id: string) {
    return this.pastorsService.remove(id);
  }
}
