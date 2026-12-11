import "./custom.js";

const sitename = "DECEASED";
const gamesContainer = document.getElementById("gamesContainer");
const searchInput = document.getElementById("searchInput");
const gameCount = document.getElementById("gameCount");
const serverUrl = "https://gms.parcoil.com";
let gamesData = [];

document.title = sitename;
document.getElementById("title").textContent = sitename;

function displayGames(list) {
  gamesContainer.innerHTML = "";
  list.forEach((game) => {
    const card = document.createElement("article");
    card.className = "game";
    const image = document.createElement("img");
    image.src = `${serverUrl}/${game.url}/${game.image}`;
    image.alt = game.name;
    image.loading = "lazy";
    image.onerror = () => { image.style.visibility = "hidden"; };
    const name = document.createElement("p");
    name.textContent = game.name;
    card.append(image, name);
    card.addEventListener("click", () => {
      window.location.href = `play.html?gameurl=${encodeURIComponent(game.url + "/")}`;
    });
    gamesContainer.appendChild(card);
  });
  gameCount.textContent = `${gamesData.length} games in the library`;
}

searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase();
  displayGames(gamesData.filter(game => game.name.toLowerCase().includes(query)));
});

document.getElementById("searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;
  if (/^(https?:\/\/|www\.)/i.test(query)) {
    window.open(query.startsWith("www.") ? `https://${query}` : query, "_blank", "noopener,noreferrer");
  } else if (/^[\w.-]+\.[a-z]{2,}([/:?#].*)?$/i.test(query)) {
    window.open(`https://${query}`, "_blank", "noopener,noreferrer");
  } else {
    window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, "_blank", "noopener,noreferrer");
  }
});

const settingsButton = document.getElementById("settingsButton");
const settingsPanel = document.getElementById("settingsPanel");
settingsButton.addEventListener("click", () => {
  settingsPanel.hidden = !settingsPanel.hidden;
});
document.getElementById("compactToggle").addEventListener("change", event => {
  document.body.classList.toggle("compact", event.target.checked);
});
document.getElementById("dimToggle").addEventListener("change", event => {
  document.body.classList.toggle("dimmed", event.target.checked);
});

fetch("./config/games.json")
  .then(response => {
    if (!response.ok) throw new Error("Could not load games list");
    return response.json();
  })
  .then(data => {
    gamesData = Array.isArray(data) ? data : [];
    document.getElementById("subtitle").textContent = `${gamesData.length}+ games and apps`;
    displayGames(gamesData);
  })
  .catch(error => {
    console.error("Error loading games:", error);
    gameCount.textContent = "Games could not be loaded";
  });
