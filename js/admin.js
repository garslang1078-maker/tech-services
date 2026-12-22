
// ========================================
// TECH SERVICES - SUPABASE ADMIN PANEL
// ========================================

const content = document.getElementById("admin-content");
const title = document.getElementById("page-title");
const message = document.getElementById("admin-message");
const buttons = document.querySelectorAll("nav button");
const logoutBtn = document.getElementById("logout-btn");

// Supabase connection
if (
    !window.CONFIG?.SUPABASE_URL ||
    !window.CONFIG?.SUPABASE_ANON_KEY ||
    !window.supabase?.createClient
) {
    content.textContent = "Supabase configuration or SDK missing.";
    throw new Error("Supabase setup missing.");
}

const sb = window.supabase.createClient(
    window.CONFIG.SUPABASE_URL,
    window.CONFIG.SUPABASE_ANON_KEY
);

const pages = {
    dashboard: "Dashboard",
    services: "Services",
    solutions: "Solutions",
    technologies: "Technologies",
    company: "Company Info"
};

const tables = {
    services: "services",
    solutions: "solutions",
    technologies: "technologies"
};

const defaultCompany = {
    name: "Tech Services",
    founder: "Arslan Bari",
    email: "garslang1078@gmail.com",
    phone: "03296954034",
    description: "Professional software and web development services."
};

let company = loadCompany();

// ========================================
// COMPANY LOCAL STORAGE
// ========================================

function loadCompany() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("techCompany") || "{}"
        );

        return { ...defaultCompany, ...saved };
    } catch {
        return { ...defaultCompany };
    }
}

function saveCompany() {
    localStorage.setItem("techCompany", JSON.stringify(company));
}

// ========================================
// MESSAGE
// ========================================

function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? "red" : "green";
}

// ========================================
// ADMIN AUTHENTICATION CHECK
// ========================================

async function checkAdmin() {
    const { data, error } = await sb.auth.getSession();

    if (error || !data.session) {
        window.location.href = "admin-login.html";
        return false;
    }

    const user = data.session.user;

    const { data: admin, error: adminError } = await sb
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

    if (adminError || !admin) {
        await sb.auth.signOut();
        window.location.href = "admin-login.html";
        return false;
    }

    return true;
}

// ========================================
// DATABASE READ
// ========================================

async function getItems(table) {
    const { data, error } = await sb
        .from(table)
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        throw error;
    }

    return data || [];
}

// ========================================
// DASHBOARD
// ========================================

async function showDashboard() {
    content.textContent = "Loading dashboard...";

    try {
        const [services, solutions, technologies] =
            await Promise.all([
                getItems("services"),
                getItems("solutions"),
                getItems("technologies")
            ]);

        content.innerHTML = `
            <div class="cards">
                <div class="card">
                    <h3>Services</h3>
                    <strong id="services-count"></strong>
                </div>

                <div class="card">
                    <h3>Solutions</h3>
                    <strong id="solutions-count"></strong>
                </div>

                <div class="card">
                    <h3>Technologies</h3>
                    <strong id="technologies-count"></strong>
                </div>
            </div>
        `;

        document.getElementById("services-count").textContent =
            services.length;

        document.getElementById("solutions-count").textContent =
            solutions.length;

        document.getElementById("technologies-count").textContent =
            technologies.length;

    } catch (error) {
        content.textContent = "Dashboard error: " + error.message;
    }
}

// ========================================
// SERVICES / SOLUTIONS / TECHNOLOGIES
// ========================================

