// Muestra un mensaje sobre las tarjetas
function showStatus(text, type, canRetry = false) {
    const status = document.getElementById('list-status');

    status.className = `glass list-status ${type}`;
    status.hidden = false;
    document.getElementById('status-text').textContent = text;
    document.getElementById('retry-button').hidden = !canRetry;
}

// Esconde el mensaje
function hideStatus() {
    document.getElementById('list-status').hidden = true;
    document.getElementById('status-text').textContent = '';
}

// Escribe "1 nivel" o "2 niveles"
function countText(number, singular, plural) {
    return `${number} ${number === 1 ? singular : plural}`;
}

// Pregunta y después borra
async function deleteIceberg(iceberg, button) {
    if (!DELETE_ENABLED) {
        return;
    }

    const confirmed = await confirmDelete(
        '¿Borrar este iceberg?',
        `"${iceberg.title}" se borrará para siempre, con todos sus niveles, puntos e imágenes.`
    );

    if (!confirmed) {
        return;
    }

    button.disabled = true;

    try {
        await api.deleteIceberg(iceberg.id);
    } catch (error) {
        showStatus(`No se pudo borrar. ${errorText(error)}`, 'error');
        document.getElementById('list-status').scrollIntoView({ block: 'center' });
        button.disabled = false;
        return;
    }

    await loadIcebergs();
}

// Construye la tarjeta de un iceberg
function createCard(iceberg, index) {
    const card = document.createElement('li');
    card.className = 'glass card';

    // Más niveles = parte de abajo más oscura (0 a 1)
    card.style.setProperty('--sink',Math.min(iceberg.levels.length / 8, 1));

    // Punta de hielo y línea del agua (solo adorno)
    const water = document.createElement('div');
    water.className = 'card-water';
    water.setAttribute('aria-hidden', 'true');
    card.style.animationDelay = `${Math.min(index * 0.1, 0.8)}s`;

    const title = document.createElement('h3');
    title.textContent = iceberg.title;

    const description = document.createElement('p');
    description.textContent = iceberg.description || 'Sin descripción';

    // Suma los puntos de todos los niveles
    let pointCount = 0;
    for (const level of iceberg.levels) {
        pointCount += level.points.length;
    }

    const levelsText = countText(iceberg.levels.length, 'nivel', 'niveles');
    const pointsText = countText(pointCount, 'punto', 'puntos');

    const info = document.createElement('p');
    info.className = 'card-info';
    info.textContent = `${levelsText} · ${pointsText}`;

    // Botón de borrar
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'glass-button danger-button small-button';
    deleteButton.textContent = 'Borrar';
    deleteButton.setAttribute('aria-label', `Borrar ${iceberg.title}`);
    deleteButton.addEventListener('click', () => deleteIceberg(iceberg, deleteButton));
    if (!DELETE_ENABLED) {
        deleteButton.disabled = true;
        deleteButton.title = DELETE_OFF_TEXT;
    }

    const openLink = document.createElement('a');
    openLink.className = 'glass-button small-button';
    openLink.href = `iceberg.html?id=${encodeURIComponent(iceberg.id)}`;
    openLink.textContent = 'Abrir';
    openLink.setAttribute('aria-label', `Abrir ${iceberg.title}`);

    // Botón de exportar (la función está en transfer.js)
    const exportButton = document.createElement('button');
    exportButton.type = 'button';
    exportButton.className = 'glass-button small-button';
    exportButton.textContent = 'Exportar';
    exportButton.setAttribute('aria-label', `Exportar ${iceberg.title}`);
    exportButton.addEventListener('click', () => exportIceberg(iceberg, exportButton));

    const actions = document.createElement('div');
    actions.className = 'card-actions';
    actions.append(openLink, exportButton, deleteButton);

    card.append(water, title, description, info, actions);
    return card;
}

// Pide los icebergs y los muestra
async function loadIcebergs() {
    const list = document.getElementById('iceberg-list');

    // Si ya hay tarjetas, se quedan mientras carga
    if (list.children.length === 0) {
        showStatus('Buscando en las profundidades…', 'loading');
    }

    try {
        const icebergs = await api.getIcebergs();

        // Los más nuevos van primero
        icebergs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        list.replaceChildren();

        icebergs.forEach((iceberg, index) => {
            list.append(createCard(iceberg, index));
        });

        if (icebergs.length === 0) {
            showStatus('Aquí abajo no hay nada… todavía. Crea tu primer iceberg.', 'empty');
        } else {
            hideStatus();
        }
    } catch (error) {
        showStatus(`No se pudieron cargar los icebergs. ${errorText(error)}`, 'error', true);
    }
}

// Envía un iceberg nuevo al servidor
async function createIceberg(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const button = document.getElementById('create-button');
    const message = document.getElementById('form-message');
    message.classList.remove('ok');
    const body = {
        title: document.getElementById('title').value.trim(),
        description: document.getElementById('description').value.trim()
    };

    message.textContent = '';

    if (!body.title) {
        message.textContent = 'Escribe un título.';
        return;
    }

    button.disabled = true;
    button.textContent = 'Creando…';

    try {
        await api.createIceberg(body);
        form.reset();
        await loadIcebergs();
    } catch (error) {
        message.textContent = `No se pudo crear. ${errorText(error)}`;
    } finally {
        button.disabled = false;
        button.textContent = 'Crear';
    }
}

document.getElementById('create-form').addEventListener('submit', createIceberg);
document.getElementById('retry-button').addEventListener('click', loadIcebergs);
loadIcebergs();