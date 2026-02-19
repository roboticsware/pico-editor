import defineBlocks from './definitions';
import defineGenerators from './generators';
import toolboxData from './toolbox.json';

export const pygameModule = {
    definitions: defineBlocks,
    generators: defineGenerators,
    toolbox: toolboxData,
    i18n: {
        ko: {
            PGZ_GAME: "🎮 Pygame Zero",
            PGZ_ON_DRAW: "그리기 함수 (draw)",
            PGZ_ON_UPDATE: "업데이트 함수 (update)",
            PGZ_SCREEN_FILL: "화면 채우기 중",
            PGZ_PICO_BTN: "Pico 버튼",
            IS_PRESSED: "눌림?"
        },
        en: {
            PGZ_GAME: "🎮 Pygame Zero",
            PGZ_ON_DRAW: "On Draw",
            PGZ_ON_UPDATE: "On Update",
            PGZ_SCREEN_FILL: "Screen Fill",
            PGZ_PICO_BTN: "Pico Button",
            IS_PRESSED: "Pressed?"
        }
    }
};
