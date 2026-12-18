# 💣 Prison Bomb — Bomberman Multijoueur

<p align="center">
  <strong>Enfermés dans une arène, une seule stratégie : survivre et devenir le dernier joueur en lice !</strong>
</p>

<p align="center">
  🎮 **[JOUER À PRISON BOMB](https://bomberman-webclient2-grp2.onrender.com/)**
</p>

---

## 📌 Présentation du projet

**Prison Bomb** est un jeu vidéo multijoueur inspiré du célèbre Bomberman, développé collectivement par l'équipe **Bomberman Webclient 2 – Groupe 2**.

Plongés dans un univers carcéral, les joueurs doivent se déplacer dans une arène, poser des bombes, détruire les obstacles et éliminer leurs adversaires pour remporter la partie.

Le projet propose une expérience de jeu en temps réel, avec un mode solo contre des bots et un mode multijoueur permettant de jouer entre amis grâce à des salons privés.

Notre objectif est de proposer un jeu accessible, dynamique et convivial, tout en mettant en pratique nos compétences en développement web, programmation JavaScript, communication temps réel et gestion des données.

## ✨ Fonctionnalités principales

### 🎮 Modes de jeu

- **Mode Solo** : affrontez trois bots contrôlés automatiquement par le jeu.
- **Mode Multijoueur** : créez un salon privé et invitez vos amis grâce à un code unique.
- **Jusqu'à 4 participants** par partie.
- **Complétion par des bots** : possibilité de remplir les places disponibles avec des adversaires contrôlés par le jeu.
- **Gestion des salons** : création, invitation, arrivée et départ des joueurs.

### 💣 Mécaniques de jeu

- Déplacement des personnages dans les quatre directions.
- Pose de bombes avec déclenchement automatique des explosions.
- Destruction des obstacles destructibles.
- Élimination des joueurs touchés par les explosions.
- Récupération de bonus pour améliorer les capacités des joueurs :
  - Bonus BOMB : augmente le nombre de bombes pouvant être posées simultanément.
  - Bonus FIRE : augmente la portée des explosions.
- Système de victoire et de fin de manche.
- Chronomètre de trois minutes par partie.

### 🎨 Expérience utilisateur

- Univers graphique inspiré d'une prison.
- Personnages représentés par des sprites distincts.
- Animations des déplacements.
- Interface de jeu avec affichage des joueurs, des scores et du temps restant.
- Effets sonores et réglage du volume.
- Configuration personnalisable des commandes.

### 🏆 Classement

- Enregistrement des résultats des manches dans MongoDB.
- Classement des joueurs selon leurs victoires en multijoueur.
- Consultation des scores depuis une page dédiée.

## 🕹️ Jouer à Prison Bomb

Le jeu est accessible directement depuis un navigateur, sans installation préalable.

<p align="center">
  <a href="https://bomberman-webclient2-grp2.onrender.com/">
    <strong>🚀 ACCÉDER AU JEU EN LIGNE</strong>
  </a>
</p>

### Commandes par défaut

| Action | Commande |
|---|---|
| Déplacement vers le haut | Flèche ↑ |
| Déplacement vers le bas | Flèche ↓ |
| Déplacement vers la gauche | Flèche ← |
| Déplacement vers la droite | Flèche → |
| Poser une bombe | Espace |

Les commandes peuvent être personnalisées depuis le menu des paramètres.

### Comment jouer en multijoueur ?

1. Saisir un pseudonyme dans le menu principal.
2. Choisir le mode multijoueur.
3. Créer un salon ou rejoindre un salon existant.
4. Partager le code du salon avec les autres participants.
5. L'hôte lance la partie lorsque les joueurs sont prêts.

## 🛠️ Technologies utilisées

| Domaine | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Rendu graphique | Canvas 2D |
| Backend | Node.js |
| Framework serveur | Express.js |
| Communication temps réel | Socket.IO |
| Base de données | MongoDB |
| ODM | Mongoose |
| Environnement local | Docker Compose |
| Hébergement | Render |

## ⚙️ Installation et lancement en local

### Prérequis

- Node.js 20.19 ou supérieur
- npm
- Docker Desktop
- Git

### 1. Cloner le dépôt

```bash
git clone https://github.com/fedrahc/bomberman-webclient2-grp2.git
cd bomberman-webclient2-grp2
```

### 2. Démarrer MongoDB

À la racine du projet :

```bash
docker compose up -d mongodb
```

MongoDB sera accessible localement sur le port `27017`.

### 3. Installer les dépendances

```bash
npm ci
```

### 4. Lancer le serveur

```bash
npm start
```

Le serveur démarre sur le port 3000 par défaut.

Ouvrir ensuite l'adresse suivante dans un navigateur :

```text
http://localhost:3000
```

### Configuration de la base de données

Par défaut, l'application utilise :

```text
mongodb://127.0.0.1:27017/bomberman
```

Il est possible de définir une autre adresse MongoDB à l'aide de la variable d'environnement `MONGODB_URI`.

La variable `PORT` permet également de personnaliser le port du serveur.

## 🧪 Tests

Pour exécuter les tests automatisés :

```bash
npm test
```

Un test d'intégration de la sauvegarde MongoDB est également disponible :

```bash
node --test test/integration/database.test.js
```

Ce dernier nécessite une instance MongoDB accessible.

## 📂 Architecture du projet

```text
bomberman-webclient2-grp2/
│
├── bot.js                  # Gestion du comportement des bots
├── database.js             # Connexion et sauvegarde MongoDB
├── game.js                 # Logique et règles du jeu
├── scores.js               # API du classement
├── server.js               # Serveur Express et Socket.IO
├── compose.yaml            # Configuration Docker MongoDB
│
├── test/                   # Tests automatisés
│
└── public/
    ├── index.html          # Interface principale
    ├── client.js           # Logique côté client
    ├── render.js           # Rendu graphique Canvas
    ├── salons.html         # Interface des salons
    ├── salons.js           # Gestion des salons côté client
    ├── scores.html         # Page du classement
    ├── scores.js           # Affichage des scores
    ├── style.css           # Styles principaux
    ├── salons.css          # Styles des salons
    └── assets/             # Sprites et ressources graphiques
```

## 👥 Équipe de développement

**Prison Bomb** est un projet réalisé en équipe dans le cadre du projet **Bomberman Webclient 2 – Groupe 2**.

Le développement repose sur une collaboration autour de plusieurs aspects :

- Conception et développement des mécaniques de jeu.
- Développement du serveur et de la communication temps réel.
- Création de l'interface utilisateur.
- Réalisation des éléments graphiques et animations.
- Gestion des salons multijoueurs et des bots.
- Mise en place de la persistance des scores.
- Tests, débogage et amélioration continue.

Chaque membre contribue au développement et à l'évolution du projet.

## 🤝 Contribution

Les évolutions et corrections sont proposées au moyen de branches dédiées et de Pull Requests afin de faciliter la revue du code et la collaboration entre les membres de l'équipe.

Toute contribution doit être testée avant d'être proposée à l'intégration dans la branche principale.

---

<p align="center">
  💥 **PRISON BOMB — UNE ARÈNE, DES BOMBES, UN SEUL VAINQUEUR !**
</p>

<p align="center">
  Développé avec passion par l'équipe Bomberman Webclient 2 – Groupe 2.
</p>
