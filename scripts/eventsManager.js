let eventsManager = {
    bind: [], // Сопоставление клавиш действиям
    action: [],
    mouse: { x: 0, y: 0 },
    setup: function (canvas){
        this.bind[87] = 'up'; // w
        this.bind[65] = 'left'; // a
        this.bind[83] = 'down'; // s
        this.bind[68] = 'right'; // d
        this.bind[32] = 'fire'; // space
        this.bind[81] = 'swapAttack' //q
        canvas.addEventListener('mousedown', this.onMouseDown);
        canvas.addEventListener('mouseup', this.onMouseUp);
        canvas.addEventListener('mousemove', this.onMouseMove);

        document.body.addEventListener('keydown', this.onKeyDown);
        document.body.addEventListener('keyup', this.onKeyUp);
    },

    onMouseDown: function(event) {
        eventsManager.action['fire'] = true;
    },

    onMouseUp: function(event) {
        eventsManager.action['fire'] = false;
    },
    onMouseMove: function(event) {
        // Получаем позицию мыши относительно canvas
        const rect = canvas.getBoundingClientRect();
        eventsManager.mouse.x = event.clientX - rect.left + mapManager.view.x;
        eventsManager.mouse.y = event.clientY - rect.top + mapManager.view.y;
    },
    onKeyDown: function(event){
        
        let action = eventsManager.bind[event.keyCode];
        if(action){
            eventsManager.action[action] = true;
        }
    },

    onKeyUp: function (event){
        let action = eventsManager.bind[event.keyCode];
        if(action){
            eventsManager.action[action] = false;
        }
    }
}


