import { Entity,Column,PrimaryGeneratedColumn ,CreateDateColumn,OneToMany,ManyToMany,JoinTable} from "typeorm";
import { Post } from "src/post/Entities/post.entity";
import { Bookmark } from "src/bookmark/Entities/bookmark.entity";
import { Like } from "src/like/Entities/like.entity";
import { Comment } from "src/comment/Entities/comment.entity";
@Entity()
export class User{
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  username: string;

  @Column()
  email: string;

  @Column()
  password: string;

  @Column({ length: 100 })
  bio: string;

  @Column({ nullable: true })
  displayName: string;

  @Column({ nullable: true })
  profilePhotoUrl: string;

  @Column({ nullable: true })
  coverPhotoUrl: string;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Post, (post) => post.user)
  posts: Post[];

  @OneToMany(() => Bookmark, (bookmark) => bookmark.user)
  bookmarks: Bookmark[];

  @OneToMany(() => Like, (like) => like.user)
  likes: Like[];

  @OneToMany(() => Comment, (comment) => comment.user)
 comments: Comment[];

  @ManyToMany(() => User, user => user.following)
  @JoinTable({
    name: 'user_followers',
    joinColumn: { name: 'user_id' },
    inverseJoinColumn: { name: 'follower_id' }
  })
  followers: User[];

  @ManyToMany(() => User, user => user.followers)
  following: User[];
}