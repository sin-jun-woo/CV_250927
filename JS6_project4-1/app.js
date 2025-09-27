// 외부 URL에서 'promotions' 데이터를 모듈 형태로 가져옵니다. 이 데이터는 상품 프로모션 정보를 담고 있습니다.
import { promotions } from "https://storage.googleapis.com/codingvalley/src/WPH_pD_data.js";

// HTML 문서에서 첫 번째 'main' 태그를 찾아 'mainTag' 상수에 할당합니다.
const mainTag = document.getElementsByTagName("main")[0];
// 'main' 태그 안에 프로모션 섹션들을 렌더링(화면에 표시)하는 함수를 호출합니다.
renderPromotions(mainTag, promotions);
// 각 프로모션 섹션 안에 상품 목록을 렌더링하는 함수를 호출합니다.
renderProducts(mainTag, promotions);

// 프로모션 섹션을 생성하고 화면에 추가하는 함수입니다.
function renderPromotions(mainTag, promotions) {
  // 'promotions' 배열을 순회하며 각 프로모션에 대한 HTML 문자열을 생성합니다.
  const result = promotions
    .map((promotion) => {
      // 각 프로모션에 대한 <section>과 제목(h1), 상품을 담을 컨테이너(div)를 포함하는 HTML 구조를 만듭니다.
      return `
      <section>
          <h1 class="section-title">${promotion.sectionTitle}</h1>
          <div class="productContainer grid">
          </div>
        </section>
      `;
    })
    .join(""); // map()으로 생성된 배열의 모든 HTML 문자열을 하나의 긴 문자열로 합칩니다.

  // 생성된 HTML 문자열을 'main' 태그의 기존 내용 뒤에 추가합니다.
  mainTag.innerHTML += result;
}

// 각 프로모션 섹션에 해당하는 상품들을 렌더링하는 함수입니다.
function renderProducts(mainTag, promotions) {
  // 'main' 태그 안에서 클래스가 'productContainer'인 모든 요소를 가져옵니다.
  const productContainers = mainTag.getElementsByClassName("productContainer");
  // 'promotions' 배열을 순회하면서, 각 프로모션과 그에 해당하는 'productContainer'를 짝지어 처리합니다.
  promotions.forEach((promotion, index) => {
    const productContainer = productContainers[index]; // 현재 프로모션에 맞는 컨테이너를 선택합니다.
    // 현재 프로모션에 속한 상품 목록(promotion.products)을 순회하며 각 상품에 대한 HTML 마크업을 생성합니다.
    const productsMarkup = promotion.products
      .map((product) => createProductMarkup(product)) // 각 상품에 대해 createProductMarkup 함수를 호출합니다.
      .join(""); // 생성된 모든 상품 HTML을 하나의 문자열로 합칩니다.
    // 완성된 상품 HTML 문자열을 해당 프로모션의 컨테이너에 삽입합니다.
    productContainer.innerHTML = productsMarkup;
  });
}

// 단일 상품에 대한 HTML 마크업을 생성하는 함수입니다.
function createProductMarkup(product) {
  // 상품 정보를 바탕으로 HTML 템플릿 리터럴을 사용하여 마크업을 만듭니다.
  return `
    <div class="item" data-id="${product.productId}">
      <figure>
        <img class="item-thumbnail" 
          src="${product.imageUrl}" 
          alt="${product.productName}" />
      </figure>
      <div class="flex-between">
        <div class="item-info">
          <a href="${product.link}" class="item-name">
            ${product.productName}
          </a>
          <div class="price-info">
            <p class="item-price">${product.price.toLocaleString()}</p>
            <p class="saled-price">${product.discountPrice.toLocaleString()}</p>
          </div>
        </div>
        <button aria-label="${product.productName}"
          data-id="${product.productId}"
          class="icon icon-add-cart material-symbols-rounded add-cart-button">add_Circle
        </button>
      </div>
    </div>
  `;
}

// 'body' 전체에 클릭 이벤트 리스너를 추가합니다(이벤트 위임).
document.body.addEventListener("click", (e) => {
  // 만약 클릭된 요소(e.target)가 'add-cart-button' 클래스를 가지고 있다면
  if (e.target.classList.contains("add-cart-button")) {
    // 해당 버튼의 'data-id' 속성 값(상품 ID)을 가져옵니다.
    const productId = e.target.dataset.id;
    // 상품 ID가 존재하면
    if (productId) {
      // addToCart 함수를 호출하여 장바구니에 상품을 추가합니다.
      addToCart(productId);
    }
  }
});

// 로컬 스토리지에서 'cart' 데이터를 가져와 JSON으로 파싱합니다. 데이터가 없으면 빈 배열([])을 사용합니다.
const cart = JSON.parse(localStorage.getItem("cart")) || [];
// 모든 프로모션의 상품들을 하나의 배열('productList')로 만듭니다. 상품 ID로 상품을 쉽게 찾기 위함입니다.
const productList = [];
promotions.forEach((promotion) => {
  promotion.products.forEach((product) => {
    productList.push(product);
  });
});

// 장바구니에 상품을 추가하는 함수입니다.
function addToCart(productId) {
  // 'productList'에서 클릭된 상품 ID와 일치하는 상품 정보를 찾습니다.
  const product = productList.find((p) => p.productId === productId);
  // 장바구니('cart')에 이미 해당 상품이 있는지 확인합니다.
  const isProductInCart = cart.some((p) => p.productId === productId);
  // 만약 상품이 이미 장바구니에 있다면
  if (isProductInCart) {
    // 해당 상품의 수량('quantity')을 1 증가시킵니다.
    cart.find((p) => p.productId === productId).quantity += 1;
  } else {
    // 장바구니에 없다면, 상품 정보에 수량('quantity')을 1로 설정하여 새로 추가합니다.
    cart.push({ ...product, quantity: 1 });
  }
  // 변경된 장바구니 정보를 저장합니다.
  saveCart();
}

// 장바구니 정보를 로컬 스토리지에 저장하고 메시지를 표시하는 함수입니다.
function saveCart() {
  // 'cart' 배열을 JSON 문자열로 변환하여 로컬 스토리지에 저장합니다.
  localStorage.setItem("cart", JSON.stringify(cart));
  // 사용자에게 상품이 추가되었음을 알리는 메시지를 표시합니다.
  showMessage();
}

// 메시지 박스를 일정 시간 동안 보여주기 위한 변수와 요소를 설정합니다.
let timeoutId; // setTimeout의 ID를 저장할 변수
const messageBox = document.getElementById("message-box"); // 메시지 박스 DOM 요소

// 메시지 박스를 화면에 표시하는 함수입니다.
function showMessage() {
  // 메시지 박스에서 'hidden' 클래스를 제거하여 보이게 만듭니다.
  messageBox.classList.remove("hidden");
  // 이전에 설정된 setTimeout이 있다면 취소하여, 메시지 표시 시간이 초기화되도록 합니다.
  clearTimeout(timeoutId);
  // 2초(2000ms) 후에 메시지 박스를 다시 숨기는 setTimeout을 설정합니다.
  timeoutId = setTimeout(() => {
    messageBox.classList.add("hidden");
  }, 2000);
}
