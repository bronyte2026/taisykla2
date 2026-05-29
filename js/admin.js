/* =========================================
   STATE
========================================= */

let projects = [];

let categories = [];

let currentFilter = "visi";

let editingProject = null;

let beforeImages = [];

let afterImages = [];

/* =========================================
   ELEMENTS
========================================= */

const projectsGrid =
    document.getElementById(
        "projectsGrid"
    );

const categoryFilters =
    document.getElementById(
        "categoryFilters"
    );

const sidebarProjects =
    document.getElementById(
        "sidebarProjects"
    );

const projectModal =
    document.getElementById(
        "projectModal"
    );

const modalTitle =
    document.getElementById(
        "modalTitle"
    );

/* =========================================
   INIT
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        await loadProjects();

        await loadCategories();

        renderFilters();

        renderSidebar();

        renderProjects();

        bindEvents();

        initSortable();

    }
);

/* =========================================
   LOAD PROJECTS
========================================= */

async function loadProjects() {

    try {

        const response =
            await fetch(
                "get-projects.php"
            );

        projects =
            await response.json();

    } catch (error) {

        console.error(error);

    }

}

/* =========================================
   LOAD CATEGORIES
========================================= */

async function loadCategories() {

    try {

        const response =
            await fetch(
                "get-categories.php"
            );

        categories =
            await response.json();

        renderCategorySelect();

    } catch (error) {

        console.error(error);

    }

}

/* =========================================
   CATEGORY SELECT
========================================= */

function renderCategorySelect() {

    const select =
        document.getElementById(
            "category"
        );

    select.innerHTML = `
        <option value="">
            Pasirinkite kategoriją
        </option>
    `;

    categories.forEach(category => {

        const option =
            document.createElement(
                "option"
            );

        option.value = category;

        option.textContent =
            capitalize(category);

        select.appendChild(option);

    });

}

/* =========================================
   FILTERS
========================================= */

function renderFilters() {

    categoryFilters.innerHTML = "";

    const allBtn =
        createFilterButton(
            "Visi",
            "visi"
        );

    categoryFilters.appendChild(
        allBtn
    );

    categories.forEach(category => {

        const button =
            createFilterButton(
                capitalize(category),
                category
            );

        categoryFilters.appendChild(
            button
        );

    });

}

function createFilterButton(
    label,
    value
) {

    const button =
        document.createElement(
            "button"
        );

    button.className =
        "filter-btn";

    if (
        currentFilter === value
    ) {

        button.classList.add(
            "active"
        );

    }

    button.textContent =
        label;

    button.addEventListener(
        "click",
        () => {

            currentFilter =
                value;

            renderFilters();

            renderProjects();

        }
    );

    return button;

}

/* =========================================
   SIDEBAR
========================================= */

function renderSidebar() {

    sidebarProjects.innerHTML = "";

    projects.forEach(project => {

        const item =
            document.createElement(
                "div"
            );

        item.className =
            "sidebar-project";

        item.textContent =
            project.title;

        item.addEventListener(
            "click",
            () => {

                openEditModal(
                    project
                );

            }
        );

        sidebarProjects.appendChild(
            item
        );

    });

}

/* =========================================
   PROJECTS GRID
========================================= */

function renderProjects() {

    projectsGrid.innerHTML = "";

    let filtered =
        projects;

    if (
        currentFilter !== "visi"
    ) {

        filtered =
            projects.filter(
                project =>
                    project.category ===
                    currentFilter
            );

    }

    filtered.forEach(project => {

        const card =
            document.createElement(
                "div"
            );

        card.className =
            "project-card";

        card.innerHTML = `

            <div class="project-thumb">

                <img
                    src="${project.cover}"
                    alt="${project.title}"
                >

            </div>

            <div class="project-content">

                <div class="project-category">
                    ${project.category}
                </div>

                <h3>
                    ${project.title}
                </h3>

                <p>
                    ${project.description || ""}
                </p>

            </div>

        `;

        card.addEventListener(
            "click",
            () => {

                openEditModal(
                    project
                );

            }
        );

        projectsGrid.appendChild(
            card
        );

    });

}

/* =========================================
   EVENTS
========================================= */

