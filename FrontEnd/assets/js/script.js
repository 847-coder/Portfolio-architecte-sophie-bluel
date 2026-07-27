const token = localStorage.getItem("token");

if (token) {
    const loginLink = document.querySelector('a[href="login.html"]');
    const editionBanner = document.getElementById("edition-banner");
    const editProjectsButton = document.getElementById("edit-projects");

    const modal = document.getElementById("modal");
    const closeModalButton = document.getElementById("close-modal");

    editionBanner.classList.remove("hidden");
    editProjectsButton.classList.remove("hidden");
    loginLink.textContent = "logout";

    editProjectsButton.addEventListener("click", function (event) {
        event.preventDefault();

        modal.classList.add("modal-visible");
        modal.setAttribute("aria-hidden", "false");
    });

    closeModalButton.addEventListener("click", function () {
        modal.classList.remove("modal-visible");
        modal.setAttribute("aria-hidden", "true");
    });

    loginLink.addEventListener("click", function (event) {
        event.preventDefault();

        localStorage.removeItem("token");
        window.location.href = "index.html";
    });
}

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

        const addProjectButton = document.getElementById("add-project-button");
        const backToGalleryButton = document.getElementById("back-to-gallery");

        const addProjectForm = document.getElementById("add-project-form");

        const imageInput = document.getElementById("project-image");
        const imagePreview = document.getElementById("image-preview");
        const uploadIcon = document.getElementById("upload-icon");
        const uploadLabel = document.getElementById("upload-label");
        const uploadInfo = document.getElementById("upload-info");


        addProjectButton.addEventListener("click", function () {
            galleryView.classList.add("hidden");
            addProjectView.classList.remove("hidden");
        });


        backToGalleryButton.addEventListener("click", function () {
            addProjectView.classList.add("hidden");
            galleryView.classList.remove("hidden");
        });


        imageInput.addEventListener("change", function () {
            const file = imageInput.files[0];

            if (file) {
                const imageUrl = URL.createObjectURL(file);

                imagePreview.src = imageUrl;

                imagePreview.classList.remove("hidden");

                uploadIcon.classList.add("hidden");
                uploadLabel.classList.add("hidden");
                uploadInfo.classList.add("hidden");
            }
        });


        const afficherGalerie = (worksToDisplay) => {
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
        };


        const afficherGalerieModale = (worksToDisplay) => {
            modalGallery.innerHTML = "";

            worksToDisplay.forEach((work) => {
                const figure = document.createElement("figure");
                const image = document.createElement("img");

                const deleteButton = document.createElement("button");
                const deleteIcon = document.createElement("i");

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
        };


        afficherGalerie(works);
        afficherGalerieModale(works);


        addProjectForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const titleInput =
                document.getElementById("project-title");

            const categorySelect =
                document.getElementById("project-category");

            const imageFile = imageInput.files[0];
            const title = titleInput.value;
            const category = categorySelect.value;

            const formData = new FormData();

            formData.append(
                "image",
                imageFile
            );

            formData.append(
                "title",
                title
            );

            formData.append(
                "category",
                category
            );


            fetch(
                "http://localhost:5678/api/works",
                {
                    method: "POST",

                    headers: {
                        Authorization: `Bearer ${token}`
                    },

                    body: formData
                }
            )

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

                imagePreview.src = "";
                imagePreview.classList.add("hidden");

                uploadIcon.classList.remove("hidden");
                uploadLabel.classList.remove("hidden");
                uploadInfo.classList.remove("hidden");

                addProjectView.classList.add("hidden");
                galleryView.classList.remove("hidden");
            })

            .catch((error) => {
                console.error(
                    "Erreur lors de l'ajout :",
                    error
                );
            });
        });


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

                const categorySelect =
                    document.getElementById("project-category");

                categorySelect.innerHTML = "";

                categories.forEach((category) => {
                    const option =
                        document.createElement("option");

                    option.value = category.id;
                    option.textContent = category.name;

                    categorySelect.appendChild(option);
                });


                const allButton =
                    document.createElement("button");

                allButton.textContent = "Tous";

                allButton.addEventListener("click", () => {
                    afficherGalerie(works);
                });

                filters.appendChild(allButton);


                categories.forEach((category) => {
                    const button =
                        document.createElement("button");

                    button.textContent = category.name;

                    button.addEventListener("click", () => {
                        const filteredWorks = works.filter(
                            (work) =>
                                work.categoryId === category.id
                        );

                        afficherGalerie(filteredWorks);
                    });

                    filters.appendChild(button);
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