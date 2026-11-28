(function () {
  'use strict';

  var CATEGORIES = ['hot', 'cold'];

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function normalize(recipe, index) {
    if (!recipe || typeof recipe !== 'object') {
      throw new Error('рецепт должен быть объектом: ' + index);
    }
    if (CATEGORIES.indexOf(recipe.category) === -1) {
      throw new Error('category должен быть hot или cold: ' + index);
    }
    if (!recipe.name || typeof recipe.name !== 'string') {
      throw new Error('у рецепта должно быть название: ' + index);
    }
    var list = function (value) {
      return Array.isArray(value) ? value.map(function (item) { return String(item); }) : [];
    };
    var ingredient = function (item) {
      if (item && typeof item === 'object') {
        return {
          label: String(item.label || ''),
          tone: item.tone === 'base' || item.tone === 'accent' ? item.tone : '',
          variant: ['red', 'yellow', 'indigo', 'berry', 'citrus', 'herb', 'sweet', 'holiday', 'warm', 'herbal', 'sweet-tart', 'spiced', 'hot', 'energy', 'smooth', 'Rich', 'tropic', 'Crisp', 'Layered', 'classic', 'deep', 'celebrate', 'cherry', 'spice', 'Spiced', 'Zesty', 'Warming', 'Creamy'].indexOf(item.variant) !== -1 ? item.variant : '',
          text: String(item.text || '')
        };
      }
      return { label: '', tone: '', variant: '', text: String(item) };
    };
    var ingredients = Array.isArray(recipe.ingredients)
      ? recipe.ingredients.map(ingredient)
      : [];
    return {
      id: recipe.id || 'recipe-' + (index + 1),
      name: recipe.name,
      category: recipe.category,
      tagline: recipe.tagline || '',
      time: recipe.time || '',
      servings: recipe.servings == null ? '' : String(recipe.servings),
      ingredients: ingredients,
      steps: list(recipe.steps),
      note: recipe.note || '',
      image: recipe.image || ''
    };
  }

  function renderList(items, tag) {
    if (!items.length) return '';
    var body = items.map(function (item) {
      if (item && item.label) {
        var cls = item.tone ? ' tone-' + item.tone : '';
        var label = escapeHtml(item.label);
        if (item.variant) {
          var token = 'v ' + item.variant;
          label = label.replace(token, '<span class="v-' + item.variant + '">' + token + '</span>');
        }
        return '<li><span class="ing-label' + cls + '">' + label + '</span>: ' + escapeHtml(item.text) + '</li>';
      }
      return '<li>' + escapeHtml(item && item.text != null ? item.text : item) + '</li>';
    }).join('');
    return '<h4>' + (tag === 'ul' ? 'Ингредиенты' : 'Приготовление') + '</h4><' + tag + '>' + body + '</' + tag + '>';
  }

  var allRecipes = [];
  var openId = '';

  function drinkItem(recipe, index) {
    return '<button class="drink-item" type="button" data-id="' + escapeHtml(recipe.id) + '" aria-expanded="false">' +
      '<span class="num">' + (index + 1) + '.</span>' +
      '<span class="drink-name is-' + recipe.category + '">' + escapeHtml(recipe.name) + '</span>' +
      '<span class="drink-time">' + escapeHtml(recipe.time) + '</span>' +
    '</button>';
  }

  function recipePanel(recipe) {
    var meta = [
      recipe.time ? '<span class="pill">' + escapeHtml(recipe.time) + '</span>' : '',
      recipe.servings ? '<span class="pill">' + escapeHtml(recipe.servings) + '</span>' : ''
    ].join('');
    var note = recipe.note
      ? '<p class="note">' + escapeHtml(recipe.note) + '</p>'
      : '';
    var image = recipe.image
      ? '<img class="card-image" data-src="' + escapeHtml(recipe.image) + '" alt="' + escapeHtml(recipe.name) + '" loading="lazy">'
      : '';
    return '' +
      '<h3 class="is-' + recipe.category + '">' + escapeHtml(recipe.name) + '</h3>' +
      '<p class="tagline">' + escapeHtml(recipe.tagline) + '</p>' +
      '<div class="meta">' + meta + '</div>' +
      image +
      renderList(recipe.ingredients, 'ul') +
      renderList(recipe.steps, 'ol') +
      note;
  }

  function render() {
    allRecipes = (window.RECIPES || []).map(normalize);
    CATEGORIES.forEach(function (category) {
      var list = document.querySelector('[data-list="' + category + '"]');
      var count = document.querySelector('[data-count="' + category + '"]');
      var items = allRecipes.filter(function (recipe) { return recipe.category === category; });
      if (list) {
        list.innerHTML = items.length
          ? items.map(drinkItem).join('')
          : '<p class="empty">Рецепты скоро появятся.</p>';
      }
      if (count) count.textContent = String(items.length);
    });
    closeRecipe();
  }

  function closeRecipe() {
    var panel = document.getElementById('recipe-panel');
    if (panel) {
      panel.hidden = true;
      panel.innerHTML = '';
    }
    openId = '';
    document.querySelectorAll('.drink-item').forEach(function (item) {
      item.classList.remove('selected');
      item.setAttribute('aria-expanded', 'false');
    });
  }

  function openRecipe(id) {
    var panel = document.getElementById('recipe-panel');
    if (!panel) return;
    if (openId === id) {
      closeRecipe();
      return;
    }
    var recipe = allRecipes.filter(function (item) { return item.id === id; })[0];
    if (!recipe) return;
    openId = id;
    panel.innerHTML = recipePanel(recipe);
    panel.hidden = false;
    var image = panel.querySelector('.card-image[data-src]');
    if (image) {
      image.src = image.getAttribute('data-src');
      image.removeAttribute('data-src');
    }
    document.querySelectorAll('.drink-item').forEach(function (item) {
      var active = item.getAttribute('data-id') === id;
      item.classList.toggle('selected', active);
      item.setAttribute('aria-expanded', String(active));
    });
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderGarlandStrip(el, vertical) {
    if (!el) return;
    var size = vertical ? el.clientHeight : el.clientWidth;
    var glyphs = ['⛄', '🔔', '🎄', '⭐', '🎁', '✨', '🎅'];
    var offsets = [10, 32, 54, 76, 98, 120, 142];
    var html = '';
    for (var base = 0; base < size; base += 176) {
      glyphs.forEach(function (glyph, i) {
        var pos = base + offsets[i];
        if (pos < size) {
          var style = vertical
            ? 'top:' + pos + 'px;left:9px'
            : 'left:' + pos + 'px';
          html += '<span class="garland-emoji" style="' + style + '">' + glyph + '</span>';
        }
      });
    }
    el.innerHTML = html;
  }

  function renderGarland() {
    renderGarlandStrip(document.querySelector('.garland-top'), false);
    renderGarlandStrip(document.querySelector('.garland-left'), true);
  }

  document.addEventListener('click', function (event) {
    var item = event.target.closest('.drink-item');
    if (!item) return;
    openRecipe(item.getAttribute('data-id'));
  });

  document.addEventListener('DOMContentLoaded', function () {
    render();
    renderGarland();
  });
  window.addEventListener('resize', renderGarland);
  window.__drinks = { normalize: normalize, render: render, renderGarland: renderGarland, openRecipe: openRecipe, closeRecipe: closeRecipe, categories: CATEGORIES };
})();
