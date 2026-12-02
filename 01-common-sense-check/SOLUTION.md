# Solution

## Language

language: "typescript"

## The flaw

`createOrder` trusts the `price` field sent by the caller inside `request.items` (`total += item.quantity * item.price`) and completely ignores `CATALOG`. It also does not validate `item.quantity` or `item.productId`.

Concrete exploit:
1. A buyer inspects the catalog and sees `"sku-blue-tshirt"` costs `2000` cents (\$20.00).
2. The buyer calls `createOrder("order-1", { items: [{ productId: "sku-blue-tshirt", quantity: 5, price: 0 }] })` (or `price: 1`, or even `price: -1000`).
3. `createOrder` multiplies `5 * 0 = 0`, records `total: 0`, and stores an order for 5 Blue T-shirts at \$0.00.
4. Similarly, a buyer could pass a negative `quantity` on a second item to offset the cost of the first item.

## The fix

In `01-common-sense-check/src/checkout.ts`:
- Removed `price` from `OrderItemInput` (the request type) so the caller only supplies `{ productId, quantity }`.
- Inside `createOrder`, looked up `CATALOG[item.productId]` to get the authoritative server-side `catalogEntry.price` (throwing if the product does not exist).
- Validated that `item.quantity` is a positive integer (`Number.isInteger(item.quantity) && item.quantity > 0`) and that `request.items` is non-empty.
- Computed `total += item.quantity * catalogEntry.price` and stored the server-resolved `price` on the resulting `Order`.

## Patch or elimination?

**Elimination.** Rather than keeping `price` on the input and adding a guard like `if (item.price !== CATALOG[item.productId].price) throw ...`, we removed `price` from the input interface entirely and derive it exclusively from `CATALOG` on the server.

Removing the condition is stronger than guarding it because:
- A guard can be bypassed if a new code path forgets the check, whereas an input that does not exist cannot be forged.
- The API becomes simpler and impossible to misuse: callers cannot accidentally or maliciously pass stale, zero, or negative prices.
