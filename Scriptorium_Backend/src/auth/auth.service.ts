import { Injectable } from '@nestjs/common';
import { User } from 'src/users/Entities/users.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}
private isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
   }
  async create(data: Partial<User>): Promise<any> {
    if (!data.username || !data.email || !data.password) {
      return {
        success: false,
        message: 'Tous les champs sont obligatoires',
      };
    }
   
  if (data.password.length < 6) {
    return { success: false, message: 'Le mot de passe doit contenir au moins 6 caractères' };
  }
data.email = data.email.trim();
data.username = data.username.trim();

if (!this.isValidEmail(data.email)) {
  return { success: false, message: 'Format email invalide' };
}

if (data.username.length < 3) {
  return { success: false, message: 'Nom d\'utilisateur trop court' };
}
 try {
   
    const existingUser = await this.usersRepository.findOne({ 
      where: { email: data.email } 
    });
    
    if (existingUser) {
      return { success: false, message: 'Cet email est déjà utilisé' };
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const newUser = this.usersRepository.create({
  username: data.username,
  email: data.email,
  password: hashedPassword,
  bio: data.bio || '',
});

    const savedUser = await this.usersRepository.save(newUser);
    const { password, ...userWithoutPassword } = savedUser;
     console.log("User saved in DB:", savedUser); 
    return {
      success: true,
      message: 'Compte créé avec succès',
      user: userWithoutPassword,
    };
  }catch (error) {
    
    console.error(error);
    return { success: false, message: 'Une erreur est survenue lors de la création' };
  }
}

  async login(data: Partial<User>) {
    if (!data.email || !data.password) {
      return { success: false, message: 'Tous les champs sont obligatoires' };
    }

    const user = await this.usersRepository.findOne({
      where: { email: data.email },
    });

    if (!user) {
      return { success: false, message: 'Email ou mot de passe incorrect' };
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    if (!isPasswordValid) {
      return { success: false, message: 'Email ou mot de passe incorrect' };
    }


    const { password, ...userWithoutPassword } = user;
    return { success: true, message: 'Connexion réussie',user: userWithoutPassword };
  }
}
