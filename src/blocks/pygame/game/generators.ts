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

    // --- Screen ---
    pythonGenerator.forBlock['pgz_screen_fill'] = function (block: any) {
        var value_color = pythonGenerator.valueToCode(block, 'COLOR', pythonGenerator.ORDER_ATOMIC) || '(0, 0, 0)';
        var code = 'screen.fill(' + value_color + ')\n';
        return code;
    };

    pythonGenerator.forBlock['pgz_screen_draw_text'] = function (block: any) {
        var text = pythonGenerator.valueToCode(block, 'TEXT', pythonGenerator.ORDER_ATOMIC) || "''";
        var pos = pythonGenerator.valueToCode(block, 'POS', pythonGenerator.ORDER_ATOMIC) || '(0, 0)';
        var code = 'screen.draw.text(' + text + ', pos=' + pos + ')\n';
        return code;
    };

    // --- Actor ---
    pythonGenerator.forBlock['pgz_actor'] = function (block: any) {
        var image = block.getFieldValue('IMAGE');
        var code = 'Actor(\'' + image + '\')';
        return [code, pythonGenerator.ORDER_ATOMIC];
    };

    pythonGenerator.forBlock['pgz_actor_draw'] = function (block: any) {
        var actor = pythonGenerator.valueToCode(block, 'ACTOR', pythonGenerator.ORDER_ATOMIC) || 'actor';
        var code = actor + '.draw()\n';
        return code;
    };

    pythonGenerator.forBlock['pgz_actor_pos'] = function (block: any) {
        var actor = pythonGenerator.valueToCode(block, 'ACTOR', pythonGenerator.ORDER_ATOMIC) || 'actor';
        var pos = pythonGenerator.valueToCode(block, 'POS', pythonGenerator.ORDER_ATOMIC) || '(100, 100)';
        var code = actor + '.pos = ' + pos + '\n';
        return code;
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
