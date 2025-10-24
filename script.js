// Datos por tipo de crédito: tasa base (%), monto min/max (Q), destinos (array), plazo min/max (meses)
const datosCreditos = {
    "fiduciario": { tasa: 15, minMonto: 1000, maxMonto: 30000, destinos: ["Gastos personales", "Emergencias", "Viajes", "Salud"], minPlazo: 6, maxPlazo: 36 },
    "agricola": { tasa: 10, minMonto: 5000, maxMonto: 200000, destinos: ["Semillas/fertilizantes", "Equipo/maquinaria", "Tierra/riego", "Expansión finca"], minPlazo: 12, maxPlazo: 60 },
    "compra_venta": { tasa: 11, minMonto: 2000, maxMonto: 100000, destinos: ["Inventario/mercantil", "Vehículos comerciales", "Maquinaria", "Inmobiliario negocio"], minPlazo: 6, maxPlazo: 48 },
    "personal": { tasa: 12, minMonto: 1000, maxMonto: 50000, destinos: ["Consumo general", "Educación", "Remodelación hogar", "Electrónicos"], minPlazo: 6, maxPlazo: 36 },
    "vehicular": { tasa: 9, minMonto: 20000, maxMonto: 150000, destinos: ["Auto nuevo", "Auto usado", "Moto", "Camión"], minPlazo: 12, maxPlazo: 60 },
    "hipotecario": { tasa: 8, minMonto: 50000, maxMonto: 500000, destinos: ["Compra vivienda", "Construcción", "Remodelación vivienda", "Terreno"], minPlazo: 60, maxPlazo: 360 }
};

// Datos fijos por municipio: riesgo (ajuste % por local, más alto en remotos)
const datosMunicipios = {
    "Cobán": { riesgo: 0 },
    "Santa Cruz Verapaz": { riesgo: 0.5 },
    "San Cristóbal Verapaz": { riesgo: 1 },
    "Tactic": { riesgo: 0.5 },
    "Tamahú": { riesgo: 1 },
    "Tucurú": { riesgo: 1.5 },
    "Panzós": { riesgo: 2 },
    "Senahú": { riesgo: 2 },
    "San Pedro Carchá": { riesgo: 0.5 },
    "San Juan Chamelco": { riesgo: 1 },
    "Lanquín": { riesgo: 2.5 },
    "Cahabón": { riesgo: 2.5 },
    "Chisec": { riesgo: 3 },
    "Chahal": { riesgo: 3.5 },
    "Fray Bartolomé de las Casas": { riesgo: 3 },
    "Santa Catalina La Tinta": { riesgo: 2 },
    "Raxruhá": { riesgo: 2.5 }
};

// Opciones de dedicación (investigado para Guatemala: fijos en Cobán como públicos, no fijos como informales)
const dedicacionFijo = ["Empleado público", "Profesor", "Ingeniero", "Médico", "Administrador", "Contador", "Abogado", "Vendedor formal"];
const dedicacionNoFijo = ["Agricultor", "Comerciante informal", "Artesano", "Transportista", "Guía turismo", "Construcción", "Pescador", "Doméstico"];

// Actualizar dedicación por trabajo fijo
function actualizarDedicacion() {
    const trabajoFijo = document.getElementById('trabajo_fijo').value;
    const dedicacionSelect = document.getElementById('dedicacion');
    dedicacionSelect.innerHTML = (trabajoFijo === 'si' ? dedicacionFijo : dedicacionNoFijo).map(opt => `<option>${opt}</option>`).join('');
}

// Actualizar por tipo de crédito
function actualizarCredito() {
    const tipo = document.getElementById('tipo_credito').value;
    const data = datosCreditos[tipo] || { tasa: 11, minMonto: 1000, maxMonto: 100000, destinos: [], minPlazo: 6, maxPlazo: 36 };
    const destinoSelect = document.getElementById('destino');
    destinoSelect.innerHTML = data.destinos.map(dest => `<option>${dest}</option>`).join('');
    document.getElementById('monto_rango').value = `Min: Q${data.minMonto} - Max: Q${data.maxMonto}`;
    const plazoSelect = document.getElementById('plazo');
    plazoSelect.innerHTML = '';
    for (let i = data.minPlazo; i <= data.maxPlazo; i += 6) {
        plazoSelect.innerHTML += `<option>${i}</option>`;
    }
}

// Actualizar riesgo por municipio
function actualizarRiesgo() {
    const ubicacion = document.getElementById('ubicacion').value;
    const data = datosMunicipios[ubicacion] || { riesgo: 1 };
    document.getElementById('riesgo').value = data.riesgo;
}

