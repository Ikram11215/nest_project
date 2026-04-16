import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { InvestmentsService } from './investments.service';
import { CreateInvestmentDto } from './dto/create-investment.dto';

@Controller('investments')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class InvestmentsController {
  constructor(private readonly investmentsService: InvestmentsService) {}

  @Post()
  @Roles(Role.INVESTOR)
  create(@Request() req: any, @Body() dto: CreateInvestmentDto) {
    return this.investmentsService.create(req.user.id, dto);
  }

  @Get()
  @Roles(Role.INVESTOR)
  findMyInvestments(@Request() req: any) {
    return this.investmentsService.findByInvestor(req.user.id);
  }

  @Get('project/:id')
  findByProject(@Param('id', ParseIntPipe) id: number) {
    return this.investmentsService.findByProject(id);
  }

  @Delete(':id')
  @Roles(Role.INVESTOR)
  remove(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.investmentsService.remove(id, req.user.id);
  }
}
