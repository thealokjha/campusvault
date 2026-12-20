const resourceForm = document.getElementById("resourceForm");
const announcementForm = document.getElementById("announcementForm");

const resourceMessage = document.getElementById("resourceMessage");
const announcementMessageStatus =
    document.getElementById("announcementMessageStatus");

const resourceSubmit = document.getElementById("resourceSubmit");
const announcementSubmit =
    document.getElementById("announcementSubmit");

const resourceSubject = document.getElementById("resourceSubject");

const categoryNames = {
    notes: "Notes",
    assignments: "Assignments",
    pyq: "Previous year papers",
    study_material: "Study material",
    practical: "Practical",
    other: "Other"
};

function showMessage(element, message, type) {
    element.textContent = message;
    element.className = `form-message ${type}`;
}

async function loadSubjects() {
    try {
        const response = await fetch("/api/subjects");
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error("Could not load subjects.");
        }

        data.subjects.forEach(subject => {
            const option = document.createElement("option");
            option.value = subject.id;
            option.textContent = subject.name;
            resourceSubject.appendChild(option);
        });
    } catch (error) {
        console.error(error);
        showMessage(
            resourceMessage,
            "Could not load subjects. Refresh the page and try again.",
            "error"
        );
    }
}

async function loadDashboardData() {
    try {
        const [resourcesResponse, announcementsResponse] =
            await Promise.all([
                fetch("/api/resources"),
                fetch("/api/announcements")
            ]);

        const resourcesData = await resourcesResponse.json();
        const announcementsData = await announcementsResponse.json();

        if (!resourcesResponse.ok || !resourcesData.success) {
            throw new Error("Could not load resources.");
        }

        if (!announcementsResponse.ok || !announcementsData.success) {
            throw new Error("Could not load announcements.");
        }

        const resources = resourcesData.resources || [];
        const announcements = announcementsData.announcements || [];

        document.getElementById("resourceCount").textContent =
            resources.length;

        document.getElementById("announcementCount").textContent =
            announcements.length;

        renderActivity(resources, announcements);
    } catch (error) {
        console.error(error);
        document.getElementById("adminActivity").innerHTML =
            '<p class="error-state">Could not load recent activity.</p>';
    }
}

function renderActivity(resources, announcements) {
    const activity = document.getElementById("adminActivity");

    const items = [
        ...resources.map(item => ({
            title: item.title,
            description: item.description || "Resource published",
            type: "Resource",
            category: categoryNames[item.category] || "Other",
            date: item.created_at
        })),
        ...announcements.map(item => ({
            title: item.title,
            description: item.message,
            type: "Announcement",
            category: item.type || "General",
            date: item.created_at
        }))
    ];

    items.sort((a, b) => {
        return new Date(b.date || 0) - new Date(a.date || 0);
    });

    const recentItems = items.slice(0, 8);

    if (recentItems.length === 0) {
        activity.innerHTML =
            '<p class="empty-state">Nothing published yet. Your activity will appear here.</p>';
        return;
    }

    activity.innerHTML = "";

    recentItems.forEach(item => {
        const card = document.createElement("article");
        card.className = "activity-item";

        const title = document.createElement("h3");
        title.textContent = item.title;

        const description = document.createElement("p");
        description.textContent = item.description;

        const meta = document.createElement("div");
        meta.className = "activity-meta";

        const typeTag = document.createElement("span");
        typeTag.className = "tag";
        typeTag.textContent = item.type;

        const categoryTag = document.createElement("span");
        categoryTag.className = "tag";
        categoryTag.textContent = item.category;

        meta.append(typeTag, categoryTag);
        card.append(title, description, meta);

        activity.appendChild(card);
    });
}

resourceForm.addEventListener("submit", async event => {
    event.preventDefault();

    resourceSubmit.disabled = true;
    resourceSubmit.textContent = "Publishing...";
    showMessage(resourceMessage, "", "");

    const resource = {
        title: document.getElementById("resourceTitle").value.trim(),
        subject_id: resourceSubject.value,
        category: document.getElementById("resourceCategory").value,
        description: document.getElementById("resourceDescription").value.trim(),
        file_name: document.getElementById("resourceFileName").value.trim(),
        file_url: document.getElementById("resourceFileUrl").value.trim(),
        file_type: ""
    };

    try {
        const response = await fetch("/api/resources", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(resource)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || "Could not publish resource.");
        }

        resourceForm.reset();

        showMessage(
            resourceMessage,
            "Resource published successfully.",
            "success"
        );

        await loadDashboardData();
    } catch (error) {
        console.error(error);

        showMessage(
            resourceMessage,
            error.message || "Something went wrong. Please try again.",
            "error"
        );
    } finally {
        resourceSubmit.disabled = false;
        resourceSubmit.textContent = "Publish resource";
    }
});

announcementForm.addEventListener("submit", async event => {
    event.preventDefault();

    announcementSubmit.disabled = true;
    announcementSubmit.textContent = "Publishing...";
    showMessage(announcementMessageStatus, "", "");

    const announcement = {
        title: document.getElementById("announcementTitle").value.trim(),
        type: document.getElementById("announcementType").value,
        priority: document.getElementById("announcementPriority").value,
        message: document.getElementById("announcementMessage").value.trim()
    };

    try {
        const response = await fetch("/api/announcements", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(announcement)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || "Could not publish announcement.");
        }

        announcementForm.reset();

        showMessage(
            announcementMessageStatus,
            "Announcement published successfully.",
            "success"
        );

        await loadDashboardData();
    } catch (error) {
        console.error(error);

        showMessage(
            announcementMessageStatus,
            error.message || "Something went wrong. Please try again.",
            "error"
        );
    } finally {
        announcementSubmit.disabled = false;
        announcementSubmit.textContent = "Publish announcement";
    }
});

async function initializeAdminDashboard() {
    await loadSubjects();
    await loadDashboardData();
}

initializeAdminDashboard();