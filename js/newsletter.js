const API_URL = "https://sheetdb.io/api/v1/qmm0u364p0q51";


document.querySelectorAll(".ag-newsletter-form").forEach(form => {

    form.addEventListener("submit", async function(e) {

        e.preventDefault();

        const payload = {
            data: {
                "Timestamp": new Date().toISOString(),
                "First Name": form.firstName.value,
                "Business Email": form.email.value,
                "Country": form.country.value,
                "Company / Organization": form.company.value,
                "Consent": form.consent.checked ? "Yes" : "No"
            }
        };

        const message = form.querySelector(".ag-form-message");

        try {

            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error("Submission failed");
            }

            message.innerHTML =
                "✓ Thank you. You have successfully subscribed to AG Outlook™.";

            form.reset();

        } catch (error) {

            message.innerHTML =
                "Sorry, we couldn't process your subscription. Please try again later.";

        }

    });

});