import { Injectable ,NotFoundException} from '@nestjs/common';
import { User } from './Entities/users.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { NotificationService } from 'src/notification/notification.service';
@Injectable()
export class UsersService {
    constructor(
         @InjectRepository(User) private userRepo: Repository<User>,
         private readonly notificationService: NotificationService,
         
    ) {}

    private isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
   }

    async getProfile(userId: number, currentUserId?: number) {
        console.log('🔍 getProfile called with userId:', userId, 'currentUserId:', currentUserId);
        
        const user = await this.userRepo.findOne({
            where: { id: userId },
            relations: ['posts', 'followers', 'following']
        });

        if (!user) {
            throw new Error('Utilisateur non trouvé');
        }

        let isFollowing = false;
        if (currentUserId && currentUserId !== userId) {
            console.log('🔍 Checking follow status...');
            
            const currentUser = await this.userRepo.findOne({
                where: { id: currentUserId },
                relations: ['following']
            });
            
            if (currentUser) {
  
                isFollowing = currentUser.following.some(u => Number(u.id) === Number(userId));
                
                console.log('🔍 isFollowing result:', isFollowing);
            } else {
                console.log('❌ Current user not found');
            }
        } else {
            console.log('ℹ️ Skipping follow check (same user or no currentUserId)');
        }

        const result = {
            id: user.id,
            username: user.username,
            displayName: user.displayName || user.username,
            bio: user.bio || '',
            profilePhotoUrl: user.profilePhotoUrl || '/assets/rorypfp.jpeg',
            coverPhotoUrl: user.coverPhotoUrl || '/assets/coverBg.jpg',
            followersCount: user.followers?.length || 0,
            followingCount: user.following?.length || 0,
            postsCount: user.posts?.length || 0,
            isFollowing: isFollowing
        };
        
        console.log('✅ Returning profile with isFollowing:', result.isFollowing);
        
        return result;
    }
         async updateProfile(userId: number, displayName: string, bio: string) {
        const user = await this.userRepo.findOne({ where: { id: userId } });

        if (!user) {
            throw new Error('Utilisateur non trouvé');
        }

        if (displayName) user.displayName = displayName;
        if (bio !== undefined) user.bio = bio;

        await this.userRepo.save(user);

        return {
            success: true,
            message: 'Profil mis à jour avec succès',
            user: await this.getProfile(userId)
        };
    }

    async uploadAvatar(userId: number, filename: string) {
        const user = await this.userRepo.findOne({ where: { id: userId } });

        if (!user) {
            throw new Error('Utilisateur non trouvé');
        }

        user.profilePhotoUrl = `/uploads/profiles/${filename}`;
        await this.userRepo.save(user);

        return {
            success: true,
            profilePhotoUrl: user.profilePhotoUrl
        };
    }

   async uploadCover(userId: number, filename: string) {
        const user = await this.userRepo.findOne({ where: { id: userId } });

        if (!user) {
            throw new Error('Utilisateur non trouvé');
        }

        user.coverPhotoUrl = `/uploads/covers/${filename}`;
        await this.userRepo.save(user);

        return {
            success: true,
            coverPhotoUrl: user.coverPhotoUrl
        };
    }

    async updatePassword(userId: number, oldPassword: string, newPassword: string)
    {
        const user = await this.userRepo.findOne({ 
        where: { id: userId } 
    });

    if (!user) {
        throw new Error('Utilisateur non trouvé');
    }
    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);

    if (!isPasswordValid) {
        return {
        success: false,
        message: 'Ancien mot de passe incorrect',
      };
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    await this.userRepo.save(user);

    return { 
        success:true,
        message: 'Mot de passe mis à jour avec succès' };

    }


    async updateCredentials(userId: number, newEmail: string,newUserName:string)
    {
        const user = await this.userRepo.findOne({ 
        where: { id: userId } 
    });

    if (!user) {
        throw new Error('Utilisateur non trouvé');
    }
    if(newEmail)
    {
        newEmail = newEmail.trim();
         if (newEmail === '') {
      return { 
        success:false,
        message: 'Email invalide'
    };
    }

    if (!this.isValidEmail(newEmail)) {
        return { 
        success:false,
        message: 'Format email invalide'
    };
    }
    if (newEmail !== user.email) {
        const existingUserWithEmail = await this.userRepo.findOne({
            where: { email: newEmail }
        });
        
        if (existingUserWithEmail) {
               return { 
        success:false,
        message: 'Cet email est déjà utilisé'
    };
        }
        
        user.email = newEmail;
    }
    }

    if (newUserName && newUserName !== user.username) {
        const existingUserWithUsername = await this.userRepo.findOne({
            where: { username: newUserName }
        });
        
        if (existingUserWithUsername) {
            return { 
        success:false,
        message: 'Ce nom d\'utilisateur est déjà utilisé'
    };
        }
        
        user.username = newUserName;
    }
    
    await this.userRepo.save(user);

    return { 
        success:true,
        message: 'Modifications effectuées avec succès',
    user: {
            id: user.id,
            email: user.email,
            username: user.username
        }
     };

    }

    async getSuggestions(currentUserId: number) {
  const currentUser = await this.userRepo.findOne({
    where: { id: currentUserId },
    relations: ['following'],
  });
  if (!currentUser) {
    throw new Error('Current user not found');
  }
  const users = await this.userRepo.find({
    relations: ['followers'],
    take: 5,
  });

  return users
    .filter(user => user.id !== currentUserId)
    .map(user => ({
      id: user.id,
      username: user.username,
      displayName: user.displayName || user.username,
      profilePhotoUrl: user.profilePhotoUrl,
      isFollowing: currentUser.following.some(u => u.id === user.id),
      followersCount: user.followers.length || 0
    }));
}

