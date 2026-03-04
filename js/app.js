document.addEventListener('DOMContentLoaded', () => {

    let itemsList = []; // Lista de items de la factura.

    // Botones y sección oculta
    const btnPreview = document.getElementById('btn-preview');
    const sectionPreview = document.getElementById('section-preview');
    const btnAddItem = document.getElementById('btn-add-item');
    const temporalList = document.getElementById('temporal-items-list');
    const invoiceTbody = document.getElementById('invoice-tbody');

    // --- NUEVA FUNCIÓN: Redibuja la lista temporal y agrega el botón borrar ---
    function renderTemporalList() {
        temporalList.innerHTML = ''; // Limpiamos la vista de la lista

        // Recorremos el array y creamos los elementos
        itemsList.forEach((item, index) => {
            const li = document.createElement('li');
            li.innerHTML = `<strong>${item.quantity}x</strong> ${item.description} - $${item.subtotal.toFixed(2)}`;

            // Creamos el botón de eliminar
            const btnDelete = document.createElement('button');
            btnDelete.textContent = 'Eliminar';
            btnDelete.className = 'btn-delete-item'; // Le aplicamos el CSS que creamos

            // Lógica para cuando hacen clic en "Eliminar"
            btnDelete.addEventListener('click', () => {
                itemsList.splice(index, 1); // Borramos el ítem del array según su posición
                renderTemporalList(); // Volvemos a dibujar la lista actualizada

                // Truco: Si la factura ya se estaba previsualizando, la actualizamos automáticamente
                if (sectionPreview.style.display === 'block') {
                    // Si nos quedamos sin ítems, ocultamos la previsualización
                    if (itemsList.length === 0) {
                        sectionPreview.style.display = 'none';
                    } else {
                        btnPreview.click(); // Simulamos un clic en "Previsualizar" para refrescar la tabla
                    }
                }
            });

            // Metemos el botón adentro del li, y el li adentro de la lista
            li.appendChild(btnDelete);
            temporalList.appendChild(li);
        });
    }

    // Lógica al agregar un ítem
    btnAddItem.addEventListener('click', () => {
        const description = document.getElementById('item-description').value;
        const quantity = parseFloat(document.getElementById('item-quantity').value);
        const price = parseFloat(document.getElementById('item-price').value);

        // Validación
        if (description.trim() === '' || isNaN(quantity) || isNaN(price)) {
            alert("Por favor, complete los campos del item correctamente.");
            return;
        }

        const subtotal = quantity * price;

        // Guardar items en la lista
        itemsList.push({
            description: description,
            quantity: quantity,
            price: price,
            subtotal: subtotal
        });

        // Llamamos a la función para que dibuje la lista con el nuevo ítem
        renderTemporalList();

        // Limpiar inputs para siguiente item
        document.getElementById('item-description').value = '';
        document.getElementById('item-quantity').value = '1';
        document.getElementById('item-price').value = '';
    });

    // Lógica para previsualizar
    btnPreview.addEventListener('click', () => {
        if (itemsList.length === 0){
            alert("Debe agregar al menos un item a la factura.");
            return;
        }

        // Datos del cliente
        document.getElementById('out-client-name').textContent = document.getElementById('client-name').value;
        document.getElementById('out-client-cuit').textContent = document.getElementById('client-cuit').value;
        document.getElementById('out-client-address').textContent = document.getElementById('client-address').value;

        // Fecha actual
        document.getElementById('out-date').textContent = new Date().toLocaleDateString('es-AR');

        // Llenado dinámico
        invoiceTbody.innerHTML = '';
        let totalGeneral = 0;

        itemsList.forEach(item => {
            const tr = document.createElement('tr');

            tr.innerHTML = `
                <td>${item.description}</td>
                <td>${item.quantity}</td>
                <td>$${item.price.toFixed(2)}</td>
                <td>$${item.subtotal.toFixed(2)}</td>
            `;

            invoiceTbody.appendChild(tr);
            totalGeneral += item.subtotal;
        });

        document.getElementById('out-total').textContent = totalGeneral.toFixed(2);
        sectionPreview.style.display = 'block';
    });

    // Descarga PDF
    const btnDownload = document.getElementById('btn-download');

    btnDownload.addEventListener('click', () => {
        if (itemsList.length === 0) {
            alert("No hay ítems cargados. Agregue productos y previsualice la factura antes de descargar.");
            return;
        }

        const invoiceElement = document.getElementById('invoice-container');
        const clientName = document.getElementById('client-name').value.replace(/\s+/g, '_') || 'Consumidor_Final';

        // PDF Config
        const opciones = {
            margin:       10, 
            filename:     `Factura_C_${clientName}.pdf`, 
            image:        { type: 'jpeg', quality: 0.98 }, 
            html2canvas:  { scale: 2, useCORS: true, scrollY: 0 }, 
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' } 
        };

        html2pdf().set(opciones).from(invoiceElement).save();
    });

});