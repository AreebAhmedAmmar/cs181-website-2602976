// Threadline scripts
/* Products: load items.json and build the cards */
const createCard = (product) => {
  const card = document.createElement("article");
  card.classList.add("card");

  const image = document.createElement("img");
  image.src = product.image;
  image.alt = `${product.name} in ${product.colour}`;
  image.loading = "lazy";

  const title = document.createElement("h3");
  title.textContent = product.name;

  const details = document.createElement("p");
  details.textContent = `${product.category} · Rs ${product.price.toLocaleString()}`;

  card.append(image, title, details);
  return card;
};

const renderProducts = (products, container) => {
  container.replaceChildren(...products.map((product) => createCard(product)));
};

const init = async () => {
  const productGrid = document.getElementById("product-grid");
  const featuredGrid = document.getElementById("featured-products");

  // Other pages have neither grid, so there is nothing to do there
  if (!productGrid && !featuredGrid) {
    return;
  }

  try {
    const response = await fetch("data/items.json");
    if (!response.ok) {
      throw new Error(`Could not load products (status ${response.status})`);
    }
    const products = await response.json();

    if (productGrid) {
      renderProducts(products, productGrid);
    }
    if (featuredGrid) {
      renderProducts(products.slice(0, 4), featuredGrid);
    }
  } catch (error) {
    const message = document.createElement("p");
    message.textContent = "Sorry, the products could not be loaded. Please try again later.";
    (productGrid || featuredGrid).replaceChildren(message);
    console.error(error);
  }
};

init();