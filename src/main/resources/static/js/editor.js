// Modo de edición: agregar, cambiar, mover y borrar

let saveQueue = Promise.resolve(); // los guardados van en fila
let editTarget = null;             // qué se está editando en la ventana
let toastTimer = null;

function isEditing() {
    return document.body.classList.contains('editing');
}

// Muestra un aviso corto abajo
function showToast(text) {
    const toast = document.getElementById('toast');
    toast.textContent = text;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 4000);
}

// ---------- Guardar ----------

// Hace un cambio en una copia, la envía y guarda la respuesta.
// Van en fila porque cada PUT reemplaza TODO el iceberg.
function saveChange(change, redraw = true) {
    const work = saveQueue.then(async () => {
        const copy = structuredClone(iceberg);
        change(copy);
        iceberg = await api.updateIceberg(iceberg.id, copy);

        if (redraw) {
            renderIceberg();
        }
    });

    saveQueue = work.catch(() => {}); // un error no detiene la fila
    return work;
}

// Guarda sin ventana: si falla, avisa y regresa todo a como estaba
async function saveQuietly(change, redraw = true) {
    try {
        await saveChange(change, redraw);
        showToast('Guardado');
    } catch (error) {
        renderIceberg();
        showToast(`No se pudo guardar. ${errorText(error)}`);
    }
}

function findLevel(source, levelId) {
    return source.levels.find((level) => level.id === levelId);
}

function findPoint(source, levelId, pointId) {
    return findLevel(source, levelId)?.points.find((point) => point.id === pointId);
}

// Numera los niveles 1, 2, 3...
function renumber(levels) {
    levels.forEach((level, index) => { level.depth = index + 1; });
}

// ---------- Botones de cada nivel ----------

function createTool(text, label, key, action) {
    const button = createElement('button', 'glass-button small-button', text);
    button.type = 'button';
    button.dataset.key = key;
    button.setAttribute('aria-label', label);
    button.addEventListener('click', action);
    return button;
}

function createLevelTools(level, index, total) {
    const tools = createElement('div', 'level-tools');

    const up = createTool('↑', `Subir ${level.name}`, `up-${level.id}`, () => moveLevel(level.id, -1));
    const down = createTool('↓', `Bajar ${level.name}`, `down-${level.id}`, () => moveLevel(level.id, 1));
    up.disabled = index === 0;
    down.disabled = index === total - 1;

    tools.append(
        createTool('+ Punto', `Agregar punto en ${level.name}`, `add-${level.id}`, () => openPointEditor(level.id, null)),
        createTool('Editar nivel', `Editar ${level.name}`, `edit-${level.id}`, () => openLevelEditor(level.id)),
        up,
        down
    );
    return tools;
}

// Cambia un nivel de lugar con su vecino
function moveLevel(levelId, step) {
    saveQuietly((copy) => {
        const levels = sortedLevels(copy);
        const from = levels.findIndex((level) => level.id === levelId);
        const to = from + step;

        if (from < 0 || to < 0 || to >= levels.length) {
            return;
        }

        [levels[from], levels[to]] = [levels[to], levels[from]];
        renumber(levels);
    });
}

// ---------- Ventana de edición ----------

function openEditor(target, title, name) {
    const isPoint = target.type === 'point';

    editTarget = target;
    document.getElementById('edit-form').reset();
    document.getElementById('edit-title').textContent = title;
    document.getElementById('edit-name').value = name;
    document.getElementById('edit-message').textContent = '';
    document.getElementById('edit-description-field').hidden = !isPoint;
    document.getElementById('edit-level-field').hidden = !isPoint;
    document.getElementById('edit-delete').hidden = !target.id;
    document.getElementById('edit-dialog').showModal();
    document.getElementById('edit-name').focus();
}

function openLevelEditor(levelId) {
    const level = levelId ? findLevel(iceberg, levelId) : null;
    openEditor(
        { type: 'level', id: levelId },
        level ? 'Editar nivel' : 'Nuevo nivel',
        level ? level.name : ''
    );
}

function openPointEditor(levelId, pointId) {
    const point = pointId ? findPoint(iceberg, levelId, pointId) : null;

    openEditor(
        { type: 'point', id: pointId, levelId: levelId },
        point ? 'Editar punto' : 'Nuevo punto',
        point ? point.title : ''
    );

    const select = document.getElementById('edit-level');
    select.replaceChildren(...sortedLevels().map((level) => new Option(level.name, level.id)));
    select.value = levelId;
    document.getElementById('edit-description').value = point?.description || '';
}

// Aplica en la copia lo que se escribió en la ventana
function applyEdit(copy, target, values) {
    if (target.type === 'level') {
        if (target.id) {
            findLevel(copy, target.id).name = values.name;
        } else {
            const levels = sortedLevels(copy);
            levels.push({ name: values.name, points: [] });
            renumber(levels);
            copy.levels = levels;
        }
        return;
    }

    let point;

    if (target.id) {
        point = findPoint(copy, target.levelId, target.id);
    } else {
        // Sin id: el servidor se lo pone
        point = { x: 0.2 + Math.random() * 0.6, y: 0.2 + Math.random() * 0.6 };
        findLevel(copy, target.levelId).points.push(point);
    }

    point.title = values.name;
    point.description = values.description;

    // ¿Cambió de nivel?
    if (values.levelId !== target.levelId) {
        const oldLevel = findLevel(copy, target.levelId);
        oldLevel.points = oldLevel.points.filter((item) => item !== point);
        findLevel(copy, values.levelId).points.push(point);
    }
}

