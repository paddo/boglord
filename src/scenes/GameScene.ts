import Phaser from 'phaser'
import { GAME_WIDTH, GAME_HEIGHT } from '../utils/constants'
import { Player } from '../entities/Player'
import { OozeEnemy } from '../entities/enemies/OozeEnemy'
import { TurtleEnemy } from '../entities/enemies/TurtleEnemy'
import { Enemy } from '../entities/Enemy'
import { Cannonball } from '../entities/Cannonball'

// Tileset frames (10 cols, 32x32 tiles)
const TILE = {
  GRASS_TOP_LEFT: 0,
  GRASS_TOP: 1,
  GRASS_TOP_RIGHT: 2,
  PLATFORM_LEFT: 3,
  PLATFORM_MID: 4,
  PLATFORM_RIGHT: 5,
  GRASS_LEFT: 10,
  DIRT: 11,
  GRASS_RIGHT: 12
}

export class GameScene extends Phaser.Scene {
  player!: Player
  enemyGroup!: Phaser.GameObjects.Group
  enemyInstances: Enemy[] = []
  cannonballs: Cannonball[] = []
  ground!: Phaser.Physics.Arcade.StaticGroup
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  keys!: {
    W: Phaser.Input.Keyboard.Key
    A: Phaser.Input.Keyboard.Key
    S: Phaser.Input.Keyboard.Key
    D: Phaser.Input.Keyboard.Key
    SPACE: Phaser.Input.Keyboard.Key
    SHIFT: Phaser.Input.Keyboard.Key
    E: Phaser.Input.Keyboard.Key
  }
  bgLayers: Phaser.GameObjects.TileSprite[] = []

  constructor() {
    super('GameScene')
  }

  create() {
    this.createBackground()
    this.createGround()
    this.createDecorations()
    this.createPlayer()
    this.createEnemies()
    this.setupInput()
    this.setupCollisions()

    this.scene.launch('UIScene')

    this.cameras.main.setBounds(0, 0, GAME_WIDTH * 2, GAME_HEIGHT)
    this.physics.world.setBounds(0, 0, GAME_WIDTH * 2, GAME_HEIGHT)
    this.cameras.main.startFollow(this.player.sprite, true, 0.1, 0.1)
  }

  private createBackground() {
    // Parallax layers (back to front)
    const layers = ['bg1', 'bg2', 'bg3', 'bg4', 'bg5']
    layers.forEach((key, i) => {
      const bg = this.add.tileSprite(0, 0, GAME_WIDTH * 2, GAME_HEIGHT, key)
      bg.setOrigin(0, 0)
      bg.setScrollFactor(0)
      bg.setScale(GAME_HEIGHT / 324) // Scale to fit height
      bg.setDepth(-10 + i)
      this.bgLayers.push(bg)
    })
  }

  private createGround() {
    this.ground = this.physics.add.staticGroup()
    const tileSize = 32

    // Ground floor - 2 rows at bottom of screen
    const groundY = GAME_HEIGHT - tileSize
    for (let x = 0; x < GAME_WIDTH * 2; x += tileSize) {
      // Top row with grass
      const topTile = this.ground.create(x + tileSize / 2, groundY - tileSize / 2, 'tileset', TILE.GRASS_TOP)
      topTile.refreshBody()
      // Bottom row dirt (partially off screen)
      const bottomTile = this.ground.create(x + tileSize / 2, groundY + tileSize / 2, 'tileset', TILE.DIRT)
      bottomTile.refreshBody()
    }

    // Floating platforms
    this.createPlatform(200, 320, 5)
    this.createPlatform(500, 260, 4)
    this.createPlatform(900, 320, 6)
    this.createPlatform(1200, 220, 4)
  }

  private createPlatform(x: number, y: number, width: number) {
    const tileSize = 32
    for (let i = 0; i < width; i++) {
      let frame = TILE.GRASS_TOP
      if (i === 0) frame = TILE.GRASS_TOP_LEFT
      else if (i === width - 1) frame = TILE.GRASS_TOP_RIGHT

      const tile = this.ground.create(x + i * tileSize + tileSize / 2, y + tileSize / 2, 'tileset', frame)
      tile.refreshBody()
    }
  }

