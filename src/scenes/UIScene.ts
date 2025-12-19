import Phaser from 'phaser'
import { PLAYER_MAX_HEALTH, COLORS } from '../utils/constants'
import { GameScene } from './GameScene'

export class UIScene extends Phaser.Scene {
  healthBar!: Phaser.GameObjects.Graphics
  healthText!: Phaser.GameObjects.Text
  formText!: Phaser.GameObjects.Text

  constructor() {
    super('UIScene')
  }

  create() {
    this.healthBar = this.add.graphics()
    this.drawHealthBar(PLAYER_MAX_HEALTH)

    this.healthText = this.add.text(20, 12, 'HP', {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: 'monospace'
    })

    this.formText = this.add.text(20, 45, 'BOGLORD', {
      fontSize: '16px',
      color: '#4a7c59',
      fontFamily: 'monospace',
      fontStyle: 'bold'
    })

    const gameScene = this.scene.get('GameScene') as GameScene

    gameScene.events.on('healthChanged', (health: number) => {
      this.drawHealthBar(health)
    })

    gameScene.events.on('formChanged', (isBulk: boolean) => {
      this.formText.setText(isBulk ? 'BULKLORD' : 'BOGLORD')
      this.formText.setColor(isBulk ? '#c9a227' : '#4a7c59')
    })

    gameScene.events.on('playerDied', () => {
      this.showGameOver()
    })
  }

  private drawHealthBar(health: number) {
    this.healthBar.clear()

    // Background
    this.healthBar.fillStyle(COLORS.healthBg)
    this.healthBar.fillRect(50, 10, 200, 20)

    // Health
    const healthWidth = (health / PLAYER_MAX_HEALTH) * 196
    this.healthBar.fillStyle(COLORS.health)
    this.healthBar.fillRect(52, 12, healthWidth, 16)

    // Border
    this.healthBar.lineStyle(2, 0xffffff)
    this.healthBar.strokeRect(50, 10, 200, 20)
  }

  private showGameOver() {
    this.add.rectangle(400, 225, 300, 150, 0x000000, 0.8)

    this.add.text(400, 200, 'GAME OVER', {
      fontSize: '32px',
      color: '#e63946',
      fontFamily: 'monospace',
      fontStyle: 'bold'
    }).setOrigin(0.5)

    this.add.text(400, 250, 'Press R to restart', {
      fontSize: '16px',
      color: '#ffffff',
      fontFamily: 'monospace'
    }).setOrigin(0.5)

    this.input.keyboard!.once('keydown-R', () => {
      this.scene.stop('UIScene')
      this.scene.stop('GameScene')
      this.scene.start('GameScene')
    })
  }
}
