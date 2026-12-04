// Interruptor para borrar. Por ahora está apagado (false):
// los botones "Borrar" se ven grises y no hacen nada.
// Cámbialo a true para volver a poder borrar.
const DELETE_ENABLED = true;
const DELETE_OFF_TEXT = 'Borrar está desactivado por ahora';

// Envía una petición y revisa si salió bien
async function request(url, options) {
    const response = await fetch(url, options);

    if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const error = new Error(data.error || 'El servidor no pudo completar la acción.');
        error.status = response.status;
        throw error;
    }

    return response;
}

// Cambia los errores técnicos por un texto claro
function errorText(error) {
    if (error instanceof TypeError) {
        return 'No se pudo conectar con el servidor. Revisa que esté encendido.';
    }

    return error.message;
}

const api = {
    async getIcebergs() {
        const response = await request('/api/icebergs');
        return response.json();
    },

    async getIceberg(id) {
        const response = await request(`/api/icebergs/${encodeURIComponent(id)}`);
        return response.json();
    },

    async createIceberg(body) {
        const response = await request('/api/icebergs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        return response.json();
    },

    async updateIceberg(id, body) {
        const response = await request(`/api/icebergs/${encodeURIComponent(id)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        return response.json();
    },

    // Sube una imagen y responde con su ruta, por ejemplo "/api/images/..."
    async uploadImage(icebergId, file) {
        const form = new FormData();
        form.append('file', file);

        const response = await request(`/api/icebergs/${encodeURIComponent(icebergId)}/images`, {
            method: 'POST',
            body: form
        });
        const data = await response.json();
        return data.path;
    },

    async deleteIceberg(id) {
        await request(`/api/icebergs/${encodeURIComponent(id)}`, { method: 'DELETE' });
    }
};