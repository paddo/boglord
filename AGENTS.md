# Boglord

PhaserJS beat 'em up game with transformation mechanic.

## Stack
- Phaser 3 (game framework)
- TypeScript
- Vite (bundler)
- Bun (package manager)

## Dev
```bash
bun install
bun run dev
```

## Structure
- `src/scenes/` - Phaser scenes (Boot, Game, UI)
- `src/entities/` - Player, enemies, projectiles
- `src/components/` - UI components (SpeechBubble)
- `src/utils/` - Constants and helpers
- `public/assets/` - Sprites, tiles, backgrounds

## Controls
- **WASD/Arrows** - Move/Jump
- **Space** - Melee attack
- **Shift** - Transform (Boglord ↔ Bulklord)
- **E** - Ranged attack (Bulklord only)

## Characters
- **Boglord** - Fast swamp creature (Drowned sprite)
- **Bulklord** - Slow powerhouse with bazooka (Pirate Muscle sprite)
