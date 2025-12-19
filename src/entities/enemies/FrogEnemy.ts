import { Enemy } from '../Enemy'
import { GameScene } from '../../scenes/GameScene'

export class FrogEnemy extends Enemy {
  private jumpCooldown = 0
  private state: 'idle' | 'jumping' = 'idle'

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, 'frog', {
      health: 30,
      damage: 10,
      speed: 150
    })

    this.sprite.setScale(2)
    this.createAnimations()
  }

  private createAnimations() {
    if (!this.scene.anims.exists('frog-idle')) {
      this.scene.anims.create({
        key: 'frog-idle',
        frames: [{ key: 'frog', frame: 0 }],
        frameRate: 1
      })

      this.scene.anims.create({
        key: 'frog-jumping',
        frames: [{ key: 'frog', frame: 1 }],
        frameRate: 1
      })
    }
  }

  update() {
    if (this.health <= 0) return

    this.jumpCooldown = Math.max(0, this.jumpCooldown - 1)
    this.hurtCooldown = Math.max(0, this.hurtCooldown - 1)

    const dist = this.getDistanceToPlayer()
    this.facePlayer()

    // Jump toward player if close enough and on ground
    if (dist < 200 && this.jumpCooldown === 0 && this.sprite.body!.blocked.down) {
      this.jump()
    }

    // Update animation
    if (this.sprite.body!.blocked.down) {
      this.state = 'idle'
      this.isAttacking = false
    } else {
      this.state = 'jumping'
      this.isAttacking = true
    }

    this.sprite.anims.play(`frog-${this.state}`, true)
  }

  private jump() {
    this.jumpCooldown = 90

    const dirX = this.facingRight ? 1 : -1
    this.sprite.setVelocity(dirX * this.speed, -300)
  }
}
