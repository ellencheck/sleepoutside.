import CheckoutProcess from "./CheckoutProcess.mjs";
import { alertMessage } from "./utils.mjs";

const checkout = new CheckoutProcess("so-cart", ".checkout-summary");
checkout.init();
checkout.calculateOrderTotal();

const checkoutForm = document.forms.checkout;

if (checkout.list.length === 0) {
  alertMessage("Your cart is empty. Add an item before placing an order.");
  document.querySelector("#checkoutSubmit").disabled = true;
}

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (checkoutForm.checkValidity()) {
    checkout.checkout();
  } else {
    checkoutForm.reportValidity();
  }
});
