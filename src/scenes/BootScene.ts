import Phaser from 'phaser'

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene')
  }

  preload() {
    // Load tileset
    this.load.spritesheet('tileset', 'assets/tiles/Tileset.png', {
      frameWidth: 32,
      frameHeight: 32
    })

    // Load parallax background layers
    this.load.image('bg1', 'assets/background/Layers/1.png')
    this.load.image('bg2', 'assets/background/Layers/2.png')
    this.load.image('bg3', 'assets/background/Layers/3.png')
    this.load.image('bg4', 'assets/background/Layers/4.png')
    this.load.image('bg5', 'assets/background/Layers/5.png')

    // Load decoration objects
    this.load.image('bush1', 'assets/objects/Bushes/1.png')
    this.load.image('bush2', 'assets/objects/Bushes/2.png')
    this.load.image('tree1', 'assets/objects/Trees/1.png')
    this.load.image('tree2', 'assets/objects/Trees/2.png')

    // Load Boglord (Drowned sprite)
    this.load.spritesheet('boglord-idle', 'assets/enemies/drowned/Drowned_idle.png', {
      frameWidth: 48, frameHeight: 48
    })
    this.load.spritesheet('boglord-walk', 'assets/enemies/drowned/Drowned_walk.png', {
      frameWidth: 48, frameHeight: 48
    })
    this.load.spritesheet('boglord-attack', 'assets/enemies/drowned/Drowned_attack.png', {
      frameWidth: 48, frameHeight: 48
    })
    this.load.spritesheet('boglord-hurt', 'assets/enemies/drowned/Drowned_hurt.png', {
      frameWidth: 48, frameHeight: 48
    })
    this.load.spritesheet('boglord-death', 'assets/enemies/drowned/Drowned_death.png', {
      frameWidth: 48, frameHeight: 48
    })

    // Load Ooze enemy
    this.load.spritesheet('ooze-idle', 'assets/enemies/ooze/Ooze_idle.png', {
      frameWidth: 48, frameHeight: 48
    })
    this.load.spritesheet('ooze-walk', 'assets/enemies/ooze/Ooze_walk.png', {
      frameWidth: 48, frameHeight: 48
    })
    this.load.spritesheet('ooze-attack', 'assets/enemies/ooze/Ooze_attack.png', {
      frameWidth: 48, frameHeight: 48
    })

    // Load Turtle enemy
    this.load.spritesheet('turtle-idle', 'assets/enemies/turtle/Turtle_idle.png', {
      frameWidth: 48, frameHeight: 48
    })
    this.load.spritesheet('turtle-walk', 'assets/enemies/turtle/Turtle_walk.png', {
      frameWidth: 48, frameHeight: 48
    })
    this.load.spritesheet('turtle-attack', 'assets/enemies/turtle/Turtle_attack.png', {
      frameWidth: 48, frameHeight: 48
    })

    // Load Bulklord (Pirate Muscle)
    this.load.atlas('bulklord', 'assets/bulklord.png', 'assets/bulklord.json')
  }

  create() {
    this.scene.start('GameScene')
  }
}
