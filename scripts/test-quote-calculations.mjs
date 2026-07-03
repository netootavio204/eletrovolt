import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync("src/lib/calculations/quote-calculations.ts", "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    esModuleInterop: true
  }
}).outputText;

const sandbox = {
  exports: {},
  require(id) {
    if (id === "@/types/quote") {
      return {};
    }
    throw new Error(`Unexpected import: ${id}`);
  }
};

vm.runInNewContext(compiled, sandbox);

const {
  calculateItemTotal,
  calculateDiscount,
  calculateSurcharge,
  calculateQuoteTotal
} = sandbox.exports;

assert.equal(calculateItemTotal({ chargeType: "square_meter", quantity: 10, unitPrice: 12.5 }), 125);
assert.equal(calculateItemTotal({ chargeType: "linear_meter", quantity: 7, unitPrice: 9 }), 63);
assert.equal(calculateItemTotal({ chargeType: "unit", quantity: 3, unitPrice: 80 }), 240);
assert.equal(calculateItemTotal({ chargeType: "daily", quantity: 2, unitPrice: 350 }), 700);
assert.equal(calculateItemTotal({ chargeType: "manual", manualTotal: 123.45 }), 123.45);
assert.equal(calculateItemTotal({ chargeType: "unit", quantity: -3, unitPrice: 80 }), 0);
assert.equal(calculateItemTotal({ chargeType: "unit", quantity: 3, unitPrice: -80 }), 0);
assert.equal(calculateItemTotal({ chargeType: "manual", manualTotal: -123.45 }), 0);

assert.equal(calculateDiscount({ subtotal: 1000, discountType: "fixed", discountValue: 120 }), 120);
assert.equal(calculateDiscount({ subtotal: 1000, discountType: "percent", discountValue: 15 }), 150);
assert.equal(calculateDiscount({ subtotal: 100, discountType: "fixed", discountValue: 999 }), 100);
assert.equal(calculateSurcharge({ subtotal: 1000, surchargeType: "fixed", surchargeValue: 80 }), 80);
assert.equal(calculateSurcharge({ subtotal: 1000, surchargeType: "percent", surchargeValue: 10 }), 100);

assert.deepEqual(
  JSON.parse(JSON.stringify(calculateQuoteTotal({
    items: [
      { chargeType: "square_meter", quantity: 10, unitPrice: 20 },
      { chargeType: "manual", manualTotal: 50 }
    ],
    discountType: "percent",
    discountValue: 10,
    surchargeType: "fixed",
    surchargeValue: 15
  }))),
  {
    itemsTotal: [200, 50],
    subtotal: 250,
    discountAmount: 25,
    surchargeAmount: 15,
    total: 240
  }
);

assert.equal(
  calculateQuoteTotal({
    items: [{ chargeType: "unit", quantity: 1, unitPrice: 50 }],
    discountType: "fixed",
    discountValue: 500
  }).total,
  0
);

console.log(
  JSON.stringify(
    {
      squareMeter: true,
      linearMeter: true,
      unit: true,
      daily: true,
      manual: true,
      fixedDiscount: true,
      percentDiscount: true,
      fixedSurcharge: true,
      percentSurcharge: true,
      neverNegativeTotal: true
    },
    null,
    2
  )
);
