// El vidrio que está debajo del mouse
let activeGlass = null;

// Quita la inclinación de un vidrio
function resetGlass(glass) {
    if (glass) {
        glass.style.setProperty('--tilt-x', '0deg');
        glass.style.setProperty('--tilt-y', '0deg');
    }
}

// Se ejecuta cada vez que se mueve el mouse
document.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') {
        return;
    }

    const glass = event.target.closest('.glass');

    // El mouse cambió de vidrio
    if (glass !== activeGlass) {
        resetGlass(activeGlass);
        activeGlass = glass;
    }

    if (!glass) {
        return;
    }

    // Posición del mouse dentro del vidrio
    const box = glass.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;

    glass.style.setProperty('--mouse-x', `${x}px`);
    glass.style.setProperty('--mouse-y', `${y}px`);

    // Distancia al centro: de -0.5 a 0.5
    const fromCenterX = x / box.width - 0.5;
    const fromCenterY = y / box.height - 0.5;

    glass.style.setProperty('--tilt-x', `${fromCenterY * 8}deg`);
    glass.style.setProperty('--tilt-y', `${fromCenterX * -8}deg`);
});

// El mouse salió de la página
document.documentElement.addEventListener('pointerleave', () => {
    resetGlass(activeGlass);
    activeGlass = null;
});

// Da un número al azar entre min y max
function randomBetween(min, max) {
    return Math.random() * (max - min) + min;
}

// Crea las burbujas
function createBubbles(amount) {
    const container = document.getElementById('bubbles');

    if (!container) {
        return;
    }

    for (let i = 0; i < amount; i++) {
        const bubble = document.createElement('span');
        const size = randomBetween(5, 24);
        const duration = randomBetween(8, 20);

        bubble.className = 'bubble';
        bubble.style.width = `${size}px`;
        bubble.style.height = `${size}px`;
        bubble.style.left = `${randomBetween(0, 100)}%`;
        bubble.style.animationDuration = `${duration}s`;
        bubble.style.animationDelay = `${randomBetween(-duration, 0)}s`;
        bubble.style.setProperty('--drift', `${randomBetween(-60, 60)}px`);

        container.append(bubble);
    }
}

createBubbles(24);

// En Chrome y Edge, el vidrio además deforma lo que hay detrás
function enableLiquidGlass() {
    const brands = navigator.userAgentData?.brands ?? [];

    if (!brands.some((item) => item.brand === 'Chromium')) {
        return;
    }

    document.body.insertAdjacentHTML('beforeend', `
        <svg width="0" height="0" style="position: absolute" aria-hidden="true">
            <filter id="liquid">
                <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="2" seed="4" result="noise"/>
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="50"/>
            </filter>
        </svg>
    `);
    document.documentElement.classList.add('liquid');
}

enableLiquidGlass();
