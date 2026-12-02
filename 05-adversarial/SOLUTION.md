# Solution

## Language

language: "typescript"

## The attack

1. **Starting balances:** `attacker` has `0` points, `victim` has `100` points.
2. **Exact call:** `ledger.transfer("attacker", "victim", -100)`.
3. **Why it succeeds:** `available` is `0`. The balance check `available < amount` evaluates `0 < -100`, which is `false`.
4. **Ending balances:** `attacker` becomes `0 - (-100) = 100` points; `victim` becomes `100 + (-100) = 0` points.

## Why it works at the design level

The system lets the caller pass a signed `number` for `amount` (which can be negative, fractional, or `NaN`) and also lets the caller specify `from` without authentication. Because `amount` is a signed `number` rather than a non-negative integer type, the caller controls the direction of value flow: a negative `amount` flips subtraction into addition on `from` and addition into subtraction on `to`, turning a "send" into a "pull" that bypasses `available < amount`.

## Patch or elimination?

- **Patch:** Adding `if (amount <= 0) throw new Error("invalid amount")` at the top of `transfer` rejects bad inputs at runtime.
- **Elimination (stronger):** Represent `amount` with a non-negative integer type (e.g., `uint256` in Solidity or a validated `PositiveAmount` value type / `bigint` branded type at the boundary) and derive `from` from the authenticated caller rather than a free string parameter. Eliminating the condition is stronger than guarding it because a runtime check can be forgotten in a new method, whereas an unrepresentable negative amount or unforgeable sender cannot be expressed by any caller.
