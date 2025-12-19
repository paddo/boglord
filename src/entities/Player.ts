import Phaser from 'phaser'
import { BOGLORD, BULKLORD, PLAYER_MAX_HEALTH, QUOTES } from '../utils/constants'
import { SpeechBubble } from '../components/SpeechBubble'
import { GameScene } from '../scenes/GameScene'

type PlayerState = 'idle' | 'walk' | 'attack' | 'hurt'

export class Player {
  scene: GameScene
  sprite: Phaser.Physics.Arcade.Sprite
  isBulk = false
  health = PLAYER_MAX_HEALTH
  state: PlayerState = 'idle'
  isAttacking = false
  attackHitbox: Phaser.Geom.Rectangle | null = null
  damage = BOGLORD.damage
  facingRight = true
  speechBubble: SpeechBubble

  private attackCooldown = 0
  private hurtCooldown = 0
  private canTransform = true
  private shootCooldown = 0

  constructor(scene: GameScene, x: number, y: number) {
    this.scene = scene
    this.sprite = scene.physics.add.sprite(x, y, 'boglord-idle')
    this.sprite.setScale(1.5)
    this.sprite.setCollideWorldBounds(true)
    this.sprite.body!.setSize(16, 36)
    this.sprite.body!.setOffset(16, 12)

    this.createAnimations()
    this.speechBubble = new SpeechBubble(scene, this.sprite)
  }

  private createAnimations() {
    // Boglord animations (using separate spritesheets)
    this.scene.anims.create({
      key: 'boglord-idle',
      frames: this.scene.anims.generateFrameNumbers('boglord-idle', { start: 0, end: 3 }),
      frameRate: 6,
      repeat: -1
    })

    this.scene.anims.create({
      key: 'boglord-walk',
      frames: this.scene.anims.generateFrameNumbers('boglord-walk', { start: 0, end: 5 }),
      frameRate: 10,
      repeat: -1
    })

    this.scene.anims.create({
      key: 'boglord-attack',
      frames: this.scene.anims.generateFrameNumbers('boglord-attack', { start: 0, end: 3 }),
      frameRate: 12
    })

    this.scene.anims.create({
      key: 'boglord-hurt',
      frames: this.scene.anims.generateFrameNumbers('boglord-hurt', { start: 0, end: 1 }),
      frameRate: 10
    })

    // Bulklord animations (Pirate Muscle atlas)
    this.scene.anims.create({
      key: 'bulklord-idle',
      frames: this.getBulklordFrames('Idle', 4),
      frameRate: 6,
      repeat: -1
    })

    this.scene.anims.create({
      key: 'bulklord-walk',
      frames: this.getBulklordFrames('Movement', 6),
      frameRate: 8,
      repeat: -1
    })

    this.scene.anims.create({
      key: 'bulklord-attack',
      frames: this.getBulklordFrames('Attack', 6),
      frameRate: 10
    })

    this.scene.anims.create({
      key: 'bulklord-hurt',
      frames: this.getBulklordFrames('Damage', 3),
      frameRate: 10
    })

    this.scene.anims.create({
      key: 'bulklord-aim',
      frames: this.getBulklordFrames('Take Aim', 4),
      frameRate: 12
    })

    this.scene.anims.create({
      key: 'bulklord-shoot',
      frames: this.getBulklordFrames('Shoot', 6),
      frameRate: 14
    })

    this.scene.anims.create({
      key: 'cannonball',
      frames: this.getBulklordFrames('Cannonball', 4),
      frameRate: 8,
      repeat: -1
    })

    this.scene.anims.create({
      key: 'explosion',
      frames: this.getBulklordFrames('Explosion', 6),
      frameRate: 12
    })
  }

  private getBulklordFrames(anim: string, count: number) {
    const frames = []
    for (let i = 0; i < count; i++) {
      frames.push({ key: 'bulklord', frame: `Pirate Muscle Sprite Sheet (${anim}) ${i}.ase` })
    }
    return frames
  }

  private updateHitboxOffset() {
    if (this.isBulk) {
      // 128px frame, 24px hitbox
      const offsetX = this.facingRight ? 44 : 60
      this.sprite.body!.setOffset(offsetX, 16)
    } else {
      // 48px frame, 16px hitbox
      const offsetX = this.facingRight ? 20 : 12
      this.sprite.body!.setOffset(offsetX, 12)
    }
  }

