fetch("http://localhost:5678/api/works")
  .then((response) => response.json())
  .then((works) => {
    const gallery = document.querySelector(".gallery");
    const filters = document.querySelector(".filters");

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

    afficherGalerie(works);

    fetch("http://localhost:5678/api/categories")
      .then((response) => response.json())
      .then((categories) => {
        filters.innerHTML = "";

        const allButton = document.createElement("button");
        allButton.textContent = "Tous";

        allButton.addEventListener("click", () => {
          afficherGalerie(works);
        });

        filters.appendChild(allButton);

        categories.forEach((category) => {
          const button = document.createElement("button");
          button.textContent = category.name;

          button.addEventListener("click", () => {
            const filteredWorks = works.filter(
              (work) => work.categoryId === category.id
            );

            afficherGalerie(filteredWorks);
          });

          filters.appendChild(button);
        });
      })
      .catch((error) => {
        console.error("Erreur lors du chargement des catégories :", error);
      });
  })
  .catch((error) => {
    console.error("Erreur lors du chargement des travaux :", error);
  });