let moviesData = [];

async function loadMoviesData() {
  try {
    const response = await fetch('https://japceibal.github.io/japflix_api/movies-data.json');
    moviesData = await response.json();
    console.log('Datos de películas cargados:', moviesData.length, 'películas');
  } catch (error) {
    console.error('Error al cargar los datos de películas:', error);
  }
}

// Función para generar estrellas basadas en vote_average
function generateStars(voteAverage) {
  const rating = Math.round(voteAverage / 2); // Convertir de 10 a 5 estrellas
  let stars = '';
  
  for (let i = 1; i <= 5; i++) {
    if (i <= rating) {
      stars += '<i class="fa fa-star star-rating"></i>';
    } else {
      stars += '<i class="fa fa-star-o star-rating"></i>';
    }
  }
  
  return stars;
}

// Función para formatear números grandes
function formatNumber(num) {
  if (num === 0) return 'N/A';
  return num.toLocaleString();
}

// Función para buscar películas
function searchMovies(searchTerm) {
  const searchLower = searchTerm.toLowerCase();
  
  return moviesData.filter(movie => {
    const titleMatch = movie.title.toLowerCase().includes(searchLower);
    const genresMatch = movie.genres.some(genre => genre.name.toLowerCase().includes(searchLower));
    const taglineMatch = movie.tagline && movie.tagline.toLowerCase().includes(searchLower);
    const overviewMatch = movie.overview && movie.overview.toLowerCase().includes(searchLower);
    
    return titleMatch || genresMatch || taglineMatch || overviewMatch;
  });
}

// Mostrar resultados de busqueda
function displaySearchResults(movies) {
  const lista = document.getElementById('lista');
  lista.innerHTML = '';

  if (movies.length === 0) {
    lista.innerHTML = `
      <li class="list-group-item bg-secondary text-white text-center p-4">
        <i class="fa fa-search fa-2x mb-2"></i>
        <p class="mb-0">No se encontraron películas que coincidan con tu búsqueda</p>
      </li>`;
    return;
  }

  movies.forEach(movie => {
    const listItem = document.createElement('li');
    listItem.className = 'list-group-item bg-dark text-white border-secondary movie-item';
    listItem.dataset.movieId = movie.id;
    
    listItem.innerHTML = `
      <div class="d-flex justify-content-between align-items-start">
        <div class="flex-grow-1">
          <h5 class="mb-1"><i class="fa fa-film me-2 text-primary"></i>${movie.title}</h5>
          <p class="mb-1 text-muted">${movie.tagline || '<em>Sin descripción disponible</em>'}</p>
        </div>
        <div class="text-end">
          <div class="mb-1">${generateStars(movie.vote_average)}</div>
          <small class="text-muted">${movie.vote_average.toFixed(1)}/10</small>
        </div>
      </div>
    `;

    // Agregar evento click para mostrar detalles
    listItem.addEventListener('click', () => showMovieDetails(movie));
    lista.appendChild(listItem);
  });
}

// Mostrar detalles de la película
function showMovieDetails(movie) {
  // Llenar los datos de la película
  document.getElementById('movieTitle').textContent = movie.title;
  document.getElementById('movieOverview').textContent = movie.overview || 'Sin descripción disponible';
  
  // Mostrar géneros
  const genresContainer = document.getElementById('movieGenres');
  genresContainer.innerHTML = '';
  if (movie.genres && movie.genres.length > 0) {
    const genresTitle = document.createElement('h6');
    genresTitle.innerHTML = '<i class="fa fa-tags me-2"></i>Géneros:';
    genresTitle.className = 'mb-2 text-info';
    genresContainer.appendChild(genresTitle);
    
    movie.genres.forEach(genre => {
      const badge = document.createElement('span');
      badge.className = 'badge bg-primary genre-badge me-1 mb-1';
      badge.textContent = genre.name;
      genresContainer.appendChild(badge);
    });
  } else {
    genresContainer.innerHTML = '<h6 class="mb-2 text-info"><i class="fa fa-tags me-2"></i>Géneros: <span class="text-muted">No disponibles</span></h6>';
  }

  // Llenar información adicional
  const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';
  document.getElementById('movieYear').textContent = releaseYear;
  document.getElementById('movieRuntime').textContent = movie.runtime || 'N/A';
  document.getElementById('movieBudget').textContent = formatNumber(movie.budget);
  document.getElementById('movieRevenue').textContent = formatNumber(movie.revenue);

  const movieDetailsOffcanvas = new bootstrap.Offcanvas(document.getElementById('movieDetails'));
  movieDetailsOffcanvas.show();
}


document.addEventListener('DOMContentLoaded', function() {
  loadMoviesData();

  const btnBuscar = document.getElementById('btnBuscar');
  const inputBuscar = document.getElementById('inputBuscar');

  btnBuscar.addEventListener('click', function() {
    const searchTerm = inputBuscar.value.trim();
    
    if (searchTerm === '') {
      // Mostrar mensaje (Usando una función de Bootstrap)
      const toastHtml = `
        <div class="toast align-items-center text-white bg-warning border-0" role="alert" aria-live="assertive" aria-atomic="true">
          <div class="d-flex">
            <div class="toast-body">
              <i class="fa fa-exclamation-triangle me-2"></i>Por favor, ingresa un término de búsqueda
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
          </div>
        </div>
      `;
      
      // Crear contenedor para el mensaje si no existe
      let toastContainer = document.querySelector('.toast-container');
      if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        document.body.appendChild(toastContainer);
      }
      
      toastContainer.innerHTML = toastHtml;
      const toast = new bootstrap.Toast(toastContainer.querySelector('.toast'));
      toast.show();
      return;
    }

    const results = searchMovies(searchTerm);
    displaySearchResults(results);
  });

  // Permitir búsqueda con Enter
  inputBuscar.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      btnBuscar.click();
    }
  });
});