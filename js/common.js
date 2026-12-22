// Shared Supabase connection
window.sb = (() => {
    const config = window.CONFIG;

    if (!config?.SUPABASE_URL || !config?.SUPABASE_ANON_KEY) {
        console.error("Supabase configuration missing.");
        return null;
    }

    if (!window.supabase?.createClient) {
        console.error("Supabase SDK not loaded.");
        return null;
    }

    return window.supabase.createClient(
        config.SUPABASE_URL,
        config.SUPABASE_ANON_KEY
    );
})();