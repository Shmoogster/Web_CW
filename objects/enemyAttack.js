// Атаки врагов
class EnemyAttack extends Attack {
    constructor() {
        super();
    }

    onTouchEntity(obj) {
        if (obj instanceof Player) { // попадание в игрока
            obj.lifetime -= this.damage;
            this.kill();
            soundManager.playWorldSound('../sounds/hit.mp3', this.pos_x, this.pos_y);
        }

        if (!(obj instanceof EnemyAttack) && !(obj instanceof Enemy) && !(obj instanceof Attack)) {
            this.kill();
        }
    }
}

class StrongEnemyAttack extends EnemyAttack {
    constructor() {
        super();
        this.spriteName = 'expl3';
        this.speed = 0.5;
        this.damage = 20;
    }
}