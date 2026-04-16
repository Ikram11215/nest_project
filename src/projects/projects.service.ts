import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Project } from './entities/project.entity';
import { Interest } from '../interests/entities/interest.entity';
import { User } from '../users/entities/user.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
    @InjectRepository(Interest)
    private readonly interestsRepository: Repository<Interest>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(ownerId: string, dto: CreateProjectDto) {
    const project = this.projectsRepository.create({
      ...dto,
      ownerId,
    });

    if (dto.interestIds?.length) {
      project.interests = await this.interestsRepository.findBy({
        id: In(dto.interestIds),
      });
    }

    return this.projectsRepository.save(project);
  }

  async findAll() {
    return this.projectsRepository.find({
      relations: ['owner', 'interests'],
    });
  }

  async findOne(id: number) {
    const project = await this.projectsRepository.findOne({
      where: { id },
      relations: ['owner', 'interests'],
    });

    if (!project) {
      throw new NotFoundException('projet introuvable');
    }

    return project;
  }

  async update(id: number, userId: string, dto: UpdateProjectDto) {
    const project = await this.findOne(id);

    if (project.ownerId !== userId) {
      throw new ForbiddenException('tu ne peux modifier que tes propres projets');
    }

    if (dto.title) project.title = dto.title;
    if (dto.description) project.description = dto.description;
    if (dto.budget) project.budget = dto.budget;
    if (dto.category) project.category = dto.category;

    if (dto.interestIds) {
      project.interests = await this.interestsRepository.findBy({
        id: In(dto.interestIds),
      });
    }

    return this.projectsRepository.save(project);
  }

  async remove(id: number, userId: string, userRole: Role) {
    const project = await this.findOne(id);

    // seul le createur ou un admin peut supprimer
    if (project.ownerId !== userId && userRole !== Role.ADMIN) {
      throw new ForbiddenException('acces refuse');
    }

    await this.projectsRepository.remove(project);
    return { message: 'projet supprime' };
  }

  // recommandation basee sur les interets du user
  async getRecommended(userId: string) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: ['interests'],
    });

    if (!user || !user.interests.length) {
      return [];
    }

    const interestIds = user.interests.map((i) => i.id);

    // on cherche les projets qui partagent au moins un interet avec le user
    const projects = await this.projectsRepository
      .createQueryBuilder('project')
      .leftJoinAndSelect('project.interests', 'interest')
      .leftJoinAndSelect('project.owner', 'owner')
      .where('interest.id IN (:...interestIds)', { interestIds })
      .getMany();

    return projects;
  }
}
