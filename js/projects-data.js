// Loads and checks the project catalog; the Apps page renders once `portfolioProjectsReady` resolves.
(function (global) {
  'use strict';

  var required = ['id', 'title', 'description', 'href', 'catalogGroup'];

  global.portfolioProjectsReady = fetch('/js/projects-data.json', { cache: 'no-store', headers: { Accept: 'application/json' } })
    .then(function (response) {
      if (!response.ok) throw new Error('Could not load the project catalog: HTTP ' + response.status);
      return response.json();
    })
    .then(function (catalog) {
      if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.projects)) throw new TypeError('Unsupported project catalog schema.');
      catalog.projects.forEach(function (project, index) {
        required.forEach(function (key) {
          if (!project[key]) throw new TypeError('Project ' + index + ' is missing ' + key + '.');
        });
      });
      global.portfolioProjects = catalog.projects;
      return catalog;
    });
})(window);
