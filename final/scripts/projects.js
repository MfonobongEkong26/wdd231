
const projectList = document.querySelector("#project-list");
const projectFilter = document.querySelector("#project-filter");
const projectCount = document.querySelector("#project-count");
const projectError = document.querySelector("#project-error");

const projectDialog = document.querySelector("#project-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogDetails = document.querySelector("#dialog-details");
const dialogClose = document.querySelector("#dialog-close");

let projects = [];

const FAVORITES_KEY = "serverbase-favorite-projects";

// Retrieve saved favourite project IDs.
function getFavorites() {
    try {
        return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
    } catch (error) {
        console.error("Could not read saved favourites:", error);
        return [];
    }
}

// Save favourite project IDs.
function saveFavorites(favorites) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

// Create the filter options from the project data.
function createFilterOptions() {
    const projectTypes = [...new Set(projects.map(project => project.type))];

    projectTypes.sort().forEach(type => {
        const option = document.createElement("option");
        option.value = type;
        option.textContent = type;
        projectFilter.appendChild(option);
    });
}


// Display project cards.
function displayProjects(projectItems) {
    projectList.innerHTML = "";

    if (projectItems.length === 0) {
        projectList.innerHTML = "<p>No projects match this filter.</p>";
        projectCount.textContent = "0 projects found.";
        return;
    }

    const favorites = getFavorites();

    projectItems.forEach(project => {
        const isFavorite = favorites.includes(project.id);

        const card = document.createElement("article");
        card.className = "project-card";

        card.innerHTML = `
            ${project.image ? `
                <img
                    src="${project.image}"
                    alt="3D architectural visualization of ${project.name} in ${project.location}"
                    class="project-image"
                    loading="lazy"
                    width="800"
                    height="600">
            ` : ""}

            <p class="project-status">${project.status}</p>
            <h3>${project.name}</h3>
            <p><strong>Type:</strong> ${project.type}</p>
            <p><strong>Location:</strong> ${project.location}</p>
            <p>${project.description}</p>

            <div class="project-actions">
                <button class="button details-button" data-id="${project.id}">
                    View Details
                </button>

                <button
                    class="favorite-button"
                    data-id="${project.id}"
                    aria-pressed="${isFavorite}">
                    ${isFavorite ? "Remove Favourite" : "Save Favourite"}
                </button>
            </div>
        `;

        projectList.appendChild(card);
    });

    projectCount.textContent =
        `Showing ${projectItems.length} of ${projects.length} projects.`;
}


// Filter projects when the selection changes.
projectFilter.addEventListener("change", () => {
    const selectedType = projectFilter.value;

    const filteredProjects = selectedType === "all"
        ? projects
        : projects.filter(project => project.type === selectedType);

    displayProjects(filteredProjects);
});

// Handle project buttons using event delegation.
projectList.addEventListener("click", event => {
    const detailsButton = event.target.closest(".details-button");
    const favoriteButton = event.target.closest(".favorite-button");

    if (detailsButton) {
        const projectId = Number(detailsButton.dataset.id);
        const project = projects.find(item => item.id === projectId);

        if (project) {
            dialogTitle.textContent = project.name;

            dialogDetails.innerHTML = `
                <p><strong>Project type:</strong> ${project.type}</p>
                <p><strong>Location:</strong> ${project.location}</p>
                <p><strong>Status:</strong> ${project.status}</p>
                <p>${project.description}</p>
            `;

            projectDialog.showModal();
        }
    }

    if (favoriteButton) {
        const projectId = Number(favoriteButton.dataset.id);
        let favorites = getFavorites();

        if (favorites.includes(projectId)) {
            favorites = favorites.filter(id => id !== projectId);
        } else {
            favorites.push(projectId);
        }

        saveFavorites(favorites);

        const selectedType = projectFilter.value;
        const filteredProjects = selectedType === "all"
            ? projects
            : projects.filter(project => project.type === selectedType);

        displayProjects(filteredProjects);
    }
});

// Close the project details dialog.
dialogClose.addEventListener("click", () => {
    projectDialog.close();
});

// Close the dialog when the user clicks outside its content.
projectDialog.addEventListener("click", event => {
    if (event.target === projectDialog) {
        projectDialog.close();
    }
});

// Fetch project information from the JSON file.
async function loadProjects() {
    try {
        const response = await fetch("data/projects.json");

        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        projects = await response.json();

        createFilterOptions();
        displayProjects(projects);

    } catch (error) {
        console.error("Unable to load projects:", error);

        projectList.innerHTML = "";
        projectCount.textContent = "Projects could not be loaded.";
        projectError.textContent =
            "Sorry, project information is unavailable. Please try again later.";
    }
}

loadProjects();
