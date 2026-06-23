const courseForm = document.getElementById("courseForm");
const courseIdInput = document.getElementById("courseId");
const courseNameInput = document.getElementById("courseName");
const instructorInput = document.getElementById("instructor");
const levelInput = document.getElementById("level");
const durationInput = document.getElementById("duration");
const priceInput = document.getElementById("price");
const searchLevelInput = document.getElementById("searchLevel");
const searchPriceInput = document.getElementById("searchPrice");
const courseTable = document.getElementById("courseTable");
const courseCount = document.getElementById("courseCount");
const message = document.getElementById("message");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

let visibleCourses = [];

function showMessage(text, isError = false) {
    message.textContent = text;
    message.className = isError ? "message error" : "message";
}

function coursePayload() {
    return {
        course_name: courseNameInput.value.trim(),
        instructor: instructorInput.value.trim(),
        level: levelInput.value,
        duration: Number(durationInput.value),
        price: Number(priceInput.value),
    };
}

async function requestJson(url, options = {}) {
    const response = await fetch(url, options);

    if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || "Request failed");
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

function renderCourses(rows) {
    visibleCourses = rows;
    courseTable.innerHTML = "";
    courseCount.textContent = `${rows.length} course${rows.length === 1 ? "" : "s"} shown.`;

    if (rows.length === 0) {
        courseTable.innerHTML = `
            <tr>
                <td class="empty" colspan="7">No courses found.</td>
            </tr>
        `;
        return;
    }

    rows.forEach((course) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${course.id}</td>
            <td>${course.course_name}</td>
            <td>${course.instructor}</td>
            <td><span class="level">${course.level}</span></td>
            <td>${course.duration}</td>
            <td>${Number(course.price).toFixed(2)}</td>
            <td class="actions">
                <button class="secondary-btn" type="button" data-action="edit" data-id="${course.id}">Edit</button>
                <button class="danger-btn" type="button" data-action="delete" data-id="${course.id}">Delete</button>
            </td>
        `;
        courseTable.appendChild(row);
    });
}

async function loadCourses() {
    const rows = await requestJson("/courses/");
    renderCourses(rows);
    showMessage("Courses loaded.");
}

async function applyFilters() {
    const level = searchLevelInput.value;
    const maxPrice = searchPriceInput.value;

    if (level) {
        const rows = await requestJson(`/courses/search/level/${encodeURIComponent(level)}`);
        renderCourses(rows);
        showMessage(`Showing ${level} courses.`);
        return;
    }

    if (maxPrice) {
        const rows = await requestJson(`/courses/search/price/${encodeURIComponent(maxPrice)}`);
        renderCourses(rows);
        showMessage(`Showing courses below ${Number(maxPrice).toFixed(2)}.`);
        return;
    }

    await loadCourses();
}

function resetForm() {
    courseForm.reset();
    courseIdInput.value = "";
    formTitle.textContent = "Add Course";
    submitBtn.textContent = "Add Course";
    cancelEditBtn.classList.add("hidden");
}

function startEdit(course) {
    courseIdInput.value = course.id;
    courseNameInput.value = course.course_name;
    instructorInput.value = course.instructor;
    levelInput.value = course.level;
    durationInput.value = course.duration;
    priceInput.value = course.price;
    formTitle.textContent = "Edit Course";
    submitBtn.textContent = "Update Course";
    cancelEditBtn.classList.remove("hidden");
    courseNameInput.focus();
}

courseForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const courseId = courseIdInput.value;
    const payload = coursePayload();
    const method = courseId ? "PUT" : "POST";
    const url = courseId ? `/courses/${courseId}` : "/courses/";

    try {
        await requestJson(url, {
            method,
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(payload),
        });
        resetForm();
        await applyFilters();
        showMessage(courseId ? "Course updated." : "Course added.");
    } catch (error) {
        showMessage(error.message, true);
    }
});

courseTable.addEventListener("click", async (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;
    const course = visibleCourses.find((item) => item.id === id);

    if (action === "edit" && course) {
        startEdit(course);
        return;
    }

    if (action === "delete") {
        try {
            await requestJson(`/courses/${id}`, {method: "DELETE"});
            await applyFilters();
            showMessage("Course deleted.");
        } catch (error) {
            showMessage(error.message, true);
        }
    }
});

searchLevelInput.addEventListener("change", () => {
    searchPriceInput.value = "";
    applyFilters().catch((error) => showMessage(error.message, true));
});

searchPriceInput.addEventListener("input", () => {
    searchLevelInput.value = "";
    applyFilters().catch((error) => showMessage(error.message, true));
});

document.getElementById("refreshBtn").addEventListener("click", () => {
    loadCourses().catch((error) => showMessage(error.message, true));
});

document.getElementById("clearFiltersBtn").addEventListener("click", () => {
    searchLevelInput.value = "";
    searchPriceInput.value = "";
    loadCourses().catch((error) => showMessage(error.message, true));
});

cancelEditBtn.addEventListener("click", resetForm);

loadCourses().catch((error) => showMessage(error.message, true));
