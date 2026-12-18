# 💣 Prison Bomb — Bomberman multijoueur

<p align="center">
  <strong>Un Bomberman revisité dans un univers de prison, jouable en solo ou entre amis.</strong>
</p>

<p align="center">
  <a href="https://bomberman-webclient2-grp2.onrender.com/"><strong>🎮 Jouer en ligne</strong></a>
  ·
  <a href="https://github.com/fedrahc/bomberman-webclient2-grp2"><strong>📦 Dépôt du projet collectif</strong></a>
</p>

---

## 📌 Présentation

**Prison Bomb** est un jeu inspiré de Bomberman, développé dans le cadre du projet collaboratif **Bomberman Webclient 2 – Groupe 2**. Le joueur évolue dans une arène sur le thème de la prison et doit utiliser ses bombes, se déplacer stratégiquement et récupérer des bonus pour prendre l'avantage sur ses adversaires.

Le jeu propose une expérience en temps réel avec un mode solo contre des bots et un mode multijoueur permettant de jouer jusqu'à quatre participants.

> **Le jeu est accessible en ligne :** [bomberman-webclient2-grp2.onrender.com](https://bomberman-webclient2-grp2.onrender.com/)

## ✨ Fonctionnalités

- **Mode solo** : affronter des bots contrôlés par le jeu.
- **Mode multijoueur** : créer un salon privé et inviter d'autres joueurs grâce à un code.
- **Jusqu'à 4 participants** dans une partie, avec la possibilité de compléter les places libres par des bots.
- **Jeu en temps réel** : déplacements, bombes, explosions et états des joueurs synchronisés.
- **Bonus à récupérer** : augmenter le nombre de bombes disponibles ou leur portée.
- **Personnages animés** et identité visuelle inspirée de l'univers carcéral.
- **Paramètres personnalisables** : volume sonore et configuration des touches.
- **Classement multijoueur** : consultation des victoires cumulées par pseudo.
- **Sauvegarde des résultats** des manches dans MongoDB.

## 🕹️ Jouer

### En ligne

Accéder directement à la version déployée :

👉 **[Lancer Prison Bomb](https://bomberman-webclient2-grp2.onrender.com/)**

### Commandes par défaut

| Action | Touche |
| --- | --- |
| Se déplacer vers le haut | Flèche ↑ |
| Se déplacer vers le bas | Flèche ↓ |
| Se déplacer à gauche | Flèche ← |
| Se déplacer à droite | Flèche → |
| Poser une bombe | Espace |

Les touches peuvent être modifiées depuis le menu **Paramètres**.

### Créer ou rejoindre une partie

1. Saisir un pseudo dans le menu principal.
2. Choisir le mode solo ou multijoueur.
3. En multijoueur, créer un salon puis partager son code, ou saisir le code d'un salon existant.
4. L'hôte peut lancer la partie et choisir de compléter les places libres avec des bots.

## 🧰 Technologies

| Domaine | Technologies |
| --- | --- |
| Interface | HTML5, CSS3, JavaScript |
| Affichage du jeu | Canvas 2D |
| Serveur | Node.js, Express |
| Temps réel | Socket.IO |
| Base de données | MongoDB, Mongoose |
| Conteneurisation locale | Docker Compose |
| Déploiement | Render |

## ⚙️ Installation et lancement local

### Prérequis

- Node.js **20.19 ou supérieur**
- npm
- Docker Desktop (pour démarrer MongoDB localement)
- Git

### 1. Cloner le dépôt du projet collectif

```bash
git clone https://github.com/fedrahc/bomberman-webclient2-grp2.git
cd bomberman-webclient2-grp2
```

### 2. Démarrer MongoDB

Depuis la racine du projet :

```bash
docker compose up -d mongodb
```

Le service utilise le port local `27017` et un volume Docker nommé `scores` pour conserver les données entre les redémarrages.

### 3. Installer les dépendances

```bash
npm ci
```

### 4. Démarrer le serveur

```bash
npm start
```

Ouvrir ensuite **http://localhost:3000** dans le navigateur.

Par défaut, l'application utilise :

```text
mongodb://127.0.0.1:27017/bomberman
```

Pour utiliser une autre instance MongoDB, définir la variable d'environnement `MONGODB_URI` avant le démarrage du serveur. La variable `PORT` permet également de choisir un autre port.

## 🏆 Classement et persistance

Les résultats des manches sont enregistrés dans MongoDB, dans la collection `rounds`. Le classement multijoueur est accessible depuis le menu du jeu ou directement à l'adresse :

`/scores.html`

L'API `GET /api/scores` renvoie les pseudos ayant remporté au moins une manche multijoueur, triés par nombre de victoires décroissant. En cas d'égalité, les pseudos sont triés par ordre alphabétique.

Seules les victoires des joueurs humains en mode multijoueur alimentent le classement.

Exemple de réponse :

```json
[
  { "pseudo": "Lina", "victoires": 2 },
  { "pseudo": "Ana", "victoires": 1 }
]
```

## 🧪 Tests

Exécuter les tests automatisés avec :

```bash
npm test
```

Ce script vérifie les règles du classement.

Le test d'intégration de la sauvegarde MongoDB se lance séparément :

```bash
node --test test/integration/database.test.js
```

Ce test nécessite une instance MongoDB disponible. Il crée une base temporaire dédiée et la supprime à la fin de son exécution.

## 🗂️ Organisation du projet

```text
.
├── bot.js                 # Comportement des bots
├── database.js            # Connexion MongoDB et sauvegarde des manches
├── game.js                # Règles et logique du jeu
├── scores.js              # API du classement
├── server.js              # Serveur Express et événements Socket.IO
├── test/                  # Tests automatisés et d'intégration
├── compose.yaml           # Service MongoDB local
└── public/
    ├── index.html         # Menu et interface principale
    ├── client.js          # Interactions côté client
    ├── render.js          # Rendu du jeu sur Canvas
    ├── salons.html        # Interface des salons multijoueurs
    ├── scores.html        # Page du classement
    └── assets/            # Sprites et ressources graphiques
```

## 👥 Projet collaboratif

Ce jeu est le résultat du travail collectif de l'équipe **Bomberman Webclient 2 – Groupe 2**.

Le développement s'organise autour de contributions complémentaires : logique et règles du jeu, serveur et communication temps réel, interface, expérience utilisateur, graphismes, tests et persistance des scores.

### Contribuer

Pour proposer une amélioration :

1. Forker le dépôt ou créer une branche dédiée à partir de la branche de travail.
2. Développer et tester les modifications localement.
3. Créer une Pull Request en décrivant clairement les changements réalisés.
4. Attendre la revue de l'équipe avant l'intégration dans la branche principale.

Les contributions de chaque membre sont consultables dans l'onglet [Contributors du dépôt d'origine](https://github.com/fedrahc/bomberman-webclient2-grp2/graphs/contributors).

---

<p align="center">
  <strong>💥 Prépare ta stratégie, pose tes bombes et tente de sortir vainqueur de Prison Bomb !</strong>
</p>
