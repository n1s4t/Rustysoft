const picker = document.querySelector('#app-picker');
const select = picker.querySelector('select');
const choice = picker.querySelector('#install-choice');
function updateChoice() {
  const slug = select.value;
  choice.hidden = !/^[a-z0-9][a-z0-9-]{0,99}$/.test(slug);
  if (choice.hidden) return;
  choice.querySelector('code').textContent = 'rustysoft install ' + slug;
  choice.querySelector('.copy').textContent = 'Copy';
  choice.querySelector('a').href = '/software/' + slug;
}
select.addEventListener('change', updateChoice);
window.addEventListener('pageshow', updateChoice);
updateChoice();
picker.hidden = false;

document.querySelector('.download-hero a[download]').addEventListener('click', () => {
  document.querySelector('#download-note').textContent =
    'Check your browser downloads for install.ps1, then follow the steps below.';
});