async follow(userId: number, targetUserId: number) {
    if (userId === targetUserId) {
      return { success: false, message: "Impossible de se suivre soi-même" };
    }

    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['following'],
    });

    const target = await this.userRepo.findOne({
      where: { id: targetUserId },
    });

    if (!user || !target) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    const alreadyFollowing = user.following.some(u => u.id === targetUserId);
    if (alreadyFollowing) {
      return { success: false, message: 'Déjà suivi' };
    }

    user.following.push(target);
    await this.userRepo.save(user);

    try {
      await this.notificationService.create(
        targetUserId,
        userId,
        'FOLLOW'
      );
    } catch (error) {
      console.error("Erreur notification follow:", error);
    }

    const updatedTarget = await this.userRepo.findOne({
      where: { id: targetUserId },
      relations: ['followers'],
    });

    if (!updatedTarget) {
      throw new NotFoundException('Utilisateur cible non trouvé après mise à jour');
    }

    return {
      success: true,
      message: 'Suivi avec succès',
      followersCount: updatedTarget.followers.length
    };
  }

  async unfollow(userId: number, targetUserId: number) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['following'],
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    const target = await this.userRepo.findOne({
      where: { id: targetUserId },
    });

    if (!target) {
      throw new NotFoundException('Utilisateur cible non trouvé');
    }

    const initialLength = user.following.length;
    user.following = user.following.filter(u => u.id !== targetUserId);
    
    if (initialLength === user.following.length) {
      return { success: false, message: 'Vous ne suivez pas cet utilisateur' };
    }

    await this.userRepo.save(user);

    const updatedTarget = await this.userRepo.findOne({
      where: { id: targetUserId },
      relations: ['followers'],
    });

    if (!updatedTarget) {
      throw new NotFoundException('Utilisateur cible non trouvé après mise à jour');
    }

    return { 
      success: true, 
      message: 'Désabonnement réussi',
      followersCount: updatedTarget.followers.length
    };
  }


async getFollowers(userId: number, currentUserId: number) {
  const user = await this.userRepo.findOne({
    where: { id: userId },
    relations: ['followers'],
  });

  if (!user) {
    throw new Error('Utilisateur non trouvé');
  }

  const currentUser = await this.userRepo.findOne({
    where: { id: currentUserId },
    relations: ['following'],
  });

  if (!currentUser) {
    throw new Error('Current user not found');
  }

  return user.followers.map(follower => ({
    id: follower.id,
    username: follower.username,
    displayName: follower.displayName || follower.username,
    profilePhotoUrl: follower.profilePhotoUrl,
    isFollowing: currentUser.following.some(u => u.id === follower.id),
  }));
}

async getFollowing(userId: number, currentUserId: number) {
  const user = await this.userRepo.findOne({
    where: { id: userId },
    relations: ['following'],
  });

  if (!user) {
    throw new Error('Utilisateur non trouvé');
  }

  const currentUser = await this.userRepo.findOne({
    where: { id: currentUserId },
    relations: ['following'],
  });

  if (!currentUser) {
    throw new Error('Current user not found');
  }

  return user.following.map(followed => ({
    id: followed.id,
    username: followed.username,
    displayName: followed.displayName || followed.username,
    profilePhotoUrl: followed.profilePhotoUrl,
    isFollowing: currentUser.following.some(u => u.id === followed.id),
  }));
}
async searchUsers(query: string) {
  if (!query || query.trim().length < 2) {
    return [];
  }

  const searchTerm = `%${query.toLowerCase()}%`;
  
  const users = await this.userRepo
    .createQueryBuilder('user')
    .where('LOWER(user.username) LIKE :searchTerm', { searchTerm })
    .orWhere('LOWER(user.displayName) LIKE :searchTerm', { searchTerm })
    .orWhere('LOWER(user.bio) LIKE :searchTerm', { searchTerm })
    .take(10)
    .getMany();

  return users.map(user => ({
    id: user.id,
    username: user.username,
    displayName: user.displayName || user.username,
    bio: user.bio,
    profilePhotoUrl: user.profilePhotoUrl,
  }));
}
}