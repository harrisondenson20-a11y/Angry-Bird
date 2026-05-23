// js/utils.js

// Simple audio context for beeps/boops
const AudioContext = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioContext();

const Utils = {
    // Generate a simple beep sound
    playSound: (type = 'sine', freq = 440, duration = 0.1, vol = 0.1) => {
        try {
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            
            gainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
            
            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch (e) {
            // Audio context might be restricted, ignore
        }
    },

    playStretch: () => Utils.playSound('triangle', 300, 0.1, 0.05),
    playShoot: () => Utils.playSound('triangle', 600, 0.2, 0.1),
    playHit: () => Utils.playSound('sawtooth', 150, 0.1, 0.1),
    playDestroy: () => Utils.playSound('square', 100, 0.3, 0.2),
    playWin: () => {
        Utils.playSound('sine', 440, 0.2);
        setTimeout(() => Utils.playSound('sine', 554, 0.2), 200);
        setTimeout(() => Utils.playSound('sine', 659, 0.4), 400);
    },
    playLose: () => {
        Utils.playSound('sawtooth', 300, 0.4);
        setTimeout(() => Utils.playSound('sawtooth', 250, 0.6), 400);
    },

    // Distance between two points
    dist: (p1, p2) => {
        return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
    },

    // Draw a rounded rectangle on canvas
    drawRoundedRect: (ctx, x, y, width, height, radius, fillStyle, strokeStyle) => {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        
        if (fillStyle) {
            ctx.fillStyle = fillStyle;
            ctx.fill();
        }
        if (strokeStyle) {
            ctx.strokeStyle = strokeStyle;
            ctx.stroke();
        }
    }
};
