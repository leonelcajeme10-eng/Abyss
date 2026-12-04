// Exportar e importar icebergs como archivos .json.
// Las imágenes viajan dentro del archivo como texto (data URL).

const MAX_FILE_SIZE = 60 * 1024 * 1024; // 60 MB, por las imágenes

// Una imagen dentro del archivo, solo si de verdad es una imagen
function embeddedImage(value) {
    return typeof value === 'string' && value.startsWith('data:image/') ? value : null;
}

// Deja solo lo que sirve en otra computadora: sin ids ni fechas
function cleanIceberg(source) {
    const levels = Array.isArray(source.levels) ? source.levels : [];

    return {
        title: String(source.title ?? '').trim(),
        description: String(source.description ?? '').trim(),
        levels: levels.map((level, index) => ({
            name: String(level.name ?? '').trim(),
            depth: Number(level.depth) || index + 1,
            image: embeddedImage(level.image),
            points: (Array.isArray(level.points) ? level.points : []).map((point) => ({
                title: String(point.title ?? '').trim(),
                description: String(point.description ?? '').trim(),
                x: Number(point.x),
                y: Number(point.y),
                image: embeddedImage(point.image)
            }))
        }))
    };
}

// Convierte el título en un nombre de archivo seguro
function fileName(title) {
    const name = title
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')   // quita acentos
        .replace(/[^a-zA-Z0-9]+/g, '-')    // todo lo raro se vuelve guion
        .replace(/^-+|-+$/g, '')
        .toLowerCase();

    return `${name || 'iceberg'}.json`;
}

// Convierte una imagen del servidor en texto para meterla al archivo
async function imageToText(path) {
    if (typeof path !== 'string' || !path.startsWith('/api/images/')) {
        return null;
    }

    let response;
    try {
        response = await fetch(path);
    } catch {
        return null; // sin conexión: exporta lo demás
    }
    if (!response.ok) {
        return null; // si una imagen falta, exporta lo demás
    }

    const blob = await response.blob();
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
    });
}

// Descarga un iceberg como archivo, con sus imágenes
async function exportIceberg(iceberg, button) {
    if (button) {
        button.disabled = true;
        button.textContent = 'Exportando…';
    }

    const clean = cleanIceberg(iceberg);
    const sorted = [...iceberg.levels];

    // Mismo orden que clean.levels, para emparejar cada imagen con su nivel
    for (let i = 0; i < sorted.length; i++) {
        clean.levels[i].image = await imageToText(sorted[i].imagePath);
        const points = sorted[i].points ?? [];
        for (let j = 0; j < points.length; j++) {
            clean.levels[i].points[j].image = await imageToText(points[j].imagePath);
        }
    }

    const data = {
        format: 'abyss-iceberg',
        version: 2,
        iceberg: clean
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = fileName(iceberg.title);
    link.click();

    // Libera la memoria cuando ya empezó la descarga
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    if (button) {
        button.disabled = false;
        button.textContent = 'Exportar';
    }
}

// Muestra un mensaje en el formulario. ok = verde, si no = rojo
function showFormMessage(text, ok) {
    const message = document.getElementById('form-message');
    message.textContent = text;
    message.classList.toggle('ok', ok);
}

// Lee el archivo y lo convierte en un iceberg limpio
async function readIcebergFile(file) {
    if (file.size > MAX_FILE_SIZE) {
        throw new Error('El archivo es muy grande. El máximo es 60 MB.');
    }

    let data;
    try {
        data = JSON.parse(await file.text());
    } catch {
        throw new Error('El archivo no es un JSON válido.');
    }

    // Acepta el formato exportado y también un iceberg suelto
    const iceberg = cleanIceberg(data?.iceberg ?? data ?? {});

    if (!iceberg.title) {
        throw new Error('El archivo no parece un iceberg de Abyss: le falta el título.');
    }

    return iceberg;
}

// Sube una imagen que venía dentro del archivo. Devuelve su ruta nueva
async function uploadEmbedded(icebergId, image) {
    if (!image) {
        return null;
    }
    const blob = await (await fetch(image)).blob();
    return api.uploadImage(icebergId, blob);
}

// Crea el iceberg en tres pasos: POST (título), subir imágenes y PUT (niveles)
async function importIceberg(file) {
    const iceberg = await readIcebergFile(file);
    const created = await api.createIceberg({
        title: iceberg.title,
        description: iceberg.description
    });

    try {
        for (const level of iceberg.levels) {
            level.imagePath = await uploadEmbedded(created.id, level.image);
            delete level.image;
            for (const point of level.points) {
                point.imagePath = await uploadEmbedded(created.id, point.image);
                delete point.image;
            }
        }

        await api.updateIceberg(created.id, { ...created, levels: iceberg.levels });
    } catch (error) {
        // Si algo falla, borra el iceberg a medias (y sus imágenes)
        await api.deleteIceberg(created.id).catch(() => {});
        throw error;
    }

    return iceberg;
}

async function handleImport(event) {
    const input = event.currentTarget;
    const file = input.files[0];
    const button = document.getElementById('import-button');

    if (!file) {
        return;
    }

    button.disabled = true;
    button.textContent = 'Importando…';
    showFormMessage('', false);

    try {
        const iceberg = await importIceberg(file);
        showFormMessage(`Se importó "${iceberg.title}".`, true);
        await loadIcebergs();
    } catch (error) {
        showFormMessage(`No se pudo importar. ${errorText(error)}`, false);
    } finally {
        button.disabled = false;
        button.textContent = 'Importar';
        input.value = ''; // permite importar el mismo archivo otra vez
    }
}

document.getElementById('import-button').addEventListener('click', () => {
    document.getElementById('import-file').click();
});
document.getElementById('import-file').addEventListener('change', handleImport);
