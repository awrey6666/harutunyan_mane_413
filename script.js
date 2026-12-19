let db = null;
let SQL = null;
let selectedCategory = "all";

let cart = JSON.parse(localStorage.getItem("beautyGlowCart") || "[]");
let favorites = JSON.parse(localStorage.getItem("beautyGlowFavorites") || "[]");

const $ = id => document.getElementById(id);

const productsContainer = $("products");
const searchInput = $("search");
const sortSelect = $("sort");

const sqlEditor = $("sqlQuery");
const sqlResults = $("sqlResults");
const sqlMessage = $("sqlMessage");
const sqlStatus = $("sqlStatus");
const runSqlBtn = $("runSqlBtn");

// Ապրանքների տվյալները

const productSeed = [
    {
        id: 1,
        name: "Խոնավեցնող դեմքի քսուք",
        price: 6500,
        category: "skincare",
        image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 2,
        name: "Դեմքի մաքրող գել",
        price: 4200,
        category: "skincare",
        image: "https://www.alfapharm.am/product-images/big/00032821.webp"
    },
    {
        id: 3,
        name: "Դեմքի արևապաշտպան քսուք",
        price: 7800,
        category: "skincare",
        image: "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 4,
        name: "Շրթներկ",
        price: 3500,
        category: "makeup",
        image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 5,
        name: "Թարթիչների սևաներկ",
        price: 4800,
        category: "makeup",
        image: "https://images.unsplash.com/photo-1631214524020-7e18db9a8f92?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 6,
        name: "Դիմափոշի",
        price: 5200,
        category: "makeup",
        image: "https://egobeauty.am/storage/app/uploads/public/67d/05a/fd3/67d05afd3e489281338957.png"
    },
    {
        id: 7,
        name: "Մազերի շամպուն",
        price: 3900,
        category: "haircare",
        image: "https://lifestyleperfume.am/images/product/2569/1648418653-143658.webp"
    },
    {
        id: 8,
        name: "Մազերի խնամքի յուղ",
        price: 5600,
        category: "haircare",
        image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 9,
        name: "Ծաղկային օծանելիք",
        price: 18000,
        category: "perfume",
        image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 10,
        name: "Թարմ բույրով օծանելիք",
        price: 22000,
        category: "perfume",
        image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 11,
        name: "Մարմնի լոսյոն",
        price: 6200,
        category: "bodycare",
        image: "https://marykay.am/images/media/full_size/2021/200/j2000386-unl-gb-169-abc-03-21-body-lotions-hires.jpg"
    },
    {
        id: 12,
        name: "Մարմնի սկրաբ",
        price: 5000,
        category: "bodycare",
        image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 13,
        name: "Դիմահարդարման վրձինների հավաքածու",
        price: 8500,
        category: "accessories",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnHqOZKD4hSQjH1SMACZONCHg2v7NBAdJ4DJdYwaHdcvmA7wNiDzHYUM9_&s=10"
    },
    {
        id: 14,
        name: "Կոսմետիկ պայուսակ",
        price: 4500,
        category: "accessories",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqGK80toWIqtnp4QWzV_1JBAZNiDq4iKxj7dNUxZZNI23-8YMMV3PBIX8q&s=10"
    }
];

// Հաղորդագրություն ցույց տալ

function showToast(message) {
    const toast = $("toast");

    toast.textContent = message;
    toast.style.display = "block";

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.style.display = "none";
    }, 2200);
}

// Պահպանել զամբյուղն ու սիրվածները

function saveData() {
    localStorage.setItem("beautyGlowCart", JSON.stringify(cart));
    localStorage.setItem("beautyGlowFavorites", JSON.stringify(favorites));
}

// Ստանալ ապրանքները տվյալների բազայից

function getProductsFromDb() {
    if (!db) return [];

    const result = db.exec(
        "SELECT id, name, price, category, image FROM products ORDER BY id"
    );

    if (!result.length) return [];

    return result[0].values.map(row => ({
        id: Number(row[0]),
        name: row[1],
        price: Number(row[2]),
        category: row[3],
        image: row[4]
    }));
}

// Ցուցադրել ապրանքները

