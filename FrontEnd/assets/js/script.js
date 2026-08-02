const token = localStorage.getItem("token");

const loginLink = document.querySelector('a[href="login.html"]');
const editionBanner = document.getElementById("edition-banner");
const editProjectsButton = document.getElementById("edit-projects");

const modal = document.getElementById("modal");
const closeModalButton = document.getElementById("close-modal");

// ==========================
// Mode administrateur
// ==========================

if (token) {
    editionBanner.classList.remove("hidden");
    editProjectsButton.classList.remove("hidden");
    loginLink.textContent = "logout";

    loginLink.addEventListener("click", function (event) {
        event.preventDefault();

        localStorage.removeItem("token");
        window.location.href = "index.html";
    });
}

// ==========================
// Ouverture / fermeture de la modale
// ==========================

editProjectsButton.addEventListener("click", function (event) {
    event.preventDefault();

    modal.classList.add("modal-visible");
    modal.setAttribute("aria-hidden", "false");
});

closeModalButton.addEventListener("click", function () {
    modal.classList.remove("modal-visible");
    modal.setAttribute("aria-hidden", "true");
});

modal.addEventListener("click", function (event) {
    if (event.target === modal) {
        modal.classList.remove("modal-visible");
        modal.setAttribute("aria-hidden", "true");
    }
});

// ==========================
// Chargement des travaux
// ==========================

