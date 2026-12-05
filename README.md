# Movie Explorer

## Project Overview

Movie Explorer is a web application that allows users to discover, search, and explore movies using data from The Movie Database (TMDB) API. Users can browse popular movies, search for specific titles, filter movies by genre, view detailed movie information, and save movies to a personal watchlist.

This project was developed as part of the IT 4403 course.

## Features

- **Popular Movies:** Browse popular movies with posters, release dates, and ratings.
- **Movie Search:** Search for movies by title.
- **Genre Filtering:** Filter movies based on available genres.
- **Sorting:** Sort movie results using different sorting options.
- **Pagination:** Navigate through multiple pages of movie results.
- **Movie Details:** View movie descriptions, runtime, genres, ratings, and release dates.
- **Watchlist:** Add and remove movies from a personal watchlist.
- **Local Storage:** Save watchlist selections so they remain available after refreshing the page.
- **Responsive Design:** Access the application on desktop, tablet, and mobile devices.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- jQuery
- AJAX
- JSON
- TMDB API
- Browser Local Storage

## API

This application uses the [TMDB API](https://developer.themoviedb.org/docs) to retrieve movie information, including popular movies, search results, genres, posters, and detailed movie data.

## Getting Started

1. Clone or download the project repository.
2. Open the project folder in Visual Studio Code.
3. Configure your TMDB API Read Access Token for local development.
4. Open `index.html` using a local development server, such as VS Code Live Server.
5. Start exploring movies!

**Note:** Do not upload private API credentials to a public GitHub repository. A secure server-side API proxy should be used for public deployment.

## Project Structure

```text
movie-explorer/
│
├── index.html
├── style.css
├── script.js
└── README.md