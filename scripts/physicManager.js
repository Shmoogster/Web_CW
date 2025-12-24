let physicManager = {
    update: function (obj){

        if(obj.move_x === 0 && obj.move_y === 0) // Объект не движется
            return 'stop';

        let newX = obj.pos_x + Math.floor(obj.move_x * obj.speed * 8);//Расчет новой позиции:
        let newY = obj.pos_y + Math.floor(obj.move_y * obj.speed * 8);
        let brs= mapManager.getObstacleIds(); //barriers препятствия
        let ts = mapManager.getTilesetIdx(newX + obj.size_x / 2, newY + obj.size_y / 2);//получает тип тайла в центре объекта

        
        if((brs.includes(ts) || ts === null) && obj.onTouchMap){ 
            obj.onTouchMap(ts);
            return "break"
        }

        let e = this.entityAtXY(obj, newX, newY);// сообщает с кем произойдет столкновение,
        // если объект будет находиться в координатах (newX, newY).
        if(e !== null && obj.onTouchEntity){ // Есть столкновение c объектом
            obj.onTouchEntity(e);
            if(e instanceof Bonus){ // Становимся на место съеденного бонуса(уничтожаем бонус)
                e = null;
            }
        }

        if (this.canMove(obj, e, ts, brs)) {
            obj.pos_x = newX;
            obj.pos_y = newY;
        } else {
            return 'break';
        }
        return 'move';
    },

    canMove(obj, e, ts, brs) {
        // Если объект — атака, разрешаем ей проходить сквозь препятствия тайлсета
        if (typeof Attack !== 'undefined' && obj instanceof Attack) {
            return true;
        }

        // Базовое условие - нет препятствий на карте
        if (brs.includes(ts) || ts === null) {
            return false;
        }
        console.log(e)
        // Если нет столкновения с другими объектами - можно двигаться
        if (e === null) {
            return true;
        }

        // Правила разрешенных столкновений
        const collisionRules = [
            () => e instanceof Player && obj instanceof PlayerAttack,
            () => e instanceof PlayerAttack && obj instanceof PlayerAttack,
            () => e instanceof PlayerAttack && obj instanceof Player,
            () => e instanceof Enemy && obj instanceof EnemyAttack,
            () => e instanceof Attack && obj instanceof Attack,
        ];
        return collisionRules.some(rule => rule());
    },

    entityAtXY(obj, x, y){
        for(let i = 0; i < gameManager.entities.length; i++){
            let e = gameManager.entities[i];
            if(e.name !== obj.name){ // Исключаем проверку самого себя
                // Проверяем пересечение прямоугольников
                //Деление на 2 добавлено чтобы враги не атаковали через стену
                if(x < e.pos_x + e.size_x &&
                    x + obj.size_x > e.pos_x &&
                    y < e.pos_y + e.size_y &&
                    y + obj.size_y > e.pos_y){
                    return e;
                }
            }
        }
        return null;
    }

}