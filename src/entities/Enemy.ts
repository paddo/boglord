import Phaser from 'phaser'
import { GameScene } from '../scenes/GameScene'

export abstract class Enemy {
  scene: GameScene
  sprite: Phaser.Physics.Arcade.Sprite
  health: number
  maxHealth: number
  damage: number
  speed: number
  isAttacking = false
  facingRight = false

  protected attackCooldown = 0
  protected hurtCooldown = 0

  constructor(
    scene: GameScene,
    x: number,
    y: number,
    texture: string,
    config: { health: number; damage: number; speed: number }
  ) {
    this.scene = scene
    this.sprite = scene.physics.add.sprite(x, y, texture)
    this.sprite.setCollideWorldBounds(true)

    this.health = config.health
    this.maxHealth = config.health
    this.damage = config.damage
    this.speed = config.speed

    scene.addEnemy(this)
  }

  abstract update(): void

  takeDamage(amount: number) {
    if (this.hurtCooldown > 0) return

    this.health -= amount
    this.hurtCooldown = 30

    this.sprite.setTint(0xff0000)
    this.scene.time.delayedCall(100, () => {
      this.sprite.clearTint()
    })

    // Knockback
    const knockDir = this.facingRight ? 1 : -1
    this.sprite.setVelocityX(knockDir * 150)

    if (this.health <= 0) {
      this.die()
    }
  }

  protected die() {
    this.sprite.setTint(0x666666)
    this.sprite.setVelocity(0, -150)

    this.scene.time.delayedCall(500, () => {
      this.scene.removeEnemy(this)
    })
  }

  protected getDistanceToPlayer(): number {
    return Phaser.Math.Distance.Between(
      this.sprite.x,
      this.sprite.y,
      this.scene.player.sprite.x,
      this.scene.player.sprite.y
    )
  }

  protected facePlayer() {
    this.facingRight = this.scene.player.sprite.x > this.sprite.x
    this.sprite.setFlipX(!this.facingRight)
  }
}