fetch("http://localhost:5678/api/works")
    .then((response) => {
        if (!response.ok) {
            throw new Error("Impossible de récupérer les travaux");
        }

        return response.json();
    })

    .then((worksData) => {
        let works = worksData;

        const gallery = document.querySelector(".gallery");
        const filters = document.querySelector(".filters");
        const modalGallery = document.getElementById("modal-gallery");

        const galleryView = document.getElementById("gallery-view");
        const addProjectView = document.getElementById("add-project-view");

        const addProjectButton =
            document.getElementById("add-project-button");

        const backToGalleryButton =
            document.getElementById("back-to-gallery");

        const addProjectForm =
            document.getElementById("add-project-form");

        const addProjectError =
            document.getElementById("add-project-error");

        const imageInput =
            document.getElementById("project-image");

        const imagePreview =
            document.getElementById("image-preview");

        const uploadIcon =
            document.getElementById("upload-icon");

        const uploadLabel =
            document.getElementById("upload-label");

        const uploadInfo =
            document.getElementById("upload-info");

        const titleInput =
            document.getElementById("project-title");

        const categorySelect =
            document.getElementById("project-category");

        addProjectForm.noValidate = true;

        // ==========================
        // Galerie principale
        // ==========================

        function afficherGalerie(worksToDisplay) {
            gallery.innerHTML = "";

            worksToDisplay.forEach((work) => {
                const figure = document.createElement("figure");
                const image = document.createElement("img");
                const caption = document.createElement("figcaption");

                image.src = work.imageUrl;
                image.alt = work.title;

                caption.textContent = work.title;

                figure.appendChild(image);
                figure.appendChild(caption);

                gallery.appendChild(figure);
            });
        }

        // ==========================
        // Galerie de la modale
        // ==========================

        function afficherGalerieModale(worksToDisplay) {
            modalGallery.innerHTML = "";

            worksToDisplay.forEach((work) => {
                const figure = document.createElement("figure");
                const image = document.createElement("img");

                const deleteButton =
                    document.createElement("button");

                const deleteIcon =
                    document.createElement("i");

                image.src = work.imageUrl;
                image.alt = work.title;

                deleteIcon.classList.add(
                    "fa-solid",
                    "fa-trash-can"
                );

                deleteButton.classList.add(
                    "delete-project-button"
                );

                deleteButton.type = "button";
                    deleteButton.setAttribute(
                    "aria-label",
                    `Supprimer le projet ${work.title}`
                );

                    deleteButton.addEventListener("click", function () {
                    fetch(
                        `http://localhost:5678/api/works/${work.id}`,
                        {
                            method: "DELETE",
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    )
                        .then((response) => {
                            if (!response.ok) {
                                throw new Error(
                                    "Impossible de supprimer le projet"
                                );
                            }

                            works = works.filter(
                                (item) => item.id !== work.id
                            );

                            afficherGalerie(works);
                            afficherGalerieModale(works);
                        })
                        .catch((error) => {
                            console.error(
                                "Erreur lors de la suppression :",
                                error
                            );
                        });
                });

                deleteButton.appendChild(deleteIcon);

                figure.appendChild(image);
                figure.appendChild(deleteButton);

                modalGallery.appendChild(figure);
            });
        }

        afficherGalerie(works);
        afficherGalerieModale(works);

        // ==========================
        // Changement de vue dans la modale
        // ==========================

        addProjectButton.addEventListener("click", function () {
            galleryView.classList.add("hidden");
            addProjectView.classList.remove("hidden");

            addProjectError.textContent = "";
        });

        backToGalleryButton.addEventListener("click", function () {
            addProjectView.classList.add("hidden");
            galleryView.classList.remove("hidden");

            addProjectError.textContent = "";
        });

        // ==========================
        // Prévisualisation de l’image
        // ==========================

        imageInput.addEventListener("change", function () {
            const imageFile = imageInput.files[0];

            addProjectError.textContent = "";

            if (!imageFile) {
                return;
            }

            const maximumFileSize = 4 * 1024 * 1024;

            if (imageFile.size > maximumFileSize) {
                addProjectError.textContent =
                    "L'image ne doit pas dépasser 4 Mo.";

                imageInput.value = "";
                return;
            }

            const acceptedTypes = [
                "image/jpeg",
                "image/png"
            ];

            if (!acceptedTypes.includes(imageFile.type)) {
                addProjectError.textContent =
                    "L'image doit être au format JPG ou PNG.";

                imageInput.value = "";
                return;
            }

            const imageUrl = URL.createObjectURL(imageFile);

            imagePreview.src = imageUrl;
            imagePreview.classList.remove("hidden");

            uploadIcon.classList.add("hidden");
            uploadLabel.classList.add("hidden");
            uploadInfo.classList.add("hidden");
        });

        // ==========================
        // Ajout d’un nouveau projet
        // ==========================

        addProjectForm.addEventListener("submit", function (event) {
            event.preventDefault();

            addProjectError.textContent = "";

            const imageFile = imageInput.files[0];
            const title = titleInput.value.trim();
            const category = categorySelect.value;

            if (!imageFile || !title || !category) {
                addProjectError.textContent =
                    "Veuillez renseigner une image, un titre et une catégorie.";

                return;
            }

            const maximumFileSize = 4 * 1024 * 1024;

            if (imageFile.size > maximumFileSize) {
                addProjectError.textContent =
                    "L'image ne doit pas dépasser 4 Mo.";

                return;
            }

            const acceptedTypes = [
                "image/jpeg",
                "image/png"
            ];

            if (!acceptedTypes.includes(imageFile.type)) {
                addProjectError.textContent =
                    "L'image doit être au format JPG ou PNG.";

                return;
            }

            const formData = new FormData();

            formData.append("image", imageFile);
            formData.append("title", title);
            formData.append("category", category);

            fetch("http://localhost:5678/api/works", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            })
                .then((response) => {
                    if (!response.ok) {
                        throw new Error(
                            "Impossible d'ajouter le projet"
                        );
                    }

                    return response.json();
                })
                .then((newWork) => {
                    works.push(newWork);

                    afficherGalerie(works);
                    afficherGalerieModale(works);

                    addProjectForm.reset();
                    addProjectError.textContent = "";

                    imagePreview.src = "";
                    imagePreview.classList.add("hidden");

                    uploadIcon.classList.remove("hidden");
                    uploadLabel.classList.remove("hidden");
                    uploadInfo.classList.remove("hidden");

                    addProjectView.classList.add("hidden");
                    galleryView.classList.remove("hidden");
                })
                .catch((error) => {
                    addProjectError.textContent =
                        error.message;

                    console.error(
                        "Erreur lors de l'ajout :",
                        error
                    );
                });
        });

                // ==========================
        // Chargement des catégories
        // ==========================

        fetch("http://localhost:5678/api/categories")
            .then((response) => {
                if (!response.ok) {
                    throw new Error(
                        "Impossible de récupérer les catégories"
                    );
                }

                return response.json();
            })
            .then((categories) => {
                filters.innerHTML = "";
                categorySelect.innerHTML = "";

                const defaultOption =
                    document.createElement("option");

                defaultOption.value = "";
                defaultOption.textContent =
                    "Sélectionnez une catégorie";

                defaultOption.disabled = true;
                defaultOption.selected = true;

                categorySelect.appendChild(defaultOption);

                categories.forEach((category) => {
                    const option =
                        document.createElement("option");

                    option.value = category.id;
                    option.textContent = category.name;

                    categorySelect.appendChild(option);
                });

                // ==========================
                // Bouton "Tous"
                // ==========================

                const allButton =
                    document.createElement("button");

                allButton.type = "button";
                allButton.textContent = "Tous";

                allButton.addEventListener("click", function () {
                    afficherGalerie(works);
                });

                filters.appendChild(allButton);

                // ==========================
                // Boutons de filtres
                // ==========================

                categories.forEach((category) => {
                    const categoryButton =
                        document.createElement("button");

                    categoryButton.type = "button";
                    categoryButton.textContent = category.name;

                    categoryButton.addEventListener(
                        "click",
                        function () {
                            const filteredWorks =
                                works.filter(
                                    (work) =>
                                        work.categoryId === category.id
                                );

                            afficherGalerie(filteredWorks);
                        }
                    );

                    filters.appendChild(categoryButton);
                });
            })
            .catch((error) => {
                console.error(
                    "Erreur lors du chargement des catégories :",
                    error
                );
            });
    })
    .catch((error) => {
        console.error(
            "Erreur lors du chargement des travaux :",
            error
        );
    });