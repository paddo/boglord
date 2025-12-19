import { Enemy } from '../Enemy'
import { GameScene } from '../../scenes/GameScene'

export class ProteinBro extends Enemy {
  private throwCooldown = 0
  private patrolDir = 1

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, 'proteinbro', {
      health: 50,
      damage: 15,
      speed: 60
    })

    this.sprite.setScale(2)
    this.createAnimations()
  }

  private createAnimations() {
    if (!this.scene.anims.exists('proteinbro-idle')) {
      this.scene.anims.create({
        key: 'proteinbro-idle',
        frames: [{ key: 'proteinbro', frame: 0 }],
        frameRate: 1
      })

      this.scene.anims.create({
        key: 'proteinbro-throw',
        frames: [{ key: 'proteinbro', frame: 1 }],
        frameRate: 1
      })
    }
  }

  update() {
    if (this.health <= 0) return

    this.throwCooldown = Math.max(0, this.throwCooldown - 1)
    this.hurtCooldown = Math.max(0, this.hurtCooldown - 1)

    const dist = this.getDistanceToPlayer()
    this.facePlayer()

    if (dist < 300 && dist > 100) {
      // Throw protein shake at player
      if (this.throwCooldown === 0) {
        this.throwShake()
      }
      this.sprite.setVelocityX(0)
      this.sprite.anims.play('proteinbro-throw', true)
    } else if (dist <= 100) {
      // Back away
      const dir = this.facingRight ? -1 : 1
      this.sprite.setVelocityX(dir * this.speed)
      this.sprite.anims.play('proteinbro-idle', true)
    } else {
      // Patrol
      this.patrol()
      this.sprite.anims.play('proteinbro-idle', true)
    }
  }

  private patrol() {
    this.sprite.setVelocityX(this.patrolDir * this.speed)

    if (this.sprite.body!.blocked.left) this.patrolDir = 1
    if (this.sprite.body!.blocked.right) this.patrolDir = -1
  }

  private throwShake() {
    this.throwCooldown = 120
    this.isAttacking = true

    // Create projectile
    const shake = this.scene.physics.add.sprite(
      this.sprite.x,
      this.sprite.y - 10,
      'proteinbro'
    )
    shake.setFrame(1)
    shake.setSize(6, 10)
    shake.setScale(0.5)
    shake.body!.setAllowGravity(false)

    const dirX = this.facingRight ? 1 : -1
    shake.setVelocityX(dirX * 200)

    // Check collision with player
    this.scene.physics.add.overlap(shake, this.scene.player.sprite, () => {
      this.scene.player.takeDamage(this.damage)
      shake.destroy()
    })

    // Destroy after time
    this.scene.time.delayedCall(2000, () => {
      if (shake.active) shake.destroy()
    })

    this.scene.time.delayedCall(300, () => {
      this.isAttacking = false
    })
  }
}