function renderProducts() {
    const search = searchInput.value.trim().toLowerCase();

    let filtered = getProductsFromDb().filter(p =>
        (selectedCategory === "all" || p.category === selectedCategory) &&
        p.name.toLowerCase().includes(search)
    );

    if (sortSelect.value === "low") {
        filtered.sort((a, b) => a.price - b.price);
    }

    if (sortSelect.value === "high") {
        filtered.sort((a, b) => b.price - a.price);
    }

    productsContainer.innerHTML = "";

    if (!filtered.length) {
        productsContainer.innerHTML = "<p>Ապրանք չի գտնվել։</p>";
        return;
    }

    filtered.forEach(p => {
        const card = document.createElement("article");
        card.className = "product-card";

        const image = document.createElement("div");
        image.className = "product-image";

        const img = document.createElement("img");
        img.src = p.image;
        img.alt = p.name;
        img.loading = "lazy";

        img.onerror = () => {
            img.style.display = "none";
        };

        image.appendChild(img);

        const name = document.createElement("h3");
        name.textContent = p.name;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = p.price.toLocaleString("hy-AM") + " դրամ";

        const actions = document.createElement("div");
        actions.className = "product-actions";

        const add = document.createElement("button");
        add.textContent = "Ավելացնել զամբյուղ";

        add.addEventListener("click", () => {
            addToCart(p.id);
        });

        const fav = document.createElement("button");
        fav.className = "favorite-btn";

        fav.textContent = favorites.includes(p.id) ? "♥" : "♡";
        fav.setAttribute("aria-label", "Սիրվածներ");

        fav.addEventListener("click", () => {
            toggleFavorite(p.id);
        });

        actions.append(add, fav);

        card.append(image, name, price, actions);

        productsContainer.appendChild(card);
    });
}

// Թարմացնել քանակները

function updateCounts() {
    $("cartCount").textContent = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    $("favoritesCount").textContent = favorites.length;
}

// Ավելացնել զամբյուղ

function addToCart(id) {
    const item = cart.find(x => x.id === id);

    if (item) {
        item.quantity++;
    } else {
        cart.push({
            id: id,
            quantity: 1
        });
    }

    saveData();
    updateCounts();
    renderCart();

    showToast("Ապրանքը ավելացվեց զամբյուղում։");
}

// Հեռացնել զամբյուղից

function removeFromCart(id) {
    cart = cart.filter(x => x.id !== id);

    saveData();
    updateCounts();
    renderCart();
}

// Ցուցադրել զամբյուղը

function renderCart() {
    const container = $("cartItems");

    container.innerHTML = "";

    let total = 0;

    const products = getProductsFromDb();

    cart.forEach(item => {
        const p = products.find(x => x.id === item.id);

        if (!p) return;

        total += p.price * item.quantity;

        const div = document.createElement("div");
        div.className = "cart-item";

        const strong = document.createElement("strong");
        strong.textContent = p.name;

        div.append(strong, document.createElement("br"));

        div.append(
            document.createTextNode("Քանակ՝ " + item.quantity)
        );

        div.append(document.createElement("br"));

        div.append(
            document.createTextNode(
                "Գին՝ " +
                (p.price * item.quantity).toLocaleString("hy-AM") +
                " դրամ"
            )
        );

        const remove = document.createElement("button");
        remove.textContent = "Հեռացնել";

        remove.addEventListener("click", () => {
            removeFromCart(p.id);
        });

        div.appendChild(remove);

        container.appendChild(div);
    });

    if (!cart.length) {
        container.innerHTML = "<p>Զամբյուղը դատարկ է։</p>";
    }

    $("cartTotal").textContent =
        "Ընդհանուր՝ " + total.toLocaleString("hy-AM") + " դրամ";
}

// Ավելացնել կամ հեռացնել սիրվածներից

function toggleFavorite(id) {
    favorites = favorites.includes(id)
        ? favorites.filter(x => x !== id)
        : [...favorites, id];

    saveData();
    updateCounts();
    renderFavorites();
    renderProducts();

    showToast(
        favorites.includes(id)
            ? "Ավելացվեց սիրվածներում։"
            : "Հեռացվեց սիրվածներից։"
    );
}

