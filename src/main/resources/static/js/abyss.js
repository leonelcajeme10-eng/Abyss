// Ambiente de la pantalla del iceberg: medidor, partículas, sombras y luz

const DEEPEST_METERS = 10935; // el punto más hondo del mar
let waitingFrame = false;

// Calcula qué tan hondo estamos y mueve el medidor
function updateDepth() {
    waitingFrame = false;

    const levels = document.getElementById('levels');
    const box = levels.getBoundingClientRect();
    const middle = window.innerHeight / 2;
    const progress = Math.min(Math.max((middle - box.top) / Math.max(box.height - middle, 1), 0), 1);

    document.body.style.setProperty('--page-depth', progress.toFixed(3));
    document.getElementById('meter').hidden = levels.children.length === 0;

    const meters = Math.round(progress * DEEPEST_METERS);
    document.getElementById('meter-depth').textContent = meters === 0
        ? '0 m'
        : `-${meters.toLocaleString('es-MX')} m`;

    // Busca el nivel que está a la mitad de la pantalla
    let name = 'Cielo';
    for (const level of levels.children) {
        if (level.getBoundingClientRect().top <= middle) {
            name = level.dataset.name;
        }
    }
    document.getElementById('meter-level').textContent = name;
}

// Espera al siguiente cuadro, para no calcular de más
function requestDepthUpdate() {
    if (!waitingFrame) {
        waitingFrame = true;
        requestAnimationFrame(updateDepth);
    }
}

// Crea las partículas que caen
function createSnow(amount) {
    const container = document.getElementById('snow');

    for (let i = 0; i < amount; i++) {
        const flake = document.createElement('span');
        const size = randomBetween(1, 4);
        const duration = randomBetween(15, 30);

        flake.style.width = `${size}px`;
        flake.style.height = `${size}px`;
        flake.style.left = `${randomBetween(0, 100)}%`;
        flake.style.animationDuration = `${duration}s`;
        flake.style.animationDelay = `${randomBetween(-duration, 0)}s`;
        flake.style.setProperty('--drift', `${randomBetween(-80, 80)}px`);
        container.append(flake);
    }
}

function addDiv(parent, className) {
    const div = document.createElement('div');
    div.className = className;
    parent.prepend(div);
    return div;
}

// Agrega niebla, siluetas y oscuridad según la profundidad
function addAtmosphere() {
    const creatures = document.getElementById('creatures');
    creatures.replaceChildren();

    document.querySelectorAll('.level').forEach((level) => {
        const depth = Number(level.style.getPropertyValue('--depth'));

        if (depth >= 0.35) {
            addDiv(level, 'fog');
        }

        if (depth >= 0.45 && depth < 1) {
            const creature = addDiv(creatures, 'creature');
            creature.dataset.level = level.dataset.id;
            creature.style.animationDuration = `${randomBetween(40, 65)}s`;
            creature.style.animationDelay = `${randomBetween(-40, 0)}s`;
        }

        if (level.classList.contains('level-last')) {
            addDiv(level, 'darkness');
            addDiv(level, 'eyes');
        }
    });

    placeCreatures();
}

// Pone cada silueta a la altura de su nivel
function placeCreatures() {
    document.querySelectorAll('.creature').forEach((creature) => {
        const level = document.querySelector(`.level[data-id="${creature.dataset.level}"]`);
        creature.style.top = `${level.offsetTop + level.offsetHeight * 0.35}px`;
    });
}

// La luz sigue al mouse en el último nivel
document.addEventListener('pointermove', (event) => {
    const last = document.querySelector('.level-last');

    if (last) {
        const box = last.getBoundingClientRect();
        last.style.setProperty('--light-x', `${event.clientX - box.left}px`);
        last.style.setProperty('--light-y', `${event.clientY - box.top}px`);
    }
});

document.addEventListener('iceberg-drawn', () => {
    addAtmosphere();
    requestDepthUpdate();
});

window.addEventListener('scroll', requestDepthUpdate, { passive: true });

window.addEventListener('resize', () => {
    placeCreatures();
    requestDepthUpdate();
});

createSnow(36);
