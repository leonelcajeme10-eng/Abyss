// El iceberg que estamos viendo
let iceberg = null;

// Colores del agua, de la superficie al fondo (rojo, verde, azul)
const WATER_COLORS = [
    [77, 157, 181],
    [31, 101, 128],
    [13, 58, 80],
    [6, 31, 46],
    [2, 11, 18],
    [0, 2, 4]
];

// Mezcla los colores: 0 es la superficie y 1 es el fondo
function waterColor(amount) {
    const place = amount * (WATER_COLORS.length - 1);
    const first = Math.min(Math.floor(place), WATER_COLORS.length - 2);
    const mix = place - first;

    const color = WATER_COLORS[first].map((value, i) => {
        const next = WATER_COLORS[first + 1][i];
        return Math.round(value + (next - value) * mix);
    });

    return `rgb(${color.join(', ')})`;
}

// Da los niveles en orden, sin cambiar el original
function sortedLevels(source = iceberg) {
    return [...source.levels].sort((a, b) => a.depth - b.depth);
}

// Atajo para crear una etiqueta
function createElement(tag, className, text = '') {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
}

// ---------- Imágenes ----------

// Solo aceptamos imágenes guardadas en nuestro servidor
function isOurImage(path) {
    return typeof path === 'string' && path.startsWith('/api/images/');
}

function createImage(path, className, alt = '') {
    const image = document.createElement('img');
    image.className = className;
    image.src = path;
    image.alt = alt;
    image.loading = 'lazy';
    image.draggable = false;
    return image;
}

// ---------- Puntos ----------

// Coloca un punto. x = 0 lo pega a la izquierda y x = 1 a la derecha
function placePoint(element, x, y) {
    element.style.setProperty('--x', x);
    element.style.setProperty('--y', y);
}

function createPoint(point, level) {
    const button = createElement('button', 'point');
    button.type = 'button';
    button.dataset.key = `point-${point.id}`;
    button.style.setProperty('--wait', `${-Math.random() * 8}s`);
    const label = createElement('span', 'point-label');
    if (isOurImage(point.imagePath)) {
        label.append(createImage(point.imagePath, 'point-thumb'));
    }
    label.append(createElement('span', 'point-text', point.title));
    button.append(label);
    placePoint(button, point.x, point.y);

    button.addEventListener('click', () => {
        // Un arrastre también produce un clic: ese lo ignoramos
        if (button.dataset.dragged) {
            delete button.dataset.dragged;
            return;
        }

        if (isEditing()) {
            openPointEditor(level.id, point.id);
        } else {
            openViewer(level.name, point.title, point.description || 'No se sabe nada más.', point.imagePath, button);
        }
    });

    enableDrag(button, level.id, point.id);
    return button;
}

// Abre el panel para ver un punto o la imagen de un nivel
function openViewer(kicker, title, text, imagePath, button) {
    const dialog = document.getElementById('point-dialog');
    const image = document.getElementById('point-image');

    document.getElementById('point-level').textContent = kicker;
    document.getElementById('point-title').textContent = title;
    // El panel usa la misma letra que el nivel de donde salió
    dialog.dataset.fear = button.closest('.level')?.dataset.fear ?? '0';
    document.getElementById('point-description').textContent = text;

    image.hidden = true;
    image.removeAttribute('src');
    if (isOurImage(imagePath)) {
        image.alt = title;
        image.onload = () => { image.hidden = false; };
        image.src = imagePath;
    }

    dialog.showModal();

    // El panel crece desde el punto que se tocó
    const from = button.getBoundingClientRect();
    const to = dialog.getBoundingClientRect();
    const x = from.left + from.width / 2 - to.left;
    const y = from.top + from.height / 2 - to.top;
    dialog.style.transformOrigin = `${x}px ${y}px`;
}

// ---------- Niveles ----------

// Qué tanto miedo da un nivel: 0 (superficie) a 4 (el último)
function fearLevel(depth, isLast) {
    if (isLast) {
        return 4;
    }
    return Math.min(3, Math.floor(depth * 5));
}

function createLevel(level, index, total) {
    const depth = total === 1 ? 0 : index / (total - 1);
    const section = createElement('section', 'level');

    section.dataset.id = level.id;
    section.dataset.name = level.name;
    section.dataset.fear = fearLevel(depth, index === total - 1 && total > 1);
    section.style.setProperty('--depth', depth);
    section.style.setProperty('--count', level.points.length);
    section.style.setProperty('--color-top', waterColor(index / total));
    section.style.setProperty('--color-bottom', waterColor((index + 1) / total));

    const header = createElement('header', 'level-header');
    const heading = createElement('div', 'level-heading');
    const names = createElement('div', 'level-names');
    names.append(
        createElement('span', 'level-number', `Nivel ${index + 1}`),
        createElement('h2', '', level.name)
    );

    // Imagen del nivel en un marco de vidrio
    if (isOurImage(level.imagePath)) {
        const porthole = createElement('button', 'porthole');
        porthole.type = 'button';
        porthole.dataset.key = `porthole-${level.id}`;
        porthole.setAttribute('aria-label', `Ver imagen de ${level.name}`);
        porthole.append(createImage(level.imagePath, '', level.name));
        porthole.addEventListener('click', () => {
            openViewer(`Nivel ${index + 1}`, level.name, '', level.imagePath, porthole);
        });
        heading.append(porthole);
    }

    heading.append(names);
    header.append(heading, createLevelTools(level, index, total));

    const points = createElement('div', 'level-points');
    for (const point of level.points) {
        points.append(createPoint(point, level));
    }

    section.append(header, points);

    if (index === total - 1 && total > 1) {
        section.classList.add('level-last');
        section.append(createElement('p', 'the-end', 'No hay nada más abajo. O eso parece.'));
    }

    return section;
}

