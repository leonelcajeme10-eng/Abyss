// Pregunta antes de borrar. Responde true si se tocó "Borrar"
function confirmDelete(title, text) {
    const dialog = document.getElementById('delete-dialog');

    document.getElementById('delete-title').textContent = title;
    document.getElementById('delete-message').textContent = text;
    dialog.returnValue = '';
    dialog.showModal();

    return new Promise((resolve) => {
        dialog.addEventListener('close', () => {
            resolve(dialog.returnValue === 'delete');
        }, { once: true });
    });
}
