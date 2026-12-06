const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const TILE_SIZE = 40;

// Images des tuiles (dessinées dans Piskel en 20×20, affichées en 40×40)
const sprites = {
  floor: new Image(),
  wall: new Image(),
  pillar: new Image(),
  bars: new Image()
};
sprites.floor.src = 'assets/floor.png';
sprites.wall.src = 'assets/wall.png';      // mur d'enceinte (extérieur)
sprites.pillar.src = 'assets/pillar.png';  // piliers en béton (intérieur)
sprites.bars.src = 'assets/bars.png';


function renderGame(state) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
   
  // Garder les pixels nets quand on agrandit les images
  ctx.imageSmoothingEnabled = false;

  // 1. Carte
  for (let r = 0; r < state.map.length; r++) {
    for (let c = 0; c < state.map[r].length; c++) {
      const x = c * TILE_SIZE;
      const y = r * TILE_SIZE;

      // Le sol est dessiné partout, en dessous
      ctx.drawImage(sprites.floor, x, y, TILE_SIZE, TILE_SIZE);

      // Puis le mur ou les barreaux par-dessus
           if (state.map[r][c] === 1) {
        // Un mur sur le bord de la carte = mur d'enceinte, sinon = pilier intérieur
              const auBord = r === 0 || c === 0 ||
                       r === state.map.length - 1 || c === state.map[r].length - 1;
              const image = auBord ? sprites.wall : sprites.pillar;
              ctx.drawImage(image, x, y, TILE_SIZE, TILE_SIZE);
      } else if (state.map[r][c] === 2) {
        ctx.drawImage(sprites.bars, x, y, TILE_SIZE, TILE_SIZE);
      }
    }
  }

  // 2. Bonus (Uniquement BOMB et FIRE)
  state.powerUps.forEach((pUp) => {
    const cx = pUp.x * TILE_SIZE + TILE_SIZE / 2;
    const cy = pUp.y * TILE_SIZE + TILE_SIZE / 2;

    ctx.fillStyle = pUp.type === 'BOMB' ? '#ffa502' : '#ff4757';
    ctx.beginPath();
    ctx.arc(cx, cy, TILE_SIZE / 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pUp.type === 'BOMB' ? '+B' : '+F', cx, cy);
  });

  // 3. Bombes
  state.bombs.forEach((bomb) => {
    const cx = bomb.x * TILE_SIZE + TILE_SIZE / 2;
    const cy = bomb.y * TILE_SIZE + TILE_SIZE / 2;

    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.arc(cx, cy + 2, TILE_SIZE / 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 2, TILE_SIZE / 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#718093';
    ctx.fillRect(cx - 4, cy - TILE_SIZE / 3 - 4, 8, 4);

    ctx.strokeStyle = '#e1b12c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - TILE_SIZE / 3 - 4);
    ctx.quadraticCurveTo(cx + 6, cy - TILE_SIZE / 2 - 6, cx + 10, cy - TILE_SIZE / 2 - 2);
    ctx.stroke();
    ctx.lineWidth = 1;

    ctx.fillStyle = '#ff4757';
    ctx.beginPath();
    ctx.arc(cx + 10, cy - TILE_SIZE / 2 - 2, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // 4. Explosions
  state.explosions.forEach((exp) => {
    ctx.fillStyle = 'rgba(255, 107, 129, 0.85)';
    exp.tiles.forEach((tile) => {
      ctx.fillRect(
        tile.x * TILE_SIZE + 2,
        tile.y * TILE_SIZE + 2,
        TILE_SIZE - 4,
        TILE_SIZE - 4
      );
    });
  });

  // 5. Joueurs et Bots
  Object.values(state.players).forEach((player) => {
    if (!player.isAlive) return;

    const cx = player.x * TILE_SIZE + TILE_SIZE / 2;
    const cy = player.y * TILE_SIZE + TILE_SIZE / 2;

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.arc(cx, cy + 4, TILE_SIZE / 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.arc(cx, cy, TILE_SIZE / 2.5, 0, Math.PI * 2);
    ctx.fill();

    if (player.id === state.myId) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.lineWidth = 1;
    }

   
    
  });

    // 6. Projecteur du mirador (en haut à droite) qui balaie la cour
  const t = Date.now();
  const origX = canvas.width;                     // coin haut droit, là où est le mirador
  const origY = 0;
  const longueur = canvas.width * 1.1;
  const angle = Math.PI * 0.75 + Math.sin(t / 1800) * 0.4;  // vise vers le bas à gauche et balaie
  const ouverture = 0.14;                          // largeur du faisceau

  // Le faisceau : un cône qui s'estompe en s'éloignant du mirador
  const faisceau = ctx.createRadialGradient(origX, origY, 10, origX, origY, longueur);
  faisceau.addColorStop(0, 'rgba(254, 243, 199, 0.28)');
  faisceau.addColorStop(1, 'rgba(254, 243, 199, 0)');

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';       // la lumière éclaircit ce qui est dessous
  ctx.fillStyle = faisceau;
  ctx.beginPath();
  ctx.moveTo(origX, origY);
  ctx.arc(origX, origY, longueur, angle - ouverture, angle + ouverture);
  ctx.closePath();
  ctx.fill();

  // La tache éclairée au sol, au bout du faisceau
  const lumX = origX + Math.cos(angle) * longueur * 0.7;
  const lumY = origY + Math.sin(angle) * longueur * 0.7;
  const rayon = TILE_SIZE * 1.4;
  const tache = ctx.createRadialGradient(lumX, lumY, 4, lumX, lumY, rayon);
  tache.addColorStop(0, 'rgba(254, 243, 199, 0.30)');
  tache.addColorStop(1, 'rgba(254, 243, 199, 0)');
  ctx.fillStyle = tache;
  ctx.beginPath();
  ctx.ellipse(lumX, lumY, rayon, rayon * 0.75, angle, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
