import { Body, Controller, Get, Post } from '@nestjs/common';
import { VideosService } from './videos.service';
import { SearchVideosDto } from './dto/search.dto';

@Controller('videos')
export class VideosController {
  constructor(private readonly service: VideosService) {}

  @Post('search')
  async search(@Body() dto: SearchVideosDto) {
    return this.service.search(dto);
  }

  @Get('health')
  health() {
    return { ok: true, timestamp: new Date().toISOString() };
  }
}
