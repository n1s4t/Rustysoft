const status = document.querySelector('#status');
const editor = document.querySelector('#editor');
let draft;
async function request(path, data) {
  const response = await fetch(path,{method:'POST',headers:{'Content-Type':'application/json','X-Admin-Token':document.querySelector('meta[name="admin-token"]').content},body:JSON.stringify(data)});
  const result = await response.json(); if (!response.ok) throw new Error(result.error); return result;
}
function preview() {
  document.querySelector('#preview-name').textContent = editor.elements.name.value;
  document.querySelector('#preview-description').textContent = editor.elements.description.value;
}
editor.addEventListener('input',preview);
document.querySelector('#import').addEventListener('submit',async event=>{
  event.preventDefault(); const button=event.target.querySelector('button'); button.disabled=true; editor.hidden=true; status.textContent='Importing…';
  try {
    draft=await request('/import',{url:event.target.elements.url.value});
    editor.reset();
    for (const field of ['name','description','category']) editor.elements[field].value=draft[field];
    editor.querySelectorAll('[name="platform"]').forEach(input=>input.checked=false);
    document.querySelector('#facts').textContent=`Repository: ${draft.repo} · License: ${draft.license || 'Not provided'} · ${draft.stars.toLocaleString()} stars`;
    preview(); editor.hidden=false; status.textContent='Imported. Review the description and platforms before publishing.';
  } catch(error) {status.textContent=error.message;} finally {button.disabled=false;}
});
editor.addEventListener('submit',async event=>{
  event.preventDefault(); const button=editor.querySelector('button'); button.disabled=true; status.textContent='Building…';
  try {
    const fields=Object.fromEntries(new FormData(editor));
    const result=await request('/publish',{id:draft.id,...fields,platforms:new FormData(editor).getAll('platform')});
    const previewLink = document.createElement('a');
    previewLink.href = 'http://127.0.0.1:3000' + result.path;
    previewLink.textContent = 'Preview listing ↗';
    status.textContent = result.message + ' ';
    status.append(previewLink);
    editor.hidden=true;
  } catch(error) {status.textContent=error.message;} finally {button.disabled=false;}
});