  update(keys: GameScene['keys'], cursors: Phaser.Types.Input.Keyboard.CursorKeys) {
    if (this.health <= 0) return

    this.attackCooldown = Math.max(0, this.attackCooldown - 1)
    this.hurtCooldown = Math.max(0, this.hurtCooldown - 1)
    this.shootCooldown = Math.max(0, this.shootCooldown - 1)

    const stats = this.isBulk ? BULKLORD : BOGLORD
    const prefix = this.isBulk ? 'bulklord' : 'boglord'

    // Movement
    const left = keys.A.isDown || cursors.left.isDown
    const right = keys.D.isDown || cursors.right.isDown
    const jump = keys.W.isDown || cursors.up.isDown

    if (!this.isAttacking) {
      if (left) {
        this.sprite.setVelocityX(-stats.speed)
        this.facingRight = false
        this.sprite.setFlipX(this.isBulk ? true : false)
        this.updateHitboxOffset()
        this.state = 'walk'
      } else if (right) {
        this.sprite.setVelocityX(stats.speed)
        this.facingRight = true
        this.sprite.setFlipX(this.isBulk ? false : true)
        this.updateHitboxOffset()
        this.state = 'walk'
      } else {
        this.sprite.setVelocityX(0)
        this.state = 'idle'
      }

      if (jump && this.sprite.body!.blocked.down) {
        this.sprite.setVelocityY(-400)
      }
    }

    // Attack
    if (Phaser.Input.Keyboard.JustDown(keys.SPACE) && this.attackCooldown === 0) {
      this.attack()
    }

    // Transform
    if (Phaser.Input.Keyboard.JustDown(keys.SHIFT) && this.canTransform) {
      this.transform()
    }

    // Ranged attack (Bulklord only)
    if (Phaser.Input.Keyboard.JustDown(keys.E) && this.isBulk && this.shootCooldown === 0) {
      this.shootCannonball()
    }

    // Update animation
    if (this.hurtCooldown > 0) {
      this.sprite.setAlpha(Math.sin(Date.now() / 50) > 0 ? 1 : 0.5)
    } else {
      this.sprite.setAlpha(1)
    }

    if (!this.isAttacking) {
      this.sprite.anims.play(`${prefix}-${this.state}`, true)
    }

    // Update hitbox position
    if (this.attackHitbox) {
      const offsetX = this.facingRight ? stats.width : -40
      this.attackHitbox.x = this.sprite.x + offsetX
      this.attackHitbox.y = this.sprite.y - stats.height / 2
    }

    this.speechBubble.update()
  }

  private attack() {
    const stats = this.isBulk ? BULKLORD : BOGLORD
    const prefix = this.isBulk ? 'bulklord' : 'boglord'

    this.isAttacking = true
    this.attackCooldown = 30
    this.damage = stats.damage

    this.sprite.anims.play(`${prefix}-attack`)

    // Create hitbox
    const offsetX = this.facingRight ? stats.width : -40
    this.attackHitbox = new Phaser.Geom.Rectangle(
      this.sprite.x + offsetX,
      this.sprite.y - stats.height / 2,
      40,
      stats.height
    )

    this.scene.time.delayedCall(300, () => {
      this.isAttacking = false
      this.attackHitbox = null
    })
  }

  private shootCannonball() {
    this.isAttacking = true
    this.shootCooldown = 60
    this.sprite.setVelocityX(0)

    this.sprite.anims.play('bulklord-aim')
    this.sprite.once('animationcomplete', () => {
      this.sprite.anims.play('bulklord-shoot')

      const offsetX = this.facingRight ? 80 : -80
      this.scene.spawnCannonball(this.sprite.x + offsetX, this.sprite.y - 20, this.facingRight)

      this.sprite.once('animationcomplete', () => {
        this.isAttacking = false
      })
    })
  }

  private transform() {
    this.isBulk = !this.isBulk
    this.canTransform = false

    const stats = this.isBulk ? BULKLORD : BOGLORD

    if (this.isBulk) {
      this.sprite.setTexture('bulklord', 'Pirate Muscle Sprite Sheet (Idle) 0.ase')
      this.sprite.setScale(2)
      this.sprite.body!.setSize(24, 48)
      this.sprite.setFlipX(!this.facingRight)
      this.speechBubble.yOffset = 120
    } else {
      this.sprite.setTexture('boglord-idle', 0)
      this.sprite.setScale(1.5)
      this.sprite.body!.setSize(16, 36)
      this.sprite.setFlipX(this.facingRight)
      this.speechBubble.yOffset = 50
    }
    this.updateHitboxOffset()

    this.damage = stats.damage

    const quote = Phaser.Math.RND.pick(QUOTES.transform)
    this.speechBubble.show(quote)

    this.scene.events.emit('formChanged', this.isBulk)

    this.scene.time.delayedCall(1000, () => {
      this.canTransform = true
    })
  }

  takeDamage(amount: number) {
    if (this.hurtCooldown > 0) return

    this.health = Math.max(0, this.health - amount)
    this.hurtCooldown = 60
    this.scene.events.emit('healthChanged', this.health)

    // Knockback
    const knockDir = this.facingRight ? -1 : 1
    this.sprite.setVelocityX(knockDir * 200)

    const prefix = this.isBulk ? 'bulklord' : 'boglord'
    this.sprite.anims.play(`${prefix}-hurt`)

    if (this.health <= 30 && this.health > 0) {
      const quote = Phaser.Math.RND.pick(QUOTES.lowHealth)
      this.speechBubble.show(quote)
    } else if (this.health > 0) {
      const quote = Phaser.Math.RND.pick(QUOTES.damage)
      this.speechBubble.show(quote)
    }

    if (this.health <= 0) {
      this.die()
    }
  }

  private die() {
    this.sprite.setTint(0xff0000)
    this.sprite.setVelocity(0, -200)
    this.scene.events.emit('playerDied')
  }
}
