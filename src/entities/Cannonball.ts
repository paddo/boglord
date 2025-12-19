import Phaser from 'phaser'
import { GameScene } from '../scenes/GameScene'

export class Cannonball {
  scene: GameScene
  sprite: Phaser.Physics.Arcade.Sprite
  damage = 30
  speed = 400

  constructor(scene: GameScene, x: number, y: number, facingRight: boolean) {
    this.scene = scene
    this.sprite = scene.physics.add.sprite(x, y, 'bulklord', 'Pirate Muscle Sprite Sheet (Cannonball) 0.ase')
    this.sprite.setScale(2)
    this.sprite.anims.play('cannonball')
    this.sprite.body!.setAllowGravity(false)
    this.sprite.setVelocityX(facingRight ? this.speed : -this.speed)
    this.sprite.setFlipX(!facingRight)

    scene.time.delayedCall(2000, () => this.destroy())
  }

  update() {
    for (const enemy of this.scene.enemyInstances) {
      if (!enemy.sprite.active || !this.sprite.active) continue

      if (Phaser.Geom.Intersects.RectangleToRectangle(
        this.sprite.getBounds(),
        enemy.sprite.getBounds()
      )) {
        enemy.takeDamage(this.damage)
        this.explode()
        return
      }
    }
  }

  explode() {
    this.sprite.setVelocity(0, 0)
    this.sprite.anims.play('explosion')
    this.sprite.once('animationcomplete', () => this.destroy())
  }

  destroy() {
    this.sprite.destroy()
  }
}
