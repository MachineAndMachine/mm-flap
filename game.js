/* MM-FLAP — Phaser 3 hyper-casual one-tap flap.
   Tap anywhere or press space to flap. Avoid the violet pipes. Score = pipes passed.
*/

MMArcade.config({
  game: "mm-flap",
  leaderboardUrl: "https://mm-arcade-leaderboard.machineandmachine.workers.dev",
  secret: "37361f66cfccb080893d5146a0933a59ab1619b2fb5f9f5733a43e18d94b80f7",
  tracks: [
    { title: "Track 1", src: "audio/track1.mp3" },
    { title: "Track 2", src: "audio/track2.mp3" },
  ],
});

const W = Math.min(window.innerWidth, 480);
const H = window.innerHeight;
const GRAVITY = 1400;
const FLAP_VELOCITY = -420;
const PIPE_SPEED = -180;
const PIPE_SPACING = 240;
const GAP_HEIGHT = 180;

class FlapScene extends Phaser.Scene {
  constructor() { super("flap"); }

  create() {
    this.cameras.main.setBackgroundColor("#000000");

    // Bird (a green square; replace with FLUX-generated sprite later)
    this.bird = this.add.rectangle(W * 0.3, H / 2, 28, 28, 0x14f195);
    this.physics.add.existing(this.bird);
    this.bird.body.setCollideWorldBounds(false);

    this.pipes = this.physics.add.group();
    this.scoreZones = this.physics.add.group();

    this.physics.add.collider(this.bird, this.pipes, this.die, null, this);
    this.physics.add.overlap(this.bird, this.scoreZones, this.passPipe, null, this);

    // Score
    this.score = 0;
    this.scoreText = this.add.text(W / 2, 50, "0", {
      fontSize: "48px",
      fontFamily: "system-ui",
      color: "#ffffff",
      fontStyle: "bold",
    }).setOrigin(0.5);

    // Title screen
    this.started = false;
    this.dead = false;
    this.startText = this.add.text(W / 2, H / 2 + 80, "TAP TO FLAP", {
      fontSize: "24px",
      fontFamily: "system-ui",
      color: "#9945ff",
    }).setOrigin(0.5);

    // Input
    this.input.on("pointerdown", () => this.flap());
    this.input.keyboard.on("keydown-SPACE", () => this.flap());

    // Pipe spawner (paused until first flap)
    this.pipeTimer = null;
    this.bird.body.setAllowGravity(false);
  }

  flap() {
    if (this.dead) return;
    if (!this.started) {
      this.started = true;
      this.bird.body.setAllowGravity(true);
      this.startText.destroy();
      this.spawnPipe();
      this.pipeTimer = this.time.addEvent({
        delay: 1500, callback: () => this.spawnPipe(), loop: true,
      });
      MMArcade.music.play();
    }
    this.bird.body.setVelocityY(FLAP_VELOCITY);
  }

  spawnPipe() {
    if (this.dead) return;
    const gapY = Phaser.Math.Between(120, H - 120 - GAP_HEIGHT);
    const upper = this.add.rectangle(W + 40, gapY / 2, 60, gapY, 0x9945ff);
    const lower = this.add.rectangle(W + 40, gapY + GAP_HEIGHT + (H - gapY - GAP_HEIGHT) / 2, 60, H - gapY - GAP_HEIGHT, 0x9945ff);
    this.physics.add.existing(upper);
    this.physics.add.existing(lower);
    upper.body.setVelocityX(PIPE_SPEED);
    lower.body.setVelocityX(PIPE_SPEED);
    upper.body.setAllowGravity(false);
    lower.body.setAllowGravity(false);
    this.pipes.add(upper);
    this.pipes.add(lower);

    // Invisible scoring zone in the gap.
    const zone = this.add.rectangle(W + 40, gapY + GAP_HEIGHT / 2, 4, GAP_HEIGHT, 0x000000, 0);
    this.physics.add.existing(zone);
    zone.body.setVelocityX(PIPE_SPEED);
    zone.body.setAllowGravity(false);
    this.scoreZones.add(zone);
  }

  passPipe(_bird, zone) {
    zone.destroy();
    this.score += 1;
    this.scoreText.setText(String(this.score));
  }

  die() {
    if (this.dead) return;
    this.dead = true;
    if (this.pipeTimer) this.pipeTimer.remove();
    this.bird.body.setVelocity(0, 0);
    this.bird.body.setAllowGravity(false);
    this.cameras.main.shake(120, 0.01);
    MMArcade.music.pause();
    this.time.delayedCall(400, () => {
      MMArcade.showGameOver({
        score: this.score,
        onRestart: () => this.scene.restart(),
      });
    });
  }

  update() {
    if (this.dead) return;
    if (this.bird.y > H + 40 || this.bird.y < -40) this.die();
    // Cull off-screen pipes
    this.pipes.getChildren().forEach((p) => { if (p.x < -80) p.destroy(); });
    this.scoreZones.getChildren().forEach((z) => { if (z.x < -80) z.destroy(); });
  }
}

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game-container",
  width: W,
  height: H,
  backgroundColor: "#000000",
  physics: { default: "arcade", arcade: { gravity: { y: GRAVITY } } },
  scene: [FlapScene],
  scale: { mode: Phaser.Scale.NONE },
});
