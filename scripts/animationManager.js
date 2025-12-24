let animationManager = {
    // Хранилище данных анимации для каждого объекта
    animations: new Map(),

    // Конфигурация анимации по умолчанию
    defaultConfig: {
        frameRate: 10,
        totalDirections: 2,
        baseSpriteName: ''
    },

    // Инициализация анимации для объекта
    initAnimation(entity, baseSpriteName, config = {}) {
        const animationConfig = {
            ...this.defaultConfig,
            ...config,
            baseSpriteName
        };

        this.animations.set(entity, {
            framesToSwap: 0,
            directionNumber: 1,
            config: animationConfig
        });
    },

    // Обновление анимации объекта
    updateAnimation(entity) {
        if (!this.animations.has(entity)) {
            return;
        }

        const animData = this.animations.get(entity);
        const { frameRate } = animData.config;

        if (animData.framesToSwap === frameRate) {
            animData.framesToSwap = 0;
            animData.directionNumber = (animData.directionNumber % animData.config.totalDirections) + 1;
        }
        animData.framesToSwap++;
    },

    // Получение имени спрайта на основе направления
    getDirectionalSpriteName(entity, baseSpriteName, config = {}) {
        // Если анимация еще не инициализирована, инициализируем ее
        if (!this.animations.has(entity)) {
            this.initAnimation(entity, baseSpriteName, config);
        }

        this.updateAnimation(entity);

        const animData = this.animations.get(entity);
        const { directionNumber } = animData;

        // Определяем направление и формируем имя спрайта
        let directionSuffix = '';
        if (entity.move_x > 0) {
            directionSuffix = `_right${directionNumber}`;
        } else if (entity.move_x < 0) {
            directionSuffix = `_left${directionNumber}`;
        } else if (entity.move_y > 0) {
            directionSuffix = `_down${directionNumber}`;
        } else if (entity.move_y < 0) {
            directionSuffix = `_up${directionNumber}`;
        }

        return baseSpriteName + directionSuffix;
    },

    // Установка кастомной конфигурации для объекта
    setAnimationConfig(entity, config) {
        if (this.animations.has(entity)) {
            const animData = this.animations.get(entity);
            animData.config = { ...animData.config, ...config };
        }
    },


    // Сброс анимации объекта
    resetAnimation(entity) {
        if (this.animations.has(entity)) {
            const animData = this.animations.get(entity);
            animData.framesToSwap = 0;
            animData.directionNumber = 1;
        }
    },

};