async function showManager(type, table) {
    content.innerHTML = `
        <div class="panel">
            <h2 id="form-title">Add ${type}</h2>

            <form id="item-form">
                <label for="item-name">${type} Name</label>
                <input id="item-name" type="text" required>

                <label for="item-description">Description</label>
                <textarea id="item-description"
                    rows="4" required></textarea>

                <button type="submit" class="admin-btn">
                    Save ${type}
                </button>

                <button type="button" id="cancel-edit"
                    class="admin-btn secondary">
                    Cancel
                </button>
            </form>
        </div>

        <div class="panel service-list">
            <h2>All ${type}s</h2>
            <div id="items-list">Loading...</div>
        </div>
    `;

    const form = document.getElementById("item-form");
    const nameInput = document.getElementById("item-name");
    const descInput = document.getElementById("item-description");
    const formTitle = document.getElementById("form-title");
    const list = document.getElementById("items-list");

    let editingId = null;

    function resetForm() {
        editingId = null;
        form.reset();
        formTitle.textContent = `Add ${type}`;
    }

    async function renderList() {
        list.textContent = "Loading...";

        try {
            const items = await getItems(table);

            list.innerHTML = "";

            if (items.length === 0) {
                list.textContent = `No ${type.toLowerCase()}s added yet.`;
                return;
            }

            items.forEach(item => {
                const row = document.createElement("div");
                row.className = "service-item";

                const name = document.createElement("h3");
                name.textContent = item.name;

                const description = document.createElement("p");
                description.textContent = item.description;

                const edit = document.createElement("button");
                edit.textContent = "Edit";
                edit.className = "admin-btn";

                edit.addEventListener("click", () => {
                    editingId = item.id;

                    nameInput.value = item.name;
                    descInput.value = item.description;

                    formTitle.textContent = `Edit ${type}`;
                    nameInput.focus();
                });

                const remove = document.createElement("button");
                remove.textContent = "Delete";
                remove.className = "admin-btn danger";

                remove.addEventListener("click", async () => {
                    if (!confirm(`Delete this ${type.toLowerCase()}?`)) {
                        return;
                    }

                    remove.disabled = true;

                    const { error } = await sb
                        .from(table)
                        .delete()
                        .eq("id", item.id);

                    if (error) {
                        showMessage(error.message, true);
                        remove.disabled = false;
                        return;
                    }

                    showMessage(`${type} deleted successfully.`);
                    resetForm();
                    await renderList();
                });

                row.append(name, description, edit, remove);
                list.appendChild(row);
            });

        } catch (error) {
            list.textContent = error.message;
        }
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const name = nameInput.value.trim();
        const description = descInput.value.trim();

        if (!name || !description) {
            showMessage("Please fill in all fields.", true);
            return;
        }

        const saveButton = form.querySelector(
            'button[type="submit"]'
        );

        saveButton.disabled = true;

        const item = { name, description };

        let result;

        if (editingId === null) {
            result = await sb
                .from(table)
                .insert([item]);
        } else {
            result = await sb
                .from(table)
                .update(item)
                .eq("id", editingId);
        }

        saveButton.disabled = false;

        if (result.error) {
            showMessage(result.error.message, true);
            return;
        }

        showMessage(`${type} saved successfully.`);

        resetForm();
        await renderList();
    });

    document.getElementById("cancel-edit")
        .addEventListener("click", resetForm);

    await renderList();
}

// ========================================
// COMPANY INFORMATION
// ========================================

function showCompany() {
    content.innerHTML = `
        <div class="panel">
            <h2>Update Company Information</h2>

            <form id="company-form">
                <label>Company Name</label>
                <input id="company-name" required>

                <label>Founder Name</label>
                <input id="founder-name" required>

                <label>Email Address</label>
                <input id="company-email" type="email" required>

                <label>Phone Number</label>
                <input id="company-phone" type="tel" required>

                <label>Company Description</label>
                <textarea id="company-description"
                    rows="5" required></textarea>

                <button type="submit" class="admin-btn">
                    Save Company Info
                </button>
            </form>
        </div>
    `;

    const fields = {
        name: document.getElementById("company-name"),
        founder: document.getElementById("founder-name"),
        email: document.getElementById("company-email"),
        phone: document.getElementById("company-phone"),
        description: document.getElementById("company-description")
    };

    Object.keys(fields).forEach(key => {
        fields[key].value = company[key];
    });

    document.getElementById("company-form")
        .addEventListener("submit", event => {
            event.preventDefault();

            const updated = {};

            Object.keys(fields).forEach(key => {
                updated[key] = fields[key].value.trim();
            });

            company = updated;
            saveCompany();

            showMessage("Company information saved.");
        });
}

// ========================================
// PAGE NAVIGATION
// ========================================

async function showPage(page) {
    if (!pages[page]) return;

    title.textContent = pages[page];

    buttons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });

    showMessage("");
    content.innerHTML = "";

    if (page === "dashboard") {
        await showDashboard();
    } else if (page === "services") {
        await showManager("Service", tables.services);
    } else if (page === "solutions") {
        await showManager("Solution", tables.solutions);
    } else if (page === "technologies") {
        await showManager("Technology", tables.technologies);
    } else if (page === "company") {
        showCompany();
    }
}

// ========================================
// BUTTON EVENTS
// ========================================

buttons.forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

logoutBtn.addEventListener("click", async () => {
    const { error } = await sb.auth.signOut();

    if (error) {
        showMessage(error.message, true);
        return;
    }

    window.location.href = "admin-login.html";
});

// ========================================
// START ADMIN PANEL
// ========================================

async function startAdmin() {
    content.textContent = "Checking admin access...";

    const allowed = await checkAdmin();

    if (!allowed) return;

    await showPage("dashboard");
}

startAdmin();
