
/* =====================================
   MOVIE EXPLORER
   IT 4403 Term Project
   TMDB API Integration
===================================== */

// TMDB API Configuration

const API_URL = "/api/tmdb";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";

// Application State

let currentPage = 1;
let totalPages = 1;
let currentQuery = "";
let currentGenre = "";
let currentSort = "popularity.desc";

let genres = [];

// =====================================
// API REQUEST FUNCTION
// =====================================

function makeAPIRequest(endpoint, data = {}) {
    return $.ajax({
        url: `${API_URL}${endpoint}`,
        method: "GET",
        headers: {
            accept: "application/json"
        },
        data,
        dataType: "json"
    });
}
// =====================================
// LOAD POPULAR MOVIES
// =====================================

function loadPopularMovies() {

    currentQuery = "";
    currentPage = 1;

    $("#movieSectionTitle").text("Popular Movies");

    loadMovies();
}

// =====================================
// LOAD MOVIES
// =====================================

function loadMovies() {

    $("#loadingMessage").prop("hidden", false);
    $("#errorMessage").prop("hidden", true);
    $("#movieGrid").empty();
    $("#movieGrid").attr("aria-busy", "true");
    $("#resultsAnnouncement").text("Loading movies.");
    $("#previousButton").prop("disabled", true);
    $("#nextButton").prop("disabled", true);

    const endpoint = currentQuery
        ? "/search/movie"
        : "/discover/movie";

    const requestData = {
        page: currentPage
    };

    if (currentQuery) {

        requestData.query = currentQuery;

    } else {

        requestData.sort_by = currentSort;

        if (currentGenre) {
            requestData.with_genres = currentGenre;
        }
    }

    makeAPIRequest(endpoint, requestData)

        .done(function(response) {

            totalPages = response.total_pages;

            displayMovies(response.results);
            $("#resultsAnnouncement").text(
                `${response.results.length} movies loaded. Page ${currentPage}.`
        );

            updatePagination();

        })

        .fail(function(xhr) {

            console.error("TMDB API Error:", xhr);

            $("#errorMessage")
                .text("Unable to load movies. Please try again.")
                .prop("hidden", false);

        })

        .always(function() {

            $("#loadingMessage").prop("hidden", true);
            $("#movieGrid").attr("aria-busy", "false");
        });
}

// =====================================
// DISPLAY MOVIES
// =====================================

function displayMovies(movies) {

    $("#movieGrid").empty();

    if (!movies || movies.length === 0) {

        $("#movieGrid").html(
            '<p class="empty-message">No movies found. Try another search.</p>'
        );

        return;
    }

    movies.forEach(function(movie) {

        const poster = movie.poster_path
            ? `${IMAGE_URL}${movie.poster_path}`
            : "";

        const releaseDate = movie.release_date || "Unknown";
        const rating = movie.vote_average
            ? movie.vote_average.toFixed(1)
            : "Not rated";

        const posterHTML = poster
            ? `<img
                    class="movie-poster"
                    src="${poster}"
                    alt="Poster for ${escapeHTML(movie.title)}"
                    loading="lazy"
               >`
            : `<div class="poster-placeholder">No poster available</div>`;

        const movieCard = `
            <article class="movie-card">

                ${posterHTML}

                <div class="movie-info">

                    <h3>${escapeHTML(movie.title)}</h3>

                    <p>Release: ${escapeHTML(releaseDate)}</p>

                    <p class="movie-rating">
                        ★ ${rating}
                    </p>

                    <button
                        type="button"
                        class="details-button"
                        data-movie-id="${movie.id}"
                    >
                        View Details
                    </button>

                    <button
                        type="button"
                        class="watchlist-button"
                        data-movie-id="${movie.id}"
                    >
                        + Add to Watchlist
                    </button>

                </div>

            </article>
        `;

        $("#movieGrid").append(movieCard);

    });

}

// =====================================
// BASIC HTML ESCAPING
// =====================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function(character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}

// =====================================
// LOAD GENRES
// =====================================

function loadGenres() {

    makeAPIRequest("/genre/movie/list")

        .done(function(response) {

            genres = response.genres;

            genres.forEach(function(genre) {

                $("#genreFilter").append(
                    `<option value="${genre.id}">
                        ${escapeHTML(genre.name)}
                    </option>`
                );

            });

        })

        .fail(function(error) {

            console.error("Unable to load genres:", error);

        });

}

// =====================================
// SEARCH MOVIES
// =====================================

$("#searchForm").on("submit", function(event) {

    event.preventDefault();

    currentQuery = $("#searchInput").val().trim();

    currentGenre = "";
    currentPage = 1;

    $("#genreFilter").val("");

    $("#movieSectionTitle").text(
        currentQuery
            ? `Search Results: ${currentQuery}`
            : "Popular Movies"
    );

    loadMovies();

});

// =====================================
// GENRE FILTER
// =====================================

$("#genreFilter").on("change", function() {

    currentGenre = $(this).val();

    currentQuery = "";
    currentPage = 1;

    $("#searchInput").val("");

    $("#movieSectionTitle").text(
        currentGenre
            ? "Filtered Movies"
            : "Popular Movies"
    );

    loadMovies();

});

