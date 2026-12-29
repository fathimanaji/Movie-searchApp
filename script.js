const API_KEY = "bbf9c4a4";
const BASE_URL = "https://www.omdbapi.com/";
const favouriteTitle = document.getElementById("favouriteTitle");
const movieInput = document.getElementById("movieInput");
const searchButton = document.getElementById("searchButton");
const movieContainer = document.getElementById("movieContainer");
const errorMessage = document.getElementById("errorMessage");
const loading = document.getElementById("loading");
const movieDetails = document.getElementById("movieDetails");
const favouriteContainer = document.getElementById("favouriteContainer");
const clearAll = document.getElementById("clearAll")
let favouriteMovies = JSON.parse(localStorage.getItem("favouriteMovies")) || [];

searchButton.addEventListener("click", getMovie);

async function getMovie() {
    const movieName = movieInput.value.trim();

  if (movieName === "") {
    errorMessage.textContent = "Please enter a movie name";
    movieContainer.innerHTML = "";
    document.getElementById("searchTitle").style.display = "none";
    return;
}
  errorMessage.textContent = "";
    loading.textContent = "Loading...";
try{
   
const Url = `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(movieName)}`;

const response = await fetch(Url);
const data = await response.json();

if (data.Response === "False") {
    loading.textContent = "";
    errorMessage.textContent = "Movie not found";
    movieContainer.innerHTML = "";
    document.getElementById("searchTitle").style.display = "none";
    return;
}

const result = data.Search.map(movie => {
    return `
        <div class="movie-card" data-id="${movie.imdbID}">
            <img 
                src="${movie.Poster === "N/A" ? "https://placehold.co/200x300?text=No+Poster" : movie.Poster}"
                onerror="this.onerror=null; this.src='https://placehold.co/200x300?text=No+Poster'"
                alt="${movie.Title}"
            >
            <h3>${movie.Title}</h3>
            <p>${movie.Year}</p>
            <button class="favourite-btn" data-id="${movie.imdbID}">
                ❤️ Favourite
            </button>
        </div>
    `;
});

movieContainer.innerHTML = result.join("");
document.getElementById("searchTitle").style.display = "block";

} catch(error) {
    errorMessage.textContent = "Something went wrong. Please check your internet connection.";
    movieContainer.innerHTML = "";
    console.log(error);
}

loading.textContent = "";
}

movieInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getMovie();
    }
});

async function getMovieDetails(imdbID) {
    try {
     const detailsUrl = `${BASE_URL}?apikey=${API_KEY}&i=${imdbID}`;

        const response = await fetch(detailsUrl);
        const detailsData = await response.json();

       movieDetails.innerHTML = `
   

    <div class="details-content">
        <img src="${detailsData.Poster === "N/A" ? "https://placehold.co/200x300?text=No+Poster" : detailsData.Poster}">

        <div class="details-info">
            <h2>${detailsData.Title}</h2>
            <p>Year: ${detailsData.Year}</p>
            <p>Genre: ${detailsData.Genre}</p>
            <p>Director: ${detailsData.Director}</p>
            <p>Actors: ${detailsData.Actors}</p>
            <p>Rating: ${detailsData.imdbRating}</p>
            <p>Plot: ${detailsData.Plot}</p>
        </div>
    </div>
     <button id="closeDetails">✖ Close</button>
`;
movieDetails.style.display = "block";
    } catch(error) {
        console.log(error);
    }
}

movieDetails.addEventListener("click", function(event) {

    if (event.target.id === "closeDetails") {
        movieDetails.innerHTML = "";
          movieDetails.style.display = "none";
    }

});


async function addToFavourite(imdbID) {

    const alreadyFavourite = favouriteMovies.some(item => {
        return item.imdbID === imdbID;
    });

    if (alreadyFavourite) {
        alert("Movie already in favourites");
        return;
    }

try{
    const response = await fetch(
        `${BASE_URL}?apikey=${API_KEY}&i=${imdbID}`
    );

    const movie = await response.json();

    favouriteMovies.push(movie);

    localStorage.setItem("favouriteMovies", JSON.stringify(favouriteMovies));

    displayFavouriteMovies();
}
 catch(error) {
    console.log(error);
    alert("Something went wrong. Please try again.");
}
}


favouriteContainer.addEventListener("click", function(event) {

    const removeButton = event.target.closest(".remove-favourite");

    if (removeButton) {
        const imdbID = removeButton.dataset.id;

        favouriteMovies = favouriteMovies.filter(movie => {
            return movie.imdbID !== imdbID;
        });

        localStorage.setItem("favouriteMovies", JSON.stringify(favouriteMovies));

        displayFavouriteMovies();
        return;
    }

    const card = event.target.closest(".movie-card");

    if (card) {
        getMovieDetails(card.dataset.id);
    }
});

clearAll.addEventListener("click", () => {

    if (confirm("Are you sure you want to clear all favourites?")) {

        favouriteMovies = [];

        localStorage.setItem("favouriteMovies", JSON.stringify(favouriteMovies));

        displayFavouriteMovies();
    }

});

movieContainer.addEventListener("click", function(event) {
    const favouriteButton = event.target.closest(".favourite-btn");
if (favouriteButton) {
    const imdbID = favouriteButton.dataset.id;
    addToFavourite(imdbID);
    return;
}
    const card = event.target.closest(".movie-card");

    if (card) {
        getMovieDetails(card.dataset.id);
    }
});
 displayFavouriteMovies(); 


function displayFavouriteMovies() {

    favouriteContainer.innerHTML = "";


if (favouriteMovies.length === 0) {
    favouriteTitle.style.display = "none";
    clearAll.style.display = "none";
    favouriteContainer.innerHTML = "";
    return;
}

favouriteTitle.style.display = "block";
clearAll.style.display = "block";

    favouriteMovies.forEach(movie => {

        favouriteContainer.innerHTML += `
            <div class="movie-card" data-id="${movie.imdbID}">
                <img src="${movie.Poster}">
                <h3>${movie.Title}</h3>
                <p>${movie.Year}</p>

                <button class="remove-favourite" data-id="${movie.imdbID}">
                    Remove ❤️
                </button>
            </div>
        `;

    });

}


   