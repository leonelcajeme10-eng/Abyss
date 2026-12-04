// Exportar e importar icebergs como archivos .json

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB

// Quita lo que solo sirve en esta computadora: ids, fechas e imágenes
function cleanIceberg(source) {
    const levels = Array.isArray(source.levels) ? source.levels : [];

    return {
        title: String(source.title ?? '').trim(),
        description: String(source.description ?? '').trim(),
        levels: levels.map((level, index) => ({
            name: String(level.name ?? '').trim(),
            depth: Number(level.depth) || index + 1,
            points: (Array.isArray(level.points) ? level.points : []).map((point) => ({
                title: String(point.title ?? '').trim(),
                description: String(point.description ?? '').trim(),
                x: Number(point.x),
                y: Number(point.y)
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

// Descarga un iceberg como archivo
function exportIceberg(iceberg) {
    const data = {
        format: 'abyss-iceberg',
        version: 1,
        iceberg: cleanIceberg(iceberg)
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = fileName(iceberg.title);
    link.click();

    // Libera la memoria cuando ya empezó la descarga
    setTimeout(() => URL.revokeObjectURL(url), 1000);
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
        throw new Error('El archivo es muy grande. El máximo es 2 MB.');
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

// Crea el iceberg en dos pasos: POST (título) y PUT (niveles)
async function importIceberg(file) {
    const iceberg = await readIcebergFile(file);
    const created = await api.createIceberg({
        title: iceberg.title,
        description: iceberg.description
    });

    try {
        await api.updateIceberg(created.id, { ...created, levels: iceberg.levels });
    } catch (error) {
        // Si fallan los niveles, borra el iceberg vacío para no dejar basura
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
