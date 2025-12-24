let mapManager = {
    tSet: null, // тайлсэт
    lastLayerData: null, // Данные последнего тайлового слоя (для коллизий)
    mapData: null, // Загруженные данные карты в формате JSON
    tLayer: null, // Временное хранение текущего обрабатываемого слоя
    xCount: 0, // ширина в блоках
    yCount: 0, // высота в блоках
    tSize: {x: 32, y: 32}, // размер блока
    mapSize: {x: 0, y: 0}, // размер карты в пикселях
    tilesets: new Array(), // описание каждого блока карты
    imgLoadCount: 0, // Число загруженных изображений
    imgLoaded: false, // Флаг полной загрузки всех изображений
    jsonLoaded: false, // json описание загружено
    view: {
        x:0,
        y: 0,
        w: 640,
        h: 640,
    },
    pics: [],

    // Сброс всех данных менеджера карт при переходе на новый уровень
    reset(){
        this.tSet = null;
        this.lastLayerData = null;
        this.mapData = null;
        this.tLayer = null;
        this.tilesets = new Array();
        this.imgLoadCount = 0;
        this.imgLoaded = false;
        this.jsonLoaded = false;

    },

    //Асинхронная загрузка JSON файла карты.
    loadMap: function (path){
        return new Promise((resolve, reject)=>{
            let request = new XMLHttpRequest();
            request.onreadystatechange = async function(){ // Обработчик изменения состояния запроса
                if(request.readyState === 4 && request.status === 200){ // Если запрос завершен успешно
                    await mapManager.parseMap(request.responseText);
                    resolve();
                }
            }
            request.open('GET', path, true);
            request.send();
        })
    },

    // Отрисовка всех видимых тайлов карты с учетом позиции камеры.
    draw: function (){
        if(!mapManager.imgLoaded || !mapManager.jsonLoaded){
            setTimeout(function (){
                mapManager.draw(ctx);
            }, 100);
        } else {
            if (this.tLayer === null) { // Если нет текущего слоя для отрисовки
                for (let id = 0; id < this.mapData.layers.length; id++) { // Перебираем все слои
                    let layer = this.mapData.layers[id];
                    if (layer.type === 'tilelayer') { // Если слой - тайловый
                        this.tLayer = layer; // Сохраняем как текущий
                    }

                    for (let i = 0; i < this.tLayer.data.length; i++) {// Перебираем все тайлы слоя
                        if (this.tLayer.data[i] !== 0) { // Если тайл не пустой
                            let tile = this.getTile(this.tLayer.data[i]); // Получаем данные тайла
                            let pX = (i % this.xCount) * this.tSize.x; // Вычисляем X позицию на карте
                            let pY = Math.floor(i / this.xCount) * this.tSize.y; // Вычисляем Y позицию

                            if (!this.isVisible(pX, pY, this.tSize.x, this.tSize.y)) {// Если тайл вне видимости пропускаем отрисовку
                                continue;
                            }
                            pX -= this.view.x; // Корректируем позицию относительно камеры
                            pY -= this.view.y;
                            // Отрисовываем тайл
                            ctx.drawImage(this.pics.filter(el => el.id === tile.index-1)[0].img, pX, pY);
                        }
                    }
                }
                this.tLayer = null;// Сбрасываем текущий слой
            }

        }
    },

    parseMap: async function(tilesJSON) {
        this.mapData = JSON.parse(tilesJSON);
        this.xCount = this.mapData.width;
        this.yCount = this.mapData.height;
        this.tSize.x = this.mapData.tilewidth;
        this.tSize.y = this.mapData.tileheight;
        this.mapSize.x = this.xCount * this.tSize.x;
        this.mapSize.y = this.yCount * this.tSize.y;

        // Находим последний тайловый слой для коллизий
        this.lastLayerData = this.mapData.layers[this.mapData.layers.filter(elem => elem.type === 'tilelayer').length - 1];

        // Загружаем все tilesets асинхронно
        const tilesetPromises = this.mapData.tilesets.map(async (t) => {
            const imgSrc = "../map/" + t.source;

            try {
                const response = await fetch(imgSrc);
                if (!response.ok) throw new Error(`Failed to load tileset: ${response.status}`);

                const tilesetData = await response.json();
                const tileSet = tilesetData.tiles;

                // Загружаем все изображения tileset'а асинхронно
                const imageLoadPromises = tileSet.map(async (pic) => {
                    return new Promise((resolve) => {
                        const img = new Image(); // Создаем объект изображения
                        img.src = '../map/' + pic.image; // Устанавливаем путь
                        img.onload = () => {// При успешной загрузке
                            mapManager.imgLoadCount++;
                            mapManager.pics.push({ img: img, id: pic.id });// Сохраняем изображение
                            resolve();// Разрешаем Promise
                        };
                        img.onerror = () => {
                            console.error('Failed to load image:', pic.image);
                            resolve();// Все равно разрешаем Promise
                        };
                    });
                });

                await Promise.all(imageLoadPromises);

                // Сохраняем информацию о tileset
                const ts = {
                    firstgid: t.firstgid,  // Первый GID tileset
                    imageSource: imgSrc,
                    name: t.name,
                    xCount: Math.floor(32 / this.tSize.x),
                    yCount: Math.floor(32 / this.tSize.y),
                };
                this.tilesets.push(ts); // Добавляем в массив tilesets

                // Сохраняем tileset данные для использования в parseEntities
                if (!this.tSet) this.tSet = [];
                this.tSet = this.tSet.concat(tileSet);

            } catch (error) {
                console.error('Error loading tileset:', error);
            }
        });

        await Promise.all(tilesetPromises); // Ждем загрузки всех tilesets

        // Проверяем загрузку всех изображений
        if (this.tSet && this.imgLoadCount === this.tSet.length) {
            this.imgLoaded = true;
        }

        this.jsonLoaded = true;
    },

    //Получение данных конкретного тайла по его индексу.
    getTile: function (tileIndex){
            let tile = {
            img: null,
            px: 0,
            py: 0,
            index: tileIndex,
        };

        let tileset = this.getTileset(tileIndex);// Находим соответствующий tileset

        let id = tileIndex - tileset.firstgid;// Вычисляем локальный ID тайла
        let x = id % tileset.xCount;
        let y = Math.floor(id / tileset.xCount);
        tile.px = x * mapManager.tSize.x;
        tile.py = y * mapManager.tSize.y;
        return tile;
    },

    getTileset: function (tileIndex){
        for(let i = this.tilesets.length - 1; i>= 0; i--){// Ищем с конца (приоритет новым tilesets)
            if(this.tilesets[i].firstgid <= tileIndex){  // Если tileIndex входит в диапазон tileset
                return mapManager.tilesets[i];// Возвращаем найденный tileset
            }
        }
        return null;
    },

    // Проверяем, находится ли объект за границами видимой области
    isVisible: function(x, y, width, height){
        if(x + width <= this.view.x || // Слева от камеры
            y + height <= this.view.y || // Сверху от камеры
            x >= this.view.x + this.view.w || // Справа от камеры
            y >= this.view.y + this.view.h){  //Снизу от камеры
            return false;
        }
        return true;// Видим
    },
    parseEntities(){ //Создает игровые объекты из данных карты
        if(!mapManager.imgLoaded || !mapManager.jsonLoaded){ // Если ресурсы не загружены
            setTimeout(function (){mapManager.parseEntities();}, 100);
        } else {
            for(let j = 0; j < this.mapData.layers.length; j++){
                if(this.mapData.layers[j].type === 'objectgroup'){ // Если слой объектов
                    let entities = this.mapData.layers[j];
                    for(let i = 0; i < entities.objects.length; i++){// Перебираем все объекты
                        let e = entities.objects[i];
                        try{
                            // Нужно получить тип
                            let type = mapManager.tSet.find(obj => obj.id === e.gid - 1).properties.find(elem => elem.name === 'type').value;
                            let obj =new gameManager.factory[type]();// Создаем экземпляр через фабрику

                            // Генерируем уникальное имя
                            obj.name = gameManager.counter[type.toLowerCase()] >= 0 ? type.toLowerCase()
                                + `${++gameManager.counter[type.toLowerCase()]}` : type.toLowerCase();

                            obj.pos_x = Math.ceil(e.x);
                            obj.pos_y = Math.ceil(e.y - 32);
                            obj.size_x = e.width;
                            obj.size_y = e.height;
                            obj.properties = mapManager.tSet.find(obj => obj.id === e.gid - 1).properties;// Свойства
                            gameManager.entities.push(obj); // Добавляем в массив сущностей
                            if(obj.name === 'player'){ // Если это игрок
                                gameManager.initPlayer(obj);// Инициализируем игрока
                            }
                        } catch(ex) {
                            console.log('Error while creating: [' + e.gid + '] ' + e.type + ', ' + ex);
                        }
                    }
                }
            }
        }
    },

    getObstacleIds (){
        const obstacleIds = [];

        for(let j = 0; j < this.mapData.layers.length; j++) {
            if (j === 1){
                const layer = this.mapData.layers[j];
                for (let i = 0; i < layer.data.length; i++) {
                    if (layer.data[i]!==0 && !obstacleIds.includes(layer.data[i]) && layer.data[i]!==77) {
                        obstacleIds.push(layer.data[i]);
                    }
                }
            }
        }
        return obstacleIds;
    },

    getTilesetIdx(x, y){

        if(x > this.mapSize.x || y > this.mapSize.y){
            return null;
        }
        if( x < 0 || y < 0){
            return null;
        }
        let wX = x;
        let wY = y;
        let idx = Math.floor(wY / mapManager.tSize.y) * mapManager.xCount + Math.floor(wX / mapManager.tSize.x);
        //возвращает номер тайла в тайлсете

        return mapManager.lastLayerData.data[idx];

    },

    centerAt(x, y){
        if(x < this.view.w/2){
            this.view.x = 0;
        } else if(x > this.mapSize.x  - this.view.w/2){
            this.view.x = this.mapSize.x - this.view.w;
        } else{
            this.view.x = (x - (this.view.w/2));
        }

        if(y < this.view.h/2){
            this.view.y = 0;
        } else if(y > this.mapSize.y - this.view.h/2){
            this.view.y = (this.mapSize.y  - this.view.h);
        } else {
            this.view.y = (y - (this.view.h/2));
        }

    }
}