// Simular crédito
function simularCredito() {
    const fields = ['ingresos', 'monto', 'plazo'];
    for (const field of fields) {
        const elem = document.getElementById(field);
        if (!elem.value) {
            elem.style.border = '1px solid red';
            elem.focus();
            document.getElementById('resultado').innerHTML = "Completa todos los campos.";
            return;
        } else {
            elem.style.border = '';
        }
    }

    const ingresos = parseFloat(document.getElementById('ingresos').value) || 0;
    const trabajoFijo = document.getElementById('trabajo_fijo').value;
    const dedicacion = document.getElementById('dedicacion').value.toLowerCase() || '';
    const monto = parseFloat(document.getElementById('monto').value) || 0;
    const tipoCredito = document.getElementById('tipo_credito').value;
    const dataCredito = datosCreditos[tipoCredito];
    const tasaBase = dataCredito.tasa / 100 / 12; // Mensual
    const plazo = parseFloat(document.getElementById('plazo').value) || 0;
    const garantía = document.getElementById('garantia').value;
    const riesgo = parseFloat(document.getElementById('riesgo').value) / 100 || 0;

    if (monto < dataCredito.minMonto || monto > dataCredito.maxMonto) {
        document.getElementById('monto').style.border = '1px solid red';
        document.getElementById('resultado').innerHTML = `Monto fuera del rango (Min: Q${dataCredito.minMonto}, Max: Q${dataCredito.maxMonto}).`;
        document.getElementById('monto').focus();
        return;
    } else {
        document.getElementById('monto').style.border = '';
    }

    // Bonificación por dedicación (si coincide con tipo)
    let bonificacionDedicacion = 0;
    if (dedicacion.includes('agri') && tipoCredito === 'agricola') bonificacionDedicacion = -0.005;

    // Ajuste por garantía y trabajo fijo
    let ajusteGarantia = 0;
    if (garantía === 'hipoteca') ajusteGarantia = -0.02;
    else if (garantía === 'prendaria') ajusteGarantia = -0.01;
    else if (garantía === 'mixta') ajusteGarantia = -0.015;
    let ajusteTrabajo = trabajoFijo === 'si' ? -0.005 : 0.005;

    const tasaAjustada = tasaBase + riesgo + ajusteGarantia + ajusteTrabajo + bonificacionDedicacion;

    let pagoMensual, totalPago;
    pagoMensual = monto * (tasaAjustada * Math.pow(1 + tasaAjustada, plazo)) / (Math.pow(1 + tasaAjustada, plazo) - 1);
    totalPago = pagoMensual * plazo;

    // Evaluación de aprobación
    const deudaMax = ingresos * 0.4; // 40% ingresos max para deuda
    if (pagoMensual > deudaMax || trabajoFijo === 'no' && riesgo > 0.02) {
        document.getElementById('resultado').innerHTML = `No califica para el crédito. Razón: ${pagoMensual > deudaMax ? 'Ingresos insuficientes para el pago mensual.' : 'Riesgo alto sin trabajo fijo.'}`;
        return;
    }

    // Si aprueba, pedir nombre/apellido
    document.getElementById('resultado').innerHTML = `
        <label>Nombre:</label><input type="text" id="nombre"><br>
        <label>Apellido:</label><input type="text" id="apellido"><br>
        <button type="button" onclick="generarComprobante()">Generar Comprobante</button>
    `;
}

// Generar comprobante
function generarComprobante() {
    const nombre = document.getElementById('nombre').value;
    const apellido = document.getElementById('apellido').value;
    if (nombre === '' || apellido === '') {
        alert('Ingresa nombre y apellido.');
        return;
    }

    const comprobante = `
        <h3>Comprobante de Pre-Aprobación de Crédito</h3>
        <p>Nombre: ${nombre} ${apellido}</p>
        <p>Monto: Q${monto.toFixed(2)}</p>
        <p>Tipo: ${tipoCredito}</p>
        <p>Plazo: ${plazo} meses</p>
        <p>Pago Mensual: Q${pagoMensual.toFixed(2)}</p>
        <p>Total a Pagar: Q${totalPago.toFixed(2)}</p>
        <p>Tasa ajustada por riesgo local en ${ubicacion} (${(riesgo * 100).toFixed(1)}%, más alto en áreas remotas para cubrir costos).</p>
        <p>Sugerencia: ${totalPago < monto * 1.3 ? 'Buen momento para crédito (bajo costo)' : 'Espera, costo alto por riesgo'}.</p>
        <p>Pre-Aprobado. Presente este comprobante en el banco con los siguientes documentos:</p>
        <ul>
            <li>DPI vigente.</li>
            <li>Recibo de servicios (luz, agua o teléfono).</li>
            <li>Constancia de ingresos o trabajo (últimos 3 meses).</li>
            <li>NIT.</li>
            <li>Estados de cuenta bancarios (últimos 3 meses).</li>
            <li>Referencias personales o comerciales (2-3).</li>
            <li>Para créditos agrícolas: Título de propiedad de la finca o contrato de arrendamiento.</li>
            <li>Para hipotecario/vehicular: Avalúo del bien.</li>
            <li>Edad entre 18 y 74 años.</li>
        </ul>
        <button onclick="imprimirComprobante()">Imprimir Comprobante</button>
    `;
    document.getElementById('resultado').innerHTML = comprobante;

    // Gráfica
    const ctx = document.getElementById('grafico').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: { labels: Array.from({length: plazo}, (_, i) => `Mes ${i+1}`), datasets: [{ label: 'Pago Acumulado', data: Array.from({length: plazo}, (_, i) => (i+1) * pagoMensual) }] }
    });
    document.getElementById('grafica-explicacion').style.display = 'block';
}

