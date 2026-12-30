(async () => {
  const res = await fetch('/api/me');
  if (!res.ok) return (location.href = '/login.html');
  const user = await res.json();
  document.getElementById('welcome').textContent = `Hello, ${user.name}`;
})();

document.getElementById('logout').addEventListener('click', async () => {
  await fetch('/api/logout', { method: 'POST' });
  location.href = '/login.html';
});
