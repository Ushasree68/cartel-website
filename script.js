

document.addEventListener("DOMContentLoaded", function () {
    console.log("Script loaded");

    loadPaymentPage();

    //Items page
    const itemsContainer = document.getElementById("items-container");

    if(itemsContainer) {
        loadItems();
    }

    //Cart Page
    const cartContainer = document.getElementById("cart-container");

    if (cartContainer) {
        loadCart();
    }

    console.log("Cart:", cart);

    updateCartUI();

    //Menu Page
    const menuPage = document.querySelector(".menu-page");

    if(menuPage) {
        //console.log("Menu page detected");

        setTimeout(() => {
            menuPage.classList.add("active");
        }, 50);
    }

    //Index page animation
    const img = document.getElementById("scene");

    if (img) {
        //console.log("Index page detected");

        setTimeout(() => {
            img.style.transform = "translateX(-100vw)";
        }, 600);

        setTimeout(() => {
            window.location.href = "menu.html";
        }, 1200);

        return;
    }
  
});

//Back Button

function goBack() {
    const params = new URLSearchParams(window.location.search);
    const category = params.get("category");
    const sub = params.get("sub");
    const type = params.get("type");

    if(type) {
        window.location.href = `items.html?category=${category}&sub=${sub}`;
    }
    else if(sub) {
        window.location.href = `items.html?category=${category}`;
    }
    else{
        window.location.href = "menu.html";
    }
}

//Cart Back Button
function goBackFromCart() {
    window.history.back();
}

//Open Category
function openCategory(category) {
    window.location.href = `items.html?category=${category}`;
}


//Cart

let cart = JSON.parse(localStorage.getItem("cart")) || [];

//Update Cart

function updateCart(item, qty) {
    const index = cart.findIndex(i => i.name === item.name);

    if(index > -1) {
        if(qty === 0) {
            cart.splice(index, 1);
        } else {
            cart[index].qty = qty;
        }
    } else {
        if(qty > 0) {
            cart.push({ ...item, qty});
        }
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    updateCartUI();

}

//Update Cart UI

function updateCartUI() {
    const countEl = document.getElementById("cart-count");

    if(!countEl) return;

    let totalItems = 0;

    cart.forEach(item => {
        totalItems += item.qty;
    });

  
    countEl.innerText = totalItems;

}

//Go to Cart
function goToCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    window.location.href = "cart.html";
}

//Load items
function loadItems() {
    const params = new URLSearchParams(window.location.search);

    const category = params.get("category");
    const sub = params.get("sub");
    const type = params.get("type");

    const container = document.getElementById("items-container");
    const title = document.getElementById("category-title");


    if(!container || !menuData[category]) {
        console.log("Category not found");
        return;
    }

    container.innerHTML = "";

    const data = menuData[category];

    //Direct Array Category

    if(Array.isArray(data)) {
        title.innerText = formatName(category).toUpperCase();

        renderItems(data);

        return;
    }

    //level 1 -> SubCategory

    if(!sub) {
        
        title.innerText = formatName(category).toUpperCase();
        

            for(let subName in data) {
                createCard(
                    formatName(subName),
                    `Explore ${formatName(subName)}`,
                    () => { 
                    window.location.href = `items.html?category=${category}&sub=${subName}`;
                }
            );
        }
        return;
    }
           
        //sub data

        const subData = data[sub];

        if(!subData) return;

        //case1: Direct Items
        if(Array.isArray(subData)) {
            
            title.innerText = formatName(sub).toUpperCase();

            renderItems(subData);

            return;
        }

        //case2: Types (iced/hot)
        if (!type) {

                title.innerText = formatName(sub).toUpperCase();
           

                for(let typeName in subData) {

                createCard(
                    formatName(typeName),
                    `View ${formatName(typeName)}`,
                    () => {
                         window.location.href = `items.html?category=${category}&sub=${sub}&type=${typeName}`;
                    }
                );
            }
            return;
        }

        //Level 3: Final items

            const items = subData[type];

            if(!items) return;

            
                title.innerText = `${formatName(sub)} - ${formatName(type)}`.toUpperCase();
            

            if(!Array.isArray(items)) {

                for(let group in items) {

                    const sectionTitle = document.createElement("h3");

                    sectionTitle.classList.add("section-title");

                    sectionTitle.innerText = formatName(group);

                    container.appendChild(sectionTitle);

                    renderItems(items[group]);
                }
                
            } 
             
            else {

                renderItems(items);

            }
        }    
        
        
            

    //Card Creator

    function createCard(name, desc, onClick) {
        const container = document.getElementById("items-container");

        const div = document.createElement("div");

        div.classList.add("item-card");

        div.innerHTML = `
            <div class="item-info">
                <p class="item-name">${name}</p>
                <p class="item-desc">${desc}</p>
            </div>
        `;

        div.onclick = onClick;
        container.appendChild(div);
    }

    //Item Render

    function renderItems(items){

        const container = document.getElementById("items-container");

        items.forEach(item => {
            const div = document.createElement("div");
            div.classList.add("item-card");

            div.innerHTML = `
                <div class="item-info">
                    <p class="item-name">${item.name}</p>
                </div>

                <div class="item-right">
                    <span class="price">
                        ₹${item.price}
                    </span>
                    <div class="qty-controls">
                        <button class="minus-btn">-</button>
                        <span class="qty">0</span>
                        <button class="plus-btn">+</button>
                    </div>
                </div>               
            `;



        const minusBtn = div.querySelector(".minus-btn");
        const plusBtn = div.querySelector(".plus-btn");
        const qtyEl = div.querySelector(".qty");


        let existing = cart.find(i => i.name === item.name);
        let count = existing ? existing.qty : 0;
        qtyEl.innerText = count; 

        //Plus
        plusBtn.onclick = () => {
            count++;
            qtyEl.innerText = count;

            updateCart(item, count);
        };

        //Minus
        minusBtn.onclick = () => {
            if(count > 0) {
                count--;
            
                qtyEl.innerText = count;

                updateCart(item, count);
            }
        };

            container.appendChild(div);
        });
    }




