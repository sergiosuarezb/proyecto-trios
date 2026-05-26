const GHIBLI_BASE_URL = "https://ghibliapi.vercel.app";
 
// ── Fetch all films ─────────────────────────────────────────
export async function getAllFilms() {
  try {
    const response = await fetch(`${GHIBLI_BASE_URL}/films/`);
    if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
    const films = await response.json();
    return films;
  } catch (error) {
    console.error("Error fetching films:", error);
    throw error;
  }
}
 
// ── Fetch a single film by ID ────────────────────────────────
export async function getFilmById(id) {
  try {
    const response = await fetch(`${GHIBLI_BASE_URL}/films/${id}`);
    if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
    const film = await response.json();
    return film;
  } catch (error) {
    console.error(`Error fetching film with id ${id}:`, error);
    throw error;
  }
}
 
// ── Fetch all people (characters) ───────────────────────────
export async function getAllPeople() {
  try {
    const response = await fetch(`${GHIBLI_BASE_URL}/people/`);
    if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
    const people = await response.json();
    return people;
  } catch (error) {
    console.error("Error fetching people:", error);
    throw error;
  }
}
 
// ── Fetch all locations ──────────────────────────────────────
export async function getAllLocations() {
  try {
    const response = await fetch(`${GHIBLI_BASE_URL}/locations/`);
    if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
    const locations = await response.json();
    return locations;
  } catch (error) {
    console.error("Error fetching locations:", error);
    throw error;
  }
}
 
// ── Fetch all species ────────────────────────────────────────
export async function getAllSpecies() {
  try {
    const response = await fetch(`${GHIBLI_BASE_URL}/species/`);
    if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
    const species = await response.json();
    return species;
  } catch (error) {
    console.error("Error fetching species:", error);
    throw error;
  }
}
 
// ── Fetch all vehicles ───────────────────────────────────────
export async function getAllVehicles() {
  try {
    const response = await fetch(`${GHIBLI_BASE_URL}/vehicles/`);
    if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
    const vehicles = await response.json();
    return vehicles;
  } catch (error) {
    console.error("Error fetching vehicles:", error);
    throw error;
  }
}
 
// ── Helper: filter films by director ────────────────────────
export function filterFilmsByDirector(films, director) {
  return films.filter((film) =>
    film.director.toLowerCase().includes(director.toLowerCase())
  );
}
 
// ── Helper: sort films by release date ──────────────────────
export function sortFilmsByYear(films, order = "asc") {
  return [...films].sort((a, b) =>
    order === "asc"
      ? Number(a.release_date) - Number(b.release_date)
      : Number(b.release_date) - Number(a.release_date)
  );
}
 
// ── Helper: sort films by Rotten Tomatoes score ──────────────
export function sortFilmsByScore(films, order = "desc") {
  return [...films].sort((a, b) =>
    order === "desc"
      ? Number(b.rt_score) - Number(a.rt_score)
      : Number(a.rt_score) - Number(b.rt_score)
  );
}