// ---------- Hielo ----------

// Ancho del hielo según la profundidad
function iceHalfWidth(amount) {
    const shape = [20, 40, 47, 45, 42, 35, 26, 14, 2];
    const place = amount * (shape.length - 1);
    const first = Math.min(Math.floor(place), shape.length - 2);
    return shape[first] + (shape[first + 1] - shape[first]) * (place - first);
}

// Dibuja el hielo con triángulos
function drawIce() {
    const svg = document.getElementById('ice');
    const rows = [];
    const rowCount = 14;

    for (let r = 0; r <= rowCount; r++) {
        const amount = r / rowCount;
        const half = iceHalfWidth(amount);
        // Desorden que siempre sale igual, para que el hielo no cambie
        const wobble = (n) => Math.sin(r * 12.9 + n * 78.2) * Math.min(half * 0.12, 4);
        const edge = r === 0 ? 0 : 1;

        rows.push([
            [50 - half + wobble(1) * edge, amount * 100],
            [50 - half * 0.35 + wobble(2), amount * 100 + (r % rowCount ? wobble(3) * 0.4 : 0)],
            [50 + half * 0.35 + wobble(4), amount * 100 + (r % rowCount ? wobble(5) * 0.4 : 0)],
            [50 + half + wobble(6) * edge, amount * 100]
        ]);
    }

    svg.replaceChildren();

    for (let r = 0; r < rowCount; r++) {
        for (let c = 0; c < 3; c++) {
            const [a, b, d, e] = [rows[r][c], rows[r][c + 1], rows[r + 1][c], rows[r + 1][c + 1]];
            addTriangle(svg, [a, b, d], r, c, rowCount);
            addTriangle(svg, [b, e, d], r, c + 5, rowCount);
        }
    }
}

function addTriangle(svg, corners, row, seed, rowCount) {
    const triangle = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    const shine = 0.16 + (Math.sin(row * 5.3 + seed * 2.7) + 1) * 0.09;
    const fade = 1 - 0.82 * (row / rowCount);

    triangle.setAttribute('points', corners.map((corner) => corner.join(',')).join(' '));
    triangle.setAttribute('fill', `rgba(214, 242, 250, ${(shine * fade).toFixed(3)})`);
    svg.append(triangle);
}

// ---------- Página ----------

function setStatus(text) {
    document.getElementById('page-status').textContent = text;
}

// Dibuja todo el iceberg
function renderIceberg() {
    const focusKey = document.activeElement?.dataset?.key;
    const levels = sortedLevels();

    document.title = `${iceberg.title} | Abyss`;
    document.getElementById('iceberg-title').textContent = iceberg.title;
    document.getElementById('iceberg-description').textContent = iceberg.description || '';
    document.getElementById('sea').classList.toggle('has-levels', levels.length > 0);
    document.getElementById('levels').replaceChildren(
        ...levels.map((level, index) => createLevel(level, index, levels.length))
    );

    if (levels.length > 0) {
        drawIce();
        setStatus('');
    } else {
        setStatus('Este iceberg todavía no tiene niveles. Toca "Editar" para agregar el primero.');
    }

    // Regresa la selección del teclado a donde estaba
    if (focusKey) {
        document.querySelector(`[data-key="${focusKey}"]`)?.focus({ preventScroll: true });
    }

    // Avisa a abyss.js que hay niveles nuevos
    document.dispatchEvent(new Event('iceberg-drawn'));
}

// Lee el id de la dirección y pide el iceberg
async function loadIceberg() {
    const id = new URLSearchParams(window.location.search).get('id');

    if (!id) {
        setStatus('Falta elegir un iceberg. Vuelve al inicio.');
        return;
    }

    try {
        iceberg = await api.getIceberg(id);
    } catch (error) {
        const missing = error.status === 400 || error.status === 404;
        setStatus(missing ? 'Este iceberg no existe o fue borrado.' : errorText(error));
        return;
    }

    renderIceberg();
    document.getElementById('edit-button').hidden = false;
}

document.getElementById('point-close').addEventListener('click', () => {
    document.getElementById('point-dialog').close();
});
