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

    async deleteIceberg(id) {
        await request(`/api/icebergs/${encodeURIComponent(id)}`, { method: 'DELETE' });
    }
};