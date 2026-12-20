import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SiteContent } from './entities/site-content.entity';
import { UpdateSiteContentDto } from './dto/update-site-content.dto';

@Injectable()
export class ContentService {
  constructor(
    @InjectRepository(SiteContent) private contentRepository: Repository<SiteContent>,
  ) {}

  /** Devuelve la fila de contenido, creándola con valores por defecto si aún no existe. */
  async get(): Promise<SiteContent> {
    const existing = await this.contentRepository.find({ take: 1 });
    if (existing.length > 0) {
      return existing[0];
    }
    return this.contentRepository.save(this.contentRepository.create());
  }

  async update(dto: UpdateSiteContentDto): Promise<SiteContent> {
    const content = await this.get();
    Object.assign(content, dto);
    return this.contentRepository.save(content);
  }
}
