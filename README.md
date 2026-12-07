# Bomberman multijoueur

## Lancement local

Depuis le dossier du projet, avec Node.js 20.19 ou supérieur, npm et Docker Desktop démarré :

```sh
docker compose up -d mongodb
npm ci
npm start
```

Ouvrir http://localhost:3000. Pour utiliser une autre base, définir la variable
d’environnement `MONGODB_URI` avant de démarrer le serveur. Par défaut, le jeu
utilise `mongodb://127.0.0.1:27017/bomberman`.

Les manches terminées sont sauvegardées dans la collection `rounds`, avec un
identifiant unique par manche. Le volume Docker conserve les données entre
deux démarrages. Seule une victoire humaine en multijoueur crédite un pseudo.

## Tests

- `npm test` vérifie les règles du classement.
- `node --test test/integration/database.test.js` vérifie la sauvegarde dans MongoDB.
  Ce test nécessite MongoDB et crée une base temporaire dédiée qu’il supprime à la fin.

## API du classement

Depuis le menu du jeu, ouvrir « Classement multijoueur » pour consulter les victoires cumulées par pseudo. La page est aussi accessible à l’adresse `/scores.html`.

`GET /api/scores` renvoie les pseudos ayant gagné au moins une manche multijoueur.
Ils sont triés par nombre de victoires décroissant, puis par pseudo en cas d’égalité.
Deux pseudos identiques partagent la même ligne. Exemple de réponse :

```json
[{"pseudo":"Lina","victoires":2},{"pseudo":"Ana","victoires":1}]
```

Une base sans victoire renvoie `[]`. Si la lecture échoue, le serveur renvoie
le statut HTTP 503. La variable `PORT` permet de choisir un port autre que 3000.
