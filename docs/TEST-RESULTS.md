# Test results: v1.1.0

Run on 2026-12-20, Node v26.15.0, Google Chrome 159.0.8154.58  (headless), Linux.

## `npm test`

```
✔ strict currency parsing accepts well-formed amounts (1.757745ms)
✔ malformed currency is rejected as format errors (0.255835ms)
✔ negative amounts get their own message (0.114544ms)
✔ extreme and non-finite values are rejected (0.135023ms)
✔ blank required fields are errors, never treated as zero (0.359367ms)
✔ deductible and out-of-pocket limit are optional (0.338592ms)
✔ explicit zero entries are valid (0.21492ms)
✔ annual premium is 12 × monthly without float drift (0.097283ms)
✔ deductible and out-of-pocket limit are never added to the total (no double counting) (0.207621ms)
✔ comparePlans reports lower plan and difference per scenario (0.204972ms)
✔ warnings: estimate above limit and deductible above limit (0.107751ms)
✔ reset state: blank amounts, default names, comparison disabled (0.165749ms)
✔ sample data is complete and valid (0.117548ms)
ℹ tests 13
ℹ suites 0
ℹ pass 13
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 60.847256
```

## `npm run test:ui`

```
PASS 320px empty: no horizontal overflow
PASS 320px sample: no horizontal overflow
PASS 320px extreme values: no horizontal overflow
PASS 320px table stays inside its scroller
PASS 375px empty: no horizontal overflow
PASS 375px sample: no horizontal overflow
PASS 375px extreme values: no horizontal overflow
PASS 375px table stays inside its scroller
PASS 768px empty: no horizontal overflow
PASS 768px sample: no horizontal overflow
PASS 768px extreme values: no horizontal overflow
PASS 768px table stays inside its scroller
PASS 1280px empty: no horizontal overflow
PASS 1280px sample: no horizontal overflow
PASS 1280px extreme values: no horizontal overflow
PASS 1280px table stays inside its scroller
PASS initial: download disabled
PASS initial: results hidden
PASS initial: no field errors shown
PASS initial: status counts 8 required
PASS required fields marked required
PASS optional fields not required
PASS blank required field shows error after leaving it
PASS error linked by aria-describedby
PASS aria-invalid set
PASS malformed amount shows format error
PASS annual premium shows a dash for bad input
PASS error summary links to field
PASS error link moves focus into the field
PASS out-of-range amount rejected
PASS negative amount rejected
PASS explicit zeros: download enabled
PASS explicit zeros: results shown
PASS explicit zeros: tie reported
PASS optional fields left blank do not block
PASS clearing one required field locks download again
PASS sample: label visible
PASS sample: download enabled
PASS reset: every amount blank (not 0)
PASS reset: default plan names
PASS reset: download disabled
PASS reset: results hidden
PASS reset: sample label hidden
PASS reset: no field errors shown
PASS reset: focus on first premium field
PASS no positive tabindex
PASS table scroller is keyboard-focusable
PASS every input has a label

47 passed, 0 failed
```

Also checked by eye in Chrome at 320px and 375px (results cards, bar chart, inline field errors).
