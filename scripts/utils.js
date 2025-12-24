let statisticsManager = {

    drawStatistics(){
        ctxState.clearRect(0,0,600,500);
        ctxState.fillText(`Уровень: ${gameManager.level}`, 0,0);
        ctxState.fillText(`Враги на уровне: ${gameManager.entities.filter(entity => entity instanceof Enemy).length}`,0,50);
        ctxState.fillText(`Здоровье: ${gameManager.player.lifetime}`, 0,100);
        ctxState.fillText(`Текущий счёт: ${gameManager.score}`, 0,150);
        statisticsManager.drawAttackCooldown(ctxState, gameManager.player);
        statisticsManager.drawAimDirection(ctx, gameManager.player);
    },

    drawAttackCooldown(ctx, player) {
        if (!player) return;

        // Сохраняем текущие настройки контекста
        ctx.save();

        const now = Date.now();
        const timeSinceLastAttack = now - player.lastAttackTime;
        const cooldownProgress = Math.min(timeSinceLastAttack / player.currentAttackDelay, 1);

        const barWidth = 200;
        const barHeight = 20;
        // Позиция полоски
        const x = 0; // Левый край
        const y = 200; // 200 пикселей от верха

        // Рисуем фон полоски (темно-серый)
        ctx.fillStyle = '#333';
        ctx.fillRect(x, y, barWidth, barHeight);

        // Заполнение в зависимости от готовности
        if (cooldownProgress < 1) {
            // Атака на перезарядке
            ctx.fillStyle = '#ff4444'; // Красный
            ctx.fillRect(x, y, barWidth * cooldownProgress, barHeight);

            // Текст перезарядки
            ctx.fillStyle = '#000000';
            ctx.fillText(`Атака: ${((1 - cooldownProgress) * 100).toFixed(0)}%`, x, y + 30);
        } else {
            // Атака готова
            ctx.fillStyle = '#44ff44'; // Зеленый
            ctx.fillRect(x, y, barWidth, barHeight);

            ctx.fillStyle = '#000000';
            ctx.fillText('Атака готова!', x, y + 30);
        }

        // Рамка
        ctx.strokeStyle = '#fff';
        ctx.strokeRect(x, y, barWidth, barHeight);

        // Восстанавливаем настройки контекста
        ctx.restore();
    },

    drawAimDirection(ctx, player) {
        // Вычисляем центр игрока с учетом смещения камеры
        const playerCenterX = player.pos_x + player.size_x / 2 - mapManager.view.x;
        const playerCenterY = player.pos_y + player.size_y / 2 - mapManager.view.y;

        // Получаем позицию мыши с учетом смещения камеры
        const mouseX = eventsManager.mouse.x - mapManager.view.x;
        const mouseY = eventsManager.mouse.y - mapManager.view.y;

        // Линия прицеливания
        ctx.strokeStyle = '#ffff00';
        ctx.setLineDash([5, 5]); // Пунктирная линия (5px черта, 5px пробел)
        ctx.beginPath();
        ctx.moveTo(playerCenterX, playerCenterY); // Начало линии - игрок
        ctx.lineTo(mouseX, mouseY); // Конец линии - мышь
        ctx.stroke(); // Применяем обводку
        ctx.setLineDash([]);  // Отключаем пунктир для последующих рисований

        // Круг на мыши
        ctx.fillStyle = '#ffff00';
        ctx.beginPath();
        ctx.arc(mouseX, mouseY, 5, 0, Math.PI * 2); // Круг радиусом 5px
        ctx.fill(); // Заливаем круг
    }
}