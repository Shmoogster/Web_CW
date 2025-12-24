class Player extends Entity{
    constructor() {
        super();
        this.speed = 2;
        this.move_x = 0;
        this.move_y = 0;
        this.lifetime = 100;

        this.currentAttack = 1; //1- fire 2- ice
        this.lastAttackTime = 0;
        this.attackDelays = { 1: 500, 2: 1000 }; // Задержки для разных атак
        this.currentAttackDelay = this.attackDelays[1]; // Текущая задержка
    }

    draw(ctx){
        const spriteName = animationManager.getDirectionalSpriteName(this, 'robot');
        spriteManager.drawSprite(ctx, spriteName, this.pos_x, this.pos_y);
    }

    update(){
        if(this.lifetime <= 0) { // Игрок умер
            this.kill();
        }
        physicManager.update(this);
    }

    onTouchEntity(obj){//
        if (obj instanceof Bonus){ // Столкновение с бонусом
            this.lifetime += obj.healAmount;
            gameManager.score += obj.scoreValue;
            soundManager.playWorldSound('../sounds/eat.mp3', this.pos_x, this.pos_y);
            obj.kill();
        }
        //
        // if (obj instanceof Enemy){ // Столкновение с врагом
        // }
    }

    kill(){
        gameManager.laterKill.push(this);
    }

    fire(){

        const now = Date.now();
        if (now - this.lastAttackTime < this.currentAttackDelay) {
            return;
        }
        this.currentAttackDelay = this.attackDelays[this.currentAttack];
        let t;
        if (this.currentAttack === 1) {
            t = new FireAttack();
        } else {
            t = new IceAttack();
        }

        //let t = new PlayerAttack();
        t.size_x = 32;
        t.size_y = 32;
        t.name = "playerAttack" + (++gameManager.fireNum);

        // Получаем позицию игрока в центре
        const playerCenterX = this.pos_x + this.size_x / 2;
        const playerCenterY = this.pos_y + this.size_y / 2;

        // Получаем позицию мыши
        const mouseX = eventsManager.mouse.x;
        const mouseY = eventsManager.mouse.y;

        // Вычисляем направление от игрока к мыши
        const dx = mouseX - playerCenterX;
        const dy = mouseY - playerCenterY;

        // Нормализуем вектор направления
        const length = Math.sqrt(dx * dx + dy * dy);
        if (length === 0) return; // Мышь точно на игроке

        t.move_x = dx / length;
        t.move_y = dy / length;

        // Позиция атаки - перед игроком в направлении мыши
        const offset = 0; // Отступ от игрока
        t.pos_x = playerCenterX + t.move_x * offset - t.size_x / 2;
        t.pos_y = playerCenterY + t.move_y * offset - t.size_y / 2;

        gameManager.entities.push(t);
        this.lastAttackTime = now;

        // // Обновляем направление спрайта игрока
        // if (Math.abs(t.move_x) > Math.abs(t.move_y)){
        //     this.direction = t.move_x > 0 ? 'right' : 'left';
        // } else {
        //     this.direction = t.move_y > 0 ? 'down' : 'up';
        // }
    }
    swapAttack(){
        soundManager.playWorldSound('../sounds/reload.mp3',this.pos_x,this.pos_y);
        this.currentAttack = (this.currentAttack % 2) + 1;
        this.currentAttackDelay = this.attackDelays[this.currentAttack];
    }
}