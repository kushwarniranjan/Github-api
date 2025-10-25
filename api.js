const API_BASE = "https://api.github.com";

// ⚙️ CONFIGURE YOUR FRIENDS' GITHUB USERNAMES HERE
const FRIENDS = [
  { username: "rezthecoder", name: "Rez" },
  { username: "amanchaudary", name: "Aman" },
  { username: "Dipak314", name: "Gokul" },
  { username: "sanu-th", name: "sanuMaya" },
  { username: "kushwarniranjan", name: "Niranjan" },
]; // 👈 Change these to your friends' usernames

// Allow Enter key to search
document
  .getElementById("usernameInput")
  .addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      searchUser();
    }
  });

// Load friend's profile directly
function loadFriend(username) {
  document.getElementById("usernameInput").value = username;
  searchUser();
}

// Create friend photo cards
async function createFriendCards() {
  const friendsGrid = document.getElementById("friendsGrid");
  friendsGrid.innerHTML = "";

  for (const friend of FRIENDS) {
    try {
      const response = await fetch(`${API_BASE}/users/${friend.username}`);
      if (response.ok) {
        const userData = await response.json();

        const card = document.createElement("div");
        card.style.cssText = `
                            text-align: center;
                            cursor: pointer;
                            padding: 15px;
                            border-radius: 12px;
                            background: var(--color-surface);
                            border: 2px solid var(--color-card-border);
                            transition: all 0.3s;
                        `;

        card.onmouseover = () => {
          card.style.transform = "translateY(-5px)";
          card.style.boxShadow = "0 8px 16px rgba(0,0,0,0.15)";
          card.style.borderColor = "var(--color-primary)";
        };

        card.onmouseout = () => {
          card.style.transform = "translateY(0)";
          card.style.boxShadow = "none";
          card.style.borderColor = "var(--color-card-border)";
        };

        card.onclick = () => loadFriend(friend.username);

        card.innerHTML = `
                            <img src="${userData.avatar_url}" 
                                 alt="${friend.name}" 
                                 style="width: 80px; height: 80px; border-radius: 50%; border: 3px solid var(--color-primary); margin-bottom: 10px;">
                            <div style="font-weight: 600; color: var(--color-text); font-size: 0.9em; margin-bottom: 3px;">${friend.name}</div>
                            <div style="font-size: 0.8em; color: var(--color-text-secondary);">@${friend.username}</div>
                        `;

        friendsGrid.appendChild(card);
      }
    } catch (error) {
      console.error(`Error loading ${friend.username}:`, error);
    }
  }
}

async function searchUser() {
  const username = document.getElementById("usernameInput").value.trim();

  if (!username) {
    showError("Please enter a GitHub username");
    return;
  }

  hideError();
  showLoading();
  hideResults();

  try {
    // Fetch user profile
    const userResponse = await fetch(`${API_BASE}/users/${username}`);

    if (!userResponse.ok) {
      if (userResponse.status === 404) {
        throw new Error("User not found. Please check the username.");
      }
      throw new Error("Failed to fetch user data");
    }

    const userData = await userResponse.json();

    // Fetch user repositories
    const reposResponse = await fetch(
      `${API_BASE}/users/${username}/repos?sort=updated&per_page=30`
    );
    const reposData = await reposResponse.json();

    displayProfile(userData);
    displayRepositories(reposData);

    hideWelcomeMessage();
    showResults();
    hideLoading();
  } catch (error) {
    hideLoading();
    showError(error.message);
  }
}

function displayProfile(user) {
  document.getElementById("avatar").src = user.avatar_url;
  document.getElementById("name").textContent = user.name || user.login;
  document.getElementById("username").textContent = `@${user.login}`;
  document.getElementById("bio").textContent = user.bio || "No bio available";
  document.getElementById("repos").textContent = user.public_repos;
  document.getElementById("followers").textContent = user.followers;
  document.getElementById("following").textContent = user.following;
  document.getElementById("gists").textContent = user.public_gists;

  // Profile links
  const linksContainer = document.getElementById("links");
  linksContainer.innerHTML = "";

  if (user.blog) {
    linksContainer.innerHTML += `
                    <a href="${
                      user.blog.startsWith("http")
                        ? user.blog
                        : "https://" + user.blog
                    }" 
                       target="_blank" rel="noopener noreferrer" class="profile-link">
                        🌐 Website
                    </a>
                `;
  }

  if (user.location) {
    linksContainer.innerHTML += `
                    <span class="profile-link">📍 ${user.location}</span>
                `;
  }

  if (user.twitter_username) {
    linksContainer.innerHTML += `
                    <a href="https://twitter.com/${user.twitter_username}" 
                       target="_blank" rel="noopener noreferrer" class="profile-link">
                        🐦 @${user.twitter_username}
                    </a>
                `;
  }

  linksContainer.innerHTML += `
                <a href="${user.html_url}" 
                   target="_blank" rel="noopener noreferrer" class="profile-link">
                    🔗 GitHub Profile
                </a>
            `;

  if (user.company) {
    linksContainer.innerHTML += `
                    <span class="profile-link">🏢 ${user.company}</span>
                `;
  }
}

function displayRepositories(repos) {
  const container = document.getElementById("reposContainer");
  container.innerHTML = "";

  if (repos.length === 0) {
    container.innerHTML =
      '<p style="text-align: center; color: var(--color-text-secondary);">No public repositories found.</p>';
    return;
  }

  repos.forEach((repo) => {
    const card = document.createElement("div");
    card.className = "repo-card";
    card.onclick = () =>
      window.open(repo.html_url, "_blank", "noopener,noreferrer");

    const description = repo.description
      ? `<div class="repo-description">${escapeHtml(repo.description)}</div>`
      : "";

    const language = repo.language
      ? `<span class="language-badge">${repo.language}</span>`
      : "";

    card.innerHTML = `
                    <div class="repo-name">${escapeHtml(repo.name)}</div>
                    ${description}
                    <div class="repo-meta">
                        ${language}
                        <span>⭐ ${repo.stargazers_count}</span>
                        <span>🍴 ${repo.forks_count}</span>
                        ${
                          repo.open_issues_count > 0
                            ? `<span>📋 ${repo.open_issues_count} issues</span>`
                            : ""
                        }
                    </div>
                `;

    container.appendChild(card);
  });
}

function showLoading() {
  document.getElementById("loading").style.display = "block";
  document.getElementById("searchBtn").disabled = true;
}

function hideLoading() {
  document.getElementById("loading").style.display = "none";
  document.getElementById("searchBtn").disabled = false;
}

function showError(message) {
  const errorDiv = document.getElementById("error");
  errorDiv.textContent = message;
  errorDiv.style.display = "block";
}

function hideError() {
  document.getElementById("error").style.display = "none";
}

function showResults() {
  document.getElementById("results").classList.add("show");
}

function hideResults() {
  document.getElementById("results").classList.remove("show");
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showWelcomeMessage() {
  document.getElementById("welcomeMessage").style.display = "block";
}

function hideWelcomeMessage() {
  document.getElementById("welcomeMessage").style.display = "none";
}

// Load friend cards on page load (but don't load any profile automatically)
window.onload = async () => {
  await createFriendCards();
  showWelcomeMessage();
};
