const form = document.querySelector('#note-form');
const output = document.querySelector('#generated-note');
const copyButton = document.querySelector('#copy-button');
const statusMessage = document.querySelector('#status-message');

const sections = [
  ['Activity summary', 'activities'],
  ['Skill or goal addressed', 'skill'],
  ['Observed response / progress', 'progress'],
  ['Observed behavior', 'behavior'],
  ['Antecedent / context', 'antecedent'],
  ['Intervention used', 'intervention'],
  ['Response to intervention', 'response'],
  ['Reinforcers used', 'reinforcers'],
  ['Communication with caregiver / team', 'communication'],
  ['Next steps per the plan', 'nextSteps'],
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

  if (client) details.push(`Client initials: ${client}`);
  if (date) {
    const [year, month, day] = date.split('-');
    details.push(`Date: ${month}/${day}/${year}`);
  }
  if (duration) details.push(`Duration: ${duration} minutes`);
  if (setting) details.push(`Setting: ${setting}`);
  if (attendees) details.push(`People present: ${attendees}`);

  const content = sections
    .map(([label, name]) => [label, getValue(data, name)])
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}:\n${value}`);

  if (!client && !duration && !setting && !attendees && !content.length) return '';
  return ['ABA Session Note', details.join('\n'), ...content].filter(Boolean).join('\n\n');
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
  statusMessage.textContent = output.value ? 'Draft generated. Review it before use.' : 'Enter at least one detail to generate a note.';
});

output.addEventListener('input', () => {
  copyButton.disabled = !output.value.trim();
  statusMessage.textContent = '';
});

copyButton.addEventListener('click', async () => {
  if (!output.value.trim()) return;

  try {
    await navigator.clipboard.writeText(output.value);
    statusMessage.textContent = 'Note copied to clipboard.';
  } catch {
    output.focus();
    output.select();
    statusMessage.textContent = 'Could not copy automatically. Select and copy the note.';
  }
});

document.querySelector('#clear-button').addEventListener('click', () => {
  form.reset();
  output.value = '';
  copyButton.disabled = true;
  statusMessage.textContent = 'Form and draft cleared.';
  form.elements.date.value = getLocalDate();
});

form.elements.date.value = getLocalDate();
