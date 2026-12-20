const resourceList = document.getElementById("resourceList");
const announcementList = document.getElementById("announcementList");
const resourceSearch = document.getElementById("resourceSearch");
const subjectFilter = document.getElementById("subjectFilter");
const categoryFilter = document.getElementById("categoryFilter");

let allResources = [];

const categoryNames = {
    notes: "Notes",
    assignments: "Assignments",
    pyq: "Previous year papers",
    study_material: "Study material",
    practical: "Practical",
    other: "Other"
};

async function loadSubjects() {
    try {
        const response = await fetch("/api/subjects");
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error("Could not load subjects.");
        }

        document.getElementById("subjectCount").textContent =
            data.subjects.length;

        data.subjects.forEach(subject => {
            const option = document.createElement("option");
            option.value = subject.id;
            option.textContent = subject.name;
            subjectFilter.appendChild(option);
        });
    } catch (error) {
        console.error(error);
    }
}

async function loadResources() {
    resourceList.innerHTML =
        '<p class="empty-state">Loading resources...</p>';

    try {
        const response = await fetch("/api/resources");
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error("Could not load resources.");
        }

        allResources = data.resources || [];

        document.getElementById("resourceCount").textContent =
            allResources.length;

        renderResources();
    } catch (error) {
        console.error(error);
        resourceList.innerHTML =
            '<p class="error-state">Unable to load resources. Please try again later.</p>';
    }
}

function renderResources() {
    const search = resourceSearch.value.trim().toLowerCase();
    const subject = subjectFilter.value;
    const category = categoryFilter.value;

    const filtered = allResources.filter(resource => {
        const matchesSearch =
            (resource.title || "").toLowerCase().includes(search) ||
            (resource.description || "").toLowerCase().includes(search) ||
            (resource.subject_name || "").toLowerCase().includes(search);

        const matchesSubject =
            !subject || resource.subject_id === subject;

        const matchesCategory =
            !category || resource.category === category;

        return matchesSearch && matchesSubject && matchesCategory;
    });

    if (filtered.length === 0) {
        resourceList.innerHTML =
            '<p class="empty-state">No resources found. Try changing your search or filters.</p>';
        return;
    }

    resourceList.innerHTML = "";

    filtered.forEach(resource => {
        const card = document.createElement("article");
        card.className = "resource-card";

        const top = document.createElement("div");
        top.className = "resource-top";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = resource.title;

        const description = document.createElement("p");
        description.textContent =
            resource.description || "No description provided.";

        details.append(title, description);
        top.appendChild(details);

        const meta = document.createElement("div");
        meta.className = "resource-meta";

        const subjectTag = document.createElement("span");
        subjectTag.className = "tag";
        subjectTag.textContent = resource.subject_name || "Subject";

        const categoryTag = document.createElement("span");
        categoryTag.className = "tag";
        categoryTag.textContent =
            categoryNames[resource.category] || "Other";

        meta.append(subjectTag, categoryTag);

        card.append(top, meta);

        const link = document.createElement("a");
        link.className = "resource-link";
        link.href = resource.file_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Open resource →";

        card.appendChild(link);
        resourceList.appendChild(card);
    });
}

async function loadAnnouncements() {
    announcementList.innerHTML =
        '<p class="empty-state">Loading announcements...</p>';

    try {
        const response = await fetch("/api/announcements");
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error("Could not load announcements.");
        }

        const announcements = data.announcements || [];

        document.getElementById("announcementCount").textContent =
            announcements.length;

        if (announcements.length === 0) {
            announcementList.innerHTML =
                '<p class="empty-state">No announcements yet.</p>';
            return;
        }

        announcementList.innerHTML = "";

        announcements.forEach(item => {
            const card = document.createElement("article");
            card.className = "announcement-card";

            if (item.priority === "high") {
                card.classList.add("high");
            }

            const type = document.createElement("span");
            type.className = "announcement-type";
            type.textContent = item.type || "General";

            const title = document.createElement("h3");
            title.textContent = item.title;

            const message = document.createElement("p");
            message.textContent = item.message;

            const date = document.createElement("div");
            date.className = "announcement-date";
            date.textContent = item.created_at
                ? new Date(item.created_at + "Z").toLocaleString()
                : "";

            card.append(type, title, message, date);
            announcementList.appendChild(card);
        });
    } catch (error) {
        console.error(error);
        announcementList.innerHTML =
            '<p class="error-state">Unable to load announcements.</p>';
    }
}

resourceSearch.addEventListener("input", renderResources);
subjectFilter.addEventListener("change", renderResources);
categoryFilter.addEventListener("change", renderResources);

async function initializeStudentDashboard() {
    await loadSubjects();
    await Promise.all([
        loadResources(),
        loadAnnouncements()
    ]);
}

initializeStudentDashboard();