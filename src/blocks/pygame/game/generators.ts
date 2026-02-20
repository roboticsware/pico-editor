export default function defineGenerators(pythonGenerator: any) {

    // --- Events ---
    pythonGenerator.forBlock['pgz_on_draw'] = function (block: any) {
        var branch = pythonGenerator.statementToCode(block, 'DO');
        branch = pythonGenerator.addLoopTrap(branch, block) || pythonGenerator.PASS;
        var code = 'def draw():\n' + branch;
        return code;
    };

    pythonGenerator.forBlock['pgz_on_update'] = function (block: any) {
        var branch = pythonGenerator.statementToCode(block, 'DO');
        branch = pythonGenerator.addLoopTrap(branch, block) || pythonGenerator.PASS;
        var code = 'def update():\n' + branch;
        return code;
    };

    const ensureTuple = (val: string) => {
        const trimmed = val.trim();
        if (trimmed.includes(',') && !trimmed.startsWith('(')) {
            return '(' + trimmed + ')';
        }
        return trimmed;
    };

    // --- Screen ---
    pythonGenerator.forBlock['pgz_screen_fill'] = function (block: any) {
        const order = pythonGenerator.ORDER_ATOMIC || 0;
        let value_color = pythonGenerator.valueToCode(block, 'COLOR', order) || '(0, 0, 0)';
        value_color = ensureTuple(value_color);
        return 'screen.fill(' + value_color + ')\n';
    };

    pythonGenerator.forBlock['pgz_screen_draw_text'] = function (block: any) {
        const order = pythonGenerator.ORDER_ATOMIC || 0;
        let text = pythonGenerator.valueToCode(block, 'TEXT', order) || "''";
        let pos = pythonGenerator.valueToCode(block, 'POS', order) || '(0, 0)';
        pos = ensureTuple(pos);
        return 'screen.draw.text(' + text + ', pos=' + pos + ')\n';
    };

    // --- Actor ---
    pythonGenerator.forBlock['pgz_actor'] = function (block: any) {
        const order = pythonGenerator.ORDER_ATOMIC || 0;
        var image = block.getFieldValue('IMAGE');
        var code = 'Actor(\'' + image + '\')';
        return [code, order];
    };

    pythonGenerator.forBlock['pgz_actor_draw'] = function (block: any) {
        const order = pythonGenerator.ORDER_ATOMIC || 0;
        var actor = pythonGenerator.valueToCode(block, 'ACTOR', order) || 'actor';
        var code = actor + '.draw()\n';
        return code;
    };

    pythonGenerator.forBlock['pgz_actor_pos'] = function (block: any) {
        const order = pythonGenerator.ORDER_ATOMIC || 0;
        var actor = pythonGenerator.valueToCode(block, 'ACTOR', order) || 'actor';
        let pos = pythonGenerator.valueToCode(block, 'POS', order) || '(100, 100)';
        pos = ensureTuple(pos);
        return actor + '.pos = ' + pos + '\n';
    };

    // --- Pico Controller (PC Side) ---
    pythonGenerator.forBlock['pgz_pico_is_pressed'] = function (block: any) {
        var btn = block.getFieldValue('BTN');
        // Generates: pico.is_pressed('a')
        // Assumes 'pico' object is available in the global scope of the runner
        var code = 'pico.is_pressed(\'' + btn + '\')';
        return [code, pythonGenerator.ORDER_ATOMIC];
    };

    pythonGenerator.forBlock['pgz_pico_read_analog'] = function (block: any) {
        var pin = block.getFieldValue('PIN');
        var code = 'pico.read_analog(' + pin + ')';
        return [code, pythonGenerator.ORDER_ATOMIC];
    };
}