  private createDecorations() {
    const groundY = GAME_HEIGHT - 32 // Top of ground tiles

    // Bushes - anchor at bottom so they sit on ground
    this.add.image(150, groundY, 'bush1').setOrigin(0.5, 1).setDepth(-1)
    this.add.image(450, groundY, 'bush2').setOrigin(0.5, 1).setDepth(-1)
    this.add.image(750, groundY, 'bush1').setOrigin(0.5, 1).setDepth(-1)
    this.add.image(1050, groundY, 'bush2').setOrigin(0.5, 1).setDepth(-1)

    // Trees - anchor at bottom
    this.add.image(300, groundY, 'tree1').setOrigin(0.5, 1).setDepth(-1).setScale(0.8)
    this.add.image(850, groundY, 'tree2').setOrigin(0.5, 1).setDepth(-1).setScale(0.8)
    this.add.image(1400, groundY, 'tree1').setOrigin(0.5, 1).setDepth(-1).setScale(0.8)
  }

  private createPlayer() {
    this.player = new Player(this, 100, GAME_HEIGHT - 150)
  }

  private createEnemies() {
    this.enemyGroup = this.add.group()
    this.enemyInstances = []

    // Ooze enemies
    new OozeEnemy(this, 400, GAME_HEIGHT - 100)
    new OozeEnemy(this, 800, GAME_HEIGHT - 100)
    new OozeEnemy(this, 1200, GAME_HEIGHT - 100)

    // Turtle enemies
    new TurtleEnemy(this, 600, GAME_HEIGHT - 100)
    new TurtleEnemy(this, 1000, GAME_HEIGHT - 100)
  }

  private setupInput() {
    this.cursors = this.input.keyboard!.createCursorKeys()
    this.keys = {
      W: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      SPACE: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      SHIFT: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      E: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E)
    }
  }

  private setupCollisions() {
    this.physics.add.collider(this.player.sprite, this.ground)
    this.physics.add.collider(this.enemyGroup, this.ground)
  }

  update() {
    this.player.update(this.keys, this.cursors)

    // Parallax scrolling (slower for distant layers)
    const camX = this.cameras.main.scrollX
    this.bgLayers.forEach((bg, i) => {
      bg.tilePositionX = camX * (0.02 + i * 0.04)
    })

    for (const enemy of this.enemyInstances) {
      if (!enemy.sprite.active) continue

      enemy.update()

      if (this.player.isAttacking && this.player.attackHitbox &&
          Phaser.Geom.Intersects.RectangleToRectangle(
            this.player.attackHitbox,
            enemy.sprite.getBounds()
          )) {
        enemy.takeDamage(this.player.damage)
        this.events.emit('enemyHit')
      }

      if (enemy.isAttacking &&
          Phaser.Geom.Intersects.RectangleToRectangle(
            enemy.sprite.getBounds(),
            this.player.sprite.getBounds()
          )) {
        this.player.takeDamage(enemy.damage)
      }
    }

    // Update cannonballs
    this.cannonballs = this.cannonballs.filter(c => c.sprite.active)
    for (const ball of this.cannonballs) {
      ball.update()
    }
  }

  spawnCannonball(x: number, y: number, facingRight: boolean) {
    const ball = new Cannonball(this, x, y, facingRight)
    this.cannonballs.push(ball)
  }

  addEnemy(enemy: Enemy) {
    this.enemyGroup.add(enemy.sprite)
    this.enemyInstances.push(enemy)
  }

  removeEnemy(enemy: Enemy) {
    this.enemyGroup.remove(enemy.sprite, true, true)
    const idx = this.enemyInstances.indexOf(enemy)
    if (idx !== -1) this.enemyInstances.splice(idx, 1)
  }
}
