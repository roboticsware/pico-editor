import * as Blockly from 'blockly';

export default function define(Blocks: any) {
    const pygameColour = "#e67e22"; // Pumpkin
    const picoColour = "#27ae60";   // Nephritis

    // --- Pygame Zero Events ---
    Blocks['pgz_on_draw'] = {
        init: function () {
            this.appendDummyInput()
                .appendField(Blockly.Msg['PGZ_ON_DRAW'] || 'def draw():');
            this.appendStatementInput('DO')
                .appendField('');
            this.setStyle('loop_blocks');
            this.setTooltip('Function called to draw the screen.');
        }
    };

    Blocks['pgz_on_update'] = {
        init: function () {
            this.appendDummyInput()
                .appendField(Blockly.Msg['PGZ_ON_UPDATE'] || 'def update():');
            this.appendStatementInput('DO')
                .appendField('');
            this.setStyle('loop_blocks');
            this.setTooltip('Function called 60 times a second.');
        }
    };

    // --- Screen ---
    Blocks['pgz_screen_fill'] = {
        init: function () {
            this.appendValueInput('COLOR')
                .setCheck(null)
                .appendField(Blockly.Msg['PGZ_SCREEN_FILL'] || 'screen.fill');
            this.setPreviousStatement(true, null);
            this.setNextStatement(true, null);
            this.setStyle('basic_blocks');
        }
    };

    Blocks['pgz_screen_draw_text'] = {
        init: function () {
            this.appendValueInput("TEXT")
                .setCheck(null)
                .appendField("screen.draw.text(");
            this.appendValueInput("POS")
                .setCheck(null)
                .appendField(", pos=");
            this.appendDummyInput()
                .appendField(")");
            this.setPreviousStatement(true, null);
            this.setNextStatement(true, null);
            this.setStyle('basic_blocks');
            this.setInputsInline(true);
        }
    };

    // --- Actor ---
    Blocks['pgz_actor'] = {
        init: function () {
            this.appendDummyInput()
                .appendField("Actor(")
                .appendField(new Blockly.FieldTextInput("alien"), "IMAGE")
                .appendField(")");
            this.setOutput(true, null);
            this.setStyle('variable_blocks');
        }
    };

    Blocks['pgz_actor_draw'] = {
        init: function () {
            this.appendValueInput('ACTOR')
                .setCheck(null);
            this.appendDummyInput()
                .appendField('.draw()');
            this.setPreviousStatement(true, null);
            this.setNextStatement(true, null);
            this.setStyle('basic_blocks');
        }
    };

    Blocks['pgz_actor_pos'] = {
        init: function () {
            this.appendValueInput('ACTOR')
                .setCheck(null);
            this.appendDummyInput()
                .appendField('.pos =');
            this.appendValueInput('POS')
                .setCheck(null);
            this.setPreviousStatement(true, null);
            this.setNextStatement(true, null);
            this.setStyle('basic_blocks');
        }
    };

    // --- Pico Controller (PC Side) ---
    // Assuming we provide a 'pico' object in the runner context
    Blocks['pgz_pico_is_pressed'] = {
        init: function () {
            this.appendDummyInput()
                .appendField(Blockly.Msg['PGZ_PICO_BTN'] || 'pico.button')
                .appendField(new Blockly.FieldDropdown([['A', 'a'], ['B', 'b']]), 'BTN')
                .appendField(Blockly.Msg['IS_PRESSED'] || '.is_pressed()');
            this.setOutput(true, 'Boolean');
            this.setStyle('logic_blocks'); // Use logic style
            this.setColour(picoColour);
        }
    };

    Blocks['pgz_pico_read_analog'] = {
        init: function () {
            this.appendDummyInput()
                .appendField('pico.read_analog(')
                .appendField(new Blockly.FieldNumber(26, 26, 28), 'PIN')
                .appendField(')');
            this.setOutput(true, 'Number');
            this.setStyle('math_blocks');
            this.setColour(picoColour);
        }
    };
}
