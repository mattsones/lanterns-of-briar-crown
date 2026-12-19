// Explicitly opt in on the local development server. Production always follows the player route.
export const reviewTools = import.meta.env.DEV && new URLSearchParams(window.location.search).get("tools") === "1";
