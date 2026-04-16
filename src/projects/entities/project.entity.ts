import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Investment } from '../../investments/entities/investment.entity';
import { Interest } from '../../interests/entities/interest.entity';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column('decimal', { precision: 12, scale: 2 })
  budget: number;

  @Column()
  category: string;

  @ManyToOne(() => User, (user) => user.projects, { eager: true })
  owner: User;

  @Column()
  ownerId: string;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Investment, (investment) => investment.project)
  investments: Investment[];

  @ManyToMany(() => Interest, { eager: true })
  @JoinTable({ name: 'project_interests' })
  interests: Interest[];
}
