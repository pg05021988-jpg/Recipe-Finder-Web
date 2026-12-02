
// DOM Elements

const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");

const mealsContainer = document.getElementById("meals");
const resultHeading = document.getElementById("result-heading");
const errorContainer = document.getElementById("error-container");

const mealDetails = document.getElementById("meal-details");
const mealDetailsContent = document.querySelector(".meal-details-content");

const backBtn = document.getElementById("back-btn");

// API URLs

const BASE_URL = "https://www.themealdb.com/api/json/v1/1/";

const SEARCH_URL = `${BASE_URL}search.php?s=`;
const LOOKUP_URL = `${BASE_URL}lookup.php?i=`;

// Event Listeners

searchBtn.addEventListener("click", searchMeals);

searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        searchMeals();
    }
});

mealsContainer.addEventListener("click", handleMealClick);

backBtn.addEventListener("click", () => {
    mealDetails.classList.add("hidden");
    mealsContainer.classList.remove("hidden");
    resultHeading.classList.remove("hidden");
});
// Search Meals

async function searchMeals() {

    const searchTerm = searchInput.value.trim();

    if (!searchTerm) {
        errorContainer.textContent = "Please enter a search term.";
        errorContainer.classList.remove("hidden");
        return;
    }

    try {

        resultHeading.textContent = `Searching for "${searchTerm}"...`;

        mealsContainer.innerHTML = "";
        errorContainer.classList.add("hidden");

        mealDetails.classList.add("hidden");
        mealsContainer.classList.remove("hidden");

        const response = await fetch(
            `${SEARCH_URL}${encodeURIComponent(searchTerm)}`
        );

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const data = await response.json();

        if (!data.meals) {

            resultHeading.textContent = "";

            errorContainer.textContent =
                `No recipes found for "${searchTerm}". Try another search term!`;

            errorContainer.classList.remove("hidden");

        } else {

            resultHeading.textContent =
                `Search results for "${searchTerm}":`;

            displayMeals(data.meals);

            searchInput.value = "";
        }

    } catch (error) {

        console.error(error);

        resultHeading.textContent = "";

        errorContainer.textContent =
            "Something went wrong. Please try again later.";

        errorContainer.classList.remove("hidden");
    }
}

// Display Meals

function displayMeals(meals) {

    mealsContainer.innerHTML = "";

    meals.forEach((meal) => {

        mealsContainer.innerHTML += `

            <div class="meal" data-meal-id="${meal.idMeal}">

                <img src="${meal.strMealThumb}" alt="${meal.strMeal}">

                <div class="meal-info">

                    <h3 class="meal-title">
                        ${meal.strMeal}
                    </h3>

                    ${
                        meal.strCategory
                            ? `<div class="meal-category">${meal.strCategory}</div>`
                            : ""
                    }

                </div>

            </div>

        `;
    });
}

// Handle Meal Click

async function handleMealClick(e) {

  mealsContainer.classList.add("hidden");
resultHeading.classList.add("hidden");

    const mealEl = e.target.closest(".meal");

    if (!mealEl) return;

    const mealId = mealEl.getAttribute("data-meal-id");

    try {

        mealDetailsContent.innerHTML = "<p>Loading recipe...</p>";

        mealDetails.classList.remove("hidden");

        mealDetails.scrollIntoView({
            behavior: "smooth"
        });

        const response = await fetch(`${LOOKUP_URL}${mealId}`);

        if (!response.ok) {
            throw new Error("Could not fetch recipe");
        }

        const data = await response.json();

        if (!data.meals || !data.meals[0]) {
            throw new Error("Recipe not found");
        }

        const meal = data.meals[0];

        const ingredients = [];

        // Get Ingredients

        for (let i = 1; i <= 20; i++) {

            const ingredient = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];

            if (ingredient && ingredient.trim() !== "") {

                ingredients.push({
                    ingredient: ingredient,
                    measure: measure || ""
                });

            }
        }

        // Display Recipe Details

        mealDetailsContent.innerHTML = `

            <img
                src="${meal.strMealThumb}"
                alt="${meal.strMeal}"
                class="meal-details-img"
            >

            <h2 class="meal-details-title">
                ${meal.strMeal}
            </h2>

            <div class="meal-details-category">
                ${meal.strCategory || "Uncategorized"}
            </div>

            <div class="meal-details-instructions">

                <h3>Instructions</h3>

                <p>${meal.strInstructions || "No instructions available."}</p>

            </div>

            <div class="meal-details-ingredients">

                <h3>Ingredients</h3>

                <ul class="ingredients-list">

                    ${ingredients.map((item) => `

                        <li>
                            <i class="fas fa-check-circle"></i>
                            ${item.measure} ${item.ingredient}
                        </li>

                    `).join("")}

                </ul>

            </div>

            ${
                meal.strYoutube
                    ? `
                        <a
                            href="${meal.strYoutube}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="youtube-link"
                        >
                            <i class="fab fa-youtube"></i>
                            Watch Video
                        </a>
                    `
                    : ""
            }

        `;

    } catch (error) {

        console.error(error);

        mealDetailsContent.innerHTML =
            "<p>Could not load recipe details. Please try again later.</p>";

    }
}
