
// ========================================
// TECH SERVICES - PUBLIC SUPABASE DATA
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    // Supabase connection
    if (!window.sb) {
        console.error("Supabase connection not available.");
        showError("services-container", "Unable to connect to database.");
        showError("technologies-container", "Unable to connect to database.");
        return;
    }

    loadServices();
    loadTechnologies();

});

// ========================================
// LOAD SERVICES
// ========================================

async function loadServices() {

    const container = document.getElementById("services-container");

    if (!container) return;

    container.textContent = "Loading services...";

    const { data, error } = await window.sb
        .from("services")
        .select("id, name, description, created_at")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Services error:", error);
        container.textContent = "Unable to load services.";
        return;
    }

    container.innerHTML = "";

    if (!data || data.length === 0) {
        container.textContent = "No services available at the moment.";
        return;
    }

    data.forEach(service => {

        const card = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = service.name;

        const description = document.createElement("p");
        description.textContent = service.description;

        card.appendChild(heading);
        card.appendChild(description);

        container.appendChild(card);

    });

}

// ========================================
// LOAD TECHNOLOGIES
// ========================================

async function loadTechnologies() {

    const container = document.getElementById("technologies-container");

    if (!container) return;

    container.textContent = "Loading technologies...";

    const { data, error } = await window.sb
        .from("technologies")
        .select("id, name, description, created_at")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Technologies error:", error);
        container.textContent = "Unable to load technologies.";
        return;
    }

    container.innerHTML = "";

    if (!data || data.length === 0) {
        container.textContent = "No technologies available at the moment.";
        return;
    }

    data.forEach(technology => {

        const item = document.createElement("li");
        item.textContent = technology.name;

        if (technology.description) {
            item.title = technology.description;
        }

        container.appendChild(item);

    });

}

// ========================================
// ERROR HANDLER
// ========================================

function showError(containerId, errorMessage) {

    const container = document.getElementById(containerId);

    if (container) {
        container.textContent = errorMessage;
    }

}