//Load Cart
function loadCart() {
    const cartData = JSON.parse(localStorage.getItem("cart")) || [];
    const container = document.getElementById("cart-container");
    const totalEl = document.getElementById("cart-total");

    if(!container) return;

    container.innerHTML = "";

    let total = 0;

    //empty-cart
    if(cartData.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <h3>Your cart is empty</h3>
            </div>
        `;

        if(totalEl) {
            totalEl.innerText = "Total: ₹0";
        }

        return;
    }

    //Cart-Items

    cartData.forEach(item => {

        total += item.price * item.qty;

        const div = document.createElement("div");

        div.classList.add("cart-item");

        div.innerHTML = `
                <div>
                    <p class="item-name">${item.name}</p>
                    <p class="item-sub">₹${item.price} x ${item.qty}</p>
                </div>

                <div class="cart-right">

                    <div class="item-price"> 
                        ₹${item.price * item.qty}
                    </div>

                    <div class="cart-qty-controls">

                        <button class="qty-btn minus"> - </button>

                        <span>${item.qty}</span>

                        <button class="qty-btn plus"> + </button>

                    </div>

                </div> 
        `;

        const minusBtn = div.querySelector(".minus");

        const plusBtn = div.querySelector(".plus");

        //Increase Quantity
        plusBtn.onclick = () => {

            item.qty++;

            updateCart(item, item.qty);

            loadCart();
        };

        //Decrease Quantity
        minusBtn.onclick = () => {
            item.qty--;

            if(item.qty <= 0) {
                cart = cart.filter(i => i.name !== item.name);

                localStorage.setItem("cart", JSON.stringify(cart));
            } 
            else {
                updateCart(item, item.qty);
            }
            loadCart();
        };

        container.appendChild(div);

    });

    //Total

    if(totalEl) {
        totalEl.innerText = `Total: ₹${total}`;
    }

    //Total Items
    let totalItems = 0;

    cartData.forEach(item => {
        totalItems += item.qty;
    });

    const checkoutBar = document.createElement("div");

    checkoutBar.classList.add("checkout-bar");

        checkoutBar.innerHTML = `
        <div class="checkout-info">
            <p>${totalItems} item${totalItems > 1 ? "s" : ""}</p>
            <h2>₹${total}</h2>
        </div>

        <button class="checkout-btn" onclick="goToPayment()">
            Proceed to Payment
        </button>
    `;
     
    container.appendChild(checkoutBar);
}

//Payment
 
function goToPayment() {
    window.location.href = "payment.html";
}

function loadPaymentPage() {
    const totalEl = document.getElementById("payment-total");

    if(!totalEl) return;

    const cartData = JSON.parse(localStorage.getItem("cart")) || [];

    let total = 0;

    cartData.forEach(item => {
        total += item.price * item.qty;
    });

    totalEl.innerText = `₹${total}`;
}

let selectedPaymentMethod = "";

function selectPayment(button) {
    document.querySelectorAll(".payment-option").forEach(btn => {
        btn.classList.remove("selected-payment");
    });

    button.classList.add("selected-payment");

    selectedPaymentMethod = button.innerText;
}

function placeOrder() {

    if(selectedPaymentMethod === "") {
        alert("Please select a payment method");

        return;
    }

    alert("Order placed successfully");

    localStorage.removeItem("cart");

    window.location.href = "menu.html";
}

//format Name

    function formatName(name) {
        return name
            .replace(/([A-Z])/g, " $1")
            .replace(/^./, str => str.toUpperCase());
    } 

    //Checkout bar
    // const checkoutBar = document.createElement("div");

    // checkoutBar.classList.add("checkout-bar");

    // checkoutBar.innerHTML = `
    //     <div class="checkout-info">
    //         <p>${totalItems} item${totalItems > 1 ? "s" : ""}</p>
    //         <h2>₹${total}</h2>
    //     </div>

    //     <button class="checkout-btn">
    //         Proceed to Payment
    //     </button>
    // `;
     
    // container.appendChild(checkoutBar);


 const menuData = {
     beverages: {
         tea: {
            iced: [
                { name: "Lemon Iced Tea", price: 129},
                { name: "Peach Iced Tea", price: 129},
                { name: "Litchi Iced Tea", price: 129},
                { name: "Raspberry Iced Tea", price: 129},
                { name: "Strawberry Iced Tea", price: 129}
            ],

            hot: [
                { name: "Green Tea", price: 99},
                { name: "Lemon Tea", price: 99},
                { name: "Ginger Honey Tea", price: 99},
                { name: "Hibiscus Tea", price: 99},
                {name: "Chamomile Tea", price: 99}
            ]
         },


        coffee: {
            iced: [
                { name: "Iced Americano", price: 179},
                { name: "Iced Cappuccino", price: 179},
                { name: "Coffee Frappe", price: 189},
                { name: "Iced Caramel Macchiato", price: 189}
            ],

            hot: [
               { name: "Latte", price: 179},
               { name: "Mocha", price: 189},
               { name: "Espresso", price: 149},
               { name: "Cappuccino", price: 179},
               { name: "Americano", price: 119},
            ],
        },

        milkshakes: [
            { name: "Kit-Kat Milkshake", price: 179},
            { name: "Ferrero Rocher Milkshake", price: 199},
            { name: "Belgium Chocolate", price: 179},
            { name: "Brownie Bliss", price: 199},
            { name: "Crunchy Chocolate", price: 179},
            { name: "Oreo Delight", price: 179}

        ],

        hotChocolate: [
            {name: "Hot Chocolate", price: 179}
        ],

        mocktails: [
            {name: "Minty Fresh Sparkle", price: 199},
            {name: "Strawberry Serenity", price: 199},
            {name: "Raspberry Rapture", price: 199},
            {name: "Lavender lullaby", price: 199},
            {name: "Watermelon wave", price: 199},
            {name: "Blue Curacao Breeze", price: 199},
            {name: "Orange Ginger zest", price: 199},
        ],

        freshJuice: [
            {name: "Crisp Apple Quencher", price: 199},
            {name: "Dragon Fruit Elixir", price: 199},
            {name: "Orange Grove Refresher", price: 199},
            {name: "Black Grape Burst", price: 199},
            {name: "Tropical Papaya Bliss", price: 199},
            {name: "Pomegranate Symphony", price: 199}
        ],

        frappes: [
            {name: "Strawberry Frappe", price: 179},
            {name: "Mango Frappe", price: 179},
            {name: "Litchi Frappe", price: 179},
            {name: "Peach Frappe", price: 179},
            {name: "Kiwi Kiss Frappe", price: 179},
            {name: "Blackcurrant Bliss Frappe", price: 179}
        ]
     },

    breakfast: [
            {name: "Waffle", price: 179},
            {name: "Belgian Waffle", price: 189},
            {name: "Fluffy Pancakes", price: 189},
            {name: "Nutella Stuffed Pancakes", price: 199},
            {name: "French Toast", price: 199},
            {name: "Omelette", price: 99}
        ],

    soupsAndSalads: {
        soups: [
            {name: "Broccoli", price: 199},
             {name: "Mushroom", price: 199},
            {name: "Veg Manchow", price: 155},
            {name: "Chicken Manchow", price: 175},
            {name: "Veg Sweet Corn Soup", price: 155},
            {name: "Chicken Sweet Corn Soup", price: 175}
        ],

        salads: [
            {name: "Ceasar Salad", price: 199},
            {name: "Paneer Ceasar Salad", price: 199},
            {name: "Chicken Ceasar Salad", price: 199},
            {name: "Watermelon Feta", price: 199},
        ]
    },

    starters: {
        indian: [
            {name: "Greenland Chicken", price: 215},
            {name: "Guntur Spiced Chicken", price: 215},
            {name: "Chicken 65", price: 215},
            {name: "Mushroom 65", price: 199},
            {name: "Hara Bhara Kebab", price: 189},
            {name: "Crispy Corn", price: 189},
            {name: "Onion Pakora", price: 99}
        ],

        continental: [
            {name: "French Fries", price: 139},
            {name: "Cheese Garlic Bread", price: 169},
            {name: "Potato Wedges", price: 139},
            {name: "Fried Chicken", price: 229},
            {name: "Egg Stuffed Pita Bread", price: 179},
            {name: "Cheese Chicken Fingers", price: 219},
            {name: "Chicken Wings", price: 229},
            {name: "Mushroom Filo Cup", price: 209}

        ]

    },

    maincourse: {
        indian: {
            rice: [
                {name: "Jeera Rice", price: 169},
                {name: "Veg Fried Rice", price: 179},
                {name: "Chicken Fried Rice", price: 199},
                {name: "Egg Fried Rice", price: 169}
            ],

            curries: [
                {name: "Paneer Butter Masala", price: 149},
                {name: "Paneer Tikka Gravy", price: 149},
                {name: "Mushroom Masala", price: 169},
                {name: "Butter Chicken", price: 199},
                {name: "Chicken Tikka Gravy", price: 199},
                {name: "Dal Tadka", price: 129}
            ],

            breads: [
                {name: "Naan", price: 199},
                {name: "Rumali Roti", price: 210},
                {name: "Kulcha", price: 249}
            ],

            riceBowlsForOne: [
                {name: "Chicken Butter Masala Rice Bowl", price: 349},
                {name: "Chicken Tikka Rice Bowl", price: 349},
                {name: "Chicken 65 Rice Bowl", price: 349},
                {name: "Paneer Butter Masala Rice Bowl", price: 339},
                {name: "Paneer Butter Masala Rice Bowl", price: 339}
            ]
        },
        

        continental: {
            pizza: [
                {name: "Margherita", price: 189},
                {name: "Mexican Pizza", price: 189},
                {name: "Cheese Pizza", price: 189},
                {name: "Paneer Tikka Pizza", price: 199},
                {name: "Mushroom Pizza", price: 199},
                {name: "Chicken Pizza", price: 209},
            ],

            pasta: [
                {name: "Veg Alfredo Pasta", price: 219},
                {name: "Veg Arabiata Pasta", price: 219},
                {name: "Veg Pink Pasta", price: 219},
                {name: "Veg Aglio-Olio Pasta", price: 199},
                {name: "Chicken Alfredo Pasta", price: 229},
                {name: "Chicken Arabiata Pasta", price: 229},
                {name: "Chicken Pink Pasta", price: 229},
                {name: "Chicken Aglio-Olio Pasta", price: 229}
            ],

            burger: [
                {name: "Veg Burger", price: 199},
                {name: "Crispy Chicken Burger", price: 219},
                {name: "Grilled Chicken Burger", price: 219}
            ],

            sandwiches: [
                {name: "Spinach & Corn Sandwich", price: 179},
                {name: "Chicken Tikka Sandwich", price: 199},
                {name: "Chicken Club Sandwich", price: 219}
            ]
        }

    },

    desserts: [
            {name: "Panna Cotta", price: 139},
            {name: "Brownie with Icecream", price: 169},
            {name: "Turkish Milk Cake", price: 179},
            {name: "Tiramisu", price: 139},
            {name: "Death by Chocolate", price: 199},
            {name: "Banana foster with Icecream", price: 189}
        ],

    specials: [
            {name: "Vada Pav", price: 119},
            {name: "Onion Pakora with Chai", price: 109},
            {name: "Mutton Keema Pav", price: 149},
            {name: "Veg Kheema Pav", price: 129},
            {name: "Pani Puri", price: 199},
        ],
    
};