// =====================================
// SORT MOVIES
// =====================================

$("#sortFilter").on("change", function() {

    currentSort = $(this).val();

    currentPage = 1;

    loadMovies();

});

// =====================================
// PAGINATION
// =====================================

function updatePagination() {

    $("#pageNumber").text(
        `Page ${currentPage} of ${totalPages}`
    );

    $("#previousButton").prop(
        "disabled",
        currentPage <= 1
    );

    $("#nextButton").prop(
        "disabled",
        currentPage >= totalPages || totalPages === 0
    );

}

$("#previousButton").on("click", function() {

    if (currentPage > 1) {

        currentPage--;

        loadMovies();

    }

});

$("#nextButton").on("click", function() {

    if (currentPage < totalPages) {

        currentPage++;

        loadMovies();

    }

});

// =====================================
// NAVIGATION
// =====================================


// =====================================
// ACCESSIBLE SPA NAVIGATION
// =====================================

function showView(viewName) {

    $("#discoveryView").prop("hidden", viewName !== "discovery");
    $("#detailsView").prop("hidden", viewName !== "details");
    $("#watchlistView").prop("hidden", viewName !== "watchlist");

    $(".nav-button").removeClass("active");

    if (viewName === "discovery") {
        $("#discoverNav").addClass("active");
    }

    if (viewName === "watchlist") {
        $("#watchlistNav").addClass("active");
    }

    // Move keyboard focus to the newly displayed view
    let focusTarget;

    if (viewName === "discovery") {
        focusTarget = $("#discoveryView h1").first();
    } else if (viewName === "watchlist") {
        focusTarget = $("#watchlistView h1").first();
    } else {
        focusTarget = $("#movieDetails");
    }

    focusTarget.attr("tabindex", "-1").trigger("focus");

}


$("#homeLink, #discoverNav").on("click", function(event) {

    event.preventDefault();

    showView("discovery");

    loadPopularMovies();

});

$("#watchlistNav").on("click", function() {

    showView("watchlist");

    displayWatchlist();

});

// =====================================
// INITIALIZE APPLICATION
// =====================================

$(document).ready(function() {

    console.log("Movie Explorer initialized.");

    loadGenres();

    loadPopularMovies();

});

// =====================================
// MOVIE DETAILS
// =====================================

// Remember which page the user came from
let previousView = "discovery";

// Handle clicks on dynamically created movie cards
$("#movieGrid, #watchlistGrid").on(
    "click",
    ".details-button",
    function() {

        const movieId = $(this).attr("data-movie-id");

        previousView = $("#watchlistView").prop("hidden")
            ? "discovery"
            : "watchlist";

        loadMovieDetails(movieId);

    }
);

// Retrieve full movie information from TMDB
function loadMovieDetails(movieId) {

    showView("details");

    $("#movieDetails").html(
        '<p class="status-message" role="status">Loading movie details...</p>'
    );

    makeAPIRequest(`/movie/${movieId}`)

        .done(function(movie) {

            displayMovieDetails(movie);

        })

        .fail(function(error) {

            console.error("Movie Details Error:", error);

            $("#movieDetails").html(
                '<p class="error-message">Unable to load movie details. Please try again.</p>'
            );

        });

}

// Display the selected movie
function displayMovieDetails(movie) {

    const poster = movie.poster_path
        ? `${IMAGE_URL}${movie.poster_path}`
        : "";

    const genresText = movie.genres
        .map(genre => genre.name)
        .join(", ");

    const releaseDate = movie.release_date || "Unknown";

    const rating = movie.vote_average
        ? movie.vote_average.toFixed(1) + "/10"
        : "Not rated";

    const runtime = movie.runtime
        ? movie.runtime + " minutes"
        : "Not available";

    const posterHTML = poster
        ? `<img
                src="${poster}"
                class="details-poster"
                alt="Poster for ${escapeHTML(movie.title)}"
            >`
        : `<div class="poster-placeholder details-poster">
                No poster available
           </div>`;

    $("#movieDetails").html(`

        <div class="details-content">

            ${posterHTML}

            <div class="details-text">

                <h1>${escapeHTML(movie.title)}</h1>

                <p>
                    <strong>Release Date:</strong>
                    ${escapeHTML(releaseDate)}
                </p>

                <p>
                    <strong>Rating:</strong>
                    ★ ${rating}
                </p>

                <p>
                    <strong>Runtime:</strong>
                    ${runtime}
                </p>

                <p>
                    <strong>Genres:</strong>
                    ${escapeHTML(genresText || "Not available")}
                </p>

                <p>
                    <strong>Status:</strong>
                    ${escapeHTML(movie.status || "Not available")}
                </p>

                <p>
                    <strong>Overview:</strong>
                </p>

                <p>
                    ${escapeHTML(
                        movie.overview || "No description available."
                    )}
                </p>

                <button
                    type="button"
                    class="watchlist-button"
                    id="detailsWatchlistButton"
                    data-movie-id="${movie.id}"
                >
                    + Add to Watchlist
                </button>

            </div>

        </div>

    `);

    // Update button if the movie is already saved
    updateDetailsWatchlistButton(movie.id);

}

