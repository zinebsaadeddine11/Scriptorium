# 📜 **Scriptorium : Une Plateforme de Réseau Social Moderne**

## **Introduction**
**Scriptorium** est  une plateforme de microblogging conçue par la communauté IT pour connecter les utilisateurs via des publications partageables, des interactions sociales riches et des fonctionnalités personnalisables. Elle combine une interface utilisateur (Frontend) épurée et responsive avec une architecture backend (NestJS) robuste.

L'objectif de Scriptorium est de fournir un espace fluide pour **Connecter**, **Partager** et **Construire**.

---

## 🚀 **Fonctionnalités Principales**

### **1. 🏡 Fil d'Actualité (Home Feed)**
Le cœur de l'application où les utilisateurs peuvent voir et interagir avec les publications.
- **Création de Posts** : Publiez des messages (jusqu'à 280 caractères) avec support des `#hashtags`.
- **Interactions Sociales** :
  - **❤️ J'aime (Like)** : Aimez les posts qui vous inspirent.
  - **💬 Commentaire** : Répondez aux publications via une interface modale dédiée.
  - **🔄 Republication (Repost)** : Partagez les posts d'autres utilisateurs sur votre propre fil, avec indicateur visuel.
  - **🔖 Signet (Bookmark)** : Enregistrez des posts pour les consulter plus tard.
- **Affichage Intelligent** :
  - Les posts affichent la date relative ("il y a 5m") ou absolue.
  - Identification automatique des liens et tags.
  - Avatar généré automatiquement (via UI Avatars) si l'utilisateur n'en a pas.

### **2. 👤 Profil Utilisateur Complet**
Chaque utilisateur dispose d'un profil personnalisé et interactif.
- **En-têtes Visuels** : Photo de couverture et avatar personnalisables (upload d'images).
- **Informations Bio** : Nom d'affichage, nom d'utilisateur (@user), et biographie.
- **Statistiques** : Compteurs d'abonnés et d'abonnements en temps réel.
- **Gestion des Contenus** :
    - Onglet **"Mes Posts"** : Tous vos posts et reposts.
    - Onglet **"Likes"** : Tous les posts que vous avez aimés.
- **Édition du Profil** : Modifiez vos informations (Nom, Bio) et images directement depuis une interface modale fluide.

### **3. 🔍 Recherche Avancée**
Un moteur de recherche puissant accessible depuis la barre latérale ou l'en-tête.
- **Recherche Mixte** : Retrouvez à la fois des **utilisateurs** et des **publications** contenant vos mots-clés.
- **Auto-complétion** : Suggestions instantanées lors de la saisie.
- **Navigation Rapide** : Accès direct aux profils ou posts trouvés.

### **4. 🔔 Système de Notifications**
Restez informé de l'activité sur votre compte.
- Recevez des notifications pour les nouveaux likes, commentaires, nouveaux abonnés et signets.
- **Indicateurs Visuels** : Distinguez facilement les notifications non lues.
- **Filtrage par Type** : Icônes spécifiques pour chaque type d'interaction (❤️, 💬, ➕, 🔖).

### **5. 🔖 Gestion des Signets**
Une section dédiée pour retrouver vos contenus favoris.
- **Enregistrement Facile** : Ajoutez un post aux signets en un clic.
- **Vue Centralisée** : Retrouvez tous vos posts sauvegardés dans une liste claire.
- **Suppression Rapide** : Retirez les signets dont vous n'avez plus besoin.

### **6. ⚙️ Paramètres et Personnalisation**
Scriptorium offre une expérience utilisateur hautement personnalisable.
- **Thème (Apparence)** :
  - Mode **Clair** (Light)
  - Mode **Sombre** (Dark)
  - Mode **Système** (Auto)
- **Accessibilité** :
  - **Taille de Police** : Ajustable (Petite, Moyenne, Grande).
  - **Contraste Élevé** : Pour une meilleure lisibilité.
  - **Réduction des Mouvements** : Désactive les animations pour le confort visuel.
- **Sécurité et Compte** :
  - Modification de l'email et du nom d'utilisateur.
  - Changement sécurisé de mot de passe.

### **7. 🔐 Authentification Sécurisée**
- **Inscription & Connexion** : Système complet de gestion des comptes utilisateurs.
- **Sécurité** : Protection des routes (redirection automatique vers la page de connexion si non authentifié).

---

## 🛠 **Technologies Utilisées**

### **Frontend (Client)**
- **Structure** : HTML5 Sémantique.
- **Style** : CSS3 Moderne (Flexbox, Grid, Variables CSS).
- **Logique** : JavaScript (Vanilla ES6+).
  - Gestion asynchrone (`async/await`) pour les appels API.
  - Manipulation avancée du DOM pour une expérience sans rechargement (SPA-like).
  - Stockage local (`localStorage`, `sessionStorage`) pour les préférences et sessions.

### **Backend (Serveur)**
- **Framework** : **NestJS** (Node.js framework).
- **Architecture** : Modulaire (Controllers, Services, Modules).
- **API** : RESTful API pour la gestion des ressources (Users, Posts, Comments, Likes, Bookmarks, Notifications).
- **Base de Données** :**PostgreSql** Intégration via TypeORM.

---

## 📱 **Aperçu de l'Interface**

L'interface est divisée en trois colonnes principales pour une navigation intuitive :
1. **Barre Latérale Gauche** : Navigation principale (Accueil, Notifications, Profil, Paramètres).
2. **Colonne Centrale** : Contenu principal (Fil d'actualité, Détails du post, Résultats de recherche).
3. **Barre Latérale Droite** : Suggestions d'utilisateurs ("Qui suivre") et Tendances (#hashtags populaires).

---

## 👥 **Équipe de Développement**

Ce projet a été développé avec ❤️ par :

- **ZINEB SAADEDDINE**
- **GHITA HIBOUR**
- **MALAK HIDARA**

---

*© 2026 Scriptorium - Tous droits réservés.*
