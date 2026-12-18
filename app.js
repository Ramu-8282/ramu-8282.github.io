import { projects, skillGroups, statuses, technologies } from './projects.js';

const technologyFilters = document.querySelector('#technology-filters');
const skillFilter = document.querySelector('#skill-filter');
const cards = document.querySelector('#project-grid');
const results = document.querySelector('#result-count');
const clearFilters = document.querySelector('#clear-filters');
const dialog = document.querySelector('#project-dialog');
const detail = document.querySelector('#project-detail');

let activeTechnology = '';
let projectTrigger;

function statusBadge(project) {
  return `<span class="status" data-status="${project.status}">${statuses[project.status]}</span>`;
}

function tags(project) {
  return `<ul class="tags" aria-label="Technologies" role="list">
    ${project.technologies.map(technology => `<li>${technology}</li>`).join('')}
  </ul>`;
}

function projectCard(project) {
  const action = project.repository ? 'Open case study' : 'Open milestone';
  return `<article class="project-card" data-status="${project.status}">
    <div class="card-top"><span class="card-symbol" aria-hidden="true">${project.symbol.replace('>', '&gt;')}</span>${statusBadge(project)}</div>
    <p class="project-stage">${project.stage}</p>
    <h3>${project.title}</h3>
    <p class="card-description">${project.summary}</p>
    <div class="card-footer">
      ${tags(project)}
      <button class="card-open" type="button" data-open-project="${project.id}" aria-label="${action} for ${project.title}" aria-haspopup="dialog">${action}</button>
    </div>
  </article>`;
}

function renderProjects() {
  technologyFilters.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.technology === activeTechnology));
  });

  const activeSkill = skillFilter.value;
  const filteredProjects = projects.filter(project =>
    (!activeTechnology || project.technologies.includes(activeTechnology)) &&
    (!activeSkill || project.skills.includes(activeSkill))
  );

  results.textContent = `Showing ${filteredProjects.length} of ${projects.length} projects`;
  clearFilters.hidden = !activeTechnology && !activeSkill;
  cards.innerHTML = filteredProjects.length
    ? filteredProjects.map(projectCard).join('')
    : '<p class="empty-state">No projects match both filters. Select a different technology or skill, or clear the filters.</p>';
}

function openProject(project, trigger) {
  const repository = project.repository
    ? `<a class="repo-link" href="${project.repository}">Ramu-8282/${project.repositoryName}</a>
      `
    : `<p class="repository-placeholder">${project.repositoryPlaceholder}</p>`;
  const sourceLinks = project.sourceLinks
    ? `<ul class="source-links" role="list">${project.sourceLinks.map(source =>
      `<li><a href="${source.url}">${source.name}</a></li>`
    ).join('')}</ul>`
    : '';
  const troubleshooting = project.troubleshooting
    ? `<section class="detail-section" aria-labelledby="detail-troubleshooting">
         <h3 id="detail-troubleshooting">Troubleshooting story</h3>
         ${project.troubleshooting.map(item => `<p>${item}</p>`).join('')}
       </section>`
    : '';

  detail.innerHTML = `
    <div class="detail-header">
      <div class="detail-meta"><span class="project-stage">${project.stage}</span>${statusBadge(project)}</div>
      <h2 id="detail-title">${project.title}</h2>
      <p>${project.summary}</p>
      ${tags(project)}
    </div>
    <section class="detail-section" aria-labelledby="detail-architecture">
      <h3 id="detail-architecture">${project.status === 'documented' ? 'Architecture' : 'Planned architecture'}</h3>
      <p>${project.architecture}</p>
      <ol class="flow" aria-label="Architecture flow" role="list">${project.flow.map(step => `<li>${step}</li>`).join('')}</ol>
    </section>
    <section class="detail-section" aria-labelledby="detail-highlights">
      <h3 id="detail-highlights">${project.status === 'planned' ? 'Implementation plan' : project.repository ? 'Implementation highlights' : 'Lab work and next steps'}</h3>
      <ul>${project.highlights.map(item => `<li>${item}</li>`).join('')}</ul>
    </section>
    ${troubleshooting}
    <section class="detail-section" aria-labelledby="detail-github">
      <h3 id="detail-github">GitHub</h3>
      ${repository}${sourceLinks}
    </section>
    <section class="detail-section" aria-labelledby="detail-interview">
      <h3 id="detail-interview">Interview talking points</h3>
      <ul>${project.talkingPoints.map(item => `<li>${item}</li>`).join('')}</ul>
    </section>`;
  projectTrigger = trigger;
  dialog.showModal();
  dialog.scrollTop = 0;
}

technologyFilters.innerHTML = [''].concat(technologies).map(technology =>
  `<button class="chip" type="button" data-technology="${technology}">${technology || 'All technologies'}</button>`
).join('');

skillFilter.innerHTML = '<option value="">All skills</option>' +
  skillGroups.flatMap(group => group.skills).map(skill => `<option>${skill}</option>`).join('');

document.querySelector('#roadmap-list').innerHTML = projects.map(project => `
  <li>
    <span class="progress-marker marker-${project.status}" aria-hidden="true"></span>
    <p class="roadmap-stage">${project.stage}</p>
    <div class="roadmap-title-row">
      <h3><button class="roadmap-open" type="button" data-open-project="${project.id}" aria-haspopup="dialog">${project.title}</button></h3>
      ${statusBadge(project)}
    </div>
    <p class="roadmap-summary">${project.summary}</p>
  </li>`).join('');

document.querySelector('#skills-grid').innerHTML = skillGroups.map(group => `
  <article class="skill-group">
    <h3>${group.title}</h3>
    <p>${group.description}</p>
    <ul role="list">${group.skills.map(skill => `<li><button class="chip" type="button" data-skill="${skill}">${skill}</button></li>`).join('')}</ul>
  </article>`).join('');

technologyFilters.addEventListener('click', event => {
  const button = event.target.closest('[data-technology]');
  if (!button) return;
  activeTechnology = button.dataset.technology;
  renderProjects();
});

skillFilter.addEventListener('change', renderProjects);

clearFilters.addEventListener('click', () => {
  activeTechnology = '';
  skillFilter.value = '';
  renderProjects();
  technologyFilters.querySelector('button').focus();
});

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-open-project]');
  if (trigger) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openProject(projects.find(project => project.id === trigger.dataset.openProject), trigger);
    return;
  }
  const skill = event.target.closest('[data-skill]');
  if (skill) {
    activeTechnology = '';
    skillFilter.value = skill.dataset.skill;
    renderProjects();
    skillFilter.focus({ preventScroll: true });
    document.querySelector('#projects').scrollIntoView();
  }
});

document.querySelector('#close-detail').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) {
    dialog.close();
  }
});
dialog.addEventListener('close', () => projectTrigger?.focus({ preventScroll: true }));

renderProjects();
