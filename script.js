// MNF ADMIN PANEL + STORE
// Change this PIN before publishing. This front-end PIN is only a basic lock,
// not secure authentication. A public production store needs server-side login/database.
const ADMIN_PIN = "1234";
const WHATSAPP_NUMBER = "917358902847";
const PRODUCTS_KEY = "mnf_products_v1";

const defaultProducts = [
  {id:"mnf-tee-01",name:"MNF DTF Graphic Tee",category:"T-SHIRTS",fit:"Regular Fit",price:599,sizes:["S","M","L","XL"],image:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85"},
  {id:"mnf-tee-02",name:"Classic Black Printed Tee",category:"T-SHIRTS",fit:"Oversized Fit",price:699,sizes:["M","L","XL","XXL"],image:"https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=85"},
  {id:"mnf-shirt-01",name:"Premium Casual Shirt",category:"SHIRTS",fit:"Slim Fit",price:999,sizes:["S","M","L","XL"],image:"https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85"},
  {id:"mnf-shirt-02",name:"Everyday Oxford Shirt",category:"SHIRTS",fit:"Regular Fit",price:1199,sizes:["M","L","XL"],image:"https://images.unsplash.com/photo-1607355739828-1f5a2f3a3f64?auto=format&fit=crop&w=900&q=85"},
  {id:"mnf-pant-01",name:"Classic Everyday Trousers",category:"PANTS",fit:"Straight Fit",price:1299,sizes:["30","32","34","36"],image:"https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=85"},
  {id:"mnf-pant-02",name:"Relaxed Fit Pants",category:"PANTS",fit:"Relaxed Fit",price:1399,sizes:["30","32","34","36"],image:"https://images.unsplash.com/photo-1517142089942-ba376ce32a0e?auto=format&fit=crop&w=900&q=85"}
];

let products = loadProducts();
let cart = [];
let selectedSizes = {};
let activeCategory = "ALL";
let editingProductId = null;

function loadProducts(){
  try {
    const saved = localStorage.getItem(PRODUCTS_KEY);
    if(saved === null) return [...defaultProducts];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...defaultProducts];
  } catch(error) {
    console.error("Could not load saved products:", error);
    return [...defaultProducts];
  }
}
function saveProducts(){
  try {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
    return true;
  } catch(error) {
    alert("Could not save products. The browser storage may be full. Try using smaller image files or image URLs.");
    return false;
  }
}
function money(value){return "₹" + Number(value || 0).toLocaleString("en-IN");}
function escapeHTML(value){
  return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function safeImage(url){
  try { const parsed = new URL(url); return ["http:","https:"].includes(parsed.protocol) ? parsed.href : ""; }
  catch { return ""; }
}

const productGrid = document.getElementById("productGrid");
const emptyProducts = document.getElementById("emptyProducts");
const cartCount = document.getElementById("cartCount");

function renderProducts(){
  const filtered = activeCategory === "ALL" ? products : products.filter(p => p.category === activeCategory);
  productGrid.innerHTML = "";
  emptyProducts.hidden = filtered.length !== 0;
  filtered.forEach(product => {
    const sizes = Array.isArray(product.sizes) ? product.sizes : [];
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-image-wrap"><img class="product-image" src="${escapeHTML(safeImage(product.image))}" alt="${escapeHTML(product.name)}" loading="lazy" onerror="this.style.opacity='.25'"></div>
      <div class="product-info">
        <p class="product-category">${escapeHTML(product.category)}</p>
        <h3>${escapeHTML(product.name)}</h3>
        <p class="product-meta">${escapeHTML(product.fit || "MNF Collection")}</p>
        <p class="product-price">${money(product.price)}</p>
        <p class="size-label">SELECT SIZE</p>
        <div class="size-options">${sizes.map(size => `<button class="size-button ${selectedSizes[product.id] === size ? "selected" : ""}" data-size="${escapeHTML(size)}" data-product="${escapeHTML(product.id)}">${escapeHTML(size)}</button>`).join("")}</div>
        <button class="add-cart-button" data-add="${escapeHTML(product.id)}">ADD TO BAG</button>
      </div>`;
    productGrid.appendChild(card);
  });
}
document.getElementById("filterBar").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if(!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter-button").forEach(b => b.classList.toggle("active", b === button));
  renderProducts();
});
productGrid.addEventListener("click", event => {
  const sizeButton = event.target.closest("[data-size]");
  if(sizeButton){
    selectedSizes[sizeButton.dataset.product] = sizeButton.dataset.size;
    renderProducts();
    return;
  }
  const addButton = event.target.closest("[data-add]");
  if(addButton) addToCart(addButton.dataset.add);
});

function addToCart(id){
  const product = products.find(p => p.id === id);
  if(!product) return;
  const size = selectedSizes[id] || (product.sizes && product.sizes[0]);
  if(!size){alert("Please add available sizes for this product in Admin Panel.");return;}
  const existing = cart.find(item => item.id === id && item.size === size);
  if(existing) existing.quantity++;
  else cart.push({id:product.id,name:product.name,price:Number(product.price),image:product.image,size,quantity:1});
  renderCart();
  openCart();
}
function renderCart(){
  cartCount.textContent = cart.reduce((sum,item)=>sum+item.quantity,0);
  const container = document.getElementById("cartItems");
  container.innerHTML = "";
  if(!cart.length){container.innerHTML='<p class="admin-help">Your bag is empty.</p>';}
  cart.forEach(item => {
    const line = document.createElement("div");
    line.className = "cart-line";
    line.innerHTML = `<img src="${escapeHTML(safeImage(item.image))}" alt=""><div><h4>${escapeHTML(item.name)}</h4><p>Size: ${escapeHTML(item.size)} · ${money(item.price)}</p><div class="quantity-controls"><button data-qty="-1" data-id="${escapeHTML(item.id)}" data-size="${escapeHTML(item.size)}">−</button><span>${item.quantity}</span><button data-qty="1" data-id="${escapeHTML(item.id)}" data-size="${escapeHTML(item.size)}">+</button><button class="remove-item" data-remove="${escapeHTML(item.id)}" data-size="${escapeHTML(item.size)}">REMOVE</button></div></div><strong>${money(item.price*item.quantity)}</strong>`;
    container.appendChild(line);
  });
  document.getElementById("cartTotal").textContent = money(cart.reduce((sum,item)=>sum+item.price*item.quantity,0));
}
document.getElementById("cartItems").addEventListener("click", event => {
  const qty = event.target.closest("[data-qty]");
  const remove = event.target.closest("[data-remove]");
  if(qty){
    const item = cart.find(i=>i.id===qty.dataset.id && i.size===qty.dataset.size);
    if(item){item.quantity += Number(qty.dataset.qty);if(item.quantity<=0)cart=cart.filter(i=>i!==item);}
    renderCart();
  } else if(remove){
    cart=cart.filter(i=>!(i.id===remove.dataset.remove && i.size===remove.dataset.size));
    renderCart();
  }
});
const cartDrawer=document.getElementById("cartDrawer"),cartOverlay=document.getElementById("cartOverlay");
function openCart(){cartDrawer.classList.add("open");cartOverlay.classList.add("show");}
function closeCart(){cartDrawer.classList.remove("open");cartOverlay.classList.remove("show");}
document.getElementById("cartButton").addEventListener("click",openCart);
document.getElementById("closeCartButton").addEventListener("click",closeCart);
cartOverlay.addEventListener("click",closeCart);
document.getElementById("checkoutButton").addEventListener("click",()=>{
  if(!cart.length){alert("Your bag is empty.");return;}
  const name=document.getElementById("customerName").value.trim();
  const address=document.getElementById("customerAddress").value.trim();
  if(!name||!address){alert("Please enter your name and delivery address.");return;}
  const lines=cart.map(i=>`• ${i.name} | Size: ${i.size} | Qty: ${i.quantity} | ${money(i.price*i.quantity)}`).join("\n");
  const total=cart.reduce((sum,i)=>sum+i.price*i.quantity,0);
  const message=`Hello MNF, I would like to place an order.\n\nName: ${name}\nAddress: ${address}\n\n${lines}\n\nTotal: ${money(total)}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,"_blank");
});

const loginModal=document.getElementById("adminLoginModal");
const panelModal=document.getElementById("adminPanelModal");
function showModal(modal){modal.classList.add("show");}
function hideModal(modal){modal.classList.remove("show");}
document.getElementById("adminOpenButton").addEventListener("click",()=>{document.getElementById("adminPin").value="";document.getElementById("loginMessage").textContent="";showModal(loginModal);});
document.querySelectorAll("[data-close]").forEach(button=>button.addEventListener("click",()=>hideModal(document.getElementById(button.dataset.close))));
document.querySelectorAll(".modal-overlay").forEach(modal=>modal.addEventListener("click",event=>{if(event.target===modal)hideModal(modal);}));
document.getElementById("adminLoginButton").addEventListener("click",loginAdmin);
document.getElementById("adminPin").addEventListener("keydown",event=>{if(event.key==="Enter")loginAdmin();});
function loginAdmin(){
  if(document.getElementById("adminPin").value===ADMIN_PIN){
    hideModal(loginModal);showModal(panelModal);renderAdminProducts();switchAdminTab("manage");
  } else document.getElementById("loginMessage").textContent="Incorrect PIN. Please try again.";
}
document.getElementById("adminLogoutButton").addEventListener("click",()=>hideModal(panelModal));

function switchAdminTab(tab){
  document.querySelectorAll(".admin-tab").forEach(button=>button.classList.toggle("active",button.dataset.tab===tab));
  document.getElementById("manageTab").hidden=tab!=="manage";
  document.getElementById("addTab").hidden=tab!=="add";
}
document.querySelectorAll(".admin-tab").forEach(button=>button.addEventListener("click",()=>switchAdminTab(button.dataset.tab)));
function renderAdminProducts(){
  const list=document.getElementById("adminProductList");
  list.innerHTML="";
  if(!products.length) list.innerHTML='<p class="admin-help">No products yet. Use ADD PRODUCT to create your first product.</p>';
  products.forEach(product=>{
    const row=document.createElement("div");row.className="admin-product-row";
    row.innerHTML=`<img src="${escapeHTML(safeImage(product.image))}" alt=""><div><strong>${escapeHTML(product.name)}</strong><small>${escapeHTML(product.category)} · ${money(product.price)} · ${(product.sizes||[]).map(escapeHTML).join(", ")}</small></div><div class="row-actions"><button data-edit="${escapeHTML(product.id)}">EDIT</button><button class="delete-button" data-delete="${escapeHTML(product.id)}">DELETE</button></div>`;
    list.appendChild(row);
  });
  document.getElementById("adminProductCount").textContent=`${products.length} product${products.length===1?"":"s"}`;
}
document.getElementById("adminProductList").addEventListener("click",event=>{
  const edit=event.target.closest("[data-edit]"),del=event.target.closest("[data-delete]");
  if(edit){const product=products.find(p=>p.id===edit.dataset.edit);if(product)fillProductForm(product);switchAdminTab("add");}
  if(del){
    const product=products.find(p=>p.id===del.dataset.delete);
    if(product && confirm(`Delete "${product.name}"?`)){
      products=products.filter(p=>p.id!==del.dataset.delete);
      if(saveProducts()){renderAdminProducts();renderProducts();}
    }
  }
});
function fillProductForm(product){
  editingProductId=product.id;
  document.getElementById("productId").value=product.id;
  document.getElementById("productName").value=product.name;
  document.getElementById("productCategory").value=product.category;
  document.getElementById("productFit").value=product.fit||"";
  document.getElementById("productPrice").value=product.price;
  document.getElementById("productSizes").value=(product.sizes||[]).join(", ");
  document.getElementById("productImage").value=product.image;
  updateImagePreview();
  document.getElementById("productFormTitle").textContent="EDIT PRODUCT";
  document.getElementById("saveProductButton").textContent="UPDATE PRODUCT";
  document.getElementById("productFormMessage").textContent="";
}
function resetProductForm(){
  editingProductId=null;
  document.getElementById("productForm").reset();
  document.getElementById("productId").value="";
  document.getElementById("productFormTitle").textContent="ADD NEW PRODUCT";
  document.getElementById("saveProductButton").textContent="SAVE PRODUCT";
  document.getElementById("productImagePreview").hidden=true;
  document.getElementById("productFormMessage").textContent="";
}
document.getElementById("resetProductFormButton").addEventListener("click",resetProductForm);
document.getElementById("productImage").addEventListener("input",updateImagePreview);
function updateImagePreview(){
  const img=document.getElementById("productImagePreview"),url=safeImage(document.getElementById("productImage").value.trim());
  if(url){img.src=url;img.hidden=false;}else img.hidden=true;
}
document.getElementById("productForm").addEventListener("submit",event=>{
  event.preventDefault();
  const name=document.getElementById("productName").value.trim();
  const category=document.getElementById("productCategory").value;
  const fit=document.getElementById("productFit").value.trim();
  const price=Number(document.getElementById("productPrice").value);
  const sizes=document.getElementById("productSizes").value.split(",").map(s=>s.trim()).filter(Boolean);
  const image=safeImage(document.getElementById("productImage").value.trim());
  const message=document.getElementById("productFormMessage");
  if(!name||!Number.isFinite(price)||price<=0||!image){message.textContent="Please enter a name, valid price and valid image URL.";return;}
  const product={id:editingProductId||("mnf-"+Date.now()+"-"+Math.random().toString(36).slice(2,7)),name,category,fit,price,sizes,image};
  if(editingProductId){products=products.map(p=>p.id===editingProductId?product:p);}
  else products.unshift(product);
  if(saveProducts()){
    renderProducts();renderAdminProducts();resetProductForm();switchAdminTab("manage");
    alert(editingProductId?"Product updated successfully.":"Product added successfully.");
  }
});
document.getElementById("exportProductsButton").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify(products,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="mnf-products-backup.json";a.click();URL.revokeObjectURL(url);
});
document.getElementById("importProductsInput").addEventListener("change",async event=>{
  const file=event.target.files[0];if(!file)return;
  try{
    const imported=JSON.parse(await file.text());
    if(!Array.isArray(imported)||!imported.every(p=>p&&p.name&&p.category&&Number(p.price)>0&&safeImage(p.image))){throw new Error("Invalid product backup format.");}
    if(confirm(`Import ${imported.length} products? This will replace your current product list.`)){
      products=imported.map(p=>({...p,id:String(p.id||("mnf-"+Date.now()+"-"+Math.random().toString(36).slice(2,7))),price:Number(p.price),sizes:Array.isArray(p.sizes)?p.sizes:[]}));
      if(saveProducts()){renderProducts();renderAdminProducts();alert("Backup imported successfully.");}
    }
  }catch(error){alert("Could not import backup: "+error.message);}
  event.target.value="";
});

document.getElementById("year").textContent=new Date().getFullYear();
renderProducts();
renderCart();