// Ցուցադրել սիրվածները

function renderFavorites() {
    const container = $("favoriteItems");

    container.innerHTML = "";

    const products = getProductsFromDb();

    favorites.forEach(id => {
        const p = products.find(x => x.id === id);

        if (!p) return;

        const div = document.createElement("div");
        div.className = "favorite-item";

        const name = document.createElement("strong");
        name.textContent = p.name;

        div.append(name, document.createElement("br"));

        div.append(
            document.createTextNode(
                p.price.toLocaleString("hy-AM") + " դրամ"
            )
        );

        const add = document.createElement("button");
        add.textContent = "Զամբյուղ";

        add.addEventListener("click", () => {
            addToCart(p.id);
        });

        const remove = document.createElement("button");
        remove.textContent = "Հեռացնել";

        remove.addEventListener("click", () => {
            toggleFavorite(p.id);
        });

        div.append(add, remove);

        container.appendChild(div);
    });

    if (!favorites.length) {
        container.innerHTML = "<p>Սիրված ապրանքներ չկան։</p>";
    }
}

// Բացել կողային պատուհանը

function openPanel(id) {
    $(id).classList.add("open");
    $("overlay").classList.add("show");
}

// Փակել կողային պատուհանները

function closePanels() {
    $("cartPanel").classList.remove("open");
    $("favoritesPanel").classList.remove("open");
    $("overlay").classList.remove("show");
}

// SQL արդյունքները ցուցադրել աղյուսակում

