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
import { diskStorage } from 'multer';
import { mkdirSync } from 'fs';
import { randomUUID } from 'crypto';
import { join } from 'path';
import { PastorsService } from './pastors.service';
import { CreatePastorDto } from './dto/create-pastor.dto';
import { UpdatePastorDto } from './dto/update-pastor.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

/** Carpeta donde se guardan las fotos; main.ts la sirve en /uploads. */
const PHOTOS_DIR = join(process.cwd(), 'uploads', 'pastors');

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

  /** Sube la foto del pastor (multipart/form-data, campo "file"). */
  @Post(':id/photo')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PASTOR, Role.SECRETARIA)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          mkdirSync(PHOTOS_DIR, { recursive: true });
          cb(null, PHOTOS_DIR);
        },
        filename: (_req, file, cb) => {
          // La extensión sale del tipo de imagen, no del nombre original del archivo.
          const ext = IMAGE_EXTENSIONS[file.mimetype] ?? '';
          cb(null, `${randomUUID()}${ext}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!IMAGE_EXTENSIONS[file.mimetype]) {
          return cb(new BadRequestException('Solo se permiten imágenes JPG, PNG o WEBP.'), false);
        }
        cb(null, true);
      },
    }),
  )
  async uploadPhoto(@Param('id') id: string, @UploadedFile() file: { filename: string }) {
    if (!file) {
      throw new BadRequestException('Falta la imagen (campo "file").');
    }
    return this.pastorsService.setPhoto(id, `/uploads/pastors/${file.filename}`);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PASTOR)
  remove(@Param('id') id: string) {
    return this.pastorsService.remove(id);
  }
}
