import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { User } from './entities/user.entity';
import { Interest } from '../interests/entities/interest.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Interest)
    private readonly interestsRepository: Repository<Interest>,
  ) {}

  async getProfile(userId: string) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: ['interests'],
    });

    if (!user) {
      throw new NotFoundException('utilisateur introuvable');
    }

    const { password, ...result } = user;
    return result;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: ['interests'],
    });

    if (!user) {
      throw new NotFoundException('utilisateur introuvable');
    }

    if (dto.firstName) user.firstName = dto.firstName;
    if (dto.lastName) user.lastName = dto.lastName;

    // maj des interets si fournis
    if (dto.interestIds) {
      user.interests = await this.interestsRepository.findBy({
        id: In(dto.interestIds),
      });
    }

    const saved = await this.usersRepository.save(user);
    const { password, ...result } = saved;
    return result;
  }

  async findAll() {
    const users = await this.usersRepository.find({ relations: ['interests'] });
    return users.map(({ password, ...rest }) => rest);
  }

  async remove(id: string) {
    const user = await this.usersRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException('utilisateur introuvable');
    }

    await this.usersRepository.remove(user);
    return { message: 'utilisateur supprime' };
  }

  // recuperer les interets d'un user
  async getUserInterests(userId: string) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: ['interests'],
    });

    if (!user) {
      throw new NotFoundException('utilisateur introuvable');
    }

    return user.interests;
  }

  // associer des interets a un user
  async setUserInterests(userId: string, interestIds: number[]) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: ['interests'],
    });

    if (!user) {
      throw new NotFoundException('utilisateur introuvable');
    }

    user.interests = await this.interestsRepository.findBy({
      id: In(interestIds),
    });

    const saved = await this.usersRepository.save(user);
    return saved.interests;
  }
}
