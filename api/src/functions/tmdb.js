const { app } = require("@azure/functions");

const TMDB_BASE_URL = "https://api.themoviedb.org/3";

const ALLOWED_PATHS = [
    "genre/movie/list",
    "discover/movie",
    "search/movie"
];

const ALLOWED_QUERY_PARAMS = [
    "page",
    "query",
    "sort_by",
    "with_genres"
];

app.http("tmdb", {
    methods: ["GET"],
    authLevel: "anonymous",
    route: "tmdb/{*path}",

    handler: async (request, context) => {

        const token = process.env.TMDB_API_READ_ACCESS_TOKEN;

        if (!token) {
            return {
                status: 500,
                jsonBody: {
                    error: "TMDB API token is not configured."
                }
            };
        }

        const path = request.params.path || "";

        const validPath =
            ALLOWED_PATHS.includes(path) ||
            /^movie\/\d+$/.test(path);

        if (!validPath) {
            return {
                status: 404,
                jsonBody: {
                    error: "Invalid TMDB request."
                }
            };
        }

        try {
            const incomingURL = new URL(request.url);
            const queryParams = new URLSearchParams();

            ALLOWED_QUERY_PARAMS.forEach((param) => {
                const value = incomingURL.searchParams.get(param);

                if (value) {
                    queryParams.set(param, value);
                }
            });

            const queryString = queryParams.toString();

            const tmdbURL =
                `${TMDB_BASE_URL}/${path}` +
                (queryString ? `?${queryString}` : "");

            const response = await fetch(tmdbURL, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json"
                }
            });

            const data = await response.json();

            return {
                status: response.ok ? 200 : 502,
                jsonBody: data
            };

        } catch (error) {

            context.error("TMDB request failed:", error);

            return {
                status: 502,
                jsonBody: {
                    error: "Unable to retrieve movie information."
                }
            };
        }
    }
});
