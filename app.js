const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const seed=[
{id:"sample1",nameEn:"Blush crochet bloom",nameAr:"زهرة كروشيه وردية",price:65,category:"crochet",desc:"A delicate handmade crochet flower.",image:""},
{id:"sample2",nameEn:"Petite crochet charm",nameAr:"تعليقة كروشيه صغيرة",price:48,category:"crochet",desc:"A little handmade keepsake.",image:""},
{id:"sample3",nameEn:"Satin bow clip",nameAr:"مشبك فيونكة ساتان",price:35,category:"hair",desc:"A soft bow for an everyday touch.",image:""},
{id:"sample4",nameEn:"Pearl bow barrette",nameAr:"مشبك فيونكة باللؤلؤ",price:42,category:"hair",desc:"A romantic handmade hair accessory.",image:""}
];
let products=JSON.parse(localStorage.getItem("whisper_products")||"null")||seed;
let cart=JSON.parse(localStorage.getItem("whisper_cart")||"[]");
let orders=JSON.parse(localStorage.getItem("whisper_orders")||"[]");
let lang=localStorage.getItem("whisper_lang")||"en";
const money=n=>"AED "+Number(n).toFixed(2);
function save(){localStorage.setItem("whisper_products",JSON.stringify(products));localStorage.setItem("whisper_cart",JSON.stringify(cart));localStorage.setItem("whisper_orders",JSON.stringify(orders))}
function t(en,ar){return lang==="ar"?ar:en}
function applyLang(){document.documentElement.lang=lang;document.body.dir=lang==="ar"?"rtl":"ltr";$("#langBtn").textContent=lang==="ar"?"English":"العربية";$$("[data-en]").forEach(el=>{let v=el.dataset[lang];if(v!==undefined)el.innerHTML=v});renderProducts();renderCart()}
function renderProducts(){for(const [cat,id] of [["crochet","crochetProducts"],["hair","hairProducts"]]){$("#"+id).innerHTML=products.filter(p=>p.category===cat).map(p=>`<article class="product-card"><div class="product-image">${p.image?`<img src="${esc(p.image)}" alt="">`:"♡"}</div><div class="product-info"><h3>${esc(lang==="ar"?p.nameAr:p.nameEn)}</h3><p>${esc(p.desc||"Handmade with love")}</p><div class="price-row"><strong>${money(p.price)}</strong><button class="add" data-add="${p.id}">${t("Add to bag +","أضيفي للسلة +")}</button></div></div></article>`).join("")||`<p>${t("New pieces coming soon.","قطع جديدة قريباً.")}</p>`}}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderCart(){let count=cart.reduce((a,x)=>a+x.qty,0);$("#cartCount").textContent=count;let rows=cart.map(x=>{let p=products.find(p=>p.id===x.id);if(!p)return "";return `<div class="cart-row"><div class="cart-thumb">${p.image?`<img src="${esc(p.image)}" style="width:100%;height:100%;object-fit:cover">`:"♡"}</div><div><strong>${esc(lang==="ar"?p.nameAr:p.nameEn)}</strong><div>${money(p.price)}</div><div class="qty"><button data-dec="${p.id}">−</button>${x.qty}<button data-inc="${p.id}">+</button></div></div><button data-remove="${p.id}">×</button></div>`}).join("");$("#cartItems").innerHTML=rows||`<p class="hint">${t("Your bag is waiting for something lovely.","سلتك بانتظار قطعة جميلة.")}</p>`;let total=cart.reduce((a,x)=>a+(products.find(p=>p.id===x.id)?.price||0)*x.qty,0);$("#subtotal").textContent=money(total);$("#checkoutBtn").disabled=!cart.length}
function toast(msg){let el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300)}
function open(id){$("#"+id).classList.add("open")}function close(id){$("#"+id).classList.remove("open")}
$("#langBtn").onclick=()=>{lang=lang==="en"?"ar":"en";localStorage.setItem("whisper_lang",lang);applyLang()};
$("#cartBtn").onclick=()=>open("cartOverlay");$("#adminOpen").onclick=()=>{renderAdmin();open("adminOverlay")};$("#menuBtn").onclick=()=>$("#nav").classList.toggle("hidden");
$$("[data-close]").forEach(b=>b.onclick=()=>close(b.dataset.close));
document.body.addEventListener("click",e=>{let a=e.target.closest("[data-add]");if(a){let x=cart.find(x=>x.id===a.dataset.add);x?x.qty++:cart.push({id:a.dataset.add,qty:1});save();renderCart();toast(t("Added to your bag ♡","أُضيف إلى سلتك ♡"))}
let d=e.target.closest("[data-dec]");if(d){let x=cart.find(x=>x.id===d.dataset.dec);if(x.qty>1)x.qty--;else cart=cart.filter(y=>y!==x);save();renderCart()}
let i=e.target.closest("[data-inc]");if(i){cart.find(x=>x.id===i.dataset.inc).qty++;save();renderCart()}
let r=e.target.closest("[data-remove]");if(r){cart=cart.filter(x=>x.id!==r.dataset.remove);save();renderCart()}
let ed=e.target.closest("[data-edit]");if(ed){let p=products.find(x=>x.id===ed.dataset.edit),f=$("#productForm");Object.keys(p).forEach(k=>{if(f.elements[k])f.elements[k].value=p[k]});f.scrollIntoView({behavior:"smooth"})}
let del=e.target.closest("[data-delete]");if(del&&confirm(t("Delete this product?","هل تريدين حذف هذا المنتج؟"))){products=products.filter(p=>p.id!==del.dataset.delete);save();renderProducts();renderAdmin()}
let tab=e.target.closest("[data-tab]");if(tab){$$(".tab").forEach(x=>x.classList.toggle("active",x===tab));$$(".tab-panel").forEach(x=>x.classList.toggle("hidden",x.id!==tab.dataset.tab))}
});
$("#checkoutBtn").onclick=()=>{close("cartOverlay");open("checkoutOverlay")};
$("#checkoutForm").onsubmit=e=>{e.preventDefault();let data=Object.fromEntries(new FormData(e.target));if(data.payment==="card"){toast(t("Card payment is not connected yet.","الدفع بالبطاقة غير مربوط حالياً."));return}let order={id:"W"+Date.now().toString().slice(-7),...data,items:cart.map(x=>({...x})),total:cart.reduce((a,x)=>a+(products.find(p=>p.id===x.id)?.price||0)*x.qty,0),date:new Date().toLocaleString(),status:"New"};orders.unshift(order);cart=[];save();renderCart();e.target.reset();close("checkoutOverlay");toast(t("Order saved in this browser preview.","تم حفظ الطلب في هذه النسخة التجريبية."))};
$("#productForm").onsubmit=e=>{e.preventDefault();let d=Object.fromEntries(new FormData(e.target));let p={id:d.id||"p"+Date.now(),nameEn:d.nameEn,nameAr:d.nameAr,price:Number(d.price),category:d.category,image:d.image,desc:d.desc};let ix=products.findIndex(x=>x.id===p.id);ix>=0?products[ix]=p:products.push(p);save();e.target.reset();renderProducts();renderAdmin();toast(t("Product saved.","تم حفظ المنتج."))};
function renderAdmin(){$("#adminProducts").innerHTML=products.map(p=>`<div class="admin-item"><span><strong>${esc(p.nameEn)}</strong><br>${money(p.price)} · ${p.category}</span><span><button data-edit="${p.id}">${t("Edit","تعديل")}</button> <button data-delete="${p.id}">${t("Delete","حذف")}</button></span></div>`).join("");$("#adminOrders").innerHTML=orders.map(o=>`<div class="order-item"><span><strong>${esc(o.id)} · ${esc(o.name)}</strong><br>${esc(o.phone)} · ${money(o.total)}<br>${esc(o.payment)} · ${esc(o.date)}</span><span>${esc(o.status)}</span></div>`).join("")||`<p class="hint">${t("No orders in this browser yet.","لا توجد طلبات في هذا المتصفح بعد.")}</p>`;$("#bankInfo").value=localStorage.getItem("whisper_bank")||""}
$("#saveSettings").onclick=()=>{localStorage.setItem("whisper_bank",$("#bankInfo").value);toast(t("Settings saved in this browser.","حُفظت الإعدادات في هذا المتصفح."))};
$("#year").textContent=new Date().getFullYear();applyLang();renderAdmin();