// js/levels.js

const Levels = [
    {
        // Level 1: Basic
        birds: ['red', 'red', 'red'],
        blocks: [
            { x: 700, y: 550, w: 20, h: 80, mat: 'wood' },
            { x: 800, y: 550, w: 20, h: 80, mat: 'wood' },
            { x: 750, y: 500, w: 120, h: 20, mat: 'wood' },
        ],
        pigs: [
            { x: 750, y: 560, r: 15 }
        ],
        hasMovingParts: false
    },
    {
        // Level 2: Ice and more obstacles
        birds: ['red', 'yellow', 'red'],
        blocks: [
            { x: 650, y: 550, w: 20, h: 80, mat: 'ice' },
            { x: 750, y: 550, w: 20, h: 80, mat: 'ice' },
            { x: 700, y: 500, w: 120, h: 20, mat: 'wood' },
            { x: 675, y: 450, w: 20, h: 80, mat: 'ice' },
            { x: 725, y: 450, w: 20, h: 80, mat: 'ice' },
            { x: 700, y: 400, w: 80, h: 20, mat: 'wood' },
        ],
        pigs: [
            { x: 700, y: 560, r: 15 },
            { x: 700, y: 460, r: 15 }
        ],
        hasMovingParts: false
    },
    {
        // Level 3: Moving platform
        birds: ['yellow', 'black', 'red'],
        blocks: [
            { x: 800, y: 550, w: 20, h: 80, mat: 'wood' },
            { x: 850, y: 550, w: 20, h: 80, mat: 'wood' },
            { x: 825, y: 500, w: 80, h: 20, mat: 'stone' },
        ],
        pigs: [
            { x: 825, y: 560, r: 15 },
            { x: 600, y: 400, r: 20, moving: true } // Handled specially in game loop if moving: true
        ],
        hasMovingParts: true
    },
    {
        // Level 4: Strong structures
        birds: ['black', 'red', 'yellow', 'black'],
        blocks: [
            { x: 650, y: 550, w: 30, h: 100, mat: 'stone' },
            { x: 750, y: 550, w: 30, h: 100, mat: 'stone' },
            { x: 850, y: 550, w: 30, h: 100, mat: 'stone' },
            { x: 700, y: 490, w: 120, h: 20, mat: 'stone' },
            { x: 800, y: 490, w: 120, h: 20, mat: 'stone' },
            
            { x: 700, y: 430, w: 20, h: 80, mat: 'wood' },
            { x: 800, y: 430, w: 20, h: 80, mat: 'wood' },
            { x: 750, y: 380, w: 140, h: 20, mat: 'ice' },
        ],
        pigs: [
            { x: 700, y: 550, r: 15 },
            { x: 800, y: 550, r: 15 },
            { x: 750, y: 440, r: 20 }
        ],
        hasMovingParts: false
    },
    {
        // Level 5: Boss level
        birds: ['yellow', 'black', 'black', 'red', 'red'],
        blocks: [
            // Outer wall
            { x: 600, y: 550, w: 40, h: 150, mat: 'stone' },
            { x: 900, y: 550, w: 40, h: 150, mat: 'stone' },
            { x: 750, y: 460, w: 340, h: 30, mat: 'stone' },
            
            // Inner structure
            { x: 680, y: 400, w: 30, h: 100, mat: 'wood' },
            { x: 820, y: 400, w: 30, h: 100, mat: 'wood' },
            { x: 750, y: 340, w: 200, h: 20, mat: 'wood' },
            
            // Top roof
            { x: 700, y: 280, w: 20, h: 80, mat: 'ice' },
            { x: 800, y: 280, w: 20, h: 80, mat: 'ice' },
            { x: 750, y: 230, w: 140, h: 20, mat: 'ice' },
        ],
        pigs: [
            { x: 680, y: 500, r: 15 }, // guards
            { x: 820, y: 500, r: 15 }, // guards
            { x: 750, y: 400, r: 35 }  // BOSS PIG
        ],
        hasMovingParts: false
    }
];
