import { Column, Entity, PrimaryGeneratedColumn,ManyToOne,OneToMany } from "typeorm";
import { User } from "src/users/Entities/users.entity";
import { Bookmark } from "src/bookmark/Entities/bookmark.entity";
import { Like } from "src/like/Entities/like.entity";
import { Comment } from "src/comment/Entities/comment.entity";
@Entity()
export class Post{
    @PrimaryGeneratedColumn()
    id: number;

    @Column()         
    content: string;    

    @Column()
    authorName: string;     
  
    @Column()
    createdAt: Date; 
    

    @Column('simple-array', { nullable: true })
    tags: string[];

     @Column({ default: false })
    isRepost: boolean;

    @Column({ default: false })
    isDeleted: boolean;

    // Relation vers le post original (Auto-référence)
    @ManyToOne(() => Post, (post) => post.reposts, { nullable: true })
    parentPost: Post;

    // Liste des reposts générés à partir de ce post
    @OneToMany(() => Post, (post) => post.parentPost, { cascade: true, onDelete: 'CASCADE' })
    reposts: Post[];

    @ManyToOne(() => User, (user) => user.posts, { eager: true })
     user: User;

    @OneToMany(() => Bookmark, (bookmark) => bookmark.post)
    bookmarks: Bookmark[];

    @OneToMany(() => Like, (like) => like.post)
    likes: Like[];

    @OneToMany(() => Comment, (comment) => comment.post)
    comments: Comment[];
}