function bindEvents() {

    document
        .getElementById(
            "openCreateModal"
        )
        .addEventListener(
            "click",
            openCreateModal
        );

    document
        .getElementById(
            "closeModal"
        )
        .addEventListener(
            "click",
            closeModal
        );

    document
        .getElementById(
            "projectForm"
        )
        .addEventListener(
            "submit",
            saveProject
        );

    document
        .getElementById(
            "deleteProjectBtn"
        )
        .addEventListener(
            "click",
            deleteProject
        );

    bindUploader(
        "beforeImages",
        "beforePreview",
        beforeImages
    );

    bindUploader(
        "afterImages",
        "afterPreview",
        afterImages
    );

}

/* =========================================
   CREATE MODAL
========================================= */

function openCreateModal() {

    editingProject = null;

    beforeImages = [];

    afterImages = [];

    modalTitle.textContent =
        "Naujas projektas";

    document
        .getElementById(
            "deleteProjectBtn"
        )
        .style.display =
        "none";

    document
        .getElementById(
            "projectForm"
        )
        .reset();

    document
        .getElementById(
            "beforePreview"
        )
        .innerHTML = "";

    document
        .getElementById(
            "afterPreview"
        )
        .innerHTML = "";

    projectModal.classList.add(
        "active"
    );

}

/* =========================================
   EDIT MODAL
========================================= */

function openEditModal(
    project
) {

    editingProject = project;

    modalTitle.textContent =
        project.title;

    document
        .getElementById(
            "deleteProjectBtn"
        )
        .style.display =
        "inline-flex";

    document
        .getElementById(
            "title"
        )
        .value =
        project.title;

    document
        .getElementById(
            "description"
        )
        .value =
        project.description || "";

    document
        .getElementById(
            "category"
        )
        .value =
        project.category;

    document
        .getElementById(
            "editFolder"
        )
        .value =
        project.folder;

    renderExistingImages(
        project.before,
        "beforePreview",
        "before"
    );

    renderExistingImages(
        project.after,
        "afterPreview",
        "after"
    );

    projectModal.classList.add(
        "active"
    );

}

/* =========================================
   CLOSE MODAL
========================================= */

function closeModal() {

    projectModal.classList.remove(
        "active"
    );

}

/* =========================================
   BIND UPLOADER
========================================= */

function bindUploader(
    inputId,
    previewId,
    storageArray
) {

    const input =
        document.getElementById(
            inputId
        );

    input.addEventListener(
        "change",
        () => {

            Array.from(
                input.files
            ).forEach(file => {

                storageArray.push(file);

                createPreviewItem(
                    file,
                    previewId,
                    storageArray
                );

            });

            input.value = "";

        }
    );

}

/* =========================================
   PREVIEW ITEM
========================================= */

function createPreviewItem(
    file,
    previewId,
    storageArray
) {

    const preview =
        document.getElementById(
            previewId
        );

    const reader =
        new FileReader();

    reader.onload =
        (e) => {

            const item =
                document.createElement(
                    "div"
                );

            item.className =
                "image-item";
				
				item.dataset.image =
    file.name;

            item.innerHTML = `

                <img
                    src="${e.target.result}"
                >

                <button
                    class="delete-image-btn"
                >
                    ×
                </button>

            `;

            item.querySelector(
                ".delete-image-btn"
            ).addEventListener(
                "click",
                () => {

                    const index =
                        storageArray.indexOf(
                            file
                        );

                    if (
                        index > -1
                    ) {

                        storageArray.splice(
                            index,
                            1
                        );

                    }

                    item.remove();

                }
            );

            preview.appendChild(
                item
            );

        };

    reader.readAsDataURL(file);

}

/* =========================================
   EXISTING IMAGES
========================================= */

function renderExistingImages(
    images,
    containerId,
    type
) {

    const container =
        document.getElementById(
            containerId
        );

    container.innerHTML = "";

    images.forEach(src => {

        const item =
            document.createElement(
                "div"
            );

        item.className =
            "image-item";
			
			item.dataset.image = src;

        item.innerHTML = `

            <img src="${src}">

            <button
                class="delete-image-btn"
            >
                ×
            </button>

        `;

        item.querySelector(
            ".delete-image-btn"
        ).addEventListener(
            "click",
            async () => {

                await deleteImage(
                    src,
                    type
                );

                item.remove();

            }
        );

        container.appendChild(
            item
        );

    });

}

