// Lists your public GitHub repos that carry the project topic.
(async () => {
  const section = document.getElementById('projects');
  const { user, topic } = section.dataset;
  const note = section.querySelector('.empty');
  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed`);
    if (!res.ok) throw new Error(res.status);
    const repos = (await res.json()).filter(r => (r.topics || []).includes(topic));
    if (!repos.length) return;
    const list = document.createElement('ul');
    for (const repo of repos) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = repo.html_url;
      link.textContent = repo.name;
      item.append(link);
      if (repo.description) {
        const text = document.createElement('p');
        text.textContent = repo.description;
        item.append(text);
      }
      list.append(item);
    }
    if (note) note.replaceWith(list);
    else section.querySelector('.projects').after(list);
  } catch {
    if (!note) return;
    const link = document.createElement('a');
    link.href = `https://github.com/${encodeURIComponent(user)}?tab=repositories`;
    link.textContent = 'See projects on GitHub';
    note.replaceChildren(link);
  }
})();
