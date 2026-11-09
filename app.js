const form = document.querySelector('#note-form');
const output = document.querySelector('#generated-note');
const copyButton = document.querySelector('#copy-button');
const statusMessage = document.querySelector('#status-message');

const sections = [
  ['Resumen de actividades', 'activities'],
  ['Habilidad u objetivo trabajado', 'skill'],
  ['Respuesta / progreso observado', 'progress'],
  ['Conducta observada', 'behavior'],
  ['Antecedente / contexto', 'antecedent'],
  ['Intervención aplicada', 'intervention'],
  ['Respuesta a la intervención', 'response'],
  ['Reforzadores utilizados', 'reinforcers'],
  ['Comunicación con cuidador / equipo', 'communication'],
  ['Próximos pasos según el plan', 'nextSteps'],
];

function getValue(data, name) {
  return String(data.get(name) || '').trim();
}

function generateNote(data) {
  const details = [];
  const client = getValue(data, 'client');
  const date = getValue(data, 'date');
  const duration = getValue(data, 'duration');
  const setting = getValue(data, 'setting');
  const attendees = getValue(data, 'attendees');

  if (client) details.push(`Cliente (iniciales): ${client}`);
  if (date) {
    const [year, month, day] = date.split('-');
    details.push(`Fecha: ${day}/${month}/${year}`);
  }
  if (duration) details.push(`Duración: ${duration} minutos`);
  if (setting) details.push(`Entorno: ${setting}`);
  if (attendees) details.push(`Personas presentes: ${attendees}`);

  const content = sections
    .map(([label, name]) => [label, getValue(data, name)])
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}:\n${value}`);

  if (!client && !duration && !setting && !attendees && !content.length) return '';
  return ['Nota de sesión ABA', details.join('\n'), ...content].filter(Boolean).join('\n\n');
}

function getLocalDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  output.value = generateNote(new FormData(form));
  copyButton.disabled = !output.value;
  statusMessage.textContent = output.value ? 'Borrador generado. Revísalo antes de usarlo.' : 'Completa al menos un detalle para generar la nota.';
});

output.addEventListener('input', () => {
  copyButton.disabled = !output.value.trim();
  statusMessage.textContent = '';
});

copyButton.addEventListener('click', async () => {
  if (!output.value.trim()) return;

  try {
    await navigator.clipboard.writeText(output.value);
    statusMessage.textContent = 'Nota copiada al portapapeles.';
  } catch {
    output.focus();
    output.select();
    statusMessage.textContent = 'No se pudo copiar automáticamente. Selecciona y copia la nota.';
  }
});

document.querySelector('#clear-button').addEventListener('click', () => {
  form.reset();
  output.value = '';
  copyButton.disabled = true;
  statusMessage.textContent = 'Formulario y borrador limpiados.';
  form.elements.date.value = getLocalDate();
});

form.elements.date.value = getLocalDate();