/* =========================================
   DELETE IMAGE
========================================= */

async function deleteImage(
    image,
    type
) {

    if (!editingProject) {
        return;
    }

    const formData =
        new FormData();

    formData.append(
        "category",
        editingProject.category
    );

    formData.append(
        "folder",
        editingProject.folder
    );

    formData.append(
        "image",
        image
    );

    formData.append(
        "type",
        type
    );

    try {

        await fetch(
            "delete-image.php",
            {
                method: "POST",
                body: formData
            }
        );

    } catch (error) {

        console.error(error);

    }

}

/* =========================================
   SAVE PROJECT
========================================= */

async function saveProject(
    e
) {

    e.preventDefault();

    const formData =
        new FormData();

    const selectedCategory =
        document.getElementById(
            "category"
        ).value;

    const newCategory =
        document.getElementById(
            "newCategory"
        ).value.trim();

    formData.append(
        "title",
        document.getElementById(
            "title"
        ).value
    );

    formData.append(
        "description",
        document.getElementById(
            "description"
        ).value
    );

    formData.append(
        "category",
        selectedCategory
    );

    formData.append(
        "newCategory",
        newCategory
    );

    beforeImages.forEach(file => {

        formData.append(
            "before[]",
            file
        );

    });

    afterImages.forEach(file => {

        formData.append(
            "after[]",
            file
        );

    });

    let url =
        "upload-project.php";

    if (editingProject) {

        url =
            "update-project.php";

        formData.append(
            "folder",
            editingProject.folder
        );

        formData.append(
            "oldCategory",
            editingProject.category
        );

    }

    try {

        const response =
            await fetch(
                url,
                {
                    method: "POST",
                    body: formData
                }
            );

        const result =
            await response.json();

        alert(
            result.message
        );

        closeModal();

        await refreshAll();

    } catch (error) {

        console.error(error);

    }

}

/* =========================================
   DELETE PROJECT
========================================= */

async function deleteProject() {

    if (!editingProject) {
        return;
    }

    const confirmed =
        confirm(
            "Ar tikrai ištrinti projektą?"
        );

    if (!confirmed) {
        return;
    }

    const formData =
        new FormData();

    formData.append(
        "category",
        editingProject.category
    );

    formData.append(
        "folder",
        editingProject.folder
    );

    try {

        const response =
            await fetch(
                "delete-project.php",
                {
                    method: "POST",
                    body: formData
                }
            );

        const result =
            await response.json();

        alert(
            result.message
        );

        closeModal();

        await refreshAll();

    } catch (error) {

        console.error(error);

    }

}

/* =========================================
   SORTABLE
========================================= */

function initSortable() {

    const beforeContainer =
        document.getElementById(
            "beforePreview"
        );

    const afterContainer =
        document.getElementById(
            "afterPreview"
        );

    new Sortable(

        beforeContainer,

        {

            animation: 200,

            onEnd: () => {

                saveImageOrder(
                    "before",
                    beforeContainer
                );

            }

        }

    );

    new Sortable(

        afterContainer,

        {

            animation: 200,

            onEnd: () => {

                saveImageOrder(
                    "after",
                    afterContainer
                );

            }

        }

    );

}

/* =========================================
   REFRESH
========================================= */

async function refreshAll() {

    await loadProjects();

    await loadCategories();

    renderFilters();

    renderSidebar();

    renderProjects();

}

/* =========================================
   HELPERS
========================================= */

function capitalize(text) {

    if (!text) {
        return "";
    }

    return (
        text.charAt(0).toUpperCase() +
        text.slice(1)
    );

}

/* =========================================
   SAVE IMAGE ORDER
========================================= */

async function saveImageOrder(
    type,
    container
) {

    if (!editingProject) {
        return;
    }

    const images = [

        ...container.querySelectorAll(
            ".image-item"
        )

    ].map(item =>
        item.dataset.image
    );

    try {

        await fetch(
            "save-image-order.php",
            {

                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({

                    category:
                        editingProject.category,

                    folder:
                        editingProject.folder,

                    type,
                    images

                })

            }
        );

    } catch (error) {

        console.error(error);

    }

}