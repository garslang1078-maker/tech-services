(async function () {
    const container = document.getElementById(
        "portfolio-services"
    );

    if (!container) return;

    const config = window.CONFIG;

    if (!config?.SUPABASE_URL || !config?.SUPABASE_ANON_KEY) {
        console.error("Supabase configuration missing.");
        return;
    }

    try {
        const client = window.supabase.createClient(
            config.SUPABASE_URL,
            config.SUPABASE_ANON_KEY
        );

        const { data, error } = await client
            .from("services")
            .select("name, description")
            .order("created_at", { ascending: true });

        if (error) throw error;

        if (!data || data.length === 0) {
            container.textContent = "No services available yet.";
            return;
        }

        container.replaceChildren();

        data.forEach(service => {
            const card = document.createElement("div");
            const heading = document.createElement("h3");
            const description = document.createElement("p");

            heading.textContent = service.name;
            description.textContent = service.description;

            card.append(heading, description);
            container.appendChild(card);
        });
    } catch (error) {
        container.textContent = "Services could not be loaded.";
        console.error("Services load error:", error.message);
    }
})();