// Función para imprimir
function imprimirComprobante() {
    const resultado = document.getElementById('resultado').innerHTML;
    const printWindow = window.open('', '', 'height=500, width=800');
    printWindow.document.write('<html><head><title>Comprobante</title></head><body>' + resultado + '</body></html>');
    printWindow.document.close();
    printWindow.print();
}

// Chatbot (corregido duplicado)
const chatbotResponses = {
    "qué es interés simple": "El interés simple se calcula solo sobre el capital inicial, sin acumularse.",
    "qué es interés compuesto": "El interés compuesto se calcula sobre el capital más intereses acumulados, creciendo exponencialmente.",
    "cómo calcular un crédito": "Ingresa monto, tasa y plazo en la app para simular pagos mensuales y total.",
    "qué es amortización": "Amortización es el proceso de pagar un préstamo en cuotas regulares, reduciendo el saldo.",
    "cuáles son las tasas de interés en guatemala": "Tasas promedio: 10-20% anual para microcréditos, varía por banco como Banrural.",
    "qué factores afectan la aprobación de crédito": "Ingresos, historial crediticio, garantías y riesgo local (ej. municipio remoto aumenta tasa).",
    "cómo reducir el costo de un crédito": "Elige plazo corto, tasa baja y evita riesgos; negocia con cooperativas.",
    "qué es el riesgo crediticio": "Riesgo de no pagar; en Alta Verapaz, varía por municipio (bajo en Cobán, alto en Chahal).",
    "diferencia entre crédito y préstamo": "Son similares; crédito es línea reusable, préstamo es monto fijo.",
    "cómo solicitar crédito en cooperativas": "Presenta documentos en cooperativas como Samac: ID, ingresos, plan de uso."
};

// Función para enviar mensaje en chatbot
function sendMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim().toLowerCase();
    if (message === '') return;

    const messagesDiv = document.getElementById('chat-messages');
    messagesDiv.innerHTML += `<p><strong>Tú:</strong> ${message}</p>`;

    let response = "";
    for (const key in chatbotResponses) {
        if (message.includes(key)) {
            response = chatbotResponses[key];
            break;
        }
    }

    // Recomendación basada en form
    if (message.includes('qué crédito me conviene') || message.includes('recomienda crédito')) {
        const dedicacion = document.getElementById('dedicacion').value.toLowerCase() || '';
        const ingresos = parseFloat(document.getElementById('ingresos').value) || 0;
        const trabajoFijo = document.getElementById('trabajo_fijo').value;
        const ubicacion = document.getElementById('ubicacion').value;
        let recomendacion = "Basado en tu perfil: ";
        if (dedicacion.includes('agri') || dedicacion.includes('camp')) {
            recomendacion += "Agrícola (tasa baja ~10%, para inversión en finca). ";
        } else if (dedicacion.includes('comerc') || dedicacion.includes('venta')) {
            recomendacion += "Compra Venta (para inventario). ";
        } else if (dedicacion.includes('transp') || dedicacion.includes('veh')) {
            recomendacion += "Vehicular (tasa ~9%). ";
        } else if (dedicacion.includes('vivienda') || dedicacion.includes('constr')) {
            recomendacion += "Hipotecario (tasa ~8%). ";
        } else {
            recomendacion += "Fiduciario o Personal (para gastos generales). ";
        }
        recomendacion += `Con ingresos Q${ingresos} y trabajo ${trabajoFijo}, en ${ubicacion} (riesgo ${(datosMunicipios[ubicacion].riesgo || 1)}%). Si ingresos bajos, elige plazo largo.`;
        response = recomendacion;
    } else if (response === "") {
        response = "No entiendo la pregunta. Pregúntame sobre interés, amortización, tasas, riesgo, etc.";
    }

    messagesDiv.innerHTML += `<p><strong>Chatbot IA:</strong> ${response}</p>`;
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    input.value = '';
}

// Toggle chat window
function toggleChat() {
    const chatWindow = document.getElementById('chat-window');
    chatWindow.style.display = chatWindow.style.display === 'none' ? 'block' : 'none';
}

// Cargar al inicio
window.onload = function() {
    actualizarDedicacion(); // Inicial
    actualizarCredito();
    actualizarRiesgo();
};