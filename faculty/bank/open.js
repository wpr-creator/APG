'use strict';
const main = document.querySelector('main');
const viewer = document.querySelector('#viewer');
const picker = document.querySelector('#keyfile');
const choose = document.querySelector('#choose');
const notice = document.querySelector('#notice');
let generation = 0;
function lockBank(){
  generation++;
  viewer.querySelector('iframe')?.remove();
  viewer.hidden = true;
  main.hidden = false;
  picker.value = '';
  choose.disabled = false;
  notice.textContent = '';
  choose.focus();
}
document.querySelector('#lock').onclick = lockBank;
window.addEventListener('pagehide', lockBank);
choose.onclick = () => picker.click();
picker.onchange = async () => {
  const file = picker.files[0];
  if (!file) return;
  picker.value = '';
  const ticket = ++generation;
  choose.disabled = true;
  notice.textContent = 'Opening the bank…';
  try {
    const value = file.size <= 128 ? (await file.text()).trim() : '';
    if (!/^[a-f0-9]{64}$/i.test(value)) throw Error();
    const bytes = Uint8Array.from(value.match(/../g), x => parseInt(x,16));
    const key = await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['decrypt']);
    const response = await fetch('questions.bin');
    if (!response.ok) throw Error();
    const data = new Uint8Array(await response.arrayBuffer());
    const plain = await crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12)},key,data.subarray(12));
    const stream = new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'));
    const html = await new Response(stream).text();
    if (ticket !== generation) return;
    const frame = document.createElement('iframe');
    frame.title = 'AP Government question bank';
    frame.sandbox = 'allow-scripts allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox';
    frame.srcdoc = html;
    viewer.append(frame);
    main.hidden = true;
    viewer.hidden = false;
    document.querySelector('#lock').focus();
  } catch {
    if(ticket === generation) notice.textContent = 'Could not open the bank. Check your key file and connection, then try again.';
  } finally {
    if(ticket === generation) choose.disabled = false;
  }
};
