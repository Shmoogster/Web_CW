class Bonus extends Entity{
    constructor() {
        super();
        this.healAmount = 0;
        this.scoreValue = 0;
        this.spriteName = '';
    }
    draw(ctx){
        spriteManager.drawSprite(ctx, `${this.spriteName}`, this.pos_x, this.pos_y);
    }

    kill(){
        gameManager.laterKill.push(this);
    }

    update(){
    }

}

class BreadBonus extends Bonus{
    constructor() {
        super();
        this.healAmount = 50;
        this.scoreValue = 25;
        this.spriteName = 'bread';
    }
}