function renderSqlTable(columns, rows) {
    if (!columns.length) {
        sqlResults.innerHTML =
            '<div class="sql-empty">Հրամանը հաջողությամբ կատարվեց։ Աղյուսակային արդյունք չկա։</div>';
        return;
    }

    if (!rows.length) {
        sqlResults.innerHTML =
            '<div class="sql-empty">Հարցումը կատարվեց, բայց տողեր չգտնվեցին։</div>';
        return;
    }

    const table = document.createElement("table");

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    columns.forEach(column => {
        const th = document.createElement("th");

        th.textContent = column;

        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");

    rows.forEach(row => {
        const tr = document.createElement("tr");

        row.forEach(value => {
            const td = document.createElement("td");

            td.textContent = value === null ? "NULL" : String(value);

            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });

    table.appendChild(tbody);

    sqlResults.replaceChildren(table);
}

// Կատարել SQL հարցումը

function runSql() {
    if (!db) return;

    const query = sqlEditor.value.trim();

    if (!query) {
        sqlMessage.textContent = "Գրիր SQL հարցում։";
        sqlMessage.className = "sql-message error";
        return;
    }

    try {
        const output = db.exec(query);

        if (!output.length) {
            sqlResults.innerHTML =
                '<div class="sql-empty">Հրամանը հաջողությամբ կատարվեց։ Աղյուսակային արդյունք չկա։</div>';

            sqlMessage.textContent = "Հրամանը կատարվեց։";
        } else {
            renderSqlTable(output[0].columns, output[0].values);

            sqlMessage.textContent =
                "Հաջողվեց։ Տողերի քանակը՝ " + output[0].values.length;
        }

        sqlMessage.className = "sql-message success";

        if (/\b(insert|update|delete|replace|create|drop|alter)\b/i.test(query)) {
            renderProducts();
            renderCart();
            renderFavorites();
            updateCounts();
        }

    } catch (error) {
        sqlResults.innerHTML = '<div class="sql-empty"></div>';

        sqlResults.firstChild.textContent =
            "SQL սխալ․ " + error.message;

        sqlMessage.textContent = "Հարցումը չկատարվեց։";
        sqlMessage.className = "sql-message error";
    }
}

// Ստեղծել տվյալների բազան

async function initDatabase() {
    try {
        if (typeof initSqlJs !== "function") {
            throw new Error(
                "SQLite գրադարանը չբեռնվեց։ Ստուգիր ինտերնետ կապը։"
            );
        }

        SQL = await initSqlJs({
            locateFile: file =>
                "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/" + file
        });

        db = new SQL.Database();

        db.run(`
            CREATE TABLE products(
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                price INTEGER NOT NULL,
                category TEXT NOT NULL,
                image TEXT NOT NULL
            );
        `);

        const statement = db.prepare(
            "INSERT INTO products (id,name,price,category,image) VALUES (?,?,?,?,?)"
        );

        productSeed.forEach(p => {
            statement.run([
                p.id,
                p.name,
                p.price,
                p.category,
                p.image
            ]);
        });

        statement.free();

        $("dbStatus").textContent =
            "SQLite բազան պատրաստ է • " + productSeed.length + " ապրանք";

        sqlStatus.textContent =
            "Միացված է Beauty Glow-ի products աղյուսակին։";

        sqlStatus.classList.add("ready");

        runSqlBtn.disabled = false;

        renderProducts();
        renderCart();
        renderFavorites();
        updateCounts();

        runSql();

    } catch (error) {
        $("dbStatus").textContent = "SQLite բազայի սխալ";
        $("dbStatus").classList.add("error");

        sqlStatus.textContent =
            "Չհաջողվեց բեռնել SQLite-ը։ Ստուգիր ինտերնետ կապը։";

        sqlStatus.classList.add("error");

        sqlMessage.textContent = error.message;
        sqlMessage.className = "sql-message error";
    }
}

// Կատեգորիաների ընտրություն

document.querySelectorAll(".category-btn").forEach(button => {
    button.addEventListener("click", () => {
        selectedCategory = button.dataset.category;

        document.querySelectorAll(".category-btn").forEach(item => {
            item.classList.toggle("active", item === button);
        });

        renderProducts();
    });
});

// Որոնում և դասավորում

searchInput.addEventListener("input", renderProducts);

sortSelect.addEventListener("change", renderProducts);

// Զամբյուղի կոճակներ

$("cartBtn").addEventListener("click", () => {
    renderCart();
    openPanel("cartPanel");
});

$("favoritesBtn").addEventListener("click", () => {
    renderFavorites();
    openPanel("favoritesPanel");
});

$("closeCart").addEventListener("click", closePanels);

$("closeFavorites").addEventListener("click", closePanels);

$("overlay").addEventListener("click", closePanels);

// Պատվերի կոճակ

$("checkoutBtn").addEventListener("click", () => {
    showToast(
        cart.length
            ? "Պատվերի ձևակերպման սերվերը դեռ միացված չէ։"
            : "Զամբյուղը դատարկ է։"
    );
});

// SQL կոճակ

runSqlBtn.addEventListener("click", runSql);

// Ctrl + Enter սեղմելով նույնպես աշխատում է SQL-ը

sqlEditor.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        runSql();
    }
});

// SQL օրինակների կոճակներ

document.querySelectorAll(".sql-example-btn[data-sql]").forEach(button => {
    button.addEventListener("click", () => {
        sqlEditor.value = button.dataset.sql;
        runSql();
    });
});

// Մաքրել SQL արդյունքը

$("clearSqlBtn").addEventListener("click", () => {
    sqlResults.innerHTML =
        '<div class="sql-empty">Արդյունքը մաքրված է։</div>';

    sqlMessage.textContent = "Արդյունքը մաքրված է։";
    sqlMessage.className = "sql-message";
});

// Վերականգնել սկզբնական ապրանքները

$("resetSqlBtn").addEventListener("click", () => {
    if (!db) return;

    db.close();

    db = new SQL.Database();

    db.run(`
        CREATE TABLE products(
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            price INTEGER NOT NULL,
            category TEXT NOT NULL,
            image TEXT NOT NULL
        );
    `);

    const statement = db.prepare(
        "INSERT INTO products (id,name,price,category,image) VALUES (?,?,?,?,?)"
    );

    productSeed.forEach(p => {
        statement.run([
            p.id,
            p.name,
            p.price,
            p.category,
            p.image
        ]);
    });

    statement.free();

    sqlEditor.value = "SELECT * FROM products;";

    renderProducts();
    renderCart();
    renderFavorites();
    updateCounts();

    runSql();

    sqlStatus.textContent =
        "products աղյուսակը վերականգնվեց սկզբնական ապրանքներով։";
});

// Գործարկել կայքը

initDatabase();