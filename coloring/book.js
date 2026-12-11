'use strict';

window.MiniColoring = (() => {
  const drawings = [
    {
      id: 'plant-shop', title: 'The Plant Shop', artwork: 'assets/coloring/plant-shop.png',
      description: 'A little plant shop with a striped awning, potted plants, a sunny sky, and Glup watering a tulip.',
    },
    {
      id: 'bakery', title: 'The Bakery', artwork: 'assets/coloring/bakery.webp',
      description: 'A little bakery with croissants in the window, a bread basket outside, and Glup holding a bun.',
    },
    {
      id: 'toy-shop', title: 'The Toy Shop', artwork: 'assets/coloring/toy-shop.webp',
      description: 'A toy shop with a teddy bear and a train in the window, and Glup pulling a toy duck.',
    },
    {
      id: 'ice-cream-shop', title: 'The Ice Cream Shop', artwork: 'assets/coloring/ice-cream-shop.webp',
      description: 'An ice cream shop with a big cone sign, cups in the window, and Glup holding an ice cream cone.',
    },
  ].map(drawing => ({...drawing, colors: new Map(), history: []}));
  const palette = [
    ['Red', '#ed6267'], ['Orange', '#f59a50'], ['Yellow', '#f7cd51'], ['Lime', '#9bc655'],
    ['Green', '#57ae77'], ['Teal', '#58bdbe'], ['Blue', '#59a2dd'], ['Purple', '#a88add'],
    ['Pink', '#eb9fc4'], ['Brown', '#aa7151'], ['Slate', '#738891'], ['White', '#ffffff'],
  ].map(([name, hex]) => ({
    name,
    hex,
    rgb: hex.slice(1).match(/../g).map(channel => Number.parseInt(channel, 16)),
  }));
  let selectedColor = 4;

  function card() {
    const {artwork, title} = drawings[0];
    return `<section class="coloring-library" aria-labelledby="coloring-library-title">
      <h2 class="home-section-title" id="coloring-library-title" tabindex="-1">Coloring Books</h2>
      <button class="coloring-cover" data-action="coloring-library" aria-label="Choose a coloring page">
        <img src="${artwork}" width="1254" height="1254" alt="" loading="lazy" decoding="async">
        <span class="coloring-cover-copy">
          <span class="coloring-cover-title">${title}</span>
          <span class="coloring-cover-cta" aria-hidden="true">Choose a page</span>
        </span>
      </button>
    </section>`;
  }

  function gallery(root) {
    root.innerHTML = `<section class="coloring-book coloring-gallery" aria-labelledby="coloring-gallery-title">
      <button type="button" class="book-home coloring-home" data-action="coloring-home" aria-label="Back to home"><span aria-hidden="true">‹</span> Back</button>
      <h1 id="coloring-gallery-title">Coloring Books</h1>
      <p class="coloring-gallery-intro">Choose a picture to color.</p>
      <div class="coloring-gallery-grid">
        ${drawings.map(({id, title, artwork}) => `<button type="button" class="coloring-page-card" id="coloring-page-${id}"
          data-action="coloring" data-drawing="${id}" aria-label="Color ${title}">
          <img src="${artwork}" width="1254" height="1254" alt="" loading="lazy" decoding="async">
          <span>${title}</span>
        </button>`).join('')}
      </div>
    </section>`;
  }

  // Label the light areas once, so a painted area stays separate from its neighbors.
  function findAreas(image) {
    const {data, width} = image;
    const length = data.length / 4;
    const labels = new Int32Array(length);
    const queue = new Int32Array(length);
    const areas = [];
    for (let pixel = 0; pixel < length; pixel++) {
      if (data[pixel * 4] < 165) labels[pixel] = -1;
    }

    let label = 0;
    let tail = 0;
    function visit(pixel) {
      if (labels[pixel] !== 0) return;
      labels[pixel] = label;
      queue[tail++] = pixel;
    }

    for (let start = 0; start < length; start++) {
      if (labels[start] !== 0) continue;
      label++;
      tail = 0;
      visit(start);
      let sumX = 0;
      let sumY = 0;
      for (let head = 0; head < tail; head++) {
        const pixel = queue[head];
        const x = pixel % width;
        sumX += x;
        sumY += Math.floor(pixel / width);
        if (x > 0) visit(pixel - 1);
        if (x < width - 1) visit(pixel + 1);
        if (pixel >= width) visit(pixel - width);
        if (pixel < length - width) visit(pixel + width);
      }
      if (tail < 180) {
        for (let index = 0; index < tail; index++) labels[queue[index]] = -1;
        continue;
      }

      const centerX = sumX / tail;
      const centerY = sumY / tail;
      let closest = start;
      let distance = Infinity;
      for (let index = 0; index < tail; index++) {
        const pixel = queue[index];
        const squaredDistance = (pixel % width - centerX) ** 2 + (Math.floor(pixel / width) - centerY) ** 2;
        if (squaredDistance < distance) {
          distance = squaredDistance;
          closest = pixel;
        }
      }
      areas.push({id: label, x: closest % width, y: Math.floor(closest / width)});
    }
    return {labels, areas};
  }

  async function open(root, id) {
    const drawing = drawings.find(page => page.id === id) || drawings[0];
    const {title, artwork, description, history} = drawing;
    root.innerHTML = `<section class="coloring-book" aria-labelledby="coloring-title">
      <button type="button" class="book-home coloring-home" data-action="coloring-library" data-drawing="${drawing.id}" aria-label="Back to Coloring Books"><span aria-hidden="true">‹</span> Back</button>
      <h1 id="coloring-title">${title}</h1>
      <div class="coloring-workspace">
        <div class="coloring-tools">
          <p class="coloring-instructions">Pick a color, then tap the picture.</p>
          <div class="coloring-palette" role="group" aria-label="Paint colors">
            ${palette.map(({name, hex}, index) => `<button type="button" class="coloring-swatch" data-color="${index}" style="--swatch:${hex}" aria-label="${name}" aria-pressed="${index === selectedColor}" title="${name}"></button>`).join('')}
          </div>
          <div class="coloring-actions">
            <button type="button" data-coloring="undo" disabled>Undo</button>
            <button type="button" data-coloring="clear" disabled>Clear</button>
          </div>
          <p class="coloring-status" role="status">Loading page…</p>
        </div>
        <div class="coloring-paper">
          <canvas width="1254" height="1254" tabindex="0" aria-label="${description}" aria-describedby="coloring-keys">
            ${description}
          </canvas>
          <span class="coloring-cursor" aria-hidden="true"></span>
        </div>
      </div>
      <p class="coloring-sr-only" id="coloring-keys">Use the arrow keys to pick an area. Press Enter or Space to color it.</p>
    </section>`;

    const book = root.querySelector('.coloring-book');
    const canvas = book.querySelector('canvas');
    const status = book.querySelector('.coloring-status');
    const cursor = book.querySelector('.coloring-cursor');
    const undo = book.querySelector('[data-coloring="undo"]');
    const clear = book.querySelector('[data-coloring="clear"]');
    const swatches = [...book.querySelectorAll('[data-color]')];
    const image = new Image();
    image.src = artwork;
    let context;
    let original;

    try {
      await image.decode();
      if (!book.isConnected) return;
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      context = canvas.getContext('2d', {willReadFrequently: true});
      if (!context) throw new Error('Canvas is unavailable');
      context.drawImage(image, 0, 0);
      original = context.getImageData(0, 0, canvas.width, canvas.height);
    } catch (error) {
      status.textContent = error.name === 'SecurityError'
        ? 'Open Mini Gamers Club in a web preview to color this page.'
        : 'This page could not open. Go back and try again.';
      return;
    }

    const frame = context.createImageData(canvas.width, canvas.height);
    const {labels, areas} = findAreas(original);
    if (areas.length === 0) {
      status.textContent = 'This drawing has no areas to color.';
      return;
    }
    let areaIndex = Math.min(1, areas.length - 1);

    function draw() {
      frame.data.set(original.data);
      if (drawing.colors.size) {
        const paint = [];
        for (const [id, color] of drawing.colors) paint[id] = palette[color].rgb;
        for (let pixel = 0; pixel < labels.length; pixel++) {
          const color = paint[labels[pixel]];
          if (!color) continue;
          const offset = pixel * 4;
          const light = original.data[offset] / 255;
          frame.data[offset] = color[0] * light;
          frame.data[offset + 1] = color[1] * light;
          frame.data[offset + 2] = color[2] * light;
        }
      }
      context.putImageData(frame, 0, 0);
      undo.disabled = history.length === 0;
      clear.disabled = drawing.colors.size === 0;
    }

    function remember() {
      if (history.length === 60) history.shift();
      history.push(new Map(drawing.colors));
    }

    function fill(id) {
      if (id <= 0 || (drawing.colors.get(id) ?? palette.length - 1) === selectedColor) return;
      remember();
      if (selectedColor === palette.length - 1) drawing.colors.delete(id);
      else drawing.colors.set(id, selectedColor);
      draw();
      status.textContent = `Painted ${palette[selectedColor].name.toLowerCase()}.`;
    }

    function pointToArea() {
      const area = areas[areaIndex];
      cursor.style.left = `${(area.x + 0.5) / canvas.width * 100}%`;
      cursor.style.top = `${(area.y + 0.5) / canvas.height * 100}%`;
    }

    swatches.forEach((swatch, index) => swatch.addEventListener('click', () => {
      swatches[selectedColor].setAttribute('aria-pressed', 'false');
      selectedColor = index;
      swatch.setAttribute('aria-pressed', 'true');
      status.textContent = `${palette[index].name} selected.`;
    }));

    // Keep the viewport steady and only fill on a tap, never on a drag.
    let pointerStart = null;
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      pointerStart = {id: event.pointerId, x: event.clientX, y: event.clientY};
    });
    function moved(event) {
      return Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 8;
    }
    canvas.addEventListener('pointermove', event => {
      if (pointerStart?.id === event.pointerId && moved(event)) pointerStart = null;
    });
    for (const name of ['pointercancel', 'pointerleave']) {
      canvas.addEventListener(name, event => {
        if (pointerStart?.id === event.pointerId) pointerStart = null;
      });
    }
    canvas.addEventListener('pointerup', event => {
      if (pointerStart?.id !== event.pointerId) return;
      const tap = !moved(event);
      pointerStart = null;
      if (!tap) return;
      const rect = canvas.getBoundingClientRect();
      const x = Math.floor((event.clientX - rect.left) / rect.width * canvas.width);
      const y = Math.floor((event.clientY - rect.top) / rect.height * canvas.height);
      if (x >= 0 && x < canvas.width && y >= 0 && y < canvas.height) fill(labels[y * canvas.width + x]);
    });
    canvas.addEventListener('keydown', event => {
      const previous = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
      const next = event.key === 'ArrowDown' || event.key === 'ArrowRight';
      if (previous || next) {
        event.preventDefault();
        areaIndex = (areaIndex + (previous ? -1 : 1) + areas.length) % areas.length;
        pointToArea();
        status.textContent = `Area ${areaIndex + 1} of ${areas.length}.`;
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        fill(areas[areaIndex].id);
      }
    });

    undo.addEventListener('click', () => {
      drawing.colors = history.pop();
      draw();
      status.textContent = 'Undone.';
    });
    clear.addEventListener('click', () => {
      remember();
      drawing.colors.clear();
      draw();
      status.textContent = 'Page cleared.';
    });

    pointToArea();
    draw();
    status.textContent = `${palette[selectedColor].name} selected.`;
  }

  return {card, gallery, open};
})();
