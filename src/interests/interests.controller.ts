import { Controller, Get } from '@nestjs/common';
import { InterestsService } from './interests.service';

// route publique, pas de guard
@Controller('interests')
export class InterestsController {
  constructor(private readonly interestsService: InterestsService) {}

  @Get()
  findAll() {
    return this.interestsService.findAll();
  }
}
