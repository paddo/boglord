import Phaser from 'phaser'

export class SpeechBubble {
  scene: Phaser.Scene
  target: Phaser.GameObjects.Sprite
  container: Phaser.GameObjects.Container
  background: Phaser.GameObjects.Graphics
  text: Phaser.GameObjects.Text
  isVisible = false
  yOffset = 60

  constructor(scene: Phaser.Scene, target: Phaser.GameObjects.Sprite) {
    this.scene = scene
    this.target = target

    this.background = scene.add.graphics()
    this.text = scene.add.text(0, 0, '', {
      fontSize: '10px',
      color: '#000000',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      wordWrap: { width: 100 }
    })

    this.container = scene.add.container(0, 0, [this.background, this.text])
    this.container.setDepth(100)
    this.container.setVisible(false)
  }

  show(message: string, duration = 2000) {
    this.text.setText(message)

    const padding = 8
    const width = this.text.width + padding * 2
    const height = this.text.height + padding * 2

    this.background.clear()
    this.background.fillStyle(0xffffff, 1)
    this.background.fillRoundedRect(0, 0, width, height, 4)
    this.background.lineStyle(2, 0x000000)
    this.background.strokeRoundedRect(0, 0, width, height, 4)

    // Speech bubble tail
    this.background.fillStyle(0xffffff, 1)
    this.background.fillTriangle(
      width / 2 - 5, height,
      width / 2 + 5, height,
      width / 2, height + 8
    )
    this.background.lineStyle(2, 0x000000)
    this.background.lineBetween(width / 2 - 5, height, width / 2, height + 8)
    this.background.lineBetween(width / 2 + 5, height, width / 2, height + 8)

    this.text.setPosition(padding, padding)

    this.container.setVisible(true)
    this.isVisible = true

    this.scene.time.delayedCall(duration, () => {
      this.hide()
    })
  }

  hide() {
    this.container.setVisible(false)
    this.isVisible = false
  }

  update() {
    if (this.isVisible) {
      this.container.setPosition(
        this.target.x - this.container.width / 2,
        this.target.y - this.yOffset
      )
    }
  }
}
