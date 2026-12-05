const today = new Date();
document.querySelector("#current-date").textContent = today.getFullYear();

document.querySelector("#lastModified").textContent = document.lastModified;


const products = [
  {
    id: "fc-1888",
    name: "flux capacitor",
    averagerating: 4.5
  },
  {
    id: "fc-2050",
    name: "power laces",
    averagerating: 4.7
  },
  {
    id: "fs-1987",
    name: "time circuits",
    averagerating: 3.5
  },
  {
    id: "ac-2000",
    name: "low voltage reactor",
    averagerating: 3.9
  },
  {
    id: "jj-1969",
    name: "warp equalizer",
    averagerating: 5.0
  }
];

// Select the product dropdown
const productSelect = document.querySelector("#productName");

// Dynamically populate product options
products.forEach((product) => {
    const option = document.createElement("option");

    option.value = product.id;
    option.textContent = product.name;

    productSelect.appendChild(option);
});

// Track successful form submissions
const reviewForm = document.querySelector(".review-form");

reviewForm.addEventListener("submit", () => {
    sessionStorage.setItem("reviewSubmitted", "true");
});

