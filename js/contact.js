const projectForm = document.getElementById("project-form");
const formStatus = document.getElementById("form-status");

if (projectForm) {
    projectForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const submitButton = projectForm.querySelector(
            'button[type="submit"]'
        );

        const originalButtonText = submitButton.textContent;

        if (!sb) {
            formStatus.textContent =
                "Database connection unavailable.";
            return;
        }

        const name = document.getElementById("client-name").value.trim();
        const email = document.getElementById("client-email").value.trim();
        const phone = document.getElementById("client-phone").value.trim();
        const service = document.getElementById("service").value;
        const message = document.getElementById("message").value.trim();

        if (!name || !email || !service || !message) {
            formStatus.style.color = "#ff7777";
            formStatus.textContent =
                "Please complete all required fields.";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";
        formStatus.textContent = "";

        try {
            // Submit only. Do not request a read of the new row.
            const { error } = await sb
                .from("inquiries")
                .insert([
                    {
                        name: name,
                        email: email,
                        phone: phone || null,
                        service: service,
                        message: message
                    }
                ]);

            if (error) throw error;
const { error: emailError } = await sb.functions.invoke(
    "hypesend-inquiry-emailr-worker",
    {
        body: {
            name: name,
            email: email,
            phone: phone || "",
            service: service,
            message: message
        }
    }
);

if (emailError) {
    console.error("Email notification error:", emailError);

    formStatus.style.color = "#39ff14";
    formStatus.textContent =
        "Inquiry submitted, but email notification failed.";

    projectForm.reset();
    return;
}
            formStatus.style.color = "#39ff14";
            formStatus.textContent =
                "Your inquiry has been submitted successfully! We will contact you soon.";

            projectForm.reset();

        } catch (error) {
            formStatus.style.color = "#ff7777";
            formStatus.textContent =
                "Inquiry could not be submitted. Please try again.";

            console.error("Inquiry error:", error.message);

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
        }
    });
}