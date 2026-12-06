
const submissionDetails = document.querySelector("#submission-details");

const params = new URLSearchParams(window.location.search);

const fields = [
    ["Full Name", "name"],
    ["Email Address", "email"],
    ["Phone Number", "phone"],
    ["Type of Inquiry", "inquiry"],
    ["Project Details", "message"]
];

if (submissionDetails) {
    submissionDetails.innerHTML = "";

    const submittedData = document.createElement("dl");
    submittedData.className = "submission-summary";

    fields.forEach(([label, key]) => {
        const value = params.get(key);

        if (value) {
            const term = document.createElement("dt");
            term.textContent = label;

            const description = document.createElement("dd");
            description.textContent = value;

            submittedData.append(term, description);
        }
    });

    if (submittedData.children.length > 0) {
        const heading = document.createElement("h2");
        heading.textContent = "Your Submitted Information";

        submissionDetails.append(heading, submittedData);
    } else {
        submissionDetails.textContent =
            "No inquiry information was submitted. Please use our contact form to send an inquiry.";
    }
}