// Bloquea los botones mientras se guarda
async function runInEditor(change, doneText) {
    const buttons = document.querySelectorAll('#edit-form button');
    const message = document.getElementById('edit-message');

    message.textContent = '';
    buttons.forEach((button) => { button.disabled = true; });

    try {
        await saveChange(change);
        document.getElementById('edit-dialog').close();
        showToast(doneText);
    } catch (error) {
        message.textContent = errorText(error);
    } finally {
        buttons.forEach((button) => { button.disabled = false; });
    }
}

function submitEditor(event) {
    event.preventDefault();

    const target = editTarget;
    const values = {
        name: document.getElementById('edit-name').value.trim(),
        description: document.getElementById('edit-description').value.trim(),
        levelId: document.getElementById('edit-level').value
    };

    if (!values.name) {
        document.getElementById('edit-message').textContent = 'Escribe un nombre.';
        return;
    }

    runInEditor((copy) => applyEdit(copy, target, values), 'Guardado');
}

async function deleteFromEditor() {
    const target = editTarget;
    const isLevel = target.type === 'level';
    const confirmed = await confirmDelete(
        isLevel ? '¿Borrar este nivel?' : '¿Borrar este punto?',
        isLevel ? 'También se borrarán todos sus puntos. No se puede deshacer.' : 'No se puede deshacer.'
    );

    if (!confirmed) {
        return;
    }

    runInEditor((copy) => {
        if (isLevel) {
            copy.levels = sortedLevels(copy).filter((level) => level.id !== target.id);
            renumber(copy.levels);
        } else {
            const level = findLevel(copy, target.levelId);
            level.points = level.points.filter((point) => point.id !== target.id);
        }
    }, 'Borrado');
}

// ---------- Mover puntos ----------

// Deja un número entre 0 y 1, que es lo que acepta el servidor
function between01(value) {
    return Math.min(Math.max(value, 0), 1);
}

function savePosition(levelId, pointId, x, y) {
    saveQuietly((copy) => {
        const point = findPoint(copy, levelId, pointId);
        if (point) {
            point.x = x;
            point.y = y;
        }
    }, false);
}

function enableDrag(button, levelId, pointId) {
    let start = null;
    let moved = false;
    let keyTimer = null;

    const currentX = () => Number(button.style.getPropertyValue('--x'));
    const currentY = () => Number(button.style.getPropertyValue('--y'));
    // En celular los puntos son una lista y no se arrastran
    const canDrag = () => isEditing() && getComputedStyle(button).position === 'absolute';

    button.addEventListener('pointerdown', (event) => {
        delete button.dataset.dragged;

        if (!canDrag() || event.button !== 0) {
            return;
        }

        start = { mouseX: event.clientX, mouseY: event.clientY, x: currentX(), y: currentY() };
        moved = false;
        button.setPointerCapture(event.pointerId);
    });

    button.addEventListener('pointermove', (event) => {
        if (!start) {
            return;
        }

        const distanceX = event.clientX - start.mouseX;
        const distanceY = event.clientY - start.mouseY;

        // Menos de 5 píxeles es un clic, no un arrastre
        if (!moved && Math.hypot(distanceX, distanceY) < 5) {
            return;
        }

        moved = true;
        button.classList.add('dragging');

        // Espacio libre para moverse = caja menos el tamaño del punto
        const area = button.parentElement;
        const freeX = Math.max(area.clientWidth - button.offsetWidth, 1);
        const freeY = Math.max(area.clientHeight - button.offsetHeight, 1);

        placePoint(button, between01(start.x + distanceX / freeX), between01(start.y + distanceY / freeY));
    });

    button.addEventListener('pointerup', () => {
        if (start && moved) {
            button.dataset.dragged = 'yes';
            savePosition(levelId, pointId, currentX(), currentY());
        }
        start = null;
        button.classList.remove('dragging');
    });

    // El sistema interrumpió el arrastre: regresa a su lugar
    button.addEventListener('pointercancel', () => {
        if (start) {
            placePoint(button, start.x, start.y);
        }
        start = null;
        button.classList.remove('dragging');
    });

    // Con las flechas del teclado también se mueve
    button.addEventListener('keydown', (event) => {
        const steps = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
        const step = steps[event.key];

        // Enter y espacio hacen un clic de verdad, no un arrastre
        delete button.dataset.dragged;

        if (!step || !canDrag()) {
            return;
        }

        event.preventDefault();
        placePoint(button, between01(currentX() + step[0] * 0.02), between01(currentY() + step[1] * 0.02));

        // Guarda cuando dejas de presionar
        clearTimeout(keyTimer);
        keyTimer = setTimeout(() => savePosition(levelId, pointId, currentX(), currentY()), 500);
    });
}

// ---------- Botones de la página ----------

document.getElementById('edit-button').addEventListener('click', (event) => {
    const editing = document.body.classList.toggle('editing');
    event.currentTarget.textContent = editing ? 'Listo' : 'Editar';
    event.currentTarget.setAttribute('aria-pressed', editing);
    document.getElementById('add-level-bar').hidden = !editing;
});

document.getElementById('add-level-button').addEventListener('click', () => openLevelEditor(null));
document.getElementById('edit-form').addEventListener('submit', submitEditor);
document.getElementById('edit-delete').addEventListener('click', deleteFromEditor);
document.getElementById('edit-cancel').addEventListener('click', () => {
    document.getElementById('edit-dialog').close();
});
