// Базовый класс для всех атак
class Attack extends Entity {
    constructor() {
        super();
        this.move_x = 0;
        this.move_y = 0;
        this.speed = 3;
        this.damage = 35;
        this.spriteName = '';
    }

    draw(ctx) {
        spriteManager.drawSprite(ctx, this.spriteName, this.pos_x, this.pos_y);
    }

    update() {
        physicManager.update(this);
    }

    onTouchMap(idx) {
        soundManager.playWorldSound('../sounds/ball-hit-map.mp3', this.pos_x, this.pos_y);
        this.kill();
    }

    kill() {
        gameManager.laterKill.push(this);
    }
}