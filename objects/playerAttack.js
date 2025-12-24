// Атаки игрока
class PlayerAttack extends Attack {
    constructor() {
        super();
    }

    onTouchEntity(obj) {
        if (obj instanceof Enemy) { // столкновение с врагом — убиваем с одного удара
            soundManager.playWorldSound('../sounds/alien-short-sound.mp3', this.pos_x, this.pos_y);
            obj.lifetime -= this.damage;
            this.kill();
        }

        if (!(obj instanceof Bonus) && !(obj instanceof Player) && !(obj instanceof Attack)) {
            this.kill();
        }
    }
}

class FireAttack extends PlayerAttack {
    constructor() {
        super();
        this.spriteName = 'expl1';
        this.speed = 3;
        this.damage = 35;
    }
}

class IceAttack extends PlayerAttack {
    constructor() {
        super();
        this.spriteName = 'expl2';
        this.speed = 1;
        this.damage = 50;
    }
}
