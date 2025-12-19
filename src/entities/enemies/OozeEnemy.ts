import { Enemy } from '../Enemy'
import { GameScene } from '../../scenes/GameScene'

export class OozeEnemy extends Enemy {
  private attackCooldownTimer = 0

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, 'ooze-idle', {
      health: 40,
      damage: 8,
      speed: 50
    })

    this.sprite.setScale(1.5)
    this.createAnimations()
  }

  private createAnimations() {
    if (!this.scene.anims.exists('ooze-idle-anim')) {
      this.scene.anims.create({
        key: 'ooze-idle-anim',
        frames: this.scene.anims.generateFrameNumbers('ooze-idle', { start: 0, end: 3 }),
        frameRate: 6,
        repeat: -1
      })

      this.scene.anims.create({
        key: 'ooze-walk-anim',
        frames: this.scene.anims.generateFrameNumbers('ooze-walk', { start: 0, end: 5 }),
        frameRate: 8,
        repeat: -1
      })

      this.scene.anims.create({
        key: 'ooze-attack-anim',
        frames: this.scene.anims.generateFrameNumbers('ooze-attack', { start: 0, end: 3 }),
        frameRate: 10
      })
    }
  }

  update() {
    if (this.health <= 0) return

    this.attackCooldownTimer = Math.max(0, this.attackCooldownTimer - 1)
    this.hurtCooldown = Math.max(0, this.hurtCooldown - 1)

    const dist = this.getDistanceToPlayer()
    this.facePlayer()

    if (dist < 60 && this.attackCooldownTimer === 0) {
      // Attack
      this.isAttacking = true
      this.attackCooldownTimer = 90
      this.sprite.setVelocityX(0)
      this.sprite.anims.play('ooze-attack-anim', true)

      this.scene.time.delayedCall(400, () => {
        this.isAttacking = false
      })
    } else if (dist < 200) {
      // Chase player
      const dir = this.facingRight ? 1 : -1
      this.sprite.setVelocityX(dir * this.speed)
      if (!this.isAttacking) {
        this.sprite.anims.play('ooze-walk-anim', true)
      }
    } else {
      // Idle
      this.sprite.setVelocityX(0)
      if (!this.isAttacking) {
        this.sprite.anims.play('ooze-idle-anim', true)
      }
    }
  }
}
