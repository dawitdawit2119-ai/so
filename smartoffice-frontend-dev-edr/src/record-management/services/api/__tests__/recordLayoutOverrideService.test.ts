import {
  computeLayoutSettingDelta,
  mergePendingLayoutOverrides,
} from "../recordLayoutOverrideService";

describe("computeLayoutSettingDelta", () => {
  it("returns null when nothing moved", () => {
    const pos = { positionsByLanguage: { am: { seal: { offsetX: 0 } } } };
    expect(computeLayoutSettingDelta(pos, { ...pos })).toBeNull();
  });

  it("keeps only the changed offset, not the whole config", () => {
    const baseline = {
      positionsByLanguage: {
        am: { seal: { offsetX: 0, offsetY: 0 }, signatures: { offsetX: 5 } },
      },
    };
    const next = {
      positionsByLanguage: {
        am: { seal: { offsetX: 0, offsetY: 12 }, signatures: { offsetX: 5 } },
      },
    };
    expect(computeLayoutSettingDelta(baseline, next)).toEqual({
      positionsByLanguage: { am: { seal: { offsetY: 12 } } },
    });
  });
});

describe("mergePendingLayoutOverrides", () => {
  it("deep merges successive nudges of different assets", () => {
    const first = mergePendingLayoutOverrides(null, {
      "letter-layout-config": { positionsByLanguage: { am: { seal: { offsetY: 12 } } } },
    });
    const second = mergePendingLayoutOverrides(first, {
      "letter-layout-config": {
        positionsByLanguage: { am: { signatures: { offsetX: -8 } } },
      },
    });
    expect(second).toEqual({
      "letter-layout-config": {
        positionsByLanguage: {
          am: { seal: { offsetY: 12 }, signatures: { offsetX: -8 } },
        },
      },
    });
  });

  it("drops a setting on reset and collapses to null when empty", () => {
    const existing = { "letter-layout-config": { a: 1 } };
    expect(
      mergePendingLayoutOverrides(existing, { "letter-layout-config": null }),
    ).toBeNull();
  });
});
