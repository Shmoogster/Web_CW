class Enemy extends Entity{
    constructor() {
        super();
        this.maxlifetime=100
        this.lifetime = 100;
        this.move_x = 0;// обязательно
        this.move_y = 0;// обязательно
        this.speed = 1;
        this.damage = 10; // базовый урон
        this.spriteName = '';
        this.scoreValue = 50; // базовые очки за убийство


        // Параметры для стрельбы
        this.fireRange = 300; // дистанция стрельбы в пикселях
        this.fireRate = 2000; // задержка между выстрелами (мс)
        this.lastFireTime = 0; // время последнего выстрела
    }

    draw(ctx){
        spriteManager.drawSprite(ctx, this.spriteName, this.pos_x, this.pos_y);
        spriteManager.drawHealthBar(ctx,this);
    }

    update(){
        if(this.lifetime <= 0){ // Враг умер
            this.kill();
            return;
        }

        this.move_x = 0;
        this.move_y = 0;

        // Если игрок в зоне видимости врага, то враг начинает идти в его сторону
        let radius = ((gameManager.player.pos_x/32 - this.pos_x/32)**2 + (gameManager.player.pos_y/32 - this.pos_y/32)**2)**0.5;
        if(radius <= mapManager.mapSize.x){
            this.chasePlayer();
            const distanceToPlayer = Math.sqrt(
                (gameManager.player.pos_x - this.pos_x) ** 2 +
                (gameManager.player.pos_y - this.pos_y) ** 2
            );

            if (distanceToPlayer <= this.fireRange) {
                this.fire();
            }
        } else {   // Если враг не видит игрока, то он просто шагает на рандомную клетку
            this.randomMove();
        }
        physicManager.update(this);
    }

    chasePlayer() {
        if(Math.abs(gameManager.player.pos_x - this.pos_x) > Math.abs(gameManager.player.pos_y - this.pos_y)){
            if(gameManager.player.pos_x > this.pos_x){
                this.move_x = 1;
            } else if(gameManager.player.pos_x < this.pos_x){
                this.move_x = -1;
            } else {
                this.move_x = 0;
            }
        } else {
            if(gameManager.player.pos_y > this.pos_y){
                this.move_y = 1;
            } else if((gameManager.player.pos_y < this.pos_y)){
                this.move_y = -1;
            } else{
                this.move_y = 0;
            }
        }
    }

    randomMove() {
        if (Math.floor(Math.random() * 2) === 0){
            if(Math.floor(Math.random() * 2) === 0) this.move_x = -1;
            else this.move_x = 1;
        } else {
            if(Math.floor(Math.random() * 2) === 0) this.move_y = 1;
            else this.move_y = -1;
        }
    }

    onTouchEntity(obj){
        if(obj.name === 'player'){ // враг наносит урон при касании игрока
            obj.lifetime = obj.lifetime >= this.damage ? obj.lifetime - this.damage : 0;
            soundManager.playWorldSound('../sounds/enemyBeatsPlayer.mp3', this.pos_x, this.pos_y);
        }
    }

    kill(){
        gameManager.laterKill.push(this);
        gameManager.enemiesKill++;
        gameManager.score += this.scoreValue;
    }

    fire() {
        const now = Date.now();
        if (now - this.lastFireTime < this.fireRate) {
            return; // Еще не прошло достаточно времени для следующего выстрела
        }

        // Создаем снаряд врага
        let projectile = new StrongEnemyAttack();
        projectile.size_x = 16;
        projectile.size_y = 16;
        projectile.name = "enemyAttack" + (++gameManager.fireNum);

        // Центр врага
        const enemyCenterX = this.pos_x + this.size_x / 2;
        const enemyCenterY = this.pos_y + this.size_y / 2;

        // Центр игрока
        const playerCenterX = gameManager.player.pos_x + gameManager.player.size_x / 2;
        const playerCenterY = gameManager.player.pos_y + gameManager.player.size_y / 2;

        // Вычисляем направление к игроку
        const dx = playerCenterX - enemyCenterX;
        const dy = playerCenterY - enemyCenterY;

        // Нормализуем вектор направления
        const length = Math.sqrt(dx * dx + dy * dy);
        if (length === 0) return;

        projectile.move_x = dx / length;
        projectile.move_y = dy / length;

        // Позиция снаряда - перед врагом в направлении игрока
        const offset = 20; // Отступ от врага
        projectile.pos_x = enemyCenterX + projectile.move_x * offset - projectile.size_x / 2;
        projectile.pos_y = enemyCenterY + projectile.move_y * offset - projectile.size_y / 2;

        gameManager.entities.push(projectile);
        this.lastFireTime = now;

        // Звук выстрела
       // soundManager.playWorldSound('../sounds/enemyShoot.mp3', this.pos_x, this.pos_y);
    }
}

class AlienEnemy extends Enemy{
    constructor() {
        super();
        this.maxlifetime=150
        this.lifetime = 150;
        this.damage = 20;
        this.spriteName = 'alien';
        this.scoreValue = 70;
    }

    draw(ctx){
        const spriteName=animationManager.getDirectionalSpriteName(this,this.spriteName)
        spriteManager.drawSprite(ctx, spriteName, this.pos_x, this.pos_y);
        spriteManager.drawHealthBar(ctx,this);
    }
}
