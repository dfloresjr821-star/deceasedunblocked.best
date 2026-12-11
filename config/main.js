import "./custom.js";

const sitename = "DECEASED";
const gamesContainer = document.getElementById("gamesContainer");
const searchInput = document.getElementById("searchInput");
const gameCount = document.getElementById("gameCount");
const serverUrl = "https://gms.parcoil.com";
let gamesData = [];

document.title = sitename + " | Games & Apps";
document.getElementById("title").textContent = sitename;

const categoryIcons = {
  puzzle: "🧩", arcade: "🕹️", board: "♟️", sports: "🏀",
  platformer: "🏃", casual: "🎈", racing: "🏎️",
  "word-quiz": "📝", "3d": "🌐"
};

function displayGames(list) {
  gamesContainer.replaceChildren();
  if (!list.length) {
    const empty = document.createElement("p");
    empty.className = "no-games";
    empty.textContent = "No games found. Try another search.";
    gamesContainer.appendChild(empty);
  }

  list.forEach((game) => {
    const card = document.createElement("article");
    card.className = "game";
    card.tabIndex = 0;
    card.setAttribute("role", "link");
    card.setAttribute("aria-label", "Open " + game.name);

    if (game.externalUrl) {
      const icon = document.createElement("div");
      icon.className = "external-game-icon";
      icon.textContent = categoryIcons[game.category] || "🎮";
      card.appendChild(icon);
    } else {
      const image = document.createElement("img");
      image.src = `${serverUrl}/${game.url}/${game.image}`;
      image.alt = game.name;
      image.loading = "lazy";
      image.onerror = () => { image.style.visibility = "hidden"; };
      card.appendChild(image);
    }

    const name = document.createElement("p");
    name.textContent = game.name;
    card.appendChild(name);

    if (game.externalUrl) {
      const source = document.createElement("span");
      source.className = "game-source";
      source.textContent = "Browser game";
      card.appendChild(source);
    }

    const openGame = () => {
      if (game.externalUrl) {
        window.open(game.externalUrl, "_blank", "noopener,noreferrer");
      } else {
        window.location.href = `play.html?gameurl=${encodeURIComponent(game.url + "/")}`;
      }
    };
    card.addEventListener("click", openGame);
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openGame();
      }
    });
    gamesContainer.appendChild(card);
  });

  gameCount.textContent = `${list.length} shown · ${gamesData.length} total`;
}

function filterGames() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = query
    ? gamesData.filter(game =>
        `${game.name} ${game.category || ""} ${game.source || ""}`.toLowerCase().includes(query)
      )
    : gamesData;
  displayGames(filtered);
  return filtered;
}

searchInput.addEventListener("input", filterGames);

document.getElementById("searchForm").addEventListener("submit", event => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;

  const matches = filterGames();
  if (matches.length) {
    document.getElementById("games").scrollIntoView({ behavior: "smooth" });
    return;
  }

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
    document.getElementById("subtitle").textContent = `${gamesData.length} games and apps`;
    displayGames(gamesData);
  })
  .catch(error => {
    console.error("Error loading games:", error);
    gameCount.textContent = "Games could not be loaded";
  });
