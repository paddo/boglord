import { Enemy } from '../Enemy'
import { GameScene } from '../../scenes/GameScene'

export class TurtleEnemy extends Enemy {
  private attackCooldownTimer = 0
  private patrolDir = 1

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, 'turtle-idle', {
      health: 60,
      damage: 12,
      speed: 35
    })

    this.sprite.setScale(1.5)
    this.createAnimations()
  }

  private createAnimations() {
    if (!this.scene.anims.exists('turtle-idle-anim')) {
      this.scene.anims.create({
        key: 'turtle-idle-anim',
        frames: this.scene.anims.generateFrameNumbers('turtle-idle', { start: 0, end: 3 }),
        frameRate: 4,
        repeat: -1
      })

      this.scene.anims.create({
        key: 'turtle-walk-anim',
        frames: this.scene.anims.generateFrameNumbers('turtle-walk', { start: 0, end: 5 }),
        frameRate: 6,
        repeat: -1
      })

      this.scene.anims.create({
        key: 'turtle-attack-anim',
        frames: this.scene.anims.generateFrameNumbers('turtle-attack', { start: 0, end: 3 }),
        frameRate: 8
      })
    }
  }

  update() {
    if (this.health <= 0) return

    this.attackCooldownTimer = Math.max(0, this.attackCooldownTimer - 1)
    this.hurtCooldown = Math.max(0, this.hurtCooldown - 1)

    const dist = this.getDistanceToPlayer()

    if (dist < 50 && this.attackCooldownTimer === 0) {
      // Attack
      this.facePlayer()
      this.isAttacking = true
      this.attackCooldownTimer = 120
      this.sprite.setVelocityX(0)
      this.sprite.anims.play('turtle-attack-anim', true)

      this.scene.time.delayedCall(500, () => {
        this.isAttacking = false
      })
    } else if (dist < 150) {
      // Chase player slowly
      this.facePlayer()
      const dir = this.facingRight ? 1 : -1
      this.sprite.setVelocityX(dir * this.speed)
      if (!this.isAttacking) {
        this.sprite.anims.play('turtle-walk-anim', true)
      }
    } else {
      // Patrol
      this.sprite.setVelocityX(this.patrolDir * this.speed * 0.5)
      this.sprite.setFlipX(this.patrolDir < 0)

      if (this.sprite.body!.blocked.left) this.patrolDir = 1
      if (this.sprite.body!.blocked.right) this.patrolDir = -1

      if (!this.isAttacking) {
        this.sprite.anims.play('turtle-walk-anim', true)
      }
    }
  }
}
