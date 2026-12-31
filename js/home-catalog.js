/* Local-only catalogue and resume. Static cards remain available without JS. */
(function () {
  'use strict';
  var fr = document.documentElement.lang.indexOf('fr') === 0;
  var cards = Array.from(document.querySelectorAll('.lesson-group .topic-card'));
  var controls = document.querySelector('.dcc-catalog-controls');
  if (!controls) return;
  controls.hidden = false;
  var input = document.getElementById('dcc-lesson-search');
  var group = 'all';
  function filter() {
    var count = 0, query = input.value.trim().toLocaleLowerCase();
    document.querySelectorAll('.lesson-group').forEach(function (section) {
      var shown = 0;
      section.querySelectorAll('.topic-card').forEach(function (card) {
        card.hidden = !((group === 'all' || section.dataset.groupKey === group) && card.textContent.toLocaleLowerCase().includes(query));
        if (!card.hidden) { shown++; count++; }
      });
      section.hidden = shown === 0;
    });
    document.getElementById('dcc-lesson-status').textContent = count ? '' : (fr ? 'Essayez un autre mot.' : 'Try another word.');
  }
  input.addEventListener('input', filter);
  document.querySelectorAll('[data-lesson-filter]').forEach(function (button) {
    button.addEventListener('click', function () {
      group = button.dataset.lessonFilter;
      document.querySelectorAll('[data-lesson-filter]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
      filter();
    });
  });
  var resume = document.getElementById('dcc-resume');
  cards.forEach(function (card) {
    if (!window.DCC || !window.DCC.winCount(card.dataset.moduleKey)) return;
    card.querySelector('[data-card-status]').hidden = false;
    if (resume.hidden) {
      var link = card.querySelector('h3 a').cloneNode(true);
      resume.appendChild(document.createTextNode(fr ? 'Continuer : ' : 'Continue: '));
      resume.appendChild(link);
      resume.appendChild(document.createTextNode(fr ? '. Progrès enregistrés dans ce navigateur.' : '. Progress saved in this browser.'));
      resume.hidden = false;
    }
  });
  var wins = window.DCC && window.DCC.winCount('helper-scam');
  if (wins) {
    document.getElementById('home-wins').hidden = false;
    document.getElementById('home-wins-count').textContent = fr ? 'Exercices terminés : ' + wins : 'Practices completed: ' + wins;
  }
})();
