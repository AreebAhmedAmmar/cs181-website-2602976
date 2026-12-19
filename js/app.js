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

/* Product data: admin changes in localStorage win over items.json */
const loadProducts = async () => {
  const saved = localStorage.getItem("adminProducts");

  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (error) {
      console.error("Saved products were damaged, loading the original list.", error);
    }
  }

  const response = await fetch("data/items.json");
  if (!response.ok) {
    throw new Error(`Could not load products (status ${response.status})`);
  }
  return response.json();
};

const init = async () => {
  const productGrid = document.getElementById("product-grid");
  const featuredGrid = document.getElementById("featured-products");

  // Other pages have neither grid, so there is nothing to do there
  if (!productGrid && !featuredGrid) {
    return;
  }

  try {
    const products = await loadProducts();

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

/* Contact form validation */
const setupContactForm = () => {
  const form = document.getElementById("contact-form");

  // Other pages have no contact form
  if (!form) {
    return;
  }

  const fields = [
    { id: "name", errorId: "name-error", message: "Please enter your full name." },
    { id: "email", errorId: "email-error", message: "Please enter a valid email address." },
    { id: "enquiry-type", errorId: "type-error", message: "Please choose an enquiry type." },
    { id: "message", errorId: "message-error", message: "Please write a message." },
  ];
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const isValid = (field, value) =>
    field.id === "email" ? emailPattern.test(value) : value !== "";

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const status = document.getElementById("form-status");
    let allGood = true;

    fields.forEach((field) => {
      const input = document.getElementById(field.id);
      const error = document.getElementById(field.errorId);

      if (isValid(field, input.value.trim())) {
        error.textContent = "";
      } else {
        error.textContent = field.message;
        allGood = false;
      }
    });

    if (!allGood) {
      status.textContent = "Please fix the errors above and try again.";
      return;
    }

    // GitHub Pages has no server, so we show a thank-you message instead of sending data
    const name = document.getElementById("name").value.trim();
    status.textContent = `Thank you, ${name}! Your enquiry has been received.`;
    form.reset();
  });
};

setupContactForm();

/* Dark mode (remembered with localStorage) */
const setupDarkMode = () => {
  const button = document.getElementById("theme-toggle");

  if (!button) {
    return;
  }

  const applyTheme = (isDark) => {
    document.body.classList.toggle("dark", isDark);
    button.textContent = isDark ? "Light mode" : "Dark mode";
  };

  applyTheme(localStorage.getItem("theme") === "dark");

  button.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("dark");
    applyTheme(isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });
};

setupDarkMode();

/* Footer year (BOM and Date) */
const setFooterYear = () => {
  const yearSpan = document.getElementById("year");

  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
};

setFooterYear();

/* Back to top button (BOM: window scroll) */
const setupBackToTop = () => {
  const button = document.createElement("button");
  button.type = "button";
  button.id = "back-to-top";
  button.textContent = "Top";
  button.hidden = true;
  document.body.append(button);

  window.addEventListener("scroll", () => {
    button.hidden = window.scrollY < 300;
  });

  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
};

setupBackToTop();

/* Mobile menu */
const setupMenu = () => {
  const button = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");

  if (!button || !nav) {
    return;
  }

  button.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    button.setAttribute("aria-expanded", String(isOpen));
  });
};

setupMenu();

/* Admin login and dashboard (demo only: the password is visible in this file) */
const ADMIN_USER = "admin";
const ADMIN_PASS = "threadline123";

const setupAdmin = () => {
  const loginSection = document.getElementById("admin-login");
  const dashboard = document.getElementById("admin-dashboard");

  // Other pages have no admin section
  if (!loginSection || !dashboard) {
    return;
  }

  const tableBody = document.getElementById("product-rows");
  let products = [];

  const saveProducts = () => {
    localStorage.setItem("adminProducts", JSON.stringify(products));
  };

  const renderTable = () => {
    const rows = products.map((product) => {
      const row = document.createElement("tr");

      [product.name, product.category, `Rs ${product.price.toLocaleString()}`].forEach((text) => {
        const cell = document.createElement("td");
        cell.textContent = text;
        row.append(cell);
      });

      const actionCell = document.createElement("td");
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", () => {
        products = products.filter((item) => item.id !== product.id);
        saveProducts();
        renderTable();
      });
      actionCell.append(deleteButton);
      row.append(actionCell);

      return row;
    });

    tableBody.replaceChildren(...rows);
  };

  const loadTable = async () => {
    try {
      products = await loadProducts();
      renderTable();
    } catch (error) {
      console.error(error);
    }
  };

  const showState = () => {
    const loggedIn = localStorage.getItem("adminLoggedIn") === "yes";
    loginSection.hidden = loggedIn;
    dashboard.hidden = !loggedIn;
    if (loggedIn) {
      loadTable();
    }
  };

  document.getElementById("login-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const user = document.getElementById("username").value.trim();
    const pass = document.getElementById("password").value;
    const error = document.getElementById("login-error");

    if (user === "" || pass === "") {
      error.textContent = "Please enter both username and password.";
    } else if (user === ADMIN_USER && pass === ADMIN_PASS) {
      error.textContent = "";
      localStorage.setItem("adminLoggedIn", "yes");
      showState();
    } else {
      error.textContent = "Wrong username or password.";
    }
  });

  document.getElementById("reset-products").addEventListener("click", () => {
    localStorage.removeItem("adminProducts");
    loadTable();
  });

  document.getElementById("logout-button").addEventListener("click", () => {
    localStorage.removeItem("adminLoggedIn");
    showState();
  });

  showState();
};

setupAdmin();