# Solution

## Problem 1

**Verdict:** bypass exists

**The exact constraint:** To know the running total across 100,000 records, the system must read and sum all 100,000 records when the dashboard is queried.

**Reasoning:** Scanning all 100,000 records is only a property of *recomputing the sum from raw records on read*, not of the outcome itself (displaying the current running total). The total only changes when a record is created, updated, or deleted.

**If a bypass exists, how it removes the constraint:** Maintain a materialized running total (a single stored counter) that is updated incrementally on every write (`total += newValue - oldValue` inside the same transaction as the record write). The dashboard reads that single precomputed value in $O(1)$ time and never reads the 100,000 records at all.

## Problem 2

**Verdict:** no bypass

**The exact constraint:** To be certain a message was delivered over a channel that can silently drop any message (including acknowledgements), the sender must receive confirmation over that same unreliable channel.

**Reasoning:** This is the **Two Generals' Problem**, and the constraint is intrinsic to the outcome ("be certain"). Because there is no other channel and any message—including any acknowledgement or acknowledgement-of-acknowledgement—can be silently dropped, no finite protocol can guarantee 100% certainty. Retrying more times only reduces the probability of failure; it never removes the impossibility.

**If a bypass exists, how it removes the constraint:** N/A (no bypass exists).

## Problem 3

**Verdict:** bypass exists

**The exact constraint:** To prevent a double charge, the system must detect and block the second click in real time before a second request is sent.

**Reasoning:** Blocking the click in time is only a property of *client-side race prevention*, not of the outcome (charging the customer at most once per checkout). Even with fast UI debouncing, network retries or slow connections can still produce duplicate requests.

**If a bypass exists, how it removes the constraint:** Use an **idempotency key** generated once when the payment form is rendered (e.g., a UUID) and include it in the charge request. The server enforces a unique constraint on `idempotency_key` (e.g., `UNIQUE(idempotency_key)` in the database): the first request executes the charge and stores the result; any duplicate request with the same key returns the stored result without charging again. The system no longer needs to catch the second click in time.
