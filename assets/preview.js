(() => {
  const search = document.querySelector('form.search');
  if (!search) return;
  const params = new URLSearchParams(location.search);
  const date = new Date();
  const localDate = (offset) => {
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
    return new Date(day - day.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  document.body.dataset.today = localDate(0);
  search.elements.arrival.min = localDate(0);
  search.elements.arrival.value = params.get('arrival') || localDate(2);
  if (search.elements.arrival.value < localDate(0)) search.elements.arrival.value = localDate(2);
  search.elements.departure.value = params.get('departure') || localDate(3);
  for (const name of ['people', 'qty']) {
    const input = search.elements[name];
    const value = params.get(name);
    if (value && [...input.options].some((option) => option.value === value)) input.value = value;
  }

  const form = document.getElementById('filters');
  if (!form) return;
  const results = document.querySelector('[data-room-results]');
  const cards = [...results.querySelectorAll('[data-details]')].map((row) => ({
    row,
    ...JSON.parse(row.dataset.details),
  }));
  function update() {
    const options = new FormData(form);
    const min = Number(options.get('min') || 0);
    const max = Number(options.get('max') || Infinity);
    const guests = Number(search.elements.people.value);
    const rooms = Number(search.elements.qty.value);
    const minimumCapacity = Number(options.get('capacity') || 1);
    const types = options.getAll('type[]');
    const amenities = options.getAll('features[]');
    const sort = options.get('sort');
    const ordered = [...cards].sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name);
      return sort === 'high' ? b.rate - a.rate : a.rate - b.rate;
    });
    let count = 0;
    for (const room of ordered) {
      const fits = room.rate >= min && room.rate <= max && room.capacity >= minimumCapacity &&
        room.capacity * rooms >= guests && (!types.length || types.includes(room.id)) &&
        amenities.every((option) => room.amenities.includes(option));
      room.row.hidden = !fits;
      count += Number(fits);
      results.append(room.row);
    }
    document.querySelector('[data-found]').textContent = count + (count === 1 ? ' room type found' : ' room types found');
    results.querySelector('[data-preview-empty]').hidden = count !== 0;
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    update();
  });
  document.addEventListener('change', (event) => {
    if (event.target.form === form || event.target.form === search) update();
  });
  update();
})();
