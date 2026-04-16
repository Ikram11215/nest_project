import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Investment } from './entities/investment.entity';
import { Project } from '../projects/entities/project.entity';
import { CreateInvestmentDto } from './dto/create-investment.dto';

@Injectable()
export class InvestmentsService {
  constructor(
    @InjectRepository(Investment)
    private readonly investmentsRepository: Repository<Investment>,
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
  ) {}

  async create(investorId: string, dto: CreateInvestmentDto) {
    // verifier que le projet existe
    const project = await this.projectsRepository.findOne({
      where: { id: dto.projectId },
    });

    if (!project) {
      throw new NotFoundException('projet introuvable');
    }

    const investment = this.investmentsRepository.create({
      investorId,
      projectId: dto.projectId,
      amount: dto.amount,
    });

    return this.investmentsRepository.save(investment);
  }

  async findByInvestor(investorId: string) {
    return this.investmentsRepository.find({
      where: { investorId },
      relations: ['project'],
    });
  }

  async findByProject(projectId: number) {
    return this.investmentsRepository.find({
      where: { projectId },
      relations: ['investor'],
    });
  }

  async remove(id: number, investorId: string) {
    const investment = await this.investmentsRepository.findOne({
      where: { id },
    });

    if (!investment) {
      throw new NotFoundException('investissement introuvable');
    }

    if (investment.investorId !== investorId) {
      throw new ForbiddenException('tu ne peux annuler que tes propres investissements');
    }

    await this.investmentsRepository.remove(investment);
    return { message: 'investissement annule' };
  }
}
