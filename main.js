const input = document.getElementById('search');
const btn = document.getElementById('btnSearch');
const results = document.getElementById('results');

btn.addEventListener('click', () => {
  const query = input.value.trim();
  if (!query) {
    showMessage('Por favor escribe el nombre de un cóctel.');
    return;
  }
  fetchCocktails(query);
});

async function fetchCocktails(name) {
  results.innerHTML = `<div class="text-center text-muted">Cargando...</div>`;

  try {
    const res = await fetch(`https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${name}`);
    if (!res.ok) throw new Error('Error en la red');
    const data = await res.json();

    if (data.error === 'offline') throw new Error('offline');
    if (!data.drinks) {
      showMessage('No se encontraron resultados.');
      return;
    }

    renderCards(data.drinks);
  } catch (err) {
    console.warn('Sin conexión o error:', err);

    // Simulamos una "respuesta de API" local (mock)
    const offlineMock = {
      drinks: [
        {
          strDrink: "Modo Offline Activo",
          strDrinkThumb: "./img/img_offline.jpg",
          strCategory: "Sin conexión",
          strAlcoholic: "Desconocido",
          strGlass: "N/A",
        }
      ]
    };

    // Reutilizamos el mismo renderizado
    renderCards(offlineMock.drinks);
  }
}

function renderCards(drinks) {
  results.innerHTML = '';
  drinks.forEach(drink => {
    const card = document.createElement('div');
    card.className = 'col-sm-6 col-md-4 col-lg-3';
    card.innerHTML = `
      <div class="card shadow-sm h-100">
        <img src="${drink.strDrinkThumb}" class="card-img-top" alt="${drink.strDrink}">
        <div class="card-body">
          <h5 class="card-title">${drink.strDrink}</h5>
          <p class="card-text text-muted small mb-1"><strong>Categoría:</strong> ${drink.strCategory}</p>
          <p class="card-text text-muted small"><strong>Tipo:</strong> ${drink.strAlcoholic}</p>
          <p class="card-text small"><strong>Vaso:</strong> ${drink.strGlass}</p>
        </div>
      </div>
    `;
    results.appendChild(card);
  });
}

function showMessage(msg) {
  results.innerHTML = `<div class="text-center text-muted">${msg}</div>`;
}
