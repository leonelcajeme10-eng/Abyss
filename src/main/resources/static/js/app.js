async function loadIcebergs() {
    const response = await fetch('/api/icebergs');   // pide los datos
    const icebergs = await response.json();          // los lee como JSON

    const list = document.getElementById('iceberg-list');
    list.replaceChildren();                          // vacía la lista

    for (const iceberg of icebergs) {
        const item = document.createElement('li');
        item.textContent = iceberg.title;
        list.append(item);
    }
}

async function createIceberg(event) {
    event.preventDefault();   // evita que la página se recargue

    const body = {
        title: document.getElementById('title').value,
        description: document.getElementById("description").value
    };

    const response = await fetch('/api/icebergs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });

    if (!response.ok) {
        const error = await response.json();
        alert(error.error);   // muestra el mensaje de tu validador
        return;
    }

    event.target.reset();     // limpia el formulario
    loadIcebergs();           // actualiza la lista
}

document.getElementById('create-form').addEventListener('submit', createIceberg);
loadIcebergs();