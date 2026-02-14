import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { User } from 'src/users/Entities/users.entity';
import { Post } from 'src/post/Entities/post.entity';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  type: string; 

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => User)
  recipient: User; 

  @ManyToOne(() => User)
  actor: User; 

  @ManyToOne(() => Post, { nullable: true, onDelete: 'CASCADE' })
  post: Post;
}