// Back button
$("#backButton").on("click", function() {

    showView(previousView);

    if (previousView === "watchlist") {
        displayWatchlist();
    }

});

// =====================================
// WATCHLIST USING LOCAL STORAGE
// =====================================

// Get saved movies from browser storage
function getWatchlist() {

    try {

        const savedMovies = localStorage.getItem("movieWatchlist");

        return savedMovies ? JSON.parse(savedMovies) : [];

    } catch (error) {

        console.error("Unable to read watchlist:", error);

        return [];

    }

}

// Save movies to browser storage
function saveWatchlist(watchlist) {

    try {

        localStorage.setItem(
            "movieWatchlist",
            JSON.stringify(watchlist)
        );

    } catch (error) {

        console.error("Unable to save watchlist:", error);

        alert("Unable to save your watchlist in this browser.");

    }

}

// Add a movie to the watchlist
function addToWatchlist(movieId) {

    const watchlist = getWatchlist();

    // Check whether the movie is already saved
    const alreadySaved = watchlist.some(
        movie => String(movie.id) === String(movieId)
    );

    if (alreadySaved) {

        alert("This movie is already in your watchlist.");

        return;

    }

    // Get movie information from the current movie cards
    makeAPIRequest(`/movie/${movieId}`)

        .done(function(movie) {

            watchlist.push(movie);

            saveWatchlist(watchlist);

            updateWatchlistButtons(movieId);

            alert(`${movie.title} was added to your watchlist!`);

            if (!$("#watchlistView").prop("hidden")) {
                displayWatchlist();
            }

        })

        .fail(function(error) {

            console.error("Unable to add movie:", error);

            alert("Unable to add this movie. Please try again.");

        });

}

// Remove a movie from the watchlist
function removeFromWatchlist(movieId) {

    const updatedWatchlist = getWatchlist().filter(
        movie => String(movie.id) !== String(movieId)
    );

    saveWatchlist(updatedWatchlist);

    displayWatchlist();

    updateWatchlistButtons(movieId);

}

// Handle Add to Watchlist buttons
$("#movieGrid, #watchlistGrid, #movieDetails").on(
    "click",
    ".watchlist-button",
    function() {

        const movieId = $(this).attr("data-movie-id");

        if ($(this).hasClass("remove-watchlist-button")) {

            removeFromWatchlist(movieId);

        } else {

            addToWatchlist(movieId);

        }

    }
);

// Update buttons on movie cards
function updateWatchlistButtons(movieId) {

    const saved = getWatchlist().some(
        movie => String(movie.id) === String(movieId)
    );

    $(
        `#movieGrid .watchlist-button[data-movie-id="${movieId}"]`
    ).each(function() {

        $(this).text(
            saved ? "✓ Added to Watchlist" : "+ Add to Watchlist"
        );

        $(this).prop("disabled", saved);

    });

    updateDetailsWatchlistButton(movieId);

}

// Update the button on the details page
function updateDetailsWatchlistButton(movieId) {

    const saved = getWatchlist().some(
        movie => String(movie.id) === String(movieId)
    );

    $("#detailsWatchlistButton")
        .text(saved ? "✓ Added to Watchlist" : "+ Add to Watchlist")
        .prop("disabled", saved);

}

// =====================================
// DISPLAY SAVED MOVIES
// =====================================

function displayWatchlist() {

    const watchlist = getWatchlist();

    $("#watchlistGrid").empty();

    $("#emptyWatchlist").prop("hidden", watchlist.length > 0);

    if (watchlist.length === 0) {
        return;
    }

    watchlist.forEach(function(movie) {

        const poster = movie.poster_path
            ? `${IMAGE_URL}${movie.poster_path}`
            : "";

        const rating = movie.vote_average
            ? movie.vote_average.toFixed(1)
            : "Not rated";

        const posterHTML = poster
            ? `<img
                    src="${poster}"
                    class="movie-poster"
                    alt="Poster for ${escapeHTML(movie.title)}"
                    loading="lazy"
                >`
            : `<div class="poster-placeholder">
                    No poster available
               </div>`;

        const movieCard = `

            <article class="movie-card">

                ${posterHTML}

                <div class="movie-info">

                    <h3>${escapeHTML(movie.title)}</h3>

                    <p>
                        Release: ${escapeHTML(
                            movie.release_date || "Unknown"
                        )}
                    </p>

                    <p class="movie-rating">
                        ★ ${rating}
                    </p>

                    <button
                        type="button"
                        class="details-button"
                        data-movie-id="${movie.id}"
                    >
                        View Details
                    </button>

                    <button
                        type="button"
                        class="watchlist-button remove-watchlist-button"
                        data-movie-id="${movie.id}"
                    >
                        Remove from Watchlist
                    </button>

                </div>

            </article>

        `;

        $("#watchlistGrid").append(movieCard);

    });

}
