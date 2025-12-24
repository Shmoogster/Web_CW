let spriteManager = {
    image: new Image(),
    sprites: new Array(),
    imgLoadCount: 0,
    imgLoaded: false,
    jsonLoaded: false,

    async loadSprites(path) {
        try {
            const response = await fetch(path);
            if (!response.ok) {
                throw new Error(`Failed to load sprites JSON: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            spriteManager.jsonLoaded = true;
            const pics = data.tiles;

            // Загружаем все изображения параллельно
            const imageLoadPromises = pics.map(sprite => {
                return new Promise((resolve, reject) => {
                    const img = new Image();
                    img.src = '../map/' + sprite.image;
                    img.onload = () => {
                        spriteManager.imgLoadCount++;

                        // Извлекаем имя файла из пути к изображению
                        const imagePath = sprite.image;
                        const name = imagePath.split('/').pop().split('.')[0];

                        const obj = {
                            img: img,
                            id: sprite.id,
                            name: name // Используем имя файла
                        };
                        spriteManager.sprites.push(obj);
                        resolve();
                    };
                    img.onerror = () => {
                        console.error('Failed to load image:', sprite.image);
                        resolve(); // Продолжаем даже если одна картинка не загрузилась
                    };
                });
            });

            await Promise.all(imageLoadPromises);

            if (spriteManager.imgLoadCount === pics.length) {
                spriteManager.imgLoaded = true;
            }

        } catch (error) {
            console.error('Error loading sprites:', error);
            throw error;
        }
    },

    drawSprite(ctx, name, x, y) {
        if (!spriteManager.imgLoaded || !spriteManager.jsonLoaded) {
            setTimeout(function() {
                spriteManager.drawSprite(ctx, name, x, y);
            }, 100);
            return;
        }

        let sprite = this.sprites.find(elem => elem.name === name);
        if (!sprite) {
            console.log('Спрайта с таким именем не существует:', name);
            console.log('Доступные спрайты:', this.sprites.map(s => s.name));
            return;
        }

        if (!mapManager.isVisible(x, y, 32, 32)) {
            return;
        }

        x -= mapManager.view.x;
        y -= mapManager.view.y;
        ctx.drawImage(sprite.img, x, y);
    },

    drawHealthBar(ctx,obj){
        const barWidth = obj.size_x;
        const barHeight = 4;
        const x = obj.pos_x - mapManager.view.x;
        const y = obj.pos_y - mapManager.view.y - 8; // Над головой

        // Фон полоски
        ctx.fillStyle = '#333';
        ctx.fillRect(x, y, barWidth, barHeight);

        // HP
        const healthPercent = obj.lifetime / obj.maxlifetime;
        ctx.fillStyle = healthPercent > 0.5 ? '#44ff44' :
            healthPercent > 0.2 ? '#ffaa00' : '#ff4444';
        ctx.fillRect(x, y, barWidth * healthPercent, barHeight);

        // Рамка
        ctx.strokeStyle = '#fff';
        ctx.strokeRect(x, y, barWidth, barHeight);
